import "./attendanceStyle.css";
import { useState, useCallback, useEffect, useRef } from "react";
import { Col, Form, Row } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { AgGridReact } from "ag-grid-react";
import { MdClear } from 'react-icons/md';
import { getInitials, getInitialColor, formatHeader } from "../../services/commonServices";
import CustomPagination from "../../components/CustomPagination";
import TableSkeleton from "../../components/table/TableSkeleton.js";
import {
  fetchBranchData,
  initBranchState,
} from "../../redux/slices/branchSlice";
import {
  fetchDepartmentData,
  initDepartState,
} from "../../redux/slices/departmentSlice";
import { fetchData, initShiftState } from "../../redux/slices/shiftsSlice";
import {
  fetchLiveAttData,
  initLiveAttState,
} from "../../redux/slices/liveAttendanceSlice";
import { useDispatch, useSelector } from "react-redux";
import { liveAttendancePath } from "../../services/config";
import { HasPermission } from "../../services/hasPermission";
import AttendanceSummary from "../../components/InfoCard/attendanceInfoCard";

/* ─────────────────────────────────────────────
   Base cell style — flex + vertically centered
   ───────────────────────────────────────────── */
const BASE_CELL_STYLE = {
  display: "flex",
  alignItems: "center",
  padding: "0 12px",
  overflow: "hidden",
};

/* ─────────────────────────────────────────────
   Status code → CSS class mapping
   ───────────────────────────────────────────── */
const getStatusClass = (code) => {
  switch (code) {
    case "0":  return "status-not-marked";
    case "1":  return "status-punch-in";
    case "2":  return "status-punch-out";
    case "3":  return "status-early-check-out";
    case "4":  return "status-late-check-in";
    case "5":  return "status-no-shift-ass";
    case "6":  return "status-no-punch-in";
    case "11": return "status-no-att-set";
    default:   return "status-not-marked";
  }
};

