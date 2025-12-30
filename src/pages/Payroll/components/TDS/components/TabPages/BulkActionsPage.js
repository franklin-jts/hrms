import { useCallback, useEffect, useState } from "react";
import { Row, Col, Form, Button, InputGroup } from "react-bootstrap";
import {
  FaSearch,
  FaCheck,
  FaTimes,
  FaDownload,
  FaEdit,
  FaPause,
  FaEye
} from "react-icons/fa";
import "../../tds-style.css";
import TdsDialoge from '../../../../../../components/Dialog/tdsDialoge';
import Pagination from '../../../../../../components/pagination/pagination.js';

// Redux ---------------------------------------------------
import { getEmployeePayrollRecordsPath } from "../../../../../../services/config";
import { getTdsEmpListData, initTdsEmpList } from "../../../../../../redux/slices/tdsSlice";
import { useDispatch } from "react-redux";
import { useSelect } from "../../../../../../services/commonServices";

const EmployeeManagement = () => {
  useEffect(() => {
    localStorage.removeItem("tdsUser")
  }, [])

  const [selectedEmployees, setSelectedEmployees] = useState([]);
  const [currentData, setCurrentData] = useState([])
  const [searchQuery, setSearchQuery] = useState("");
  
  // Enhanced filters state with more options
  const [filters, setFilters] = useState({
    status: {
      submitted: true,
      underReview: true,
      needProof: false,
      approved: false,
    },
    location: {},
    department: {},
    missingProofs: {},
    highRisk: {},
    financialYear: "2023-24"
  });
  
  // Separate state for selected filters in sidebar
  const [selectedLocations, setSelectedLocations] = useState({});
  const [selectedDepartments, setSelectedDepartments] = useState({});
  const [selectedMissingProofs, setSelectedMissingProofs] = useState({});
  const [selectedHighRisks, setSelectedHighRisks] = useState({});
  
  const user = JSON.parse(localStorage.getItem("user_data")) || {}
  const [staffId, setStaffId] = useState(null)
  const [isRequestEdit, setIsRequestEdit] = useState(false)
  const [isApproved, setIsApproved] = useState(false)
  const [isHold, setIsHold] = useState(false)
  const [isRejected, setIsRejected] = useState(false)
  const [quickPresets, setQuickPresets] = useState("3 weeks")

  const [totalRecords, setTotalRecords] = useState(0);
  const [pendingRecords, setPendingRecords] = useState(0);
  const [highRiskCount, setHighRiskCount] = useState(0);
  const [locationStats, setLocationStats] = useState([]);
  const [departmentStats, setDepartmentStats] = useState([]);
  const [missingProofsStats, setMissingProofsStats] = useState([]);
  const [highRiskStats, setHighRiskStats] = useState([]);
  
  const selected = selectedEmployees.length;

  const dispatch = useDispatch()
  const tdsStore = useSelect("tds")

  const [isTabActive, setIsTabActive] = useState(1)
  const [tdsEmpList, setTdsEmpList] = useState([])
  const [filteredEmployees, setFilteredEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Format API data for display - UPDATED to match your API structure
  const formatEmployeeData = (apiData) => {
    if (!apiData || !Array.isArray(apiData)) return [];
    
    console.log("API Data received:", apiData); // Debug log
    
    return apiData.map((emp, index) => {
      // Try different possible field names for employee name
      const employeeName = 
        emp.staffName || 
        emp.employeeName || 
        emp.name || 
        emp.fullName || 
        `${emp.firstName || ''} ${emp.lastName || ''}`.trim() ||
        `Employee ${index + 1}`;
      
      // Extract initials for avatar
      const nameParts = employeeName.split(' ');
      const firstName = nameParts[0] || '';
      const lastName = nameParts[1] || '';
      const avatar = `${firstName[0] || ''}${lastName[0] || ''}`.toUpperCase() || 'EE';
      
      // Try different possible field names for employee ID
      const employeeId = 
        emp.employeeId || 
        emp.empId || 
        emp.staffId || 
        emp.employeeCode || 
        `JST${String(index).padStart(4, '0')}`;
      
      // Try different possible field names for PAN
      const panNumber = 
        emp.pan || 
        emp.panNumber || 
        emp.panCard || 
        emp.panCardNumber || 
        "PAN_NOT_SET";
      
      // Determine status - check multiple possible status fields
      let status = "New";
      const statusValue = 
        emp.tdsStatus || 
        emp.status || 
        emp.verificationStatus || 
        emp.currentStatus;
      
      if (statusValue === "approved" || statusValue === "Approved") status = "Ready";
      if (statusValue === "review" || statusValue === "Review" || statusValue === "under_review") status = "Review";
      if (statusValue === "issues" || statusValue === "Issues" || statusValue === "pending") status = "Issues";
      
      // Get missing proofs - check multiple possible field names
      const missingProofs = 
        emp.missingProofs || 
        emp.requiredProofs || 
        emp.pendingDocuments || 
        emp.proofsNeeded || 
        [];
      
      // Calculate net TDS - check multiple possible field names
      const netTds = 
        emp.netTds || 
        emp.tdsAmount || 
        emp.tdsDeduction || 
        emp.totalTds || 
        emp.netTdsAmount || 
        0;
      
      // Get financial year
      const financialYear = 
        emp.financialYear || 
        emp.fy || 
        emp.tdsYear || 
        "2023-24";
      
      // Get location/department
      const location = 
        emp.branch || 
        emp.location || 
        emp.officeLocation || 
        emp.branchName || 
        "Unknown";
      
      const department = 
        emp.department || 
        emp.departmentName || 
        emp.dept || 
        "Unknown";
      
      // Determine if high risk
      const isHighRisk = 
        emp.isHighRisk || 
        emp.highRisk || 
        (Array.isArray(missingProofs) && missingProofs.length > 2) || 
        status === "Issues";
      
      return {
        id: emp.staffId || emp.id || emp._id || `emp-${index}`,
        staffId: emp.staffId || emp.id || emp._id,
        name: employeeName,
        empId: employeeId,
        pan: panNumber,
        fy: financialYear,
        status: status,
        missingProofs: Array.isArray(missingProofs) ? missingProofs : [],
        netTds: Number(netTds) || 0,
        lastAction: getLastAction(status),
        lastActionTime: getLastActionTime(index),
        avatar: avatar,
        location: location,
        department: department,
        isHighRisk: isHighRisk,
        submittedDate: emp.submittedDate || emp.createdAt || emp.dateSubmitted || new Date().toISOString(),
        tdsAmount: emp.tdsAmount || netTds || 0,
        verified: emp.verified || emp.isVerified || false,
        // Include raw data for debugging
        rawData: emp
      };
    });
  };

  const getLastAction = (status) => {
    const actions = {
      "Review": "Under review",
      "Ready": "Verification complete",
      "New": "Form submitted",
      "Issues": "Issues flagged"
    };
    return actions[status] || "Status updated";
  };

  const getLastActionTime = (index) => {
    const times = [
      "2 hours ago",
      "1 day ago",
      "3 hours ago",
      "4 hours ago",
      "6 hours ago",
      "8 hours ago",
      "1 week ago",
      "2 weeks ago"
    ];
    return times[index % 8];
  };

  // Calculate statistics from employee data
  const calculateStats = (employees) => {
    if (!employees || employees.length === 0) return;
    
    // Total records
    setTotalRecords(employees.length);
    
    // Pending records (status not approved)
    const pending = employees.filter(emp => 
      !["Ready", "Approved"].includes(emp.status)
    ).length;
    setPendingRecords(pending);
    
    // High risk cases
    const highRisk = employees.filter(emp => 
      emp.status === "Issues" || emp.missingProofs.length > 2
    ).length;
    setHighRiskCount(highRisk);
    
    // Location statistics
    const locationCounts = employees.reduce((acc, emp) => {
      if (emp.location && emp.location !== "Unknown") {
        acc[emp.location] = (acc[emp.location] || 0) + 1;
      }
      return acc;
    }, {});
    
    const locationStatsArray = Object.entries(locationCounts).map(([name, count]) => ({
      name,
      count,
      selected: selectedLocations[name] || false
    }));
    setLocationStats(locationStatsArray);
    
    // Department statistics
    const deptCounts = employees.reduce((acc, emp) => {
      if (emp.department && emp.department !== "Unknown") {
        acc[emp.department] = (acc[emp.department] || 0) + 1;
      }
      return acc;
    }, {});
    
    const deptStatsArray = Object.entries(deptCounts).map(([name, count]) => ({
      name,
      count,
      selected: selectedDepartments[name] || false
    }));
    setDepartmentStats(deptStatsArray);
    
    // Missing proofs statistics
    const proofCounts = employees.reduce((acc, emp) => {
      if (Array.isArray(emp.missingProofs)) {
        emp.missingProofs.forEach(proof => {
          if (proof) {
            acc[proof] = (acc[proof] || 0) + 1;
          }
        });
      }
      return acc;
    }, {});
    
    const proofStatsArray = Object.entries(proofCounts).map(([name, count]) => ({
      name,
      count,
      color: getProofColor(name),
      selected: selectedMissingProofs[name] || false
    }));
    setMissingProofsStats(proofStatsArray);
    
    // High risk statistics
    const highRiskTypes = {
      "Math Mismatch": employees.filter(emp => 
        Array.isArray(emp.missingProofs) && 
        emp.missingProofs.some(p => p && p.includes("Math"))
      ).length,
      "High TDS Variance": employees.filter(emp => 
        emp.netTds > 15000
      ).length,
      "Overdue Submission": employees.filter(emp => {
        try {
          const submittedDate = new Date(emp.submittedDate);
          const daysDiff = (Date.now() - submittedDate.getTime()) / (1000 * 60 * 60 * 24);
          return daysDiff > 30;
        } catch {
          return false;
        }
      }).length
    };
    
    const highRiskArray = Object.entries(highRiskTypes).map(([name, count]) => ({
      name,
      count,
      color: getHighRiskColor(name),
      selected: selectedHighRisks[name] || false
    }));
    setHighRiskStats(highRiskArray);
  };

  const getProofColor = (proof) => {
    if (proof.includes("Landlord")) return "gageri-text";
    if (proof.includes("Receipt")) return "yellow-text-one";
    if (proof.includes("Insurance")) return "orange-text-one";
    if (proof.includes("80C") || proof.includes("HRA")) return "info-text";
    return "";
  };

  const getHighRiskColor = (risk) => {
    if (risk.includes("Math")) return "gageri-text";
    if (risk.includes("Variance")) return "orange-text-one";
    if (risk.includes("Overdue")) return "yellow-text-one";
    return "";
  };

  const getEmpRecordList = useCallback(() => {
    const formData = {
      path: getEmployeePayrollRecordsPath,
      data: {
        userId: user.user_id
      }
    }
    dispatch(getTdsEmpListData(formData))
  }, [dispatch, user.user_id])

  useEffect(() => {
    getEmpRecordList();
  }, [getEmpRecordList]);

  useEffect(() => {
    if (tdsStore.tdsEmpListSuccess) {
      setLoading(false);
      
      const formattedData = formatEmployeeData(tdsStore.tdsEmpListData);
      
      setTdsEmpList(formattedData);
      setFilteredEmployees(formattedData);
      calculateStats(formattedData);
      
      if (formattedData.length > 0) {
        setStaffId(formattedData[0].staffId);
      }
      
      dispatch(initTdsEmpList());
    } else if (tdsStore.tdsEmpListError) {
      setLoading(false);
      setError("Failed to fetch employee data from server");
    } else if (tdsStore.tdsEmpListLoading) {
      setLoading(true);
    }
  }, [tdsStore, dispatch]);

  // Main filter function - UPDATED to include all filters
  const applyFilters = () => {
    if (!tdsEmpList.length) return;
    
    let filtered = [...tdsEmpList];
    
    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(emp => 
        emp.name.toLowerCase().includes(query) ||
        emp.empId.toLowerCase().includes(query) ||
        emp.pan.toLowerCase().includes(query)
      );
    }
    
    // Apply status filters
    const statusFilters = [];
    if (filters.status.submitted) statusFilters.push("New", "Review");
    if (filters.status.underReview) statusFilters.push("Review");
    if (filters.status.needProof) {
      filtered = filtered.filter(emp => emp.missingProofs.length > 0);
    }
    if (filters.status.approved) statusFilters.push("Ready");
    
    if (statusFilters.length > 0) {
      filtered = filtered.filter(emp => statusFilters.includes(emp.status));
    }
    
    // Apply location filters
    const selectedLocationNames = Object.keys(selectedLocations).filter(key => selectedLocations[key]);
    if (selectedLocationNames.length > 0) {
      filtered = filtered.filter(emp => selectedLocationNames.includes(emp.location));
    }
    
    // Apply department filters
    const selectedDepartmentNames = Object.keys(selectedDepartments).filter(key => selectedDepartments[key]);
    if (selectedDepartmentNames.length > 0) {
      filtered = filtered.filter(emp => selectedDepartmentNames.includes(emp.department));
    }
    
    // Apply missing proofs filters
    const selectedProofNames = Object.keys(selectedMissingProofs).filter(key => selectedMissingProofs[key]);
    if (selectedProofNames.length > 0) {
      filtered = filtered.filter(emp => 
        Array.isArray(emp.missingProofs) && 
        emp.missingProofs.some(proof => selectedProofNames.includes(proof))
      );
    }
    
    // Apply high risk filters
    const selectedRiskNames = Object.keys(selectedHighRisks).filter(key => selectedHighRisks[key]);
    if (selectedRiskNames.length > 0) {
      filtered = filtered.filter(emp => {
        if (selectedRiskNames.includes("Math Mismatch")) {
          return Array.isArray(emp.missingProofs) && emp.missingProofs.some(p => p && p.includes("Math"));
        }
        if (selectedRiskNames.includes("High TDS Variance")) {
          return emp.netTds > 15000;
        }
        if (selectedRiskNames.includes("Overdue Submission")) {
          try {
            const submittedDate = new Date(emp.submittedDate);
            const daysDiff = (Date.now() - submittedDate.getTime()) / (1000 * 60 * 60 * 24);
            return daysDiff > 30;
          } catch {
            return false;
          }
        }
        return false;
      });
    }
    
    // Apply financial year filter
    if (filters.financialYear && filters.financialYear !== "2023-24") {
      filtered = filtered.filter(emp => emp.fy === filters.financialYear);
    }
    
    setFilteredEmployees(filtered);
  };

  // Update filtered employees when filters change
  useEffect(() => {
    applyFilters();
  }, [searchQuery, filters, selectedLocations, selectedDepartments, selectedMissingProofs, selectedHighRisks, tdsEmpList]);

  // Handle status filter changes
  const handleStatusFilterChange = (filterName, checked) => {
    setFilters(prev => ({
      ...prev,
      status: {
        ...prev.status,
        [filterName]: checked
      }
    }));
  };

  // Handle location filter changes
  const handleLocationFilterChange = (locationName, checked) => {
    setSelectedLocations(prev => ({
      ...prev,
      [locationName]: checked
    }));
  };

  // Handle department filter changes
  const handleDepartmentFilterChange = (deptName, checked) => {
    setSelectedDepartments(prev => ({
      ...prev,
      [deptName]: checked
    }));
  };

  // Handle missing proofs filter changes
  const handleMissingProofsFilterChange = (proofName, checked) => {
    setSelectedMissingProofs(prev => ({
      ...prev,
      [proofName]: checked
    }));
  };

  // Handle high risk filter changes
  const handleHighRiskFilterChange = (riskName, checked) => {
    setSelectedHighRisks(prev => ({
      ...prev,
      [riskName]: checked
    }));
  };

  // Handle financial year change
  const handleFinancialYearChange = (value) => {
    setFilters(prev => ({
      ...prev,
      financialYear: value
    }));
  };

  const handleSelectAll = () => {
    if (selectedEmployees.length === filteredEmployees.length) {
      setSelectedEmployees([]);
    } else {
      setSelectedEmployees(filteredEmployees.map((emp) => emp.id));
    }
  };

  const handleSelectEmployee = (id) => {
    setSelectedEmployees((prev) =>
      prev.includes(id) ? prev.filter((empId) => empId !== id) : [...prev, id]
    );
  };

  const calculateNetTds = () => {
    return filteredEmployees
      .filter((emp) => selectedEmployees.includes(emp.id))
      .reduce((sum, emp) => sum + (emp.netTds || 0), 0);
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case "Review":
        return "badge-review";
      case "Ready":
        return "badge-ready";
      case "New":
        return "badge-new";
      case "Issues":
        return "badge-issues";
      default:
        return "";
    }
  };

  const getProofBadgeClass = (proof) => {
    if (proof.includes("Landlord") || proof.includes("Math")) {
      return "badge-landlord";
    }
    if (proof.includes("Receipts")) {
      return "badge-receipts";
    }
    if (proof.includes("Insurance")) {
      return "badge-insurance";
    }
    if (proof.includes("HRA")) {
      return "badge-hra";
    }
    if (proof.includes("80C")) {
      return "badge-80c";
    }
    return "badge-default";
  };

  const handleApplyFilters = () => {
    // Filters are already applied in useEffect
    console.log("Filters applied:", {
      status: filters.status,
      locations: selectedLocations,
      departments: selectedDepartments,
      missingProofs: selectedMissingProofs,
      highRisks: selectedHighRisks,
      financialYear: filters.financialYear
    });
  };

  const handleClearFilters = () => {
    setSearchQuery("");
    setFilters({
      status: {
        submitted: true,
        underReview: true,
        needProof: false,
        approved: false,
      },
      location: {},
      department: {},
      missingProofs: {},
      highRisk: {},
      financialYear: "2023-24"
    });
    setSelectedLocations({});
    setSelectedDepartments({});
    setSelectedMissingProofs({});
    setSelectedHighRisks({});
    setSelectedEmployees([]);
  };

  // Debug function to see raw data
  const debugEmployeeData = () => {
    if (tdsEmpList.length > 0) {
      console.log("First employee raw data:", tdsEmpList[0].rawData);
    }
  };

  // --------------------------------
  const closeApproveDialog = () => {
    setIsApproved(false)
  }
  // --------------------------------
  const closeRequestEditDialog = () => {
    setIsRequestEdit(false)
  }
  const submitRequestEditForm = () => { }
  // --------------------------------
  const closeHoldDialog = () => {
    setIsHold(false)
  }
  const submitHoldForm = () => { }
  // --------------------------------
  const closeRejectDialog = () => {
    setIsRejected(false)
  }
  const submitRejectForm = () => { }

  // Calculate action counts
  const actionCounts = {
    approve: selectedEmployees.filter(id => {
      const emp = filteredEmployees.find(e => e.id === id);
      return emp && emp.status === "Ready";
    }).length,
    edit: selectedEmployees.filter(id => {
      const emp = filteredEmployees.find(e => e.id === id);
      return emp && emp.status === "Review";
    }).length,
    hold: selectedEmployees.filter(id => {
      const emp = filteredEmployees.find(e => e.id === id);
      return emp && emp.status === "Issues";
    }).length,
  };

  if (loading) {
    return (
      <div className="employee-management">
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3">Loading employee data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="employee-management">
        <div className="alert alert-danger m-3" role="alert">
          {error}
        </div>
      </div>
    );
  }

  if (!tdsEmpList.length) {
    return (
      <div className="employee-management">
        <div className="text-center py-5">
          <p className="text-muted">No TDS employee data available.</p>
          <Button onClick={getEmpRecordList} className="mt-3">
            Retry Loading Data
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="employee-management">
      <Row className="">
        {/* Sidebar */}
        <Col lg={3} xl={3} className="sidebar-col">
          <div className="sidebar">
            {/* Search */}
            <div className="mb-4">
              <InputGroup>
                <InputGroup.Text className="search-icon">
                  <FaSearch />
                </InputGroup.Text>
                <Form.Control
                  type="text"
                  placeholder="Search employees..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="search-input"
                />
              </InputGroup>
            </div>

            {/* Stats */}
            <Row className="g-3 mb-4">
              <Col xs={6}>
                <div className="stat-card">
                  <div className="stat-number">{totalRecords}</div>
                  <div className="stat-label">Total Records</div>
                </div>
              </Col>
              <Col xs={6}>
                <div className="stat-card">
                  <div className="stat-number stat-selected">
                    {selected}
                  </div>
                  <div className="stat-label">Selected</div>
                </div>
              </Col>
              <Col xs={6}>
                <div className="stat-card">
                  <div className="stat-number stat-pending">{pendingRecords}</div>
                  <div className="stat-label">Pending</div>
                </div>
              </Col>
              <Col xs={6}>
                <div className="stat-card">
                  <div className="stat-number stat-high-risk">{highRiskCount}</div>
                  <div className="stat-label">High Risk</div>
                </div>
              </Col>
            </Row>

            {/* Filters */}
            <div className="filters-section">
              <h6 className="filter-title">Filters</h6>

              <div className="mb-3">
                <div className="filter-category-label">Status</div>
                <div className="filter-options">
                  <div className="filter-item">
                    <div className="d-flex align-items-center">
                      <Form.Check
                        type="checkbox"
                        checked={filters.status.submitted}
                        onChange={(e) => handleStatusFilterChange("submitted", e.target.checked)}
                      />
                      <span className="filter-name">Submitted</span>
                    </div>
                    <span className="filter-count">
                      {tdsEmpList.filter(emp => ["New", "Review"].includes(emp.status)).length}
                    </span>
                  </div>
                  <div className="filter-item">
                    <div className="d-flex align-items-center">
                      <Form.Check
                        type="checkbox"
                        checked={filters.status.underReview}
                        onChange={(e) => handleStatusFilterChange("underReview", e.target.checked)}
                      />
                      <span className="filter-name">Under Review</span>
                    </div>
                    <span className="filter-count">
                      {tdsEmpList.filter(emp => emp.status === "Review").length}
                    </span>
                  </div>
                  <div className="filter-item">
                    <div className="d-flex align-items-center">
                      <Form.Check
                        type="checkbox"
                        checked={filters.status.needProof}
                        onChange={(e) => handleStatusFilterChange("needProof", e.target.checked)}
                      />
                      <span className="filter-name">Need Proof</span>
                    </div>
                    <span className="filter-count">
                      {tdsEmpList.filter(emp => emp.missingProofs.length > 0).length}
                    </span>
                  </div>
                  <div className="filter-item">
                    <div className="d-flex align-items-center">
                      <Form.Check
                        type="checkbox"
                        checked={filters.status.approved}
                        onChange={(e) => handleStatusFilterChange("approved", e.target.checked)}
                      />
                      <span className="filter-name">Approved</span>
                    </div>
                    <span className="filter-count">
                      {tdsEmpList.filter(emp => emp.status === "Ready").length}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mb-3">
                <div className="filter-category-label">Financial Year</div>
                <Form.Select 
                  className="custom-select"
                  value={filters.financialYear}
                  onChange={(e) => handleFinancialYearChange(e.target.value)}
                >
                  <option value="2023-24">FY 2023-24</option>
                  <option value="2022-23">FY 2022-23</option>
                  <option value="2021-22">FY 2021-22</option>
                </Form.Select>
              </div>

              {locationStats.length > 0 && (
                <div className="mb-3">
                  <div className="filter-category-label">Location</div>
                  <div className="filter-options">
                    {locationStats.map((location) => (
                      <div className="filter-item" key={location.name}>
                        <div className="d-flex align-items-center">
                          <Form.Check 
                            type="checkbox"
                            checked={selectedLocations[location.name] || false}
                            onChange={(e) => handleLocationFilterChange(location.name, e.target.checked)}
                          />
                          <span className="filter-name">{location.name}</span>
                        </div>
                        <span className="filter-count">{location.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {departmentStats.length > 0 && (
                <div className="mb-3">
                  <div className="filter-category-label">Department</div>
                  <div className="filter-options">
                    {departmentStats.map((dept) => (
                      <div className="filter-item" key={dept.name}>
                        <div className="d-flex align-items-center">
                          <Form.Check 
                            type="checkbox"
                            checked={selectedDepartments[dept.name] || false}
                            onChange={(e) => handleDepartmentFilterChange(dept.name, e.target.checked)}
                          />
                          <span className="filter-name">{dept.name}</span>
                        </div>
                        <span className="filter-count">{dept.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {missingProofsStats.length > 0 && (
                <div className="mb-3">
                  <div className="filter-category-label">Missing Proofs</div>
                  <div className="filter-options">
                    {missingProofsStats.map((proof) => (
                      <div className="filter-item" key={proof.name}>
                        <div className="d-flex align-items-center">
                          <Form.Check 
                            type="checkbox"
                            checked={selectedMissingProofs[proof.name] || false}
                            onChange={(e) => handleMissingProofsFilterChange(proof.name, e.target.checked)}
                          />
                          <span className={`filter-name ${proof.color}`}>{proof.name}</span>
                        </div>
                        <span className="filter-count">{proof.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {highRiskStats.length > 0 && (
                <div className="mb-3">
                  <div className="filter-category-label">High Risk Cases</div>
                  <div className="filter-options">
                    {highRiskStats.map((risk) => (
                      <div className="filter-item" key={risk.name}>
                        <div className="d-flex align-items-center">
                          <Form.Check 
                            type="checkbox"
                            checked={selectedHighRisks[risk.name] || false}
                            onChange={(e) => handleHighRiskFilterChange(risk.name, e.target.checked)}
                          />
                          <span className={`filter-name ${risk.color}`}>{risk.name}</span>
                        </div>
                        <span className="filter-count">{risk.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            {/* Apply/Clear Filters */}
            <div className="filter-actions">
              <Button className="btn-apply w-100 mb-2" onClick={handleApplyFilters}>
                Apply Filters
              </Button>
              <Button className="btn-clear w-100" onClick={handleClearFilters}>
                <FaTimes className="me-2" />
                Clear All
              </Button>
            </div>
          </div>
        </Col>

        {/* Main Content */}
        <Col lg={9} xl={9} className="overflow-x-scroll">
          <div className="main-content">
            {/* Action Bar */}
            <div className="action-bar">
              <div className="d-flex align-items-center">
                <Form.Check
                  type="checkbox"
                  checked={selectedEmployees.length === filteredEmployees.length && filteredEmployees.length > 0}
                  onChange={handleSelectAll}
                  className="me-2"
                />
                <span className="select-text">
                  Select All · {selectedEmployees.length} of {filteredEmployees.length} selected
                </span>
              </div>
              <div className="d-flex gap-2 flex-wrap">
                <Button className="btn-approve" onClick={() => setIsApproved(true)}>
                  <FaCheck className="me-2" />
                  Approve All
                </Button>
                <Button className="btn-edit" onClick={() => setIsRequestEdit(true)}>
                  <FaEdit className="me-2" />
                  Request Edit
                </Button>
                <Button className="btn-hold" onClick={() => setIsHold(true)}>
                  <FaPause className="me-2" />
                  Put On Hold
                </Button>
                <Button className="btn-reject" onClick={() => setIsRejected(true)}>
                  <FaTimes className="me-2" />
                  Reject
                </Button>
                <Button className="btn-export">
                  <FaDownload className="me-2" />
                  Export Selected
                </Button>
              </div>
            </div>

            {/* Table */}
            <div className="table-container">
              <table className="employee-table">
                <thead>
                  <tr>
                    <th className="th-checkbox">
                      <Form.Check
                        type="checkbox"
                        checked={selectedEmployees.length === filteredEmployees.length && filteredEmployees.length > 0}
                        onChange={handleSelectAll}
                      />
                    </th>
                    <th style={{ width: "300px" }}>Employee Name</th>
                    <th style={{ width: "100px" }}>PAN</th>
                    <th style={{ width: "90px" }}>FY</th>
                    <th style={{ width: "100px" }}>Status</th>
                    <th style={{ width: "250px" }}>Missing Proofs</th>
                    <th style={{ width: "100px" }}>Net TDS</th>
                    <th style={{ width: "200px" }}>Last Action</th>
                    <th style={{ width: "50px" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentData.map((employee) => (
                    <tr key={employee.id} className="table-row">
                      <td>
                        <Form.Check
                          type="checkbox"
                          checked={selectedEmployees.includes(employee.id)}
                          onChange={() => handleSelectEmployee(employee.id)}
                        />
                      </td>
                      <td>
                        <div className="d-flex align-items-center gap-3">
                          <div className="employee-avatar">{employee.avatar}</div>
                          <div>
                            <div className="employee-name">{employee.name}</div>
                            <div className="employee-id">{employee.empId}</div>
                          </div>
                        </div>
                      </td>
                      <td className="td-text">{employee.pan}</td>
                      <td className="td-text">{employee.fy}</td>
                      <td>
                        <div className={`status-badge ${getStatusBadgeClass(employee.status)}`}>
                          {employee.status}
                        </div>
                      </td>
                      <td>
                        {employee.missingProofs.length > 0 ? (
                          <div className="d-flex flex-wrap gap-1">
                            {employee.missingProofs.map((proof, idx) => (
                              <div
                                key={idx}
                                className={`proof-badge ${getProofBadgeClass(proof)}`}
                              >
                                {proof}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <span className="text-muted-custom">None</span>
                        )}
                      </td>
                      <td className="td-tds">₹{employee.netTds.toLocaleString()}</td>
                      <td>
                        <div>
                          <div className="last-action">{employee.lastAction}</div>
                          <div className="last-action-time">{employee.lastActionTime}</div>
                        </div>
                      </td>
                      <td>
                        <Button variant="link" className="btn-icon">
                          <FaEye />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredEmployees.length > 0 ? (
                <Pagination
                  data={filteredEmployees}
                  setCurrentData={setCurrentData}
                  className={"bottom-pagination-absolute"}
                  action={null}
                />
              ) : (
                <div className="text-center py-4">
                  <p className="text-muted">No employees found matching your criteria.</p>
                </div>
              )}
            </div>

            {/* Summary Bar */}
            <div className="summary-bar mt-3">
              <div className="d-flex align-items-center gap-4">
                <div>
                  <span className="summary-text">
                    {selectedEmployees.length} employees selected
                  </span>
                </div>
                <div>
                  <span className="summary-text">Net TDS Impact: </span>
                  <span className="summary-amount">
                    ₹{calculateNetTds().toLocaleString()}
                  </span>
                </div>
              </div>
              <div className="summary-text">
                Actions to apply:{" "}
                <span className="summary-approve">Approve ({actionCounts.approve})</span>,{" "}
                <span className="summary-edit">Request Edit ({actionCounts.edit})</span>,{" "}
                <span className="summary-hold">Hold ({actionCounts.hold})</span>
              </div>
            </div>
          </div>
        </Col>
      </Row>

      <TdsDialoge
        staffId={staffId}
        isApproved={isApproved}
        closeApproveDialog={closeApproveDialog}
        isRequestEdit={isRequestEdit}
        closeRequestEditDialog={closeRequestEditDialog}
        submitRequestEditForm={submitRequestEditForm}
        quickPresets={quickPresets}
        setQuickPresets={setQuickPresets}
        isHold={isHold}
        closeHoldDialog={closeHoldDialog}
        submitHoldForm={submitHoldForm}
        isRejected={isRejected}
        closeRejectDialog={closeRejectDialog}
        submitRejectForm={submitRejectForm}
      />
    </div>
  );
};

export default EmployeeManagement;