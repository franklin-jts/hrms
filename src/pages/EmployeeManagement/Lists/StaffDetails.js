import { useMemo, useEffect, useState, useCallback, useRef } from "react";
import { useGlobalToast } from'../../../stopOldToastGlobally.js';
import { toast } from "react-toastify";
import { Form, Spinner, Row, Col, Card, Badge } from "react-bootstrap";
import Button from "@mui/material/Button";
import debounce from "lodash/debounce";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import { FiDownload } from "react-icons/fi";

import {
  Briefcase,
  Phone,
  IdCard,
  UserLarge,
  TriangleExclamation,
  PencilLine,
  CircleInfo,
} from "../../../components/icons/Icons.js";
import BasicJob from "./component/basicJob.js";
import Contact from "./component/Contact.js";
import GovernmentIds from "./component/governmentIds.js";
import Personal from "./component/Personal.js";
import Emergency from "./component/Emergency.js";
import { MdClear } from "react-icons/md";
import { Accordion, OverlayTrigger, Tooltip } from "react-bootstrap";
import Widgets from "../../../components/Widgets";
import TableSkeleton from "../../../components/table/TableSkeleton.js";
import Pagination from "../../../components/pagination/pagination.js";
import CustomTab from "../../../components/Tabs/CustomTab.js";
import {
  downloadCSV,
  getEmployeeFormattedData,
  getCurrentDate,
  getInitials,
  getInitialColor,
  generateSNoOnj,
} from "../../../services/commonServices";
import {
  commonSaveData,
  commonGetData,
  initState,
  initCommonState,
} from "../../../redux/slices/commonSlice";
import {
  getEmployeeStaffListPath,
  deactivateEmployeePath,
} from "../../../services/config";
import { Link, useNavigate } from "react-router-dom";
import { Switch } from "@mui/material";

import jsPDF from "jspdf";
import * as XLSX from "xlsx";

// ============================================================
// REQUIRED HEADERS (matching the document exactly)
// ============================================================
const DOWNLOAD_HEADERS = [
  // Basic Details
  "Sl No",
  "Employee ID",
  "Employee Name",
  "Gender",
  "DOB",
  "Age",
  // Employment Details
  "Employment Type",
  "Department",
  "Designation",
  "Reporting Manager",
  "Date of Joining",
  "Confirmation Date",
  "Employment Status",
  // Contact Details
  "Mobile Number",
  "Alternate Mobile Number",
  "Personal Email ID",
  "Official Email ID",
  "Current Address",
  "Permanent Address",
  "City",
  "State",
  "Pincode",
  // Identification & KYC Details
  "Aadhaar Number",
  "PAN Number",
  "UAN Number",
  "ESI Number",
  "Driving License Number (if applicable)",
  // Payroll & Statutory Mapping
  "Salary Structure Name",
  "Payroll Cycle",
  "Wage Type",
  "Net Salary",
  "Gross Salary",
  "CTC",
  "PF Applicable (Yes/No)",
  "ESI Applicable (Yes/No)",
  "LWF Applicable (Yes/No)",
  "TDS Applicable (Yes/No)",
  // Bank Details
  "Bank Name",
  "Account Holder Name",
  "Bank Account Number",
  "Bank Branch",
  // Work Location & Tracking
  "Work Location",
  "Branch",
];