const LiveAttendance = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const user = JSON.parse(localStorage.getItem("user_data")) || {};

  const branchState = useSelector((state) => state.branch);
  const departState = useSelector((state) => state.department);
  const shiftState = useSelector((state) => state.shift);
  const liveAttendanceState = useSelector((state) => state.liveAttendance);
  const liveAttPath = liveAttendancePath;

  const [gridApi, setGridApi] = useState(null);

  const [currentTheme, setCurrentTheme] = useState(
    document.documentElement.classList.contains('light') ||
      document.documentElement.getAttribute('data-theme') === 'light'
      ? 'light'
      : 'dark'
  );

  useEffect(() => {
    const checkTheme = () => {
      const htmlElement = document.documentElement;
      if (
        htmlElement.classList.contains('light') ||
        htmlElement.getAttribute('data-theme') === 'light'
      ) {
        setCurrentTheme('light');
      } else {
        setCurrentTheme('dark');
      }
    };
    checkTheme();
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme'],
    });
    return () => observer.disconnect();
  }, []);

  const onGridReady = (params) => {
    setGridApi(params.api);
  };

  const getData = useCallback(() => {
    dispatch(fetchBranchData(user.user_id));
    dispatch(fetchDepartmentData(user.user_id));
    dispatch(fetchData(user.user_id));
  }, []);

  const [branch, setBranch] = useState([]);
  const [shift, setShift] = useState([]);
  const [attendanceSummary, setAttendanceSummary] = useState({});
  const [staffList, setStaffList] = useState([]);
  const [totalStaffCount, setTotalStaffCount] = useState("");
  const [departmentList, setDepartmentList] = useState([]);
  const [filterEmployeeList, setFilterEmployeeList] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterByValue, setFilterByValue] = useState("");

  const [state, setState] = useState({
    branchId: "",
    shiftId: "",
    departId: "",
  });

  useEffect(() => {
    if (branchState.brnGetSuccess) {
      setBranch(branchState.brnGetData);
      dispatch(initBranchState());
    }
    if (departState.depGetSuccess) {
      setDepartmentList(departState.depGetData);
      dispatch(initDepartState());
    }
    if (shiftState.shiftGetSuccess) {
      setShift(shiftState.shiftGetData);
      dispatch(initShiftState());
    }
  }, [
    branchState.brnGetSuccess,
    departState.depGetSuccess,
    shiftState.shiftGetSuccess,
  ]);

  const showImage = (url) => {
    let link = document.createElement("a");
    link.href = url;
    link.target = "blank_";
    link.click();
  };

  const handleNavigate = (data) => {
    if (data === "No AttendanceSettings") {
      navigate("/attendance-setting");
    }
  };

  /* ─────────────────────────────────────────────
     COLUMN DEFINITIONS — ALIGNMENT FIXED
     ───────────────────────────────────────────── */
  const heading = [
    /* ── S.No ── */
    {
      headerName: "S.No",
      width: 70,
      pinned: "left",
      cellStyle: { ...BASE_CELL_STYLE, justifyContent: "center" },
      headerClass: "ag-header-center",
      cellRenderer: (params) => (
        <span style={{
          fontSize: "13px",
          color: "var(--text-muted)",
          fontFamily: "'Outfit', sans-serif",
        }}>
          {params.node.rowIndex + 1}
        </span>
      ),
    },

    /* ── Employee ID ── */
    {
      headerName: "Employee ID",
      field: "employeeId",
      width: 140,
      pinned: "left",
      cellStyle: { ...BASE_CELL_STYLE },
      cellRenderer: (rowData) => (
        <span style={{
          fontSize: "13px",
          fontWeight: "400",
          color: "var(--text-primary)",
          fontFamily: "'Outfit', sans-serif",
          whiteSpace: "nowrap",
        }}>
          {rowData.data.employeeId}
        </span>
      ),
    },

    /* ── Staff Name ── */
    {
      headerName: "Staff Name",
      field: "staffName",
      width: 220,
      pinned: "left",
      cellStyle: { ...BASE_CELL_STYLE },
      cellRenderer: (rowData) => (
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          width: "100%",
          overflow: "hidden",
        }}>
          {/* Avatar */}
          <div style={{
            width: "32px",
            height: "32px",
            minWidth: "32px",
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: getInitialColor(rowData.data.staffName),
            color: "#FFFFFF",
            fontWeight: "600",
            fontSize: "12px",
            flexShrink: 0,
          }}>
            {getInitials(rowData.data.staffName)}
          </div>
          {/* Name */}
          <span style={{
            fontWeight: "500",
            fontSize: "13px",
            color: "var(--text-primary)",
            fontFamily: "'Outfit', sans-serif",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}>
            {rowData.data.staffName}
          </span>
        </div>
      ),
    },

    /* ── Designation ── */
    {
      headerName: "Designation",
      field: "designation",
      width: 170,
      cellStyle: { ...BASE_CELL_STYLE },
      cellRenderer: (rowData) => (
        <span style={{
          color: "var(--text-primary)",
          fontSize: "13px",
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}>
          {rowData.data.designation || "-"}
        </span>
      ),
    },

    /* ── Branch ── */
    {
      headerName: "Branch",
      field: "branchName",
      width: 180,
      cellStyle: { ...BASE_CELL_STYLE },
      /* FIX: Branch was showing long comma list — truncate with ellipsis */
      cellRenderer: (rowData) => (
        <span
          title={rowData.data.branchName || "-"}   /* tooltip on hover */
          style={{
            color: "var(--text-primary)",
            fontSize: "13px",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            display: "block",
            width: "100%",
          }}
        >
          {rowData.data.branchName || "-"}
        </span>
      ),
    },

    /* ── Check In Image ── */
    {
      headerName: "In Image",       /* FIX: was "Check In Image" — header was clipping */
      field: "clockInImage",
      width: 100,
      cellStyle: { ...BASE_CELL_STYLE, justifyContent: "center" },
      headerClass: "ag-header-center",
      cellRenderer: (rowData) =>
        rowData.data.clockInImage ? (
          <div style={{ cursor: "pointer" }} onClick={() => showImage(rowData.data.clockInImage)}>
            <img
              src={rowData.data.clockInImage}
              style={{ width: "34px", height: "34px", borderRadius: "50%", objectFit: "cover" }}
              alt="In"
            />
          </div>
        ) : (
          <span style={{ color: "var(--text-muted)", fontSize: "13px" }}>-</span>
        ),
    },

    /* ── Check In Location ── */
    {
      headerName: "In Location",
      field: "checkInLocation",
      width: 160,
      cellStyle: { ...BASE_CELL_STYLE },
      cellRenderer: (rowData) => (
        <span
          title={rowData.data.checkInLocation || "-"}
          style={{
            color: "var(--text-primary)",
            fontSize: "13px",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            display: "block",
            width: "100%",
          }}
        >
          {rowData.data.checkInLocation || "-"}
        </span>
      ),
    },

    /* ── First In ── */
    {
      headerName: "First In",
      field: "punchIn",
      width: 110,
      cellStyle: { ...BASE_CELL_STYLE },
      cellRenderer: (rowData) => (
        <span style={{ color: "var(--text-primary)", fontSize: "13px", whiteSpace: "nowrap" }}>
          {rowData.data.punchIn || "-"}
        </span>
      ),
    },

    /* ── Check Out Image ── */
    {
      headerName: "Out Image",      /* FIX: shortened to prevent clipping */
      field: "clockOutImage",
      width: 100,
      cellStyle: { ...BASE_CELL_STYLE, justifyContent: "center" },
      headerClass: "ag-header-center",
      cellRenderer: (rowData) =>
        rowData.data.clockOutImage ? (
          <div style={{ cursor: "pointer" }} onClick={() => showImage(rowData.data.clockOutImage)}>
            <img
              src={rowData.data.clockOutImage}
              style={{ width: "34px", height: "34px", borderRadius: "50%", objectFit: "cover" }}
              alt="Out"
            />
          </div>
        ) : (
          <span style={{ color: "var(--text-muted)", fontSize: "13px" }}>-</span>
        ),
    },

    /* ── Check Out Location ── */
    {
      headerName: "Out Location",
      field: "checkOutLocation",
      width: 160,
      cellStyle: { ...BASE_CELL_STYLE },
      cellRenderer: (rowData) => (
        <span
          title={rowData.data.checkOutLocation || "-"}
          style={{
            color: "var(--text-primary)",
            fontSize: "13px",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            display: "block",
            width: "100%",
          }}
        >
          {rowData.data.checkOutLocation || "-"}
        </span>
      ),
    },

    /* ── Last Out ── */
    {
      headerName: "Last Out",
      field: "punchOut",
      width: 110,
      cellStyle: { ...BASE_CELL_STYLE },
      cellRenderer: (rowData) => (
        <span style={{ color: "var(--text-primary)", fontSize: "13px", whiteSpace: "nowrap" }}>
          {rowData.data.punchOut || "-"}
        </span>
      ),
    },

    /* ── Status ── */
    {
      headerName: "Status",
      field: "status",
      pinned: "right",
      width: 170,
      cellStyle: {
        ...BASE_CELL_STYLE,
        justifyContent: "center",   /* FIX: center the badge in the cell */
      },
      headerClass: "ag-header-center",
      cellRenderer: (rowData) => (
        /*
         * FIX: status badge was stretching full cell width.
         * Now it's inline-flex with auto width controlled by CSS class.
         * The wrapper div just centers it inside the cell.
         */
        <div style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
        }}>
          <div
            className={getStatusClass(rowData.data.statusCode)}
            onClick={() => handleNavigate(rowData.data.status)}
            style={{ cursor: "pointer" }}
          >
            {formatHeader(rowData.data.status)}
          </div>
        </div>
      ),
    },
  ];

  /* ─── data fetching ─── */
  const getLiveAttendance = useCallback((branchId, shiftId, departmentId) => {
    const data = {
      path: liveAttPath,
      data: {
        userId: user.user_id,
        branchId,
        shiftId,
        departmentId,
      },
    };
    dispatch(fetchLiveAttData(data));
  }, []);

  useEffect(() => {
    getLiveAttendance(state.branchId, state.shiftId, state.departId);
    const interval = setInterval(() => {
      getLiveAttendance(state.branchId, state.shiftId, state.departId);
    }, 100000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (liveAttendanceState.liveAttGetSuccess) {
      if (searchQuery) {
        searchEmployees(
          searchQuery,
          liveAttendanceState.liveAttGetData.data.liveAttendanceData
        );
      } else {
        setTotalStaffCount(liveAttendanceState.liveAttGetData.data.totalStaffCount);
        setStaffList(liveAttendanceState.liveAttGetData.data.liveAttendanceData);
        setAttendanceSummary(liveAttendanceState.liveAttGetData.data.attendanceSummary);
        setFilterEmployeeList(liveAttendanceState.liveAttGetData.data.liveAttendanceData);
        getData();
      }
      dispatch(initLiveAttState());
    }

    if (liveAttendanceState.liveAttGetError) {
      setTotalStaffCount("");
      setStaffList([]);
      setAttendanceSummary({});
      setFilterEmployeeList([]);
      dispatch(initLiveAttState());
    }
  }, [liveAttendanceState]);

  const paginationPageSize = 10;
  const paginationPageSizeSelector = [10, 20, 50, 100];

  const handleChange = ({ target: { name, value } }) => {
    setState((pre) => ({ ...pre, [name]: value }));
    getLiveAttendance(
      name === "branchId" ? value : state.branchId,
      name === "shiftId"  ? value : state.shiftId,
      name === "departId" ? value : state.departId
    );
  };

  const filterLiveAttendance = (value, dataList) => {
    setFilterByValue(value);
    const filteredEmployees =
      dataList?.filter(
        (v) => v.status?.toLowerCase().trim() === value.toLowerCase().trim()
      ) || [];
    setFilterEmployeeList(dataList);
    setStaffList(filteredEmployees);
  };

  const searchEmployees = (val, dataList) => {
    setSearchQuery(val);
    const filteredEmployees =
      dataList?.filter(
        (v) =>
          v.staffName.toLowerCase().includes(val.toLowerCase()) ||
          v.employeeId.toLowerCase().includes(val.toLowerCase())
      ) || [];
    setStaffList(filteredEmployees);
    setFilterEmployeeList(dataList);
  };

  const clearFilter = () => {
    getLiveAttendance("", "", "");
    setSearchQuery("");
    setState({ branchId: "", shiftId: "", departId: "" });
  };

  return (
    <div className="live-attendance-container">
      {/* Attendance Summary Cards */}
      <div className="attendance-summary-row">
        <AttendanceSummary color="green-bg-1"   label="Present Employee" value={attendanceSummary.PunchIn || 0}                 total={totalStaffCount} />
        <AttendanceSummary color="red-bg-1"     label="Absent Employee"  value={attendanceSummary.Absent || 0}                  total={totalStaffCount} />
        <AttendanceSummary color="lavender-bg-1" label="Half Day"        value={0}                                              total={totalStaffCount} />
        <AttendanceSummary color="blue-bg-1"    label="Late Clock In"    value={attendanceSummary["Late Checkin"] || 0}         total={totalStaffCount} />
        <AttendanceSummary color="orange-bg-1"  label="Early Clock Out"  value={attendanceSummary["Early Checkout"] || 0}       total={totalStaffCount} />
      </div>

      {/* Filters */}
      <Form className="filter-section">
        <Form.Control
          type="text"
          placeholder="Search by Employee Name & ID"
          value={searchQuery}
          onChange={(e) => searchEmployees(e.target.value, filterEmployeeList)}
          className="universal-input"
        />
        <Form.Select name="branchId" value={state.branchId} onChange={handleChange} className="universal-input">
          <option value="">Select Branches</option>
          {branch.map((row) => (
            <option key={row.branchId} value={row.branchId}>{row.branch_name}</option>
          ))}
        </Form.Select>
        <Form.Select name="shiftId" value={state.shiftId} onChange={handleChange} className="universal-input">
          <option value="">Select Shifts</option>
          {shift.map((row) => (
            <option key={row.shiftId} value={row.shiftId}>{row.shiftName}</option>
          ))}
        </Form.Select>
        <Form.Select name="departId" value={state.departId} onChange={handleChange} className="universal-input">
          <option value="">Select Department</option>
          {departmentList.map((row) => (
            <option key={row.departmentId} value={row.departmentId}>{row.department_name}</option>
          ))}
        </Form.Select>
        {(searchQuery || state.shiftId || state.departId || state.branchId) && (
          <button type="button" className="clear" onClick={clearFilter}>
            <MdClear /> Clear
          </button>
        )}
      </Form>

      {/* AG Grid */}
      <div
        className={`${
          currentTheme === 'light' ? 'ag-theme-quartz' : 'ag-theme-quartz-dark'
        } custom-grid mt-3`}
        style={{ height: "60vh", width: "100%" }}
      >
        {liveAttendanceState.liveAttGetLoading ? (
          <TableSkeleton />
        ) : (
          <AgGridReact
            rowData={Array.isArray(staffList) ? staffList : []}
            columnDefs={heading}
            domLayout="normal"
            rowHeight={52}
            headerHeight={45}
            pagination={true}
            paginationPageSize={paginationPageSize}
            onGridReady={onGridReady}
            suppressCellFocus={true}
            defaultColDef={{
              resizable: true,
              sortable: true,
              filter: false,          /* FIX: filter:true was adding filter icon causing column clutter */
              cellStyle: BASE_CELL_STYLE,
              suppressMovable: false,
            }}
          />
        )}
      </div>

      <div className="custom-pagination">
        {gridApi && <CustomPagination gridApi={gridApi} />}
      </div>
    </div>
  );
};

export default LiveAttendance;