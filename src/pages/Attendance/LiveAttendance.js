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

  // ✅ Detect current theme for AG Grid class switching
  const [currentTheme, setCurrentTheme] = useState(
    document.documentElement.classList.contains('light') ||
      document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark'
  );

  useEffect(() => {
    // Function to check current theme from both class and data-theme
    const checkTheme = () => {
      const htmlElement = document.documentElement;

      // Check for light mode (either class="light" or data-theme="light")
      if (htmlElement.classList.contains('light') ||
        htmlElement.getAttribute('data-theme') === 'light') {
        setCurrentTheme('light');
        console.log('Theme detected: LIGHT'); // For debugging
      } else {
        setCurrentTheme('dark');
        console.log('Theme detected: DARK'); // For debugging
      }
    };

    // Check immediately
    checkTheme();

    // Watch for changes in both class and data-theme
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme'], // Watch both class and data-theme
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
    departId: ""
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
    if (data == "No AttendanceSettings") {
      navigate("/attendance-setting");
    }
  };

  const heading = [
    {
      headerName: "Employee ID",
      flex: 1,
      pinned: "left",
      cellRenderer: (rowData) => {
        return (
          <p
            style={{
              fontSize: "14px",
              fontWeight: "bold",
              color: "var(--text-primary)",
              margin: 0,
            }}
          >
            {rowData.data.employeeId}
          </p>
        );
      },
      cellStyle: {
        color: "var(--text-primary)",
      },
    },
    {
      headerName: "Staff Name",
      field: "staffName",
      flex: 2,
      pinned: "left",
      width: "350px",
      cellRenderer: (rowData) => {
        return (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "flex-start",
              gap: "10px",
              cursor: "pointer",
              height: "auto",
              overflow: "unset",
            }}
          >
            <div
              style={{
                width: "30px",
                height: "30px",
                border: "1px solid var(--border)",
                borderRadius: "50%",
                overflow: "hidden",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: getInitialColor(rowData.data.staffName),
                color: "#FFFFFF",
                fontWeight: "bold",
                fontSize: "12px",
              }}
            >
              {getInitials(rowData.data.staffName)}
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "flex-start",
                gap: "10px",
              }}
            >
              <h4 style={{
                fontWeight: "400",
                margin: 0,
                color: "var(--text-primary)"
              }}>
                {rowData.data.staffName}
              </h4>
            </div>
          </div>
        );
      },
    },
    {
      headerName: "Designation",
      width: "180px",
      cellStyle: {
        display: "flex",
        alignItems: "center",
        whiteSpace: "normal",
        lineHeight: "1.5",
        color: "var(--text-primary)",
      },
      autoHeight: true,
      cellRenderer: (rowData) => {
        return (
          <span style={{ color: "var(--text-primary)" }}>
            {rowData.data.designation ? rowData.data.designation : "-"}
          </span>
        );
      },
    },
    {
      headerName: "Branch",
      width: "180px",
      cellStyle: {
        display: "flex",
        alignItems: "center",
        whiteSpace: "normal",
        lineHeight: "1.5",
        color: "var(--text-primary)",
      },
      autoHeight: true,
      cellRenderer: (rowData) => {
        return (
          <span style={{ color: "var(--text-primary)" }}>
            {rowData.data.branchName ? rowData.data.branchName : "-"}
          </span>
        );
      },
    },
    {
      headerName: "Check In Image",
      width: "180px",
      cellRenderer: (rowData) => {
        return rowData.data.clockInImage ? (
          <div
            style={{
              backgroundColor: getInitialColor(rowData.data.staffName),
              cursor: "pointer",
            }}
            className="table-row-image"
            onClick={() => showImage(rowData.data.clockInImage)}
          >
            <img
              src={rowData.data.clockInImage}
              style={{ width: "40px", height: "40px", borderRadius: "50%" }}
              alt="Check In"
            />
          </div>
        ) : (
          <span style={{ color: "var(--text-muted)" }}>-</span>
        );
      },
    },
    {
      headerName: "Check In Location",
      width: "180px",
      cellStyle: {
        display: "flex",
        alignItems: "center",
        whiteSpace: "normal",
        lineHeight: "1.5",
        color: "var(--text-primary)",
      },
      autoHeight: true,
      cellRenderer: (rowData) => {
        return (
          <span style={{ color: "var(--text-primary)" }}>
            {rowData.data.checkInLocation ? rowData.data.checkInLocation : "-"}
          </span>
        );
      },
    },
    {
      headerName: "First In",
      width: "180px",
      cellRenderer: (rowData) => {
        return (
          <span style={{ color: "var(--text-primary)" }}>
            {rowData.data.punchIn ? rowData.data.punchIn : "-"}
          </span>
        );
      },
    },
    {
      headerName: "Check Out Image",
      field: "punchOut",
      width: "180px",
      cellRenderer: (rowData) => {
        return rowData.data.clockOutImage ? (
          <div
            style={{
              backgroundColor: getInitialColor(rowData.data.staffName),
              cursor: "pointer",
            }}
            className="table-row-image"
            onClick={() => showImage(rowData.data.clockOutImage)}
          >
            <img
              src={rowData.data.clockOutImage}
              style={{ width: "40px", height: "40px", borderRadius: "50%" }}
              alt="Check Out"
            />
          </div>
        ) : (
          <span style={{ color: "var(--text-muted)" }}>-</span>
        );
      },
    },
    {
      headerName: "Check Out Location",
      width: "180px",
      cellStyle: {
        display: "flex",
        alignItems: "center",
        whiteSpace: "normal",
        lineHeight: "1.5",
        color: "var(--text-primary)",
      },
      autoHeight: true,
      cellRenderer: (rowData) => {
        return (
          <span style={{ color: "var(--text-primary)" }}>
            {rowData.data.checkOutLocation
              ? rowData.data.checkOutLocation
              : "-"}
          </span>
        );
      },
    },
    {
      headerName: "Last Out",
      field: "punchOut",
      width: "180px",
      cellRenderer: (rowData) => {
        return (
          <span style={{ color: "var(--text-primary)" }}>
            {rowData.data.punchOut ? rowData.data.punchOut : "-"}
          </span>
        );
      },
    },
    {
      headerName: "Status",
      field: "status",
      pinned: "right",
      cellRenderer: (rowData) => {
        // Status class mapping
        const getStatusClass = (code) => {
          switch (code) {
            case "0": return "status-not-marked";
            case "1": return "status-punch-in";
            case "2": return "status-punch-out";
            case "3": return "status-early-check-out";
            case "4": return "status-late-check-in";
            case "5": return "status-no-shift-ass";
            case "6": return "status-no-punch-in";
            case "11": return "status-no-att-set";
            default: return "";
          }
        };

        return (
          <div
            className={getStatusClass(rowData.data.statusCode)}
            style={{
              textAlign: "center",
              width: "160px",
              height: "30px",
              lineHeight: "30px",
              borderRadius: "7px",
              border: "none",
              padding: "0px 10px",
              marginTop: "6px",
              cursor: "pointer",
              fontWeight: "500",
              fontSize: "12px",
            }}
            onClick={() => handleNavigate(rowData.data.status)}
          >
            {formatHeader(rowData.data.status)}
          </div>
        );
      },
    },
  ];

  const getLiveAttendance = useCallback((branchId, shiftId, departmentId) => {
    const data = {
      path: liveAttPath,
      data: {
        userId: user.user_id,
        branchId: branchId,
        shiftId: shiftId,
        departmentId: departmentId,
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
        searchEmployees(searchQuery, liveAttendanceState.liveAttGetData.data.liveAttendanceData)
      }
      else {
        setTotalStaffCount(
          liveAttendanceState.liveAttGetData.data.totalStaffCount
        );
        setStaffList(liveAttendanceState.liveAttGetData.data.liveAttendanceData);
        setAttendanceSummary(
          liveAttendanceState.liveAttGetData.data.attendanceSummary
        );
        setFilterEmployeeList(
          liveAttendanceState.liveAttGetData.data.liveAttendanceData
        );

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
    setState((pre) => ({
      ...pre,
      [name]: value,
    }));
    getLiveAttendance(
      name == "branchId" ? value : state.branchId,
      name == "shiftId" ? value : state.shiftId,
      name == "departId" ? value : state.departId
    );
  };

  const filterLiveAttendance = (value, dataList) => {
    setFilterByValue(value);
    const filteredEmployees = dataList?.filter(
      (v) => v.status?.toLowerCase().trim() === value.toLowerCase().trim()
    ) || [];
    setFilterEmployeeList(dataList)
    setStaffList(filteredEmployees);
  };

  const searchEmployees = (val, dataList) => {
    setSearchQuery(val);
    const filteredEmployees = dataList?.filter(
      (v) =>
        v.staffName.toLowerCase().includes(val.toLowerCase()) ||
        v.employeeId.toLowerCase().includes(val.toLowerCase())
    ) || [];
    setStaffList(filteredEmployees);
    setFilterEmployeeList(dataList)
  };

  const clearFilter = () => {
    getLiveAttendance("", "", "");
    setSearchQuery("")
    setState((pre) => ({
      ...pre,
      branchId: "",
      shiftId: "",
      departId: ""
    }))
  }

  return (
    <div className="live-attendance-container">
      {/* Attendance Summary Cards - Smaller and aligned in single row */}
      <div className="attendance-summary-row">
        <AttendanceSummary
          color="green-bg-1"
          label="Present Employee"
          value={attendanceSummary.PunchIn || 0}
          total={totalStaffCount}
        />
        <AttendanceSummary
          color="red-bg-1"
          label="Absent Employee"
          value={attendanceSummary.Absent || 0}
          total={totalStaffCount}
        />
        <AttendanceSummary
          color="lavender-bg-1"
          label="Half Day"
          value={0}
          total={totalStaffCount}
        />
        <AttendanceSummary
          color="blue-bg-1"
          label="Late Clock In"
          value={attendanceSummary["Late Checkin"] || 0}
          total={totalStaffCount}
        />
        <AttendanceSummary
          color="orange-bg-1"
          label="Early Clock Out"
          value={attendanceSummary["Early Checkout"] || 0}
          total={totalStaffCount}
        />
      </div>

    {/* Filter section - Single column with bottom border */}
<Form className="filter-section">
  <Form.Control
    type="text"
    placeholder="Search by Employee Name & ID"
    value={searchQuery}
    onChange={(e) => searchEmployees(e.target.value, filterEmployeeList)}
    className="universal-input"
  />

  <Form.Select
    name="branchId"
    value={state.branchId}
    onChange={handleChange}
    className="universal-input"
  >
    <option value="">Select Branches</option>
    {branch.map((row) => (
      <option key={row.branchId} value={row.branchId}>
        {row.branch_name}
      </option>
    ))}
  </Form.Select>

  <Form.Select
    name="shiftId"
    value={state.shiftId}
    onChange={handleChange}
    className="universal-input"
  >
    <option value="">Select Shifts</option>
    {shift.map((row) => (
      <option key={row.shiftId} value={row.shiftId}>
        {row.shiftName}
      </option>
    ))}
  </Form.Select>

  <Form.Select
    name="departId"
    value={state.departId}
    onChange={handleChange}
    className="universal-input"
  >
    <option value="">Select Department</option>
    {departmentList.map((row) => (
      <option key={row.departmentId} value={row.departmentId}>
        {row.department_name}
      </option>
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
        className={`${currentTheme === 'light' ? 'ag-theme-quartz' : 'ag-theme-quartz-dark'} custom-grid mt-3`}
        style={{ height: "60vh", width: "100%" }}
      >
        {liveAttendanceState.liveAttGetLoading ? (
          <TableSkeleton />
        ) : (
          <AgGridReact
            rowData={Array.isArray(staffList) ? staffList : []}
            columnDefs={heading}
            domLayout="normal"
            rowHeight={50}
            headerHeight={45}
            pagination={true}
            paginationPageSize={paginationPageSize}
            onGridReady={onGridReady}
            suppressCellFocus={true}
            defaultColDef={{
              resizable: true,
              sortable: true,
              filter: true,
              wrapText: true,
              autoHeight: true,
              cellStyle: {
                display: 'flex',
                alignItems: 'center',
                whiteSpace: 'normal',
                lineHeight: '1.4',
                padding: '6px 4px',
              }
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