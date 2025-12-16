import "./attendanceStyle.css";
import { useEffect, useState } from "react";
import { Form } from "react-bootstrap";
import Calendar from "react-calendar";
import { AgGridReact } from "ag-grid-react";
import { useNavigate } from "react-router-dom";
import DatePicker from "react-datepicker";
import ButtonCom from "../../components/button/button";
import { ToastContainer, toast } from "react-toastify";
import Dropdown from "react-bootstrap/Dropdown";
import { RxCross2 } from "react-icons/rx";
import { MdClear } from 'react-icons/md';
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import Select from "react-select";
import makeAnimated from "react-select/animated";
import TableSkeleton from "../../components/table/TableSkeleton.js";

import CustomPagination from "../../components/CustomPagination";

import {
  getCapitalizeWord,
  getCurrentDate,
  getAttendanceFormattedData,
  downloadCSV,
  getInitials,
  getInitialColor,
  getDateWithMonthName,
  generateTimeSlots,
  formatHeader
} from "../../services/commonServices";
import {
  fetchBranchData,
  initBranchState,
} from "../../redux/slices/branchSlice";
import {
  fetchDepartmentData,
  initDepartState,
} from "../../redux/slices/departmentSlice";
import {
  fetchData as fetchShiftData,
  initShiftState,
} from "../../redux/slices/shiftsSlice";
import {
  fetchDailyAttData,
  initDailyAttState,
} from "../../redux/slices/dailyAttendanceSlice";
import {
  commonSaveData,
  initCommonState,
} from "../../redux/slices/commonSlice";
import { useDispatch, useSelector } from "react-redux";
import { dailyAttendancePath, editAttendancePath } from "../../services/config";

import { HasPermission } from "../../services/hasPermission";
import AttendanceSummary from "../../components/InfoCard/attendanceInfoCard";

const animatedComponents = makeAnimated();

const customStyles = {
  menuPortal: (base) => ({
    ...base,
    zIndex: 1600,
    width: "340px",
  }),
  control: (provided, state) => ({
    ...provided,
    border: "1px solid gray",
    boxShadow: "none",
    backgroundColor: "transparent",
  }),
  option: (provided, state) => ({
    ...provided,
    backgroundColor: state.isFocused
      ? "gray"
      : state.isSelected
        ? "#90caf9"
        : "#1e1d2e",
    color: "#fff",
    cursor: "pointer",
  }),
  menu: (provided) => ({
    ...provided,
    backgroundColor: "#1e1d2e",
  }),
};

