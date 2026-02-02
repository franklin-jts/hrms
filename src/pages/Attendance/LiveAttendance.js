import "./attendanceStyle.css";
import { useState, useCallback, useEffect } from "react";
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

  const onGridReady = (params) => {
    setGridApi(params.api);
  };

  const getData = useCallback(() => {
    dispatch(fetchBranchData(user.user_id));
    dispatch(fetchDepartmentData(user.user_id));
    dispatch(fetchData(user.user_id));
  }, []);

  // useEffect(() => {
  //   getData();
  // }, []);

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
              color: "gray",
              fontWeight: "bold",
            }}
          >
            {rowData.data.employeeId}
          </p>
        );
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
          <>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "flex-start",
                gap: "10px",
                cursor: "pointer",
                height: "auto", // Adjusted from fixed height
                overflow: "unset",
              }}
            >
              <div
                style={{
                  width: "30px",
                  height: "30px",
                  border: "1px solid lightgray",
                  borderRadius: "50%",
                  overflow: "hidden",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: getInitialColor(rowData.data.staffName), // 🎯 Apply color
                  color: "white", // Text contrast
                  fontWeight: "bold",
                  fontSize: "12px",
                }}
              >
                {getInitials(rowData.data.staffName)}

                {/* <img
                  src={Avatar}
                  style={{ width: "40px", height: "40px", borderRadius: "50%" }}
                /> */}
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "flex-start",
                  gap: "10px",
                }}
              >
                <h4 style={{ fontWeight: "400" }}>{rowData.data.staffName}</h4>
              </div>
            </div>
          </>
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
      },
      autoHeight: true,
      cellRenderer: (rowData) => {
        return (
          <span>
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
      },
      autoHeight: true,
      cellRenderer: (rowData) => {
        return (
          <span>{rowData.data.branchName ? rowData.data.branchName : "-"}</span>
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
            }}
            className="table-row-image"
            onClick={() => showImage(rowData.data.clockInImage)}
          >
            (
            <img
              src={rowData.data.clockInImage}
              style={{ width: "40px", height: "40px", borderRadius: "50%" }}
            />
            )
          </div>
        ) : (
          "-"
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
      },
      autoHeight: true,
      cellRenderer: (rowData) => {
        return (
          <span>
            {rowData.data.checkInLocation ? rowData.data.checkInLocation : "-"}
          </span>
        );
      },
    },
    {
      headerName: "First In",
      width: "180px",
      cellRenderer: (rowData) => {
        return <span>{rowData.data.punchIn ? rowData.data.punchIn : "-"}</span>;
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
            }}
            className="table-row-image"
            onClick={() => showImage(rowData.data.clockOutImage)}
          >
            (
            <img
              src={rowData.data.clockOutImage}
              style={{ width: "40px", height: "40px", borderRadius: "50%" }}
            />
            )
          </div>
        ) : (
          "-"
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
      },
      autoHeight: true,
      cellRenderer: (rowData) => {
        return (
          <span>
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
          <span>{rowData.data.punchOut ? rowData.data.punchOut : "-"}</span>
        );
      },
    },
    {
      headerName: "Status",
      field: "status",
      pinned: "right",
      cellRenderer: (rowData) => {
        return (
          <>
            <div
              className={
                rowData.data.statusCode == "0"
                  ? "status-not-marked"
                  : rowData.data.statusCode == "1"
                    ? "status-punch-in"
                    : rowData.data.statusCode == "2"
                      ? "status-punch-out"
                      : rowData.data.statusCode == "3"
                        ? "status-early-check-out"
                        : rowData.data.statusCode == "4"
                          ? "status-late-check-in"
                          : rowData.data.statusCode == "5"
                            ? "status-no-shift-ass"
                            : rowData.data.statusCode == "6"
                              ? "status-no-punch-in"
                              : rowData.data.statusCode == "11"
                                ? "status-no-att-set"
                                : ""
              }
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
              }}
              onClick={() => handleNavigate(rowData.data.status)}
            >
              {formatHeader(rowData.data.status)}
            </div>
          </>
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

  // useEffect(() => {
  //   getLiveAttendance(state.branchId, state.shiftId);
  // }, []);

  useEffect(() => {
    getLiveAttendance(state.branchId, state.shiftId, state.departId);

    const interval = setInterval(() => {
      getLiveAttendance(state.branchId, state.shiftId, state.departId);
    }, 100000);

    return () => clearInterval(interval); // Clean up interval on unmount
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
    setFilterEmployeeList(dataList) //filterEmployeeList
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
    <div>
      <div className="d-flex align-items-center justify-content-between mt-2">
        <AttendanceSummary
          color="green-bg-1"
          label="Present Employees"
          value={attendanceSummary.PunchIn || 0}
          total={totalStaffCount}
        />

        <AttendanceSummary
          color="red-bg-1"
          label="Absent Employees"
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
          value={
            attendanceSummary["Late Checkin"] || 0
          }
          total={totalStaffCount}
        />

        <AttendanceSummary
          color="orange-bg-1"
          label="Early Clock Out"
          value={
            attendanceSummary["Early Checkout"] || 0
          }
          total={totalStaffCount}
        />
      </div>

      <Form className="d-flex align-items-center justify-content-start gap-3 mt-2">
        <Form.Control
          placeholder="Search by Employee Name & ID"
          value={searchQuery}
          onChange={(e) => searchEmployees(e.target.value, filterEmployeeList)}
          className="universal-input-search"
          style={{ width: "250px" }}
        />

        <Form.Select
          name="branchId"
          value={state.branchId}
          onChange={handleChange}
          className="universal-input-one"
          style={{ width: "200px" }}
        >
          <option value="">Select Branches</option>
          {branch.map((row, idx) => {
            return (
              <option value={row.branchId} key={idx}>
                {row.branch_name}
              </option>
            );
          })}
        </Form.Select>
        <Form.Select
          name="shiftId"
          value={state.shiftId}
          onChange={handleChange}
          className="universal-input-one"
          style={{ width: "200px" }}
        >
          <option value="">Select Shifts</option>
          {shift.map((row, idx) => {
            return (
              <option value={row.shiftId} key={idx}>
                {row.shiftName}
              </option>
            );
          })}
        </Form.Select>

        <Form.Select
          name="departId"
          value={state.departId}
          onChange={handleChange}
          className="universal-input-one"
          style={{ width: "200px" }}
        >
          <option value="">Select Department</option>
          {departmentList.map((row, idx) => {
            return (
              <option value={row.departmentId} key={idx}>
                {row.department_name}
              </option>
            );
          })}
        </Form.Select>

        <Form.Group>
          {
            (searchQuery ||
              state.shiftId ||
              state.departId ||
              state.branchId) && <button type="button" className="clear" onClick={clearFilter}>
              <MdClear /> Clear
            </button>
          }
        </Form.Group>
      </Form>

      <div
        className="ag-theme-quartz custom-grid mt-3"
        style={{  height: "70vh", width: "100%" }}
      >
        {liveAttendanceState.liveAttGetLoading ? (
          <TableSkeleton />
        ) : (
          <AgGridReact
            rowData={Array.isArray(staffList) ? staffList : []}
            columnDefs={heading}
            domLayout="normal" // Changed from omLayout="autoHeight"
            rowHeight={60} // Increased from 45px for better spacing
            headerHeight={50}
            pagination={true}
            paginationPageSize={paginationPageSize}
            onGridReady={onGridReady}
            suppressCellFocus={true}
            defaultColDef={{ // Add default column config
              resizable: true,
              sortable: true,
              filter: true,
              wrapText: true,
              autoHeight: true,
              cellStyle: {
                display: 'flex',
                alignItems: 'center',
                whiteSpace: 'normal',
                lineHeight: '1.5',
                padding: '8px 4px'
              }
            }}
          />
        )}
      </div>
      <div className="d-flex align-items-center justify-content-between custom-pagination">
        {gridApi && <CustomPagination gridApi={gridApi} />}
      </div>
    </div>
  );
};

export default LiveAttendance;



/*


 if (state.commonGetData == undefined || state.commonGetData == "") {
        setUsersList([]);
        setFilteredUsersList([]);
        dispatch(initState());
      } else {
        if (filterUser) {
          handleSearch(filterUser, state.commonGetData);
        } else {
          setUsersList(state.commonGetData);
          setFilteredUsersList(state.commonGetData);
          dispatch(initState());
        }
      }




*/ 