// ============================================================
// Map raw employee API data → flat object with above headers
// ============================================================
const mapEmployeeToDownloadRow = (item, index) => ({
  "Sl No":                              index + 1,
  "Employee ID":                        item.employee_id || "-",
  "Employee Name":                      item.full_name || "-",
  "Gender":                             item.gender || "-",
  "DOB":                                item.date_of_birth || "-",
  "Age":                                item.age || "-",
  "Employment Type":                    item.employment_type || "-",
  "Department":                         item.departmentName || "-",
  "Designation":                        item.job_title || "-",
  "Reporting Manager":                  item.reporting_manager || "-",
  "Date of Joining":                    item.date_of_join || "-",
  "Confirmation Date":                  item.confirmation_date || "-",
  "Employment Status":                  item.status === "1" ? "Active" : "Inactive",
  "Mobile Number":                      item.mobile_number || "-",
  "Alternate Mobile Number":            item.alternate_mobile || "-",
  "Personal Email ID":                  item.personal_email || "-",
  "Official Email ID":                  item.official_email || "-",
  "Current Address":                    item.current_address || "-",
  "Permanent Address":                  item.permanent_address || "-",
  "City":                               item.city || "-",
  "State":                              item.state || "-",
  "Pincode":                            item.pincode || "-",
  "Aadhaar Number":                     item.aadhar_number || "-",
  "PAN Number":                         item.pan_number || "-",
  "UAN Number":                         item.uan_number || "-",
  "ESI Number":                         item.esi_number || "-",
  "Driving License Number (if applicable)": item.driving_license || "-",
  "Salary Structure Name":              item.salary_structure || "-",
  "Payroll Cycle":                      item.payroll_cycle || "-",
  "Wage Type":                          item.wage_type || "-",
  "Net Salary":                         item.net_salary || "-",
  "Gross Salary":                       item.gross_salary || "-",
  "CTC":                                item.ctc || "-",
  "PF Applicable (Yes/No)":            item.pf_applicable || "-",
  "ESI Applicable (Yes/No)":           item.esi_applicable || "-",
  "LWF Applicable (Yes/No)":           item.lwf_applicable || "-",
  "TDS Applicable (Yes/No)":           item.tds_applicable || "-",
  "Bank Name":                          item.bank_name || "-",
  "Account Holder Name":                item.account_holder_name || "-",
  "Bank Account Number":                item.bank_account_number || "-",
  "Bank Branch":                        item.bank_branch || "-",
  "Work Location":                      item.work_location || "-",
  "Branch":                             item.branchName || "-",
});

// ============================================================
// Column widths for Excel (maps 1:1 with DOWNLOAD_HEADERS)
// ============================================================
const EXCEL_COL_WIDTHS = [
  { wch: 6 },   // Sl No
  { wch: 14 },  // Employee ID
  { wch: 25 },  // Employee Name
  { wch: 10 },  // Gender
  { wch: 12 },  // DOB
  { wch: 6 },   // Age
  { wch: 18 },  // Employment Type
  { wch: 20 },  // Department
  { wch: 22 },  // Designation
  { wch: 25 },  // Reporting Manager
  { wch: 14 },  // Date of Joining
  { wch: 16 },  // Confirmation Date
  { wch: 18 },  // Employment Status
  { wch: 16 },  // Mobile Number
  { wch: 22 },  // Alternate Mobile Number
  { wch: 30 },  // Personal Email ID
  { wch: 30 },  // Official Email ID
  { wch: 35 },  // Current Address
  { wch: 35 },  // Permanent Address
  { wch: 15 },  // City
  { wch: 15 },  // State
  { wch: 10 },  // Pincode
  { wch: 18 },  // Aadhaar Number
  { wch: 14 },  // PAN Number
  { wch: 14 },  // UAN Number
  { wch: 14 },  // ESI Number
  { wch: 28 },  // Driving License Number
  { wch: 22 },  // Salary Structure Name
  { wch: 14 },  // Payroll Cycle
  { wch: 12 },  // Wage Type
  { wch: 12 },  // Net Salary
  { wch: 12 },  // Gross Salary
  { wch: 12 },  // CTC
  { wch: 20 },  // PF Applicable
  { wch: 20 },  // ESI Applicable
  { wch: 20 },  // LWF Applicable
  { wch: 20 },  // TDS Applicable
  { wch: 20 },  // Bank Name
  { wch: 24 },  // Account Holder Name
  { wch: 22 },  // Bank Account Number
  { wch: 20 },  // Bank Branch
  { wch: 20 },  // Work Location
  { wch: 18 },  // Branch
];

// ============================================================
// PDF column config (subset — only key fields for readability)
// ============================================================
const PDF_COLS = [
  { key: "Sl No",             width: 30 },
  { key: "Employee ID",       width: 70 },
  { key: "Employee Name",     width: 120 },
  { key: "Designation",       width: 110 },
  { key: "Department",        width: 110 },
  { key: "Branch",            width: 90 },
  { key: "Mobile Number",     width: 90 },
  { key: "Employment Status", width: 70 },
];

const StaffDetails = ({
  dispatch,
  user,
  state,
  employeeState,
  branchList,
  designationList,
  departmentList,
}) => {
  const navigate = useNavigate();
  const customToast = useGlobalToast();

  const [filteredUsersList, setFilteredUsersList] = useState([]);
  const [filterUser, setFilterUser] = useState("");
  const [currentData, setCurrentData] = useState([]);
  const [jobTitle, setJobTitle] = useState("");
  const [departmentId, setDepartmentId] = useState(0);
  const [branch, setBranch] = useState(0);
  const [expandedRow, setExpandedRow] = useState(null);
  const [selectedRow, setSelectedRow] = useState({});
  const [isNoticePeriodPopup, setIsNoticePeriodPopup] = useState(false);
  const [noticePeriodData, setNoticePeriodData] = useState({});

  const [showCheckboxes, setShowCheckboxes] = useState(false);
  const [selectedRows, setSelectedRows] = useState([]);
  const [allChecked, setAllChecked] = useState(false);
  const [downloadType, setDownloadType] = useState("csv");

  const cachedDataRef = useRef(null);
  const lastParamsRef = useRef(null);

  const employee = useMemo(() => ({}), []);

  const buildPath = useCallback(() => {
    return `${getEmployeeStaffListPath}${user.user_id}&branchId=${branch}&departmentId=${departmentId}&jobTitle=${jobTitle}`;
  }, [user.user_id, branch, departmentId, jobTitle]);

  const fetchEmployeeList = useCallback(() => {
    const currentPath = buildPath();
    if (lastParamsRef.current === currentPath && cachedDataRef.current) {
      setFilteredUsersList(cachedDataRef.current);
      return;
    }
    dispatch(commonGetData(currentPath));
    lastParamsRef.current = currentPath;
  }, [buildPath, dispatch]);

  useEffect(() => { fetchEmployeeList(); }, [fetchEmployeeList]);

  useEffect(() => {
    if (state.commonGetSuccess && state.commonGetData) {
      const data = state.commonGetData || [];
      cachedDataRef.current = data;
      setFilteredUsersList(data);
      dispatch(initState());
    }
    if (state.commonGetError) {
      toast.error("Failed to load employees");
      dispatch(initState());
    }
    if (state.commonSuccess || employeeState.empSuccess) {
      fetchEmployeeList();
      dispatch(initCommonState());
    }
  }, [state, employeeState, dispatch, fetchEmployeeList]);

  useEffect(() => { setSelectedRows([]); setAllChecked(false); }, [filteredUsersList]);

  useEffect(() => {
    if (currentData.length === 0) { setAllChecked(false); return; }
    const allOnPageSelected = currentData.every((item) => selectedRows.includes(item.staffId));
    setAllChecked(allOnPageSelected);
  }, [selectedRows, currentData]);

  const debouncedSetJobTitle  = useCallback(debounce((val) => setJobTitle(val), 600), []);
  const debouncedSetBranch    = useCallback(debounce((val) => setBranch(val), 600), []);
  const debouncedSetDepartment = useCallback(debounce((val) => setDepartmentId(val), 600), []);

  const handleSearch = useCallback(
    debounce((query) => {
      if (!cachedDataRef.current) return;
      const lower = query.trim().toLowerCase();
      if (!lower) { setFilteredUsersList(cachedDataRef.current); return; }
      const results = cachedDataRef.current.filter(
        (emp) =>
          emp.employee_id?.toLowerCase().includes(lower) ||
          emp.full_name?.toLowerCase().includes(lower) ||
          emp.mobile_number?.includes(lower)
      );
      setFilteredUsersList(results);
    }, 400),
    []
  );

  const searchUser = (e) => { const val = e.target.value; setFilterUser(val); handleSearch(val); };

  const clearFilter = () => {
    setFilterUser(""); setJobTitle(""); setDepartmentId(0); setBranch(0);
    setSelectedRows([]); setAllChecked(false);
    cachedDataRef.current = null; lastParamsRef.current = null;
    fetchEmployeeList();
  };

  const handleToggleChange = (e) => {
    const checked = e.target.checked;
    setShowCheckboxes(checked);
    if (!checked) { setSelectedRows([]); setAllChecked(false); }
  };

  const handleAllCheck = (e) => {
    const checked = e.target.checked;
    setAllChecked(checked);
    setSelectedRows(checked ? currentData.map((i) => i.staffId) : []);
  };

  const handleRowCheck = (e, staffId) => {
    e.stopPropagation();
    const checked = e.target.checked;
    setSelectedRows((prev) => checked ? [...prev, staffId] : prev.filter((id) => id !== staffId));
  };

  const handleDownloadTypeChange = (e) => setDownloadType(e.target.value);

  // ============================================================
  // PDF DOWNLOAD — uses PDF_COLS subset for readability
  // ============================================================
  const downloadPDF = useCallback((data, filename = "Employee_Report") => {
    if (!data || data.length === 0) { toast.warning("No data to export"); return; }

    const doc = new jsPDF("l", "pt", "a4");
    const pageWidth  = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 40;
    let y = 80;

    // Title
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.text("Employee Details Report", pageWidth / 2, y, { align: "center" });
    y += 30;

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(120);
    doc.text(`Generated: ${getCurrentDate()}   |   Total Records: ${data.length}`, pageWidth / 2, y, { align: "center" });
    y += 40;

    // Section note
    doc.setFontSize(9);
    doc.setTextColor(160);
    doc.text("* PDF shows key fields only. Download as Excel/CSV for full data with all columns.", margin, y);
    y += 30;

    // Header row bg
    doc.setFillColor(79, 70, 229);
    doc.rect(margin - 5, y - 18, pageWidth - (margin * 2) + 10, 28, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");

    let x = margin;
    PDF_COLS.forEach((col) => { doc.text(col.key, x, y); x += col.width; });
    y += 28;

    // Rows
    doc.setFont("helvetica", "normal");
    data.forEach((item, index) => {
      if (y > pageHeight - 60) { doc.addPage(); y = 60; }

      const mapped = mapEmployeeToDownloadRow(item, index);

      if (index % 2 === 0) {
        doc.setFillColor(246, 247, 251);
        doc.rect(margin - 5, y - 14, pageWidth - (margin * 2) + 10, 24, "F");
      }

      doc.setTextColor(30, 30, 30);
      doc.setFontSize(8.5);

      x = margin;
      PDF_COLS.forEach((col) => {
        const val = String(mapped[col.key] ?? "-").substring(0, 20);
        doc.text(val, x, y);
        x += col.width;
      });
      y += 24;
    });

    // Page numbers
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(9);
      doc.setTextColor(150);
      doc.text(`Page ${i} of ${pageCount}`, pageWidth / 2, pageHeight - 20, { align: "center" });
    }

    doc.save(`${filename}_${getCurrentDate()}.pdf`);
    toast.success("PDF downloaded successfully!");
  }, []);

  // ============================================================
  // EXCEL DOWNLOAD — all 43 columns with correct headers
  // ============================================================
  const downloadExcel = useCallback((data, filename = "Employee_Report") => {
    if (!data || data.length === 0) { toast.warning("No data to export"); return; }

    // Map each employee row to the flat object
    const rows = data.map((item, idx) => mapEmployeeToDownloadRow(item, idx));

    // Build worksheet: header row + data rows (each row = values in DOWNLOAD_HEADERS order)
    const wsData = [
      DOWNLOAD_HEADERS,
      ...rows.map((row) => DOWNLOAD_HEADERS.map((h) => row[h] ?? "-")),
    ];

    const ws = XLSX.utils.aoa_to_sheet(wsData);
    ws["!cols"] = EXCEL_COL_WIDTHS;

    // Style header row (bold) — basic approach via cell metadata
    DOWNLOAD_HEADERS.forEach((_, colIdx) => {
      const cellRef = XLSX.utils.encode_cell({ r: 0, c: colIdx });
      if (ws[cellRef]) {
        ws[cellRef].s = { font: { bold: true }, fill: { fgColor: { rgb: "4F46E5" } } };
      }
    });

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Employee Details");

    XLSX.writeFile(wb, `${filename}_${getCurrentDate()}.xlsx`);
    toast.success("Excel downloaded successfully!");
  }, []);

  // ============================================================
  // CSV DOWNLOAD — all 43 columns with correct headers
  // ============================================================
  const downloadCSVWithHeaders = useCallback((data, filename = "Employee_Report") => {
    if (!data || data.length === 0) { toast.warning("No data to export"); return; }

    const rows = data.map((item, idx) => mapEmployeeToDownloadRow(item, idx));

    // Build CSV string manually so headers match exactly
    const escape = (val) => {
      const str = String(val ?? "-");
      return str.includes(",") || str.includes('"') || str.includes("\n")
        ? `"${str.replace(/"/g, '""')}"`
        : str;
    };

    const csvLines = [
      DOWNLOAD_HEADERS.map(escape).join(","),
      ...rows.map((row) => DOWNLOAD_HEADERS.map((h) => escape(row[h])).join(",")),
    ];

    const blob = new Blob([csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url  = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${filename}_${getCurrentDate()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast.success("CSV downloaded successfully!");
  }, []);

  // ============================================================
  // MAIN DOWNLOAD HANDLER
  // ============================================================
  const downloadBulkData = () => {
    let dataToExport = filteredUsersList;

    if (showCheckboxes && selectedRows.length > 0) {
      dataToExport = filteredUsersList.filter((emp) => selectedRows.includes(emp.staffId));
    }

    if (dataToExport.length === 0) {
      toast.info("Please select at least one employee");
      return;
    }

    const filename = `Employee_Report`;

    switch (downloadType) {
      case "pdf":
        downloadPDF(dataToExport, filename);
        break;
      case "xlsx":
        downloadExcel(dataToExport, filename);
        break;
      case "csv":
      default:
        downloadCSVWithHeaders(dataToExport, filename);
        break;
    }
  };

  // ============================================================
  // Individual staff download (single employee — all formats)
  // ============================================================
  const downloadIndividualStaffDetail = (item) => {
    const filename = `Staff_${item.employee_id || "detail"}`;
    switch (downloadType) {
      case "pdf":
        downloadPDF([item], filename);
        break;
      case "xlsx":
        downloadExcel([item], filename);
        break;
      case "csv":
      default:
        downloadCSVWithHeaders([item], filename);
        break;
    }
  };

  const toggleAccordion = (data) => {
    setSelectedRow(data);
    setExpandedRow(expandedRow === data.employee_id ? null : data.employee_id);
  };

  const handleActiveInactiveChange = (event, rowData) => {
    event.stopPropagation();
    dispatch(
      commonSaveData({
        path: deactivateEmployeePath,
        data: {
          userId: user.user_id,
          staffId: rowData.staffId,
          isActiveUser: event.target.value,
        },
      })
    );
  };

  const noticePeriodPopupOpen  = () => setIsNoticePeriodPopup(true);
  const noticePeriodPopupClose = () => setIsNoticePeriodPopup(false);

  const handleNoticePeriod = (item) => { setNoticePeriodData(item); noticePeriodPopupOpen(); };
  const navigateUser = (id) => navigate(`/empmanagement/user-info/${id}`);

  const tabArray = [
    { icon: <Briefcase class_name={""} />, label: "Basic & Job" },
    { icon: <Phone class_name={""} />, label: "Contacts" },
    { icon: <IdCard class_name={""} />, label: "Identity" },
    { icon: <UserLarge class_name={""} />, label: "Personal" },
    { icon: <TriangleExclamation class_name={""} />, label: "Emergency" },
  ];

  const components = [
    <BasicJob data={selectedRow} />,
    <Contact data={selectedRow} />,
    <GovernmentIds data={selectedRow} />,
    <Personal data={selectedRow} />,
    <Emergency data={selectedRow} />,
  ];

  return (
    <div>
      {/* Search & Toggle */}
      <div className="search-box flex-space-between mt-m-40">
        <Form className="d-flex align-items-center justify-content-start gap-2 flex-wrap">
          <Form.Group>
            <Form.Control
              placeholder="Search by Employee Name & ID"
              onChange={searchUser}
              value={filterUser}
              className="universal-input-one"
              style={{ width: "250px" }}
            />
          </Form.Group>
          <Form.Group>
            <Form.Select onChange={(e) => debouncedSetJobTitle(e.target.value)} value={jobTitle}
              className="universal-input-one" style={{ width: "200px" }}>
              <option value="">Select Job Title</option>
              {designationList?.map((row) => (
                <option key={row.value} value={encodeURIComponent(row.label)}>{row.label}</option>
              ))}
            </Form.Select>
          </Form.Group>
          <Form.Group>
            <Form.Select onChange={(e) => debouncedSetBranch(e.target.value)} value={branch}
              className="universal-input-one" style={{ width: "200px" }}>
              <option value={0}>Select Branch</option>
              {branchList?.map((row) => (
                <option key={row.branchId} value={row.branchId}>{row.branch_name}</option>
              ))}
            </Form.Select>
          </Form.Group>
          <Form.Group>
            <Form.Select onChange={(e) => debouncedSetDepartment(e.target.value)} value={departmentId}
              className="universal-input-one" style={{ width: "200px" }}>
              <option value={0}>Select Department</option>
              {departmentList?.map((row) => (
                <option key={row.value} value={row.value}>{row.label}</option>
              ))}
            </Form.Select>
          </Form.Group>
          {(filterUser || jobTitle || departmentId !== 0 || branch !== 0) && (
            <button type="button" className="clear" onClick={clearFilter}>
              <MdClear /> Clear
            </button>
          )}
        </Form>

        <div className="d-flex align-items-center gap-3">
          <span className="text-white font-14">Enable Selection</span>
          <Switch checked={showCheckboxes} onChange={handleToggleChange} color="primary" />
        </div>
      </div>

      {/* Format Selector */}
      {showCheckboxes && (
        <div className="mt-1 px-0">
          <div className="d-flex align-items-center dark:bg-gray-800 bg-gray-100 dark:border-gray-700 border-gray-300 p-1.5 rounded-lg">
            <span className="dark:text-gray-300 text-gray-700 text-xs font-medium me-2">Format</span>
            <Form.Select
              value={downloadType}
              onChange={handleDownloadTypeChange}
              className="text-xs py-1 px-2 border dark:border-gray-600 border-gray-300 shadow-none"
              style={{
                width: "68px", backgroundColor: "transparent", fontSize: "0.75rem",
                height: "28px", minWidth: "unset", padding: "0 8px",
                outline: "none", borderRadius: "6px", cursor: "pointer",
              }}
            >
              <option value="csv">CSV</option>
              <option value="pdf">PDF</option>
              <option value="xlsx">XLS</option>
            </Form.Select>
            <span className="dark:text-gray-400 text-gray-500 text-xs ms-2 font-medium">
              {selectedRows.length > 0 ? selectedRows.length : ""}
            </span>
          </div>
        </div>
      )}

      {/* Table Header */}
      <div className="employee-grid-header mt-4 mb-3" style={{
        marginTop: "-20px", padding: "0 40px",
        display: "grid",
        gridTemplateColumns: showCheckboxes
          ? "50px 60px 120px 40px 1fr 150px 150px 200px"
          : "60px 120px 40px 1fr 150px 150px 200px",
        gap: "15px", alignItems: "center", width: "100%",
      }}>
        {showCheckboxes && (
          <span className="font-14 font-weight-400 color-gray emp-checkbox" style={{ justifySelf: "center" }}>
            <Form.Check type="checkbox" checked={allChecked} onChange={handleAllCheck} style={{ transform: "scale(1.1)" }} />
          </span>
        )}
        <span className="font-14 font-weight-400 color-gray emp-sno">SNo</span>
        <span className="font-14 font-weight-400 color-gray emp-id">Employee ID</span>
        <div className="font-14 font-weight-400 color-gray" style={{ justifySelf: "center" }}></div>
        <span className="font-14 font-weight-400 color-gray emp-name">Full Name</span>
        <span className="font-14 font-weight-400 color-gray emp-job">Designation</span>
        <span className="font-14 font-weight-400 color-gray emp-branch">Branch</span>
        <div className="font-14 font-weight-400 color-gray emp-actions" style={{ justifySelf: "flex-end" }}>Actions</div>
      </div>

      {/* Employee List */}
      <Widgets body={
        <div style={{ width: "100%", paddingBottom: "100px", marginTop: "-20px" }}>
          {state.commonGetLoading ? (
            <TableSkeleton />
          ) : filteredUsersList.length < 1 ? (
            <div style={{ padding: "50px", textAlign: "center" }}>
              <span className="color-white font-18">Data not found</span>
            </div>
          ) : currentData.length < 1 ? (
            <div style={{ padding: "100px", textAlign: "center" }}>
              <Spinner animation="border" variant="primary" />
            </div>
          ) : (
            <Accordion activeKey={expandedRow} className="padding-bottom-50px cust-accrdn">
              {currentData.map((item, idx) => {
                const isSelected = selectedRows.includes(item.staffId);
                return (
                  <Accordion.Item eventKey={item.employee_id} className="mb-2 margin-bottom-10 custom-accordian-item" key={item.employee_id}>
                    <Accordion.Header
                      className="custom-accordian-header"
                      style={{
                        borderBottomLeftRadius:  expandedRow !== item.employee_id ? "8px" : "0px",
                        borderBottomRightRadius: expandedRow !== item.employee_id ? "8px" : "0px",
                      }}
                      onClick={() => toggleAccordion(item)}
                    >
                      <div className="employee-grid-row" style={{
                        padding: "0 40px",
                        display: "grid",
                        gridTemplateColumns: showCheckboxes
                          ? "50px 60px 120px 40px 1fr 150px 150px 200px"
                          : "60px 120px 40px 1fr 150px 150px 200px",
                        gap: "15px", alignItems: "center", width: "100%",
                      }}>
                        {showCheckboxes && (
                          <div className="emp-checkbox" onClick={(e) => e.stopPropagation()} style={{ justifySelf: "center" }}>
                            <Form.Check type="checkbox" checked={isSelected}
                              onChange={(e) => handleRowCheck(e, item.staffId)} style={{ transform: "scale(1.1)" }} />
                          </div>
                        )}
                        <span className="color-gray emp-sno font-14">{idx + 1}</span>
                        <span className="color-gray emp-id font-14">#{item.employee_id || "-"}</span>
                        <div className="emp-avatar" style={{
                          backgroundColor: getInitialColor(item.full_name),
                          width: "32px", height: "32px", fontSize: "12px", justifySelf: "center",
                        }}>
                          {getInitials(item.full_name) ?? "-"}
                        </div>
                        <span className="emp-name color-white font-14" style={{ cursor: "pointer" }}
                          onClick={(e) => { e.stopPropagation(); navigateUser(item.staffId); }}>
                          {item.full_name ?? "-"}
                        </span>
                        <span className="emp-job color-white font-14">{item.job_title ?? "-"}</span>
                        <span className="emp-branch color-white font-14">{item.branchName ?? "-"}</span>
                        <div className="emp-actions color-white d-flex align-items-center gap-3" style={{ justifySelf: "flex-end" }}>
                          <select
                            className={item.status == "1" ? "statusGreen" : "statusOrange"}
                            value={item.status}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => { e.stopPropagation(); handleActiveInactiveChange(e, item); }}
                            style={{ fontSize: "12px", padding: "4px 8px" }}
                          >
                            <option value="1">Active</option>
                            <option value="0">InActive</option>
                          </select>
                          <OverlayTrigger placement="top" overlay={<Tooltip>Notice Period</Tooltip>}>
                            <span style={{ cursor: "pointer" }}
                              onClick={(e) => { e.stopPropagation(); handleNoticePeriod(item); }}>
                              <CircleInfo class_name={"font-18 text-info"} />
                            </span>
                          </OverlayTrigger>
                          <OverlayTrigger placement="top" overlay={<Tooltip>Edit</Tooltip>}>
                            <Link to={`user-info/${item.staffId}`} className="edit-link"
                              onClick={(e) => e.stopPropagation()}>
                              <PencilLine class_name="edit-icon font-18" />
                            </Link>
                          </OverlayTrigger>
                        </div>
                      </div>
                    </Accordion.Header>

                    <Accordion.Body className="custom-accordian-body">
                      <div className="p-2">
                        <CustomTab tabArray={tabArray} tabWidth="250px" components={components} />
                      </div>
                      <div className="accordion-footer mt-4">
                        <button className="universal-btn border-radius-8px"
                          onClick={(e) => { e.stopPropagation(); downloadIndividualStaffDetail(item); }}>
                          Download
                        </button>
                      </div>
                    </Accordion.Body>
                  </Accordion.Item>
                );
              })}
            </Accordion>
          )}
        </div>
      } />

      {/* Pagination + Download Button */}
      {filteredUsersList.length > 0 && (
        <Pagination
          data={generateSNoOnj(filteredUsersList)}
          setCurrentData={setCurrentData}
          className="bottom-pagination mt-8"
          action={
            <Button
              onClick={downloadBulkData}
              variant="contained"
              startIcon={<FiDownload />}
              className="universal-btn"
              disabled={showCheckboxes && selectedRows.length === 0}
            >
              {showCheckboxes && selectedRows.length > 0
                ? `Download Selected (${selectedRows.length}) as ${downloadType.toUpperCase()}`
                : "Download All as CSV"}
            </Button>
          }
        />
      )}

      {/* Notice Period Dialog */}
      <Dialog fullWidth maxWidth="xl" open={isNoticePeriodPopup} onClose={noticePeriodPopupClose}>
        <Form>
          <DialogTitle className="dialog-title">
            <div className="dialog-title-icon">
              <span className="close-icon" onClick={noticePeriodPopupClose}>X</span>
              <span className="title">Notice Period</span>
            </div>
            <button className="universal-btn" type="submit">Save Changes</button>
          </DialogTitle>
          <DialogContent style={{ paddingTop: "15px" }} className="notice-period-bg">
            <div className="notice-page">
              <div className="setting-border height-auto setting-border-one">
                <div className="setting-card-header">
                  <h3 className="color-white font-weight-200">Notice Period</h3>
                </div>
                <Row className="px-4 mt-4 mb-4">
                  <Col md={8} lg={9}>
                    <div className="setting-switch-enbl-dsbl setting-border-one mb-4">
                      <div className="d-flex align-items-center justify-content-between gap-3">
                        <div className="d-flex align-items-center gap-3" style={{ minWidth: "300px" }}>
                          <div className="emp-avatar" style={{ backgroundColor: getInitialColor(noticePeriodData.full_name) }}>
                            {getInitials(noticePeriodData.full_name)}
                          </div>
                          <div>
                            <div className="d-flex align-items-center gap-2">
                              <h5 className="mb-0 fw-semibold color-white">{noticePeriodData.full_name}</h5>
                              <Badge bg="success" pill className="align-middle">
                                {noticePeriodData.status == "1" ? "Active" : "InActive"}
                              </Badge>
                            </div>
                            <div className="small color-gray">ID: {noticePeriodData.employee_id}</div>
                          </div>
                        </div>
                        <div className="d-flex align-items-center justify-content-between gap-2" style={{ width: "100%" }}>
                          {[
                            ["Department", noticePeriodData.departmentName],
                            ["Branch", noticePeriodData.branchName],
                            ["Designation", noticePeriodData.job_title],
                            ["Joining Date", noticePeriodData.date_of_join],
                            ["Total Tenure", employee.tenure],
                          ].map(([label, val]) => (
                            <div key={label}>
                              <div className="color-white font-16">{label}</div>
                              <h5 className="color-gray font-14 mt-1">{val}</h5>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="setting-switch-enbl-dsbl setting-border-one mb-4">
                      <h3 className="color-white font-weight-200">Current Notice Period</h3>
                      <Row className="align-items-center mt-3">
                        <Col md="4" className="display-6 fw-bold color-gray">30 days</Col>
                        <Col md>
                          <Row className="gy-3">
                            {[
                              ["Policy Type", "Default"],
                              ["Last Updated", "14/10/2025"],
                              ["Effective From", "14/10/2025"],
                              ["Applies To", "Company Policy"],
                            ].map(([label, val]) => (
                              <Col xs={6} md={3} key={label}>
                                <div className="color-white font-16">{label}</div>
                                <h5 className="color-gray font-weight-200 font-14 mt-1">{val}</h5>
                              </Col>
                            ))}
                          </Row>
                        </Col>
                      </Row>
                    </div>

                    <div className="setting-switch-enbl-dsbl setting-border-one mb-4">
                      <h3 className="color-white font-weight-200">Notice Period Policy</h3>
                      <Button variant="link" className="p-0 mt-3 color-white">
                        Switch to Custom Policy to edit notice period fields
                      </Button>
                      <Row className="g-3 align-items-stretch mt-2">
                        {[
                          { label: "Default Policy", sub: "Apply company-wide policy", defaultChecked: true },
                          { label: "Custom Policy", sub: "Override for this employee",  defaultChecked: false },
                        ].map((opt) => (
                          <Col md key={opt.label}>
                            <Card className={`h-100 variant-select${opt.defaultChecked ? " selected" : ""}`}>
                              <Card.Body className="d-flex align-items-center justify-content-between">
                                <div>
                                  <div className="color-white fw-semibold">{opt.label}</div>
                                  <div className="color-gray small mt-1">{opt.sub}</div>
                                </div>
                                <Form.Check type="radio" name="policy" defaultChecked={opt.defaultChecked} />
                              </Card.Body>
                            </Card>
                          </Col>
                        ))}
                      </Row>
                    </div>
                  </Col>

                  <Col md={4} lg={3}>
                    <div className="setting-switch-enbl-dsbl setting-border-one mb-4">
                      <div className="color-white mb-3 font-weight-200">Notifications</div>
                      {[
                        { id: "notify-emps",     label: "Notify employee about this change", defaultChecked: true },
                        { id: "notify-managers", label: "Notify reporting manager",          defaultChecked: true },
                        { id: "send-hrs",        label: "Send HR confirmation email",        defaultChecked: false },
                      ].map((sw) => (
                        <div key={sw.id} className="d-flex align-items-center justify-content-start gap-2">
                          <Switch type="switch" id={sw.id} defaultChecked={sw.defaultChecked} />
                          <span className="color-white font-14 font-weight-200">{sw.label}</span>
                        </div>
                      ))}
                    </div>

                    <div className="setting-switch-enbl-dsbl setting-border-one warning-bdr">
                      <div className="d-flex gap-3">
                        <div className="reminder-dot mt-1" aria-hidden />
                        <div>
                          <div className="fw-semibold color-white font-weight-200 mb-2">Policy Reminder</div>
                          <div className="small color-gray">
                            Minimum notice period is 15 days. Managers require 45 days.
                          </div>
                        </div>
                      </div>
                    </div>
                  </Col>
                </Row>
              </div>
            </div>
          </DialogContent>
        </Form>
      </Dialog>
    </div>
  );
};

export default StaffDetails;