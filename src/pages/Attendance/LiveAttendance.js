import "./attendanceStyle.css";
import { useState, useCallback, useEffect, useRef, useMemo } from "react";
import { Form } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { AgGridReact } from "ag-grid-react";
import { MdClear } from "react-icons/md";
import { RiFileExcel2Line } from "react-icons/ri";
import { FaFileCsv, FaFilePdf, FaDownload, FaChevronUp } from "react-icons/fa";
import {
  getInitials,
  getInitialColor,
  formatHeader,
} from "../../services/commonServices";
import CustomPagination from "../../components/CustomPagination";
import TableSkeleton from "../../components/table/TableSkeleton.js";
import { fetchBranchData, initBranchState } from "../../redux/slices/branchSlice";
import { fetchDepartmentData, initDepartState } from "../../redux/slices/departmentSlice";
import { fetchData, initShiftState } from "../../redux/slices/shiftsSlice";
import { fetchLiveAttData, initLiveAttState } from "../../redux/slices/liveAttendanceSlice";
import { useDispatch, useSelector } from "react-redux";
import { liveAttendancePath } from "../../services/config";
import AttendanceSummary from "../../components/InfoCard/attendanceInfoCard";

// Status code → CSS class mapping
const STATUS_CLASS_MAP = {
  "0":  "status-not-marked",
  "1":  "status-punch-in",
  "2":  "status-punch-out",
  "3":  "status-early-check-out",
  "4":  "status-late-check-in",
  "5":  "status-no-shift-ass",
  "6":  "status-no-punch-in",
  "11": "status-no-att-set",
};

// ── Column Definitions (outside component — no stale closure risk) ────────────
// Uses CSS classes .cell-text-primary / .cell-text-muted (defined in attendanceStyle.css)
// so text color responds to [data-theme="dark"] without any inline color or re-render.
const buildColumnDefs = (handleNavigate, showImage) => [
  {
    headerName:  "Employee ID",
    field:       "employeeId",
    width:       130,
    pinned:      "left",
    headerClass: "ag-header-custom",
    cellRenderer: ({ data }) => (
      <span className="cell-text-muted" style={{ fontSize: "12px", fontWeight: "500", fontFamily: "monospace" }}>
        {data.employeeId || "-"}
      </span>
    ),
    cellStyle: { display: "flex", alignItems: "center" },
  },
  {
    headerName:  "Staff Name",
    field:       "staffName",
    width:       220,
    pinned:      "left",
    headerClass: "ag-header-custom",
    cellRenderer: ({ data }) => (
      <div style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", height: "100%", width: "100%" }}>
        <div
          style={{
            width: "32px", height: "32px", borderRadius: "50%", overflow: "hidden",
            display: "flex", alignItems: "center", justifyContent: "center",
            backgroundColor: getInitialColor(data.staffName || ""),
            color: "#FFFFFF", fontWeight: "600", fontSize: "12px", flexShrink: 0,
          }}
        >
          {getInitials(data.staffName || "")}
        </div>
        <span className="cell-text-primary" style={{ fontSize: "13px", fontWeight: "500", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {data.staffName || "-"}
        </span>
      </div>
    ),
    cellStyle: { display: "flex", alignItems: "center" },
  },
  {
    headerName:  "Designation",
    field:       "designation",
    width:       155,
    headerClass: "ag-header-custom",
    cellRenderer: ({ data }) => (
      <span className="cell-text-primary" style={{ fontSize: "13px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
        {data.designation || "-"}
      </span>
    ),
    cellStyle: { display: "flex", alignItems: "center" },
  },
  {
    headerName:  "Branch",
    field:       "branchName",
    width:       160,
    headerClass: "ag-header-custom",
    cellRenderer: ({ data }) => (
      <span className="cell-text-primary" style={{ fontSize: "13px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
        {data.branchName || "-"}
      </span>
    ),
    cellStyle: { display: "flex", alignItems: "center" },
  },
  {
    headerName:  "Check In Image",
    field:       "clockInImage",
    width:       130,
    headerClass: "ag-header-custom",
    cellRenderer: ({ data }) =>
      data.clockInImage ? (
        <div
          style={{ backgroundColor: getInitialColor(data.staffName || ""), width: "36px", height: "36px", borderRadius: "50%", overflow: "hidden", cursor: "pointer" }}
          onClick={() => showImage(data.clockInImage)}
        >
          <img src={data.clockInImage} style={{ width: "100%", height: "100%", objectFit: "cover" }} alt="check-in" />
        </div>
      ) : (
        <span className="cell-text-muted" style={{ fontSize: "13px" }}>-</span>
      ),
    cellStyle: { display: "flex", alignItems: "center" },
  },
  {
    headerName:  "Check In Location",
    field:       "checkInLocation",
    width:       160,
    headerClass: "ag-header-custom",
    cellRenderer: ({ data }) => (
      <span className="cell-text-primary" style={{ fontSize: "13px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
        {data.checkInLocation || "-"}
      </span>
    ),
    cellStyle: { display: "flex", alignItems: "center" },
  },
  {
    headerName:  "First In",
    field:       "punchIn",
    width:       100,
    headerClass: "ag-header-custom",
    cellRenderer: ({ data }) => (
      <span className="cell-text-primary" style={{ fontSize: "13px" }}>
        {data.punchIn || "-"}
      </span>
    ),
    cellStyle: { display: "flex", alignItems: "center" },
  },
  {
    headerName:  "Check Out Image",
    field:       "clockOutImage",
    width:       140,
    headerClass: "ag-header-custom",
    cellRenderer: ({ data }) =>
      data.clockOutImage ? (
        <div
          style={{ backgroundColor: getInitialColor(data.staffName || ""), width: "36px", height: "36px", borderRadius: "50%", overflow: "hidden", cursor: "pointer" }}
          onClick={() => showImage(data.clockOutImage)}
        >
          <img src={data.clockOutImage} style={{ width: "100%", height: "100%", objectFit: "cover" }} alt="check-out" />
        </div>
      ) : (
        <span className="cell-text-muted" style={{ fontSize: "13px" }}>-</span>
      ),
    cellStyle: { display: "flex", alignItems: "center" },
  },
  {
    headerName:  "Check Out Location",
    field:       "checkOutLocation",
    width:       160,
    headerClass: "ag-header-custom",
    cellRenderer: ({ data }) => (
      <span className="cell-text-primary" style={{ fontSize: "13px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
        {data.checkOutLocation || "-"}
      </span>
    ),
    cellStyle: { display: "flex", alignItems: "center" },
  },
  {
    headerName:  "Last Out",
    field:       "punchOut",
    width:       100,
    headerClass: "ag-header-custom",
    cellRenderer: ({ data }) => (
      <span className="cell-text-primary" style={{ fontSize: "13px" }}>
        {data.punchOut || "-"}
      </span>
    ),
    cellStyle: { display: "flex", alignItems: "center" },
  },
  {
    headerName:  "Status",
    field:       "status",
    width:       160,
    pinned:      "right",
    headerClass: "ag-header-custom",
    cellRenderer: ({ data }) => {
      const className = STATUS_CLASS_MAP[data.statusCode] || "";
      return (
        <div
          className={className}
          style={{
            textAlign: "center", height: "28px", lineHeight: "28px",
            borderRadius: "6px", padding: "0 10px", fontSize: "11px",
            fontWeight: "600", cursor: "pointer", display: "inline-block",
            minWidth: "110px", whiteSpace: "nowrap",
          }}
          onClick={() => handleNavigate(data.status)}
        >
          {formatHeader(data.status) || "-"}
        </div>
      );
    },
    cellStyle: { display: "flex", alignItems: "center", justifyContent: "center" },
  },
];

// ── Theme color helper (used only for the export dropdown UI) ─────────────────
const getThemeColors = () => {
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  return {
    isDark,
    bgDropdown:      isDark ? "#1E1A30" : "#FFFFFF",
    bgDropdownHover: isDark ? "#2D2845" : "#F3F4F6",
    borderDefault:   isDark ? "#2D2A45" : "#E0E0F0",
    divider:         isDark ? "#2D2A45" : "#F0F0F0",
    dropdownText:    isDark ? "#E3E2EB" : "#333333",
  };
};

const LiveAttendance = () => {
  const navigate    = useNavigate();
  const dispatch    = useDispatch();
  const gridRef     = useRef(null);
  const dropdownRef = useRef(null);

  const user = JSON.parse(localStorage.getItem("user_data")) || {};

  const branchState         = useSelector((s) => s.branch);
  const departState         = useSelector((s) => s.department);
  const shiftState          = useSelector((s) => s.shift);
  const liveAttendanceState = useSelector((s) => s.liveAttendance);
  const liveAttPath         = liveAttendancePath;

  const [gridApi,            setGridApi]            = useState(null);
  const [showExportMenu,     setShowExportMenu]      = useState(false);
  const [branch,             setBranch]              = useState([]);
  const [shift,              setShift]               = useState([]);
  const [attendanceSummary,  setAttendanceSummary]   = useState({});
  const [staffList,          setStaffList]           = useState([]);
  const [totalStaffCount,    setTotalStaffCount]     = useState("");
  const [departmentList,     setDepartmentList]      = useState([]);
  const [filterEmployeeList, setFilterEmployeeList]  = useState([]);
  const [searchQuery,        setSearchQuery]         = useState("");
  const [themeColors,        setThemeColors]         = useState(getThemeColors());

  const [state, setState] = useState({ branchId: "", shiftId: "", departId: "" });

  // Watch theme changes → update dropdown colors only
  useEffect(() => {
    const observer = new MutationObserver(() => setThemeColors(getThemeColors()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, []);

  // Close export dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target))
        setShowExportMenu(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const onGridReady = (params) => {
    setGridApi(params.api);
    gridRef.current = params.api;
  };

  const getData = useCallback(() => {
    dispatch(fetchBranchData(user.user_id));
    dispatch(fetchDepartmentData(user.user_id));
    dispatch(fetchData(user.user_id));
  }, [dispatch, user.user_id]);

  useEffect(() => {
    if (branchState.brnGetSuccess)   { setBranch(branchState.brnGetData);           dispatch(initBranchState()); }
    if (departState.depGetSuccess)   { setDepartmentList(departState.depGetData);    dispatch(initDepartState()); }
    if (shiftState.shiftGetSuccess)  { setShift(shiftState.shiftGetData);            dispatch(initShiftState());  }
  }, [branchState.brnGetSuccess, departState.depGetSuccess, shiftState.shiftGetSuccess]); // eslint-disable-line

  const showImage = useCallback((url) => {
    if (!url) return;
    const link = document.createElement("a");
    link.href = url; link.target = "blank_"; link.click();
  }, []);

  const handleNavigate = useCallback((data) => {
    if (data === "No AttendanceSettings") navigate("/attendance-setting");
  }, [navigate]);

  // Column defs are stable — only rebuilt if handleNavigate / showImage change (they won't)
  const columnDefs = useMemo(
    () => buildColumnDefs(handleNavigate, showImage),
    [handleNavigate, showImage]
  );

  // ── Live Attendance Fetch ──────────────────────────────────────────────────
  const getLiveAttendance = useCallback((branchId, shiftId, departmentId) => {
    dispatch(fetchLiveAttData({
      path: liveAttPath,
      data: { userId: user.user_id, branchId, shiftId, departmentId },
    }));
  }, [dispatch, liveAttPath, user.user_id]);

  useEffect(() => {
    getLiveAttendance(state.branchId, state.shiftId, state.departId);
    const interval = setInterval(() => {
      getLiveAttendance(state.branchId, state.shiftId, state.departId);
    }, 100000);
    return () => clearInterval(interval);
  }, []); // eslint-disable-line

  useEffect(() => {
    if (liveAttendanceState.liveAttGetSuccess) {
      const d = liveAttendanceState.liveAttGetData.data;
      if (searchQuery) {
        searchEmployees(searchQuery, d.liveAttendanceData);
      } else {
        setTotalStaffCount(d.totalStaffCount);
        setStaffList(d.liveAttendanceData);
        setAttendanceSummary(d.attendanceSummary);
        setFilterEmployeeList(d.liveAttendanceData);
        getData();
      }
      dispatch(initLiveAttState());
    }
    if (liveAttendanceState.liveAttGetError) {
      setTotalStaffCount(""); setStaffList([]); setAttendanceSummary({}); setFilterEmployeeList([]);
      dispatch(initLiveAttState());
    }
  }, [liveAttendanceState]); // eslint-disable-line

  const paginationPageSize         = 10;
  const paginationPageSizeSelector = [10, 20, 50, 100];

  const handleChange = ({ target: { name, value } }) => {
    setState((prev) => ({ ...prev, [name]: value }));
    getLiveAttendance(
      name === "branchId" ? value : state.branchId,
      name === "shiftId"  ? value : state.shiftId,
      name === "departId" ? value : state.departId
    );
  };

  const searchEmployees = (val, dataList) => {
    setSearchQuery(val);
    const filtered = dataList?.filter(
      (v) =>
        v.staffName?.toLowerCase().includes(val.toLowerCase()) ||
        v.employeeId?.toLowerCase().includes(val.toLowerCase())
    ) || [];
    setStaffList(filtered);
    setFilterEmployeeList(dataList);
  };

  const clearFilter = () => {
    getLiveAttendance("", "", "");
    setSearchQuery("");
    setState({ branchId: "", shiftId: "", departId: "" });
  };

  // ── Export Helpers ─────────────────────────────────────────────────────────
  const exportColumns = ["employeeId","staffName","designation","branchName","checkInLocation","punchIn","checkOutLocation","punchOut","status"];
  const exportHeaders = ["Employee ID","Staff Name","Designation","Branch","Check In Location","First In","Check Out Location","Last Out","Status"];

  const exportCSV = () => {
    setShowExportMenu(false);
    const rows = [exportHeaders.join(",")];
    staffList.forEach((row) => rows.push(exportColumns.map((col) => `"${row[col] ?? ""}"`).join(",")));
    const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href = url; a.download = `Live_Attendance_${new Date().toLocaleDateString()}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  const exportExcel = async () => {
    setShowExportMenu(false);
    try {
      const XLSX = await import("https://cdn.sheetjs.com/xlsx-0.20.1/package/xlsx.mjs");
      const wsData = [exportHeaders, ...staffList.map((row) => exportColumns.map((col) => row[col] ?? ""))];
      const ws = XLSX.utils.aoa_to_sheet(wsData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Live Attendance");
      XLSX.writeFile(wb, `Live_Attendance_${new Date().toLocaleDateString()}.xlsx`);
    } catch {
      const rows = [exportHeaders.join("\t")];
      staffList.forEach((row) => rows.push(exportColumns.map((col) => row[col] ?? "").join("\t")));
      const blob = new Blob([rows.join("\n")], { type: "application/vnd.ms-excel" });
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement("a");
      a.href = url; a.download = `Live_Attendance_${new Date().toLocaleDateString()}.xls`; a.click();
      URL.revokeObjectURL(url);
    }
  };

  const exportPDF = () => {
    setShowExportMenu(false);
    const printWindow = window.open("", "_blank");
    const tableRows = staffList.map((row) =>
      `<tr>${exportColumns.map((col) => `<td>${row[col] ?? "-"}</td>`).join("")}</tr>`
    ).join("");
    printWindow.document.write(`
      <html><head><title>Live Attendance</title>
        <style>
          body{font-family:Arial,sans-serif;font-size:11px;margin:20px}
          h2{color:#333;margin-bottom:10px}
          table{width:100%;border-collapse:collapse}
          th{background:#8660F8;color:white;padding:8px 6px;text-align:left;font-size:11px}
          td{padding:6px;border-bottom:1px solid #eee;font-size:11px}
          tr:nth-child(even){background:#f9f9f9}
          .footer{margin-top:15px;font-size:10px;color:gray}
        </style>
      </head><body>
        <h2>Live Attendance Report — ${new Date().toLocaleDateString()}</h2>
        <table>
          <thead><tr>${exportHeaders.map((h) => `<th>${h}</th>`).join("")}</tr></thead>
          <tbody>${tableRows}</tbody>
        </table>
        <div class="footer">Generated on ${new Date().toLocaleString()}</div>
      </body></html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => { printWindow.print(); printWindow.close(); }, 500);
  };

  // Dropdown item style — reads live themeColors state
  const dropdownItemStyle = {
    display: "flex", alignItems: "center", gap: "10px",
    width: "100%", padding: "11px 16px", border: "none",
    backgroundColor: themeColors.bgDropdown, cursor: "pointer",
    fontSize: "13px", fontWeight: "500", color: themeColors.dropdownText,
    textAlign: "left", transition: "background 0.15s",
  };

  // ── RENDER ─────────────────────────────────────────────────────────────────
  return (
    <div className="live-attendance-container" style={{ maxWidth: "100%", overflow: "hidden" }}>

      {/* Summary Cards */}
      <div className="d-flex align-items-center justify-content-between mt-2">
        <AttendanceSummary color="green-bg-1"    label="Present Employees" value={attendanceSummary.PunchIn || 0}            total={totalStaffCount} />
        <AttendanceSummary color="red-bg-1"      label="Absent Employees"  value={attendanceSummary.Absent || 0}             total={totalStaffCount} />
        <AttendanceSummary color="lavender-bg-1" label="Half Day"          value={0}                                         total={totalStaffCount} />
        <AttendanceSummary color="blue-bg-1"     label="Late Clock In"     value={attendanceSummary["Late Checkin"] || 0}    total={totalStaffCount} />
        <AttendanceSummary color="orange-bg-1"   label="Early Clock Out"   value={attendanceSummary["Early Checkout"] || 0} total={totalStaffCount} />
      </div>

      {/* Filter Row */}
      <div className="d-flex align-items-center justify-content-between mt-2 flex-wrap gap-2">
        <Form className="d-flex align-items-center justify-content-start gap-3 flex-wrap">
          <Form.Control
            placeholder="Search by Employee Name & ID"
            value={searchQuery}
            onChange={(e) => searchEmployees(e.target.value, filterEmployeeList)}
            className="universal-input-search"
            style={{ width: "250px" }}
          />
          <Form.Select name="branchId" value={state.branchId} onChange={handleChange} className="universal-input-one" style={{ width: "200px" }}>
            <option value="">Select Branches</option>
            {branch.map((row, idx) => <option value={row.branchId} key={idx}>{row.branch_name}</option>)}
          </Form.Select>
          <Form.Select name="shiftId" value={state.shiftId} onChange={handleChange} className="universal-input-one" style={{ width: "200px" }}>
            <option value="">Select Shifts</option>
            {shift.map((row, idx) => <option value={row.shiftId} key={idx}>{row.shiftName}</option>)}
          </Form.Select>
          <Form.Select name="departId" value={state.departId} onChange={handleChange} className="universal-input-one" style={{ width: "200px" }}>
            <option value="">Select Department</option>
            {departmentList.map((row, idx) => <option value={row.departmentId} key={idx}>{row.department_name}</option>)}
          </Form.Select>
          <Form.Group>
            {(searchQuery || state.shiftId || state.departId || state.branchId) && (
              <button type="button" className="clear" onClick={clearFilter}><MdClear /> Clear</button>
            )}
          </Form.Group>
        </Form>
      </div>

      {/* AG Grid */}
      <div
        className="ag-theme-quartz custom-grid mt-3"
        style={{ height: "calc(100vh - 320px)", width: "100%", maxWidth: "100%", overflow: "hidden", boxSizing: "border-box" }}
      >
        {liveAttendanceState.liveAttGetLoading ? (
          <TableSkeleton />
        ) : (
          <AgGridReact
            ref={gridRef}
            rowData={Array.isArray(staffList) ? staffList : []}
            columnDefs={columnDefs}
            rowHeight={52}
            headerHeight={44}
            pagination={true}
            paginationPageSize={paginationPageSize}
            paginationPageSizeSelector={paginationPageSizeSelector}
            onGridReady={onGridReady}
            domLayout="normal"
            suppressHorizontalScroll={false}
            suppressCellFocus={true}
            animateRows={true}
            enableCellTextSelection={true}
            ensureDomOrder={true}
            defaultColDef={{
              cellStyle:        { display: "flex", alignItems: "center" },
              resizable:        true,
              sortable:         true,
              minWidth:         80,
              wrapHeaderText:   false,
              autoHeaderHeight: false,
            }}
          />
        )}
      </div>

      {/* Pagination + Download Report */}
      <div className="d-flex align-items-center justify-content-between custom-pagination">
        {gridApi && <CustomPagination gridApi={gridApi} />}

        <div ref={dropdownRef} style={{ position: "relative" }}>
          <button
            type="button"
            onClick={() => setShowExportMenu((prev) => !prev)}
            style={{
              display: "flex", alignItems: "center", gap: "8px",
              padding: "10px 24px", borderRadius: "8px", border: "none",
              cursor: "pointer", fontSize: "13px", fontWeight: "600",
              backgroundColor: "#7C3AED", color: "#fff",
              boxShadow: "0 2px 8px rgba(124,58,237,0.25)", transition: "background 0.2s",
            }}
          >
            <FaDownload size={13} />
            Download Report
            <FaChevronUp size={12} style={{ transform: showExportMenu ? "rotate(0deg)" : "rotate(180deg)", transition: "transform 0.2s" }} />
          </button>

          {showExportMenu && (
            <div
              style={{
                position: "absolute", bottom: "110%", right: 0,
                backgroundColor: themeColors.bgDropdown,
                borderRadius: "10px",
                boxShadow: themeColors.isDark ? "0 4px 20px rgba(0,0,0,0.5)" : "0 4px 20px rgba(0,0,0,0.15)",
                border: `1px solid ${themeColors.borderDefault}`,
                overflow: "hidden", minWidth: "185px", zIndex: 1000,
              }}
            >
              <button type="button" onClick={exportExcel} style={dropdownItemStyle}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = themeColors.bgDropdownHover)}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = themeColors.bgDropdown)}>
                <RiFileExcel2Line size={16} color="#1D6F42" /> Export as Excel
              </button>
              <div style={{ height: "1px", backgroundColor: themeColors.divider }} />
              <button type="button" onClick={exportCSV} style={dropdownItemStyle}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = themeColors.bgDropdownHover)}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = themeColors.bgDropdown)}>
                <FaFileCsv size={16} color="#0070C0" /> Export as CSV
              </button>
              <div style={{ height: "1px", backgroundColor: themeColors.divider }} />
              <button type="button" onClick={exportPDF} style={dropdownItemStyle}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = themeColors.bgDropdownHover)}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = themeColors.bgDropdown)}>
                <FaFilePdf size={16} color="#E53935" /> Export as PDF
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LiveAttendance;