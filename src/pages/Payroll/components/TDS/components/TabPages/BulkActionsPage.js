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

const mockEmployees = [
  {
    id: "1",
    name: "Rajesh Kumar",
    empId: "EMP001",
    pan: "ABCDE1234F",
    fy: "2023-24",
    status: "Review",
    missingProofs: ["Landlord PAN", "Receipts"],
    netTds: 7670,
    lastAction: "Status updated",
    lastActionTime: "2 hours ago",
    avatar: "RK",
  },
  {
    id: "2",
    name: "Priya Sharma",
    empId: "EMP002",
    pan: "FGHIJ5678K",
    fy: "2023-24",
    status: "Ready",
    missingProofs: [],
    netTds: 5240,
    lastAction: "Form submitted",
    lastActionTime: "1 day ago",
    avatar: "PS",
  },
  {
    id: "3",
    name: "Amit Patel",
    empId: "EMP003",
    pan: "LMNOP9012Q",
    fy: "2023-24",
    status: "Issues",
    missingProofs: ["Math Error", "80C Proof"],
    netTds: 12450,
    lastAction: "Issues flagged",
    lastActionTime: "3 hours ago",
    avatar: "AP",
  },
  {
    id: "4",
    name: "Sneha Reddy",
    empId: "EMP004",
    pan: "RSTUV3456W",
    fy: "2023-24",
    status: "New",
    missingProofs: ["HRA Receipts"],
    netTds: 6890,
    lastAction: "Form submitted",
    lastActionTime: "4 hours ago",
    avatar: "SR",
  },
  {
    id: "5",
    name: "Vikram Singh",
    empId: "EMP005",
    pan: "WXYZAB789C",
    fy: "2023-24",
    status: "Review",
    missingProofs: ["Insurance Cert"],
    netTds: 9120,
    lastAction: "Under review",
    lastActionTime: "6 hours ago",
    avatar: "VS",
  },
  {
    id: "6",
    name: "Kavya Nair",
    empId: "EMP006",
    pan: "DEFGH1234I",
    fy: "2023-24",
    status: "Ready",
    missingProofs: [],
    netTds: 8340,
    lastAction: "Verification complete",
    lastActionTime: "8 hours ago",
    avatar: "KN",
  },
  {
    id: "7",
    name: "Kavya Nair",
    empId: "EMP006",
    pan: "DEFGH1234I",
    fy: "2023-24",
    status: "Ready",
    missingProofs: [],
    netTds: 8340,
    lastAction: "Verification complete",
    lastActionTime: "8 hours ago",
    avatar: "KN",
  },
  {
    id: "8",
    name: "Kavya Nair",
    empId: "EMP006",
    pan: "DEFGH1234I",
    fy: "2023-24",
    status: "Ready",
    missingProofs: [],
    netTds: 8340,
    lastAction: "Verification complete",
    lastActionTime: "8 hours ago",
    avatar: "KN",
  },
  {
    id: "9",
    name: "Kavya Nair",
    empId: "EMP006",
    pan: "DEFGH1234I",
    fy: "2023-24",
    status: "Ready",
    missingProofs: [],
    netTds: 8340,
    lastAction: "Verification complete",
    lastActionTime: "8 hours ago",
    avatar: "KN",
  },
  {
    id: "10",
    name: "Kavya Nair",
    empId: "EMP006",
    pan: "DEFGH1234I",
    fy: "2023-24",
    status: "Ready",
    missingProofs: [],
    netTds: 8340,
    lastAction: "Verification complete",
    lastActionTime: "8 hours ago",
    avatar: "KN",
  },
  {
    id: "11",
    name: "Kavya Nair",
    empId: "EMP006",
    pan: "DEFGH1234I",
    fy: "2023-24",
    status: "Ready",
    missingProofs: [],
    netTds: 8340,
    lastAction: "Verification complete",
    lastActionTime: "8 hours ago",
    avatar: "KN",
  },
  {
    id: "12",
    name: "Kavya Nair",
    empId: "EMP006",
    pan: "DEFGH1234I",
    fy: "2023-24",
    status: "Ready",
    missingProofs: [],
    netTds: 8340,
    lastAction: "Verification complete",
    lastActionTime: "8 hours ago",
    avatar: "KN",
  },
  {
    id: "13",
    name: "Kavya Nair",
    empId: "EMP006",
    pan: "DEFGH1234I",
    fy: "2023-24",
    status: "Ready",
    missingProofs: [],
    netTds: 8340,
    lastAction: "Verification complete",
    lastActionTime: "8 hours ago",
    avatar: "KN",
  },
  {
    id: "14",
    name: "Kavya Nair",
    empId: "EMP006",
    pan: "DEFGH1234I",
    fy: "2023-24",
    status: "Ready",
    missingProofs: [],
    netTds: 8340,
    lastAction: "Verification complete",
    lastActionTime: "8 hours ago",
    avatar: "KN",
  },
];

const EmployeeManagement = () => {
  useEffect(() => {
    localStorage.removeItem("tdsUser")
  }, [])

  const [selectedEmployees, setSelectedEmployees] = useState([]);
  const [mockFilterData, setMockFilterData] = useState([]);
  const [currentData, setCurrentData] = useState([])
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState({
    submitted: true,
    underReview: true,
    needProof: false,
    approved: false,
  });
  const user = JSON.parse(localStorage.getItem("user_data")) || {}
  const [staffId, setStaffId] = useState(null)
  const [isRequestEdit, setIsRequestEdit] = useState(false)
  const [isApproved, setIsApproved] = useState(false)
  const [isHold, setIsHold] = useState(false)
  const [isRejected, setIsRejected] = useState(false)
  const [quickPresets, setQuickPresets] = useState("3 weeks")

  const totalRecords = 247;
  const pending = 89;
  const selected = selectedEmployees.length;
  const highRisk = 23;

  useEffect(() => {
    setMockFilterData(mockEmployees)
  }, [])

  const dispatch = useDispatch()
  const tdsStore = useSelect("tds")

  const [isTabActive, setIsTabActive] = useState(1)
  const [tdsEmpList, setTdsEmpList] = useState([])

  const getEmpRecordList = useCallback(() => {
    const formData = {
      path: getEmployeePayrollRecordsPath,
      data: {
        userId: user.user_id
      }
    }
    dispatch(getTdsEmpListData(formData))
  }, [])

  useEffect(() => {
    if (tdsStore.tdsEmpListData === null) {
      getEmpRecordList()
    } else {
      setTdsEmpList(tdsStore.tdsEmpListData)
      setStaffId(tdsStore.tdsEmpListData[0].staffId)
    }
  }, [])

  useEffect(() => {
    if (tdsStore.tdsEmpListSuccess) {
      setTdsEmpList(tdsStore.tdsEmpListData)
      if (tdsStore.tdsEmpListData) {
        setStaffId(tdsStore.tdsEmpListData[0].staffId)
      }

      dispatch(initTdsEmpList())
    }
  }, [tdsStore])

  const handleSelectAll = () => {
    if (selectedEmployees.length === mockEmployees.length) {
      setSelectedEmployees([]);
    } else {
      setSelectedEmployees(mockEmployees.map((emp) => emp.id));
    }
  };

  const handleSelectEmployee = (id) => {
    setSelectedEmployees((prev) =>
      prev.includes(id) ? prev.filter((empId) => empId !== id) : [...prev, id]
    );
  };

  const calculateNetTds = () => {
    return mockEmployees
      .filter((emp) => selectedEmployees.includes(emp.id))
      .reduce((sum, emp) => sum + emp.netTds, 0);
  };

  const getStatusBadgeClass = (status) => {
    console.log(status)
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
                  <div className="stat-number stat-pending">{pending}</div>
                  <div className="stat-label">Pending</div>
                </div>
              </Col>
              <Col xs={6}>
                <div className="stat-card">
                  <div className="stat-number stat-high-risk">{highRisk}</div>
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
                        checked={filters.submitted}
                        onChange={(e) =>
                          setFilters((prev) => ({ ...prev, submitted: e.target.checked }))
                        }
                      />
                      <span className="filter-name">Submitted</span>
                    </div>
                    <span className="filter-count">34</span>
                  </div>
                  <div className="filter-item">
                    <div className="d-flex align-items-center">
                      <Form.Check
                        type="checkbox"
                        checked={filters.underReview}
                        onChange={(e) =>
                          setFilters((prev) => ({ ...prev, underReview: e.target.checked }))
                        }
                      />
                      <span className="filter-name">Under Review</span>
                    </div>
                    <span className="filter-count">28</span>
                  </div>
                  <div className="filter-item">
                    <div className="d-flex align-items-center">
                      <Form.Check
                        type="checkbox"
                        checked={filters.needProof}
                        onChange={(e) =>
                          setFilters((prev) => ({ ...prev, needProof: e.target.checked }))
                        }
                      />
                      <span className="filter-name">Need Proof</span>
                    </div>
                    <span className="filter-count">47</span>
                  </div>
                  <div className="filter-item">
                    <div className="d-flex align-items-center">
                      <Form.Check
                        type="checkbox"
                        checked={filters.approved}
                        onChange={(e) =>
                          setFilters((prev) => ({ ...prev, approved: e.target.checked }))
                        }
                      />
                      <span className="filter-name">Approved</span>
                    </div>
                    <span className="filter-count">158</span>
                  </div>
                </div>
              </div>

              <div className="mb-3">
                <div className="filter-category-label">Financial Year</div>
                <Form.Select className="custom-select">
                  <option value="2023-24">FY 2023-24</option>
                  <option value="2022-23">FY 2022-23</option>
                  <option value="2021-22">FY 2021-22</option>
                </Form.Select>
              </div>

              <div className="mb-3">
                <div className="filter-category-label">Location</div>
                <div className="filter-options">
                  {[
                    { name: "Mumbai", count: 78 },
                    { name: "Delhi", count: 65 },
                    { name: "Bangalore", count: 54 },
                    { name: "Pune", count: 50 },
                  ].map((location) => (
                    <div className="filter-item" key={location.name}>
                      <div className="d-flex align-items-center">
                        <Form.Check type="checkbox" />
                        <span className="filter-name">{location.name}</span>
                      </div>
                      <span className="filter-count">{location.count}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mb-3">
                <div className="filter-category-label">Department</div>
                <div className="filter-options">
                  {[
                    { name: "Engineering", count: 98 },
                    { name: "Sales", count: 67 },
                    { name: "Marketing", count: 45 },
                    { name: "HR", count: 37 },
                  ].map((dept) => (
                    <div className="filter-item" key={dept.name}>
                      <div className="d-flex align-items-center">
                        <Form.Check type="checkbox" />
                        <span className="filter-name">{dept.name}</span>
                      </div>
                      <span className="filter-count">{dept.count}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mb-3">
                <div className="filter-category-label">Missing Proofs</div>
                <div className="filter-options">
                  {[
                    { name: "Landlord PAN", count: 12, color: "gageri-text" },
                    { name: "Rent Receipts", count: 18, color: "yellow-text-one" },
                    { name: "Insurance Cert", count: 8, color: "orange-text-one" },
                    { name: "80C Proofs", count: 15, color: "info-text " },
                  ].map((proof) => (
                    <div className="filter-item" key={proof.name}>
                      <div className="d-flex align-items-center">
                        <Form.Check type="checkbox" />
                        <span className={`filter-name ${proof.color}`}>{proof.name}</span>
                      </div>
                      <span className="filter-count">{proof.count}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mb-3">
                <div className="filter-category-label">High Risk Cases</div>
                <div className="filter-options">
                  {[
                    { name: "Math Mismatch", count: 7, color: "gageri-text" },
                    { name: "High TDS Variance", count: 9, color: "orange-text-one" },
                    { name: "Overdue Submission", count: 11, color: "yellow-text-one" },
                  ].map((risk) => (
                    <div className="filter-item" key={risk.name}>
                      <div className="d-flex align-items-center">
                        <Form.Check type="checkbox" />
                        <span className={`filter-name ${risk.color}`}>{risk.name}</span>
                      </div>
                      <span className="filter-count">{risk.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            {/* Apply/Clear Filters */}
            <div className="filter-actions">
              <Button className="btn-apply w-100 mb-2">Apply Filters</Button>
              <Button className="btn-clear w-100">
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
                  checked={selectedEmployees.length === mockEmployees.length}
                  onChange={handleSelectAll}
                  className="me-2"
                />
                <span className="select-text">
                  Select All · {selectedEmployees.length} of {selectedEmployees.length} selected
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
                        checked={selectedEmployees.length === mockEmployees.length}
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

              {
                mockFilterData.length > 0 ? <Pagination
                  data={mockFilterData}
                  setCurrentData={setCurrentData}
                  className={"bottom-pagination-absolute"}
                  action={null}
                /> : null
              }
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
                <span className="summary-approve">Approve (15)</span>,{" "}
                <span className="summary-edit">Request Edit (8)</span>,{" "}
                <span className="summary-hold">Hold (2)</span>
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