const DailyAttendance = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = JSON.parse(localStorage.getItem("user_data")) || null;

  const branchState = useSelector((state) => state.branch);
  const departmentState = useSelector((state) => state.department);
  const shiftState = useSelector((state) => state.shift);
  const dailyAttendanceState = useSelector((state) => state.dailyAttendance);
  const commonStore = useSelector((state) => state.common);

  const [currentDate, setCurrentDate] = useState(getCurrentDate());
  const [branchId, setBranchId] = useState("");
  const [shiftId, setShiftId] = useState("");
  const [departId, setDepartId] = useState("");

  const [totalStaffCount, setTotalStaffCount] = useState("");
  const [dailySummary, setDailySummary] = useState({});
  const [dailyAttendance, setDailyAttendance] = useState([]);
  const [filteredAttendance, setFilteredAttendance] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [branchList, setBranchList] = useState([]);
  const [departmentList, setDepartmentList] = useState([]);
  const [shiftList, setShiftList] = useState([]);
  const [isShow, setIsShow] = useState(false); // 🔑 manual control
  const [isOpen, setIsOpen] = useState(false); // 🔑 manual control
  const [open, setOpen] = useState(false); // 🔑 manual control
  const [showAttendanceType, setShowAttendanceType] = useState(false); // 🔑 manual control
  const [filterByValue, setFilterByValue] = useState("");
  const [editAttValue, setEditAttValue] = useState("");
  const [editLeaveValue, setEditLeaveValue] = useState("");

  const [editPunchIn, setEditPunchIn] = useState("");
  const [editPunchOut, setEditPunchOut] = useState("");
  const [attendanceType, setAttendanceType] = useState({});

  const [selectedTime, setSelectedTime] = useState("");
  const [selectedTimeArray, setSelectedTimeArray] = useState([]);
  const [timeList, setTimeList] = useState([]);

  const [value, setValue] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  const [fullWidth, setFullWidth] = useState(true);
  const [maxWidth, setMaxWidth] = useState("xs");

  const [gridApi, setGridApi] = useState(null);

  const onGridReady = (params) => {
    setGridApi(params.api);
  };


  // const [maxMonth, setMaxMonth] = useState(null);
  const maxMonth = new Date();
  const getAttendance = (date, branchId, shiftId, departmentId) => {
    dispatch(
      fetchDailyAttData({
        path: dailyAttendancePath,
        data: {
          userId: user.user_id,
          selectedDate: date,
          branchId: branchId,
          shiftId: shiftId,
          departmentId: departmentId,
        },
      })
    );
  };

  useEffect(() => {
    if (branchId || shiftId || currentDate) {
      getAttendance(currentDate, branchId, shiftId, departId);
    }

    // const interval = setInterval(() => {
    //   if (branchId || shiftId || currentDate) {
    //     getAttendance(currentDate, branchId, shiftId, departId);
    //   }
    // }, 100000);

    // return () => clearInterval(interval); // Clean up interval on unmount
  }, []);

  const handleAttChange = ({ target: { value, name } }) => {
    if (name == "shiftId") {
      setShiftId(value);
      getAttendance(currentDate, branchId, value, departId);
      return;
    }
    if (name == "branchId") {
      setBranchId(value);
      getAttendance(currentDate, value, shiftId, departId);
      return;
    }

    if (name == "departId") {
      setDepartId(value);
      getAttendance(currentDate, branchId, shiftId, value);
      return;
    }
  };

  const getFilters = () => {
    dispatch(fetchBranchData(user.user_id));
    dispatch(fetchDepartmentData(user.user_id));
    dispatch(fetchShiftData(user.user_id));
  }

  useEffect(() => {
    const list = generateTimeSlots().map((row) => {
      return { label: row, value: row };
    });

    setTimeList(list);
  }, [dispatch, user.user_id]);

  const handleTimeChange = (e) => {
    setSelectedTimeArray(e);
    setSelectedTime(e.value);
  };

  useEffect(() => {
    if (branchState.brnGetSuccess) {
      setBranchList(branchState.brnGetData);
      dispatch(initBranchState());
    }

    if (departmentState.depGetSuccess) {
      setDepartmentList(departmentState.depGetData);
      dispatch(initDepartState());
    }

    if (shiftState.shiftGetSuccess) {
      setShiftList(shiftState.shiftGetData);
      dispatch(initShiftState());
    }

    if (dailyAttendanceState.dailyAttGetSuccess) {
      const { status, data } = dailyAttendanceState.dailyAttGetData;
      if (status == true || status == "true") {
        if (searchQuery) {
          searchEmployees(searchQuery, data.attendanceList)
        }
        else {
          setTotalStaffCount(data.totalStaffCount);
          setDailySummary(data.dailySummary);
          setDailyAttendance(data.attendanceList);
          setFilteredAttendance(data.attendanceList);

          getFilters()
        }

      } else {
        setDailySummary({});
        setDailyAttendance([]);
        setFilteredAttendance([]);
      }
      dispatch(initDailyAttState());
    }

    if (dailyAttendanceState.dailyAttGetError) {
      setTotalStaffCount("");
      setDailySummary({});
      setDailyAttendance([]);
      setFilteredAttendance([]);

      dispatch(initDailyAttState());
    }

    if (commonStore.commonSuccess) {
      toast.success(commonStore.commonMessage);
      setEditAttValue("");
      setEditLeaveValue("");
      setAttendanceType({});
      setShowAttendanceType(false);
      setOpen(false);
      setSelectedTime("");
      setSelectedTimeArray([]);
      getAttendance(currentDate, "", "", "");
      dispatch(initCommonState());
    }

    if (commonStore.commonError) {
      toast.success(commonStore.commonMessage);
      setShowAttendanceType(false);
      setOpen(false);
      setSelectedTime("");
      setSelectedTimeArray([]);
      dispatch(initCommonState());
    }
  }, [
    branchState,
    departmentState,
    shiftState,
    dailyAttendanceState,
    commonStore,
    dispatch,
  ]);

  // useEffect(() => {
  //   if (branchId || shiftId || currentDate) {
  //     getAttendance(currentDate);
  //   }
  // }, []);



  const handleSelectionChange = (setter) => (event) => {
    setter(event.target.value);
  };

  const goToEmployeeAttendance = (data) => {
    localStorage.setItem("user-name", data.data.staffName);
    navigate(`employee-attendance?staffId=${data.data.staffId}`);
  };

  const handleShowAttendance = (data) => {
    if (data.data.checkInTime) {
      setEditPunchIn(data.data.checkInTime);
    }
    if (data.data.checkOutTime) {
      setEditPunchOut(data.data.checkOutTime);
    }
    setAttendanceType(data.data);
    setEditAttValue(data.data.statusCode);
    setShowAttendanceType(!showAttendanceType);
  };

  const handleShowHide = () => {
    if (showAttendanceType) {
      setShowAttendanceType(!showAttendanceType);
    }
  };

  const handleTimeClose = () => {
    setOpen(false);
  };

  const savePunchTime = (t1, t2) => {
    const data = {
      path: editAttendancePath,
      data: {
        userId: user.user_id,
        selectedDate: attendanceType.date,
        staffId: attendanceType.staffId,
        attendanceType: editAttValue,
        punchOut: t2,
        punchIn: t1,
      },
    };
    dispatch(commonSaveData(data));
  };

  const handleAddTimeChange = () => {
    if (editPunchIn) {
      setEditPunchOut(selectedTime);
      savePunchTime(editPunchIn, selectedTime);
    } else {
      setEditPunchIn(selectedTime);
      savePunchTime(selectedTime, "");
    }
  };

  const showImage = (url) => {
    let link = document.createElement("a");
    link.href = url;
    link.target = "blank_";
    link.click();
  };

  const columnDefs = [
    {
      headerName: "Employee ID",
      width: "120px",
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
      width: "350px",
      pinned: "left",
      cellRenderer: (rowData) => {
        return (
          <>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                cursor: "pointer",
                height: "auto", // Adjusted from fixed height
                overflow: "unset",
              }}
              onClick={() => handleShowAttendance(rowData)}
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
                <h4 style={{ fontWeight: "400" }} className="link-hover">{rowData.data.staffName}</h4>
              </div>
            </div>
          </>
        );
      },
      flex: 2,
      height: "60px",
      // width: "200px",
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
      headerName: "First In",
      field: "checkInTime",
      width: "130px",
      cellRenderer: (rowData) => {
        return (
          <span>
            {rowData.data.checkInTime ? rowData.data.checkInTime : "-"}
          </span>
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
            {rowData.data.checkInLocation || "-"}
          </span>
        );
      },
    },
    {
      headerName: "Shift Start Time",
      field: "shiftStartTime",
      width: "140px",
      cellRenderer: (rowData) => {
        return (
          <span>
            {rowData.data.shiftStartTime || "-"}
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
      headerName: "Last Out",
      field: "checkOutTime",
      width: "130px",
      cellRenderer: (rowData) => {
        return (
          <span>
            {rowData.data.checkOutTime ? rowData.data.checkOutTime : "-"}
          </span>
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
      headerName: "Shift End Time",
      field: "shiftEndTime",
      width: "140px",
      cellRenderer: (rowData) => {
        return (
          <span>
            {rowData.data.shiftEndTime ? rowData.data.shiftEndTime : "-"}
          </span>
        );
      },
    },

    {
      headerName: "Hours Worked",
      field: "totalHours",
      width: "130px",
    },
    {
      headerName: "Status",
      width: "200px",
      pinned: "right",
      cellRenderer: (rowData) => {
        return (
          <>
            <div
              style={{
                textAlign: "center",
                width: "auto",
                height: "30px",
                lineHeight: "30px",
                borderRadius: "7px",
                padding: "0px 10px",
                marginTop: "8px",
              }}
              className={
                rowData.data.statusCode == "1"
                  ? "status-present"
                  : rowData.data.statusCode == "2"
                    ? "status-absent"
                    : rowData.data.statusCode == "3"
                      ? "status-half-day"
                      : rowData.data.statusCode == "4"
                        ? "status-week-off"
                        : rowData.data.statusCode == "5"
                          ? "status-holiday"
                          : rowData.data.statusCode == "6"
                            ? "status-holiday"
                            : rowData.data.statusCode == "7"
                              ? "status-holiday"
                              : rowData.data.statusCode == "8"
                                ? "status-holiday"
                                : rowData.data.statusCode == "9"
                                  ? "status-present"
                                  : rowData.data.statusCode == "10"
                                    ? "status-auto-clock-out"
                                    : rowData.data.statusCode == "11"
                                      ? "status-no-att-set"
                                      : "status-no-shift-ass"
              }
            >
              {formatHeader(rowData.data.status)}
            </div>
          </>
        );
      },
    },
  ];

  const DownloadCSVFile = () => {
    if (dailyAttendance.length) {
      downloadCSV(
        getAttendanceFormattedData(dailyAttendance),
        `${currentDate}_attendance.csv`
      );
    } else {
      toast.error("No data for download the report.");
    }
  };

  const paginationPageSize = 10;
  const paginationPageSizeSelector = [10, 20, 50, 100];

  const handleDateChange = (value) => {
    setIsOpen(false);
    if (value) {
      const d = new Date(value);
      const year = d.getFullYear();
      const m = d.getMonth() + 1;
      const month = m < 10 ? `0${m}` : m;
      const dd = d.getDate();
      const ddd = dd < 10 ? `0${dd}` : dd;
      const date = `${year}-${month}-${ddd}`;
      // setCurrentDate(value);
      setCurrentDate(date);
      getAttendance(date, branchId, shiftId);
    } else {
      toast.error("Invalid date selected");
    }
  };

  const resetData = () => {
    setCurrentDate(getCurrentDate());
    setBranchId("");
    setShiftId("");
    dispatch(
      fetchDailyAttData({
        path: dailyAttendancePath,
        data: {
          userId: user.user_id,
          selectedDate: getCurrentDate(),
          branchId: "",
          shiftId: "",
        },
      })
    );
  };

  const filterUserAccordingStatus = (value) => {
    setFilterByValue(value);

    const filteredEmployees = dailyAttendance.filter(
      (v) => v.status?.toLowerCase().trim() === value.toLowerCase().trim()
    );

    setFilteredAttendance(filteredEmployees);
  };

  const filterUserAccordingStatusMenu = () => {
    setIsShow(true);
  };

  const handleClose = () => {
    setIsShow(false);
  };

  const filterUserAccordingStatusOne = (value) => {
    setFilterByValue(value);
  };

  const filterEmployee = () => {
    const filteredEmployees = dailyAttendance?.filter(
      (v) =>
        v.status?.toLowerCase().trim() === filterByValue.toLowerCase().trim()
    ) || [];
    setFilteredAttendance(filteredEmployees);
    setIsShow(false);
  };

  const editAttendance = (type) => {
    setEditAttValue(type);
  };

  const saveAttendance = () => {
    const data = {
      path: editAttendancePath,
      data: {
        userId: user.user_id,
        selectedDate: attendanceType.date, // Default its current date
        staffId: attendanceType.staffId,
        attendanceType: editAttValue, //1-Present, 2-Absent, 3-HalfDay,4-Weekoff,5-Holiday
      },
    };
    dispatch(commonSaveData(data));
  };

  const editLeaves = (type) => {
    setEditLeaveValue()(type);
    const data = {
      path: editAttendancePath,
      data: {
        userId: user.user_id,
        selectedDate: attendanceType.date, // Default its current date
        staffId: attendanceType.staffId,
        attendanceType: type, //1-Present, 2-Absent, 3-HalfDay, 4-Weekoff, 5-Holiday
      },
    };
    dispatch(commonSaveData(data));
  };

  const searchEmployees = (val, dataList) => {
    setSearchQuery(val);
    const filteredEmployees = dataList?.filter(
      (v) =>
        v.staffName.toLowerCase().includes(val.toLowerCase()) ||
        v.employeeId.toLowerCase().includes(val.toLowerCase())
    ) || [];
    setFilteredAttendance(filteredEmployees);
    setDailyAttendance(dataList)
  };

  const handleDateSelection = (date) => {
    setValue(date);
    setSelectedDate(date);
    // const dateStr = formatDate(date);
    // const detail = attendanceData.find(item => item.dates === dateStr) || null;
    // setAttendanceDetail(detail);
  };

  const tileClassName = ({ date, view }) => {
    if (view === "month") {
      const isSameMonth =
        date.getMonth() + 1 === value.getMonth() + 1 &&
        date.getFullYear() === value.getFullYear();

      // local date string banana, UTC ki jagah
      const dateStr = `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

      const match = dailyAttendance.find((item) => item.dates === dateStr);

      if (isSameMonth) {
        return match
          ? `dot-${match?.status} highlight-current-month`
          : "highlight-current-month";
      } else {
        return "highlight-other-month";
      }
    }
    return null;
  };

  const clearFilter = () => {
    setCurrentDate(getCurrentDate());
    setSearchQuery("")
    setBranchId("");
    setShiftId("");
    setDepartId("");
  }

  return (
    <>
      <div className="mt-0">
        <ToastContainer
          position="top-right"
          autoClose={2000}
          className="toast-custom"
        />

        <div className="d-flex align-items-center justify-content-start gap-2 mt-2">
          <AttendanceSummary
            color="green-bg-1"
            label="Present Employees"
            value={dailySummary?.present ?? 0}
            total={totalStaffCount}
          />

          {/* value={dailySummary.present ? dailySummary.present : 0} */}

          <AttendanceSummary
            color="red-bg-1"
            label="Absent Employees"
            value={dailySummary?.absent ?? 0}
            total={totalStaffCount}
          />

          <AttendanceSummary
            color="lavender-bg-1"
            label="Half Day"
            value={dailySummary?.halfDay ?? 0}
            total={totalStaffCount}
          />

          {/* <AttendanceSummary
            color="blue-bg-1"
            label="Late Clock In"
            value={dailySummary.lateCheckIn ? dailySummary.lateCheckIn : 0}
            total={totalStaffCount}
          />

          <AttendanceSummary
            color="orange-bg-1"
            label="Early Clock Out"
            value={dailySummary.earlyCheckOut ? dailySummary.earlyCheckOut : 0}
            total={totalStaffCount}
          /> */}
        </div>

        <Form className="d-flex align-items-center justify-content-start gap-3 mt-2">
          <Form.Control
            placeholder="Search by Employee Name & ID"
            value={searchQuery}
            onChange={(e) => searchEmployees(e.target.value, dailyAttendance)}
            className="universal-input-search"
            style={{ width: "250px" }}
          />
          <div style={{ width: "200px" }}>
            <DatePicker
              id="datePicker"
              selected={currentDate}
              onChange={handleDateChange}
              dateFormat="yyyy-MM-dd"
              style={{
                position: "relative",
                outline: "none",
                fontSize: "30px",
                zIndex: "99",
                width: "200px",
              }}
              maxDate={maxMonth}
              onClickOutside={() => setIsOpen(false)}
              onInputClick={() => setIsOpen(true)}
              open={isOpen}
              className="universal-input-one"
              popperClassName="custom-datepicker-popper"
              portalId="root-portal"
            />
          </div>

          <Form.Select
            value={branchId}
            name={"branchId"}
            onChange={handleAttChange}
            className="universal-input-one"
            style={{ width: "200px" }}
          >
            <option value="">Select Branch</option>
            {branchList.map((branch) => (
              <option key={branch.branchId} value={branch.branchId}>
                {branch.branch_name}
              </option>
            ))}
          </Form.Select>
          <Form.Select
            value={shiftId}
            name={"shiftId"}
            onChange={handleAttChange}
            className="universal-input-one"
            style={{ width: "200px" }}
          >
            <option value="">Select Shifts</option>
            {shiftList.map((shift) => (
              <option key={shift.shiftId} value={shift.shiftId}>
                {shift.shiftName}
              </option>
            ))}
          </Form.Select>

          <Form.Select
            value={departId}
            name={"departId"}
            onChange={handleAttChange}
            className="universal-input-one"
            style={{ width: "200px" }}
          >
            <option value="">Select Department</option>
            {departmentList.map((dep) => (
              <option key={dep.departmentId} value={dep.departmentId}>
                {dep.department_name}
              </option>
            ))}
          </Form.Select>

          <Form.Group>
            {
              (searchQuery ||
                currentDate != getCurrentDate() ||
                shiftId ||
                departId ||
                branchId) && <button type="button" className="clear" onClick={() => { getAttendance(currentDate, "", "", ""); clearFilter(); }}>
                <MdClear /> Clear
              </button>
            }
          </Form.Group>
        </Form>

        {/* rowData={filteredAttendance?.length ? filteredAttendance : []} */}
        <div
          className="ag-theme-quartz custom-grid mt-2"
          style={{ height: "calc(100vh - 353px)", width: "100%" }}
          onClick={handleShowHide}
        >
          {dailyAttendanceState.dailyAttGetLoading ? (
            <TableSkeleton />
          ) : (
            <AgGridReact
              rowData={Array.isArray(filteredAttendance) ? filteredAttendance : []}
              columnDefs={columnDefs}
              pagination={true}
              paginationPageSize={paginationPageSize}
              paginationPageSizeSelector={paginationPageSizeSelector}
              onGridReady={onGridReady}
            />
          )}
        </div>

        <div className="d-flex align-items-center justify-content-between custom-pagination">
          {gridApi && <CustomPagination gridApi={gridApi} />}
          {HasPermission("Daily Attendance", "export") && (
            <ButtonCom
              type={"button"}
              class_name={"p_btn universal-btn height_35"}
              text="Download Report"
              url_or_onclick={DownloadCSVFile}
              icon={null}
              width={"200px"}
            />
          )}
        </div>

        <Dialog
          open={isShow}
          onClose={handleClose}
          fullWidth={true}
          maxWidth={"sm"}
          style={{ overflow: "visible" }}
          className="dark-bg-color"
        >
          <DialogTitle id="alert-dialog-title" className="color-white mb-3">
            {"Filter Employee by status"}
          </DialogTitle>
          <DialogContent>
            <DialogContentText id="alert-dialog-description">
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "flex-start",
                  gap: "10px",
                }}
              >
                <span
                  onClick={() => filterUserAccordingStatusOne("leave")}
                  style={{
                    backgroundColor: filterByValue === "leave" ? "#f2f3f4" : "",
                    color: filterByValue === "leave" ? "#000" : "#fff",
                    border: "1px solid lightgray",
                    borderRadius: "5px",
                    padding: "5px",
                    cursor: "pointer",
                  }}
                >
                  Leave ({dailySummary?.leave ?? 0})
                </span>
                <span
                  onClick={() => filterUserAccordingStatusOne("lateCheckIn")}
                  style={{
                    backgroundColor:
                      filterByValue === "lateCheckIn" ? "#f2f3f4" : "",
                    color: filterByValue === "lateCheckIn" ? "#000" : "#fff",
                    border: "1px solid lightgray",
                    borderRadius: "5px",
                    padding: "5px",
                    cursor: "pointer",
                  }}
                >
                  Late Check In ({dailySummary?.lateCheckIn ?? 0})
                </span>
                <span
                  onClick={() => filterUserAccordingStatusOne("earlyCheckOut")}
                  style={{
                    backgroundColor:
                      filterByValue === "earlyCheckOut" ? "#f2f3f4" : "",
                    color: filterByValue === "earlyCheckOut" ? "#000" : "#fff",
                    border: "1px solid lightgray",
                    borderRadius: "5px",
                    padding: "5px",
                    cursor: "pointer",
                  }}
                >
                  Early Check Out ({dailySummary?.earlyCheckOut ?? 0})
                </span>
                <span
                  onClick={() => filterUserAccordingStatusOne("overtime")}
                  style={{
                    backgroundColor:
                      filterByValue === "overtime" ? "#f2f3f4" : "",
                    color: filterByValue === "overtime" ? "#000" : "#fff",
                    border: "1px solid lightgray",
                    borderRadius: "5px",
                    padding: "5px",
                    cursor: "pointer",
                  }}
                >
                  Overtime ({dailySummary?.overtime ?? 0})
                </span>
                <span
                  onClick={() => filterUserAccordingStatusOne("weekOff")}
                  style={{
                    backgroundColor:
                      filterByValue === "weekOff" ? "#f2f3f4" : "",
                    color: filterByValue === "weekOff" ? "#000" : "#fff",
                    border: "1px solid lightgray",
                    borderRadius: "5px",
                    padding: "5px",
                    cursor: "pointer",
                  }}
                >
                  WeekOff ({dailySummary?.weekOff ?? 0})
                </span>
                <span
                  onClick={() => filterUserAccordingStatusOne("holiday")}
                  style={{
                    backgroundColor:
                      filterByValue === "holiday" ? "#f2f3f4" : "",
                    color: filterByValue === "holiday" ? "#000" : "#fff",
                    border: "1px solid lightgray",
                    borderRadius: "5px",
                    padding: "5px",
                    cursor: "pointer",
                  }}
                >
                  Holiday ({dailySummary?.holiday ?? 0})
                </span>
                <span
                  onClick={() =>
                    filterUserAccordingStatusOne("Auto Clocked Out")
                  }
                  style={{
                    backgroundColor:
                      filterByValue === "Auto Clocked Out" ? "#f2f3f4" : "",
                    color:
                      filterByValue === "Auto Clocked Out" ? "#000" : "#fff",
                    border: "1px solid lightgray",
                    borderRadius: "5px",
                    padding: "5px",
                    cursor: "pointer",
                  }}
                >
                  Auto Clocked Out ({dailySummary["Auto Clocked Out"]})
                </span>
                <span
                  onClick={() =>
                    filterUserAccordingStatusOne("lateCheckInEarlyCheckOut")
                  }
                  style={{
                    backgroundColor:
                      filterByValue === "lateCheckInEarlyCheckOut"
                        ? "#f2f3f4"
                        : "",
                    color:
                      filterByValue === "lateCheckInEarlyCheckOut"
                        ? "#000"
                        : "#fff",
                    border: "1px solid lightgray",
                    borderRadius: "5px",
                    padding: "5px",
                    cursor: "pointer",
                  }}
                >
                  Late Check In Early Check Out (
                  {dailySummary?.lateCheckInEarlyCheckOut ?? 0})
                </span>
              </div>
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button
              onClick={handleClose}
              style={{ backgroundColor: "lightgray", color: "#000" }}
            >
              Cancel
            </Button>
            <Button
              onClick={filterEmployee}
              style={{ color: "#fff" }}
              className="universal-btn"
              autoFocus
            >
              Filter
            </Button>
          </DialogActions>
        </Dialog>

        <Dialog
          fullWidth={true}
          maxWidth={"sm"}
          open={open}
          onClose={handleTimeClose}
          className="dark-bg-color"
        >
          <DialogTitle
            className="dialog-title"
            style={{ fontSize: "16px", fontWeight: "600" }}
          >
            Select Time
          </DialogTitle>

          <DialogContent
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 50px",
              overflow: "visible",
            }}
            disableEnforceFocus
            disableAutoFocus
          >
            <Form.Group style={{ width: "100%", marginTop: "30px" }}>
              <Select
                closeMenuOnSelect={true}
                components={animatedComponents}
                value={selectedTimeArray}
                name={"selectedTime"}
                placeholder="Select time"
                options={timeList}
                onChange={handleTimeChange}
                styles={customStyles}
                menuPlacement="auto"
                menuPortalTarget={document.body}
              />
            </Form.Group>
          </DialogContent>
          <DialogActions style={{ padding: "10px 50px" }}>
            <Button onClick={handleTimeClose} className="border-gray">
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleAddTimeChange}
              style={{ color: "#fff" }}
              className="border-gray"
            >
              Add
            </Button>
          </DialogActions>
        </Dialog>
      </div>

      <div
        className={
          showAttendanceType ? "date-hamberger active" : "date-hamberger"
        }
        style={{ top: "-1px" }}
      >
        <div
          className="date-hamberger-header"
          style={{
            display: "flex",
            alignItem: "center",
            justifyContent: "space-between",
            fontSize: "14px",
          }}
        >
          <div className="color-white">
            <RxCross2
              className="icon color-white border-gray fixed-icon"
              style={{
                fontSize: "15px",
                marginTop: "2px",
                color: "#fff",
                zIndex: "999",
              }}
              onClick={() => setShowAttendanceType(false)}
            />{" "}
            &nbsp;&nbsp; Edit Attendance
            {/* <span style={{ marginLeft: "10px" }}>{staffName}</span> */}
          </div>
          <span className="color-white">
            {getCapitalizeWord(attendanceType.staffName)}
          </span>
        </div>
        <div className="date-hamberger-body">
          <div className="calendar-wrapper" style={{ height: "350px" }}>
            <Calendar
              onChange={handleDateSelection}
              // onActiveStartDateChange={handleMonthChange}
              value={value}
              tileClassName={tileClassName}
              calendarType="gregory"
            />
          </div>

          <h5 className="mt-2 color-white">
            {currentDate && getDateWithMonthName(currentDate)}
          </h5>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "flex-start",
              gap: "10px",
              marginTop: "20px",
            }}
          >
            {/* <button
              onClick={() => editAttendance("1")}
              style={{
                backgroundColor: editAttValue === "1" ? "#2ecc71" : "#fff",
                border: `1px solid #2ecc71`,
                color: `${editAttValue === "1" ? "#fff" : "#2ecc71"}`,
                borderRadius: "5px",
                padding: "5px",
                cursor: "pointer",
                width: "93px",
                textAlign: "center",
              }}
            >
              Present
            </button> */}

            <button
              onClick={() => editAttendance("2")}
              style={{
                backgroundColor: editAttValue === "2" ? "#e74c3c" : "#0c0a17",
                border: `1px solid #e74c3c`,
                color: `${editAttValue === "2" ? "#fff" : "#e74c3c"}`,
                borderRadius: "5px",
                padding: "5px",
                cursor: "pointer",
                width: "93px",
                textAlign: "center",
              }}
            >
              Absent
            </button>
            <button
              onClick={() => editAttendance("3")}
              style={{
                backgroundColor: editAttValue === "3" ? "#f4d03f" : "#0c0a17",
                border: `1px solid #f4d03f`,
                color: `${editAttValue === "3" ? "#fff" : "#f4d03f"}`,
                borderRadius: "5px",
                padding: "5px",
                cursor: "pointer",
                width: "93px",
                textAlign: "center",
              }}
            >
              HalfDay
            </button>
            <button
              onClick={() => editAttendance("4")}
              style={{
                backgroundColor: editAttValue === "4" ? "#99a3a4" : "#0c0a17",
                border: `1px solid #99a3a4`,
                color: `${editAttValue === "4" ? "#fff" : "#99a3a4"}`,
                borderRadius: "5px",
                padding: "5px",
                cursor: "pointer",
                width: "93px",
                textAlign: "center",
              }}
            >
              Weekoff
            </button>
            <button
              onClick={() => editAttendance("5")}
              style={{
                backgroundColor: editAttValue === "5" ? "#019eff" : "#0c0a17",
                border: `1px solid #019eff`,
                color: `${editAttValue === "5" ? "#fff" : "#019eff"}`,
                borderRadius: "5px",
                padding: "5px",
                cursor: "pointer",
                width: "93px",
                textAlign: "center",
              }}
            >
              Holiday
            </button>

            <Dropdown>
              <Dropdown.Toggle
                variant="success"
                id="dropdown-basic"
                style={{
                  backgroundColor:
                    editAttValue === "1" || editAttValue === "9"
                      ? "#2ecc71"
                      : "#0c0a17",
                  border: `1px solid #2ecc71`,
                  color: `${editAttValue === "1" || editAttValue === "9"
                    ? "#fff"
                    : "#2ecc71"
                    }`,
                  borderRadius: "5px",
                  padding: "5px",
                  cursor: "pointer",
                  width: "93px",
                  textAlign: "center",
                }}
              >
                {/* {editAttValue === "1" ? "Present" : editAttValue === "9" ? "Double Present" : "Present"} */}
                Present
              </Dropdown.Toggle>

              <Dropdown.Menu>
                <Dropdown.Item
                  href="#daily"
                  onClick={() => editAttendance("1")}
                  style={{ color: editAttValue === "1" ? "#2ecc71" : "#000" }}
                >
                  Present
                </Dropdown.Item>
                <Dropdown.Item
                  href="#daily"
                  onClick={() => editAttendance("9")}
                  style={{ color: editAttValue === "9" ? "#2ecc71" : "#000" }}
                >
                  Double Present
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </div>

          {/* Leaves ------------------------------ */}
          <hr />
          <h4 className="mt-3 mb-3">Leaves</h4>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "flex-start",
              gap: "10px",
              marginTop: "20px",
            }}
          >
            <button
              onClick={() => editAttendance("6")}
              style={{
                backgroundColor: editAttValue === "6" ? "#c39bd3" : "#0c0a17",
                border: `1px solid #c39bd3`,
                color: `${editAttValue === "6" ? "#fff" : "#c39bd3"}`,
                borderRadius: "5px",
                padding: "5px",
                cursor: "pointer",
                width: "auto",
                textAlign: "center",
              }}
            >
              Paid Leave
            </button>
            <button
              onClick={() => editAttendance("8")}
              style={{
                backgroundColor: editAttValue === "8" ? "#f4d03f" : "#0c0a17",
                border: `1px solid #f4d03f`,
                color: `${editAttValue === "8" ? "#fff" : "#f4d03f"}`,
                borderRadius: "5px",
                padding: "5px",
                cursor: "pointer",
                width: "auto",
                textAlign: "center",
              }}
            >
              Half Day Leave
            </button>

            <button
              onClick={() => editAttendance("7")}
              style={{
                backgroundColor: editAttValue === "7" ? "#99a3a4" : "#0c0a17",
                border: `1px solid #99a3a4`,
                color: `${editAttValue === "7" ? "#fff" : "#99a3a4"}`,
                borderRadius: "5px",
                padding: "5px",
                cursor: "pointer",
                width: "auto",
                textAlign: "center",
              }}
            >
              Unpaid Leave
            </button>
          </div>
          <hr />

          {editPunchIn && (
            <>
              <div
                className="mt-2 mb-2"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-start",
                    gap: "10px",
                    fontSize: "14px",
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
                      backgroundColor: getInitialColor(
                        attendanceType.staffName
                      ),
                      color: "white",
                      fontWeight: "bold",
                      fontSize: "12px",
                    }}
                  >
                    {getInitials(attendanceType.staffName)}
                  </div>
                  <span> {editPunchIn} In</span>
                </div>
                <span></span>
              </div>

              <hr />
            </>
          )}

          {editPunchOut && (
            <>
              <div
                className="mt-2 mb-2"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-start",
                    gap: "10px",
                    fontSize: "14px",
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
                      backgroundColor: getInitialColor(
                        attendanceType.staffName
                      ),
                      color: "white",
                      fontWeight: "bold",
                      fontSize: "12px",
                    }}
                  >
                    {getInitials(attendanceType.staffName)}
                  </div>

                  <span>{editPunchOut} Out</span>
                </div>
                <span></span>
              </div>
              <hr />
            </>
          )}

          {editPunchIn != "" &&
            editPunchOut == "" &&
            HasPermission("Daily Attendance", "edit") && (
              <button
                className="status-no-punch-in mt-3 mb-3"
                style={{
                  border: "none",
                  padding: "5px 10px",
                  borderRadius: "12px",
                }}
                onClick={() => setOpen(true)}
              >
                + Add Punch Out
              </button>
            )}

          {editPunchIn == "" && HasPermission("Daily Attendance", "edit") && (
            <button
              className="status-present mt-3 mb-3"
              style={{
                border: "none",
                padding: "5px 10px",
                borderRadius: "12px",
              }}
              onClick={() => setOpen(true)}
            >
              + Add Punch In
            </button>
          )}
        </div>
        {HasPermission("Daily Attendance", "edit") && (
          <div
            className="att-save-btn-edit"
          >
            <ButtonCom
              type={"button"}
              class_name={"p_btn universal-btn"}
              text="Save"
              url_or_onclick={saveAttendance}
              icon={null}
              width={"100%"}
            />
          </div>
        )}
      </div>
    </>
  );
};

export default DailyAttendance;
