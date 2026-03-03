import "./attendanceStyle.css";
import { useEffect, useState, useCallback, useMemo } from "react";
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

// ============================================
// STYLE CONSTANTS - Based on Figma/SeekNow Design System
// ============================================
const COLORS = {
  // Background colors
  bgPage: '#121425',
  bgNav: '#0C0A18',
  bgSubtab: '#0D0B19',
  bgSearch: '#161421',
  bgTableHdr: '#171522',
  bgRowOdd: '#100D1B',
  bgRowEven: '#131022',
  bgCard: '#19152C',
  bgChartPanel: '#19142A',

  // Primary colors
  primary: '#9070F9',
  primaryBtn: '#8862F5',

  // Text colors
  textPrimary: '#E3E2EB',
  textMuted: '#9998A2',
  textWhite: '#FFFFFF',
  textAccent: '#9070F9',

  // Status colors
  badgeActive: '#37AC7E',
  badgeInactive: '#D09E1B',
  success: '#22C55E',
  warning: '#F59E0B',
  danger: '#EF4444',

  // Chart colors
  chartGreen: '#42AC8A',
  chartYellow: '#F2C659',
  chartRed: '#E55E70',
  donutBlue: '#5F77E1',
  donutGreen: '#3EAC86',
  donutPurple: '#A78DED',
  donutYellow: '#D7B23C',

  // Borders
  borderDefault: '#2D2A45',
  borderInput: '#3D3A58',
};

const TYPOGRAPHY = {
  // Font sizes
  nav: '13px',
  tab: '12px',
  h1: '18px',
  h2: '14px',
  h3: '12px',
  tableHeader: '12px',
  tableCell: '13px',
  employeeId: '12px',
  kpiNumber: '28px',
  kpiDenom: '18px',
  kpiLabel: '12px',
  badge: '11px',
  button: '13px',
  input: '12px',
  placeholder: '12px',
  caption: '10px',
  chartAxis: '10px',
  chartLegend: '10px',
  donutPercent: '11px',
};

const SPACING = {
  xs: '4px',
  sm: '8px',
  md: '12px',
  lg: '16px',
  xl: '20px',
  xxl: '24px',
  xxxl: '32px',
};

const RADIUS = {
  sm: '4px',
  default: '8px',
  card: '12px',
  pill: '20px',
  avatar: '50%',
};

const HEIGHTS = {
  nav: '48px',
  subtab: '44px',
  tableHdr: '44px',
  tableRow: '52px',
  input: '38px',
  badge: '22px',
};

// ============================================
// CUSTOM STYLES FOR REACT-SELECT
// ============================================
// ============================================
// CUSTOM STYLES FOR REACT-SELECT - UPDATED
// ============================================
const customStyles = {
  menuPortal: (base) => ({
    ...base,
    zIndex: 9999,
    width: "100%",
  }),
  control: (provided, state) => ({
    ...provided,
    border: `1px solid ${COLORS.borderInput}`,
    boxShadow: "none",
    backgroundColor: COLORS.bgSearch,
    minHeight: "45px",
    borderRadius: RADIUS.default,
    cursor: "pointer",
    '&:hover': {
      borderColor: COLORS.primary,
    },
  }),
  option: (provided, state) => ({
    ...provided,
    backgroundColor: state.isFocused
      ? COLORS.bgNav
      : state.isSelected
        ? COLORS.primary
        : COLORS.bgCard,
    color: COLORS.textWhite,
    fontSize: TYPOGRAPHY.input,
    cursor: "pointer",
    padding: "10px 12px",
    '&:active': {
      backgroundColor: COLORS.primary,
    },
  }),
  menu: (provided) => ({
    ...provided,
    backgroundColor: COLORS.bgCard,
    border: `1px solid ${COLORS.borderDefault}`,
    borderRadius: RADIUS.default,
    maxHeight: "250px",
    overflow: "hidden",
    zIndex: 9999,
    boxShadow: "0 4px 20px rgba(0, 0, 0, 0.5)",
  }),
  menuList: (provided) => ({
    ...provided,
    maxHeight: "250px",
    overflow: "auto",
    padding: "0",
    '&::-webkit-scrollbar': {
      width: "6px",
    },
    '&::-webkit-scrollbar-track': {
      background: COLORS.bgNav,
    },
    '&::-webkit-scrollbar-thumb': {
      background: COLORS.borderInput,
      borderRadius: "3px",
    },
  }),
  singleValue: (provided) => ({
    ...provided,
    color: COLORS.textPrimary,
    fontSize: TYPOGRAPHY.input,
  }),
  placeholder: (provided) => ({
    ...provided,
    color: COLORS.textMuted,
    fontSize: TYPOGRAPHY.placeholder,
  }),
  input: (provided) => ({
    ...provided,
    color: COLORS.textPrimary,
    fontSize: TYPOGRAPHY.input,
  }),
  dropdownIndicator: (provided) => ({
    ...provided,
    color: COLORS.textMuted,
    padding: "0 8px",
    '&:hover': {
      color: COLORS.textPrimary,
    },
  }),
  indicatorSeparator: (provided) => ({
    ...provided,
    backgroundColor: COLORS.borderInput,
  }),
  valueContainer: (provided) => ({
    ...provided,
    padding: "2px 12px",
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
  const [isShow, setIsShow] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [open, setOpen] = useState(false);
  const [showAttendanceType, setShowAttendanceType] = useState(false);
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

  const [gridApi, setGridApi] = useState(null);

  const onGridReady = (params) => {
    setGridApi(params.api);
  };

  const maxMonth = new Date();

  // Memoize the getAttendance function to prevent unnecessary re-renders
  const getAttendance = useCallback((date, branchId, shiftId, departmentId) => {
    if (!user?.user_id) return;

    dispatch(
      fetchDailyAttData({
        path: dailyAttendancePath,
        data: {
          userId: user.user_id,
          selectedDate: date,
          branchId: branchId || "",
          shiftId: shiftId || "",
          departmentId: departmentId || "",
        },
      })
    );
  }, [dispatch, user?.user_id]);

  // Fetch initial data on component mount
  useEffect(() => {
    if (user?.user_id) {
      getAttendance(currentDate, branchId, shiftId, departId);
      getFilters();
    }
  }, []); // Empty dependency array for initial mount only

  // Separate effect for filter changes
  useEffect(() => {
    if (user?.user_id) {
      getAttendance(currentDate, branchId, shiftId, departId);
    }
  }, [branchId, shiftId, departId, currentDate, getAttendance, user?.user_id]);

  const handleAttChange = ({ target: { value, name } }) => {
    if (name === "shiftId") {
      setShiftId(value);
    } else if (name === "branchId") {
      setBranchId(value);
    } else if (name === "departId") {
      setDepartId(value);
    }
  };

  const getFilters = useCallback(() => {
    if (!user?.user_id) return;

    dispatch(fetchBranchData(user.user_id));
    dispatch(fetchDepartmentData(user.user_id));
    dispatch(fetchShiftData(user.user_id));
  }, [dispatch, user?.user_id]);

  useEffect(() => {
    // Generate time slots in HH:MM format (without seconds)
    const generateTimeSlotsList = () => {
      const slots = [];
      for (let hour = 0; hour < 24; hour++) {
        for (let minute = 0; minute < 60; minute += 30) {
          // Format as HH:MM (without seconds)
          const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
          slots.push(timeString);
        }
      }
      return slots;
    };

    // Try to get slots from service
    let slots = [];
    try {
      slots = generateTimeSlots();
      console.log("Original time slots:", slots);

      // Clean the slots to remove seconds if present
      if (slots && slots.length > 0) {
        slots = slots.map(time => {
          // If time includes seconds, remove them (keep only HH:MM)
          if (time && time.includes(':')) {
            const parts = time.split(':');
            // Return only HH:MM (first two parts)
            if (parts.length >= 2) {
              return `${parts[0]}:${parts[1]}`;
            }
          }
          return time;
        });
      } else {
        // If no slots from service, use fallback
        slots = generateTimeSlotsList();
      }
    } catch (error) {
      console.log("Error generating time slots:", error);
      slots = generateTimeSlotsList();
    }

    // Remove any invalid entries and duplicates
    const validSlots = slots.filter(time => time && time.includes(':'));
    const uniqueSlots = [...new Set(validSlots)].sort();

    const list = uniqueSlots.map((row) => ({
      label: row,
      value: row
    }));

    setTimeList(list);
    console.log("Final time slots:", list);
  }, []);

  const handleTimeChange = (selected) => {
    setSelectedTimeArray(selected);
    setSelectedTime(selected ? selected.value : "");
    console.log("Selected time:", selected);
  };
  // Handle Redux state updates
  useEffect(() => {
    if (branchState.brnGetSuccess) {
      setBranchList(branchState.brnGetData || []);
      dispatch(initBranchState());
    }

    if (departmentState.depGetSuccess) {
      setDepartmentList(departmentState.depGetData || []);
      dispatch(initDepartState());
    }

    if (shiftState.shiftGetSuccess) {
      setShiftList(shiftState.shiftGetData || []);
      dispatch(initShiftState());
    }

    if (dailyAttendanceState.dailyAttGetSuccess) {
      const { status, data } = dailyAttendanceState.dailyAttGetData || {};
      if (status === true || status === "true") {
        const attendanceList = data?.attendanceList || [];
        setTotalStaffCount(data?.totalStaffCount || 0);
        setDailySummary(data?.dailySummary || {});
        setDailyAttendance(attendanceList);

        if (searchQuery) {
          searchEmployees(searchQuery, attendanceList);
        } else {
          setFilteredAttendance(attendanceList);
        }
      } else {
        setDailySummary({});
        setDailyAttendance([]);
        setFilteredAttendance([]);
        setTotalStaffCount(0);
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
      getAttendance(currentDate, branchId, shiftId, departId);
      dispatch(initCommonState());
    }

    if (commonStore.commonError) {
      toast.error(commonStore.commonMessage);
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
    searchQuery,
    currentDate,
    branchId,
    shiftId,
    departId,
    getAttendance
  ]);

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
    setEditAttValue(data.data.statusCode || "");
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
    if (!attendanceType.staffId || !attendanceType.date) return;

    const data = {
      path: editAttendancePath,
      data: {
        userId: user.user_id,
        selectedDate: attendanceType.date,
        staffId: attendanceType.staffId,
        attendanceType: editAttValue || "1",
        punchOut: t2 || "",
        punchIn: t1 || "",
      },
    };
    dispatch(commonSaveData(data));
  };

  const handleAddTimeChange = () => {
    if (!selectedTime) {
      toast.error("Please select a time");
      return;
    }

    if (editPunchIn) {
      savePunchTime(editPunchIn, selectedTime);
    } else {
      savePunchTime(selectedTime, "");
    }
  };

  const showImage = (url) => {
    if (!url) return;
    let link = document.createElement("a");
    link.href = url;
    link.target = "blank_";
    link.click();
  };

  // ============================================
  // COLUMN DEFINITIONS WITH STYLES FROM FIGMA
  // ============================================
  // ============================================
  // COLUMN DEFINITIONS WITH PROPER ALIGNMENT
  // ============================================
  const columnDefs = useMemo(() => [
    {
      headerName: "Employee ID",
      field: "employeeId", // Add field for better mapping
      width: 120,
      pinned: "left",
      headerClass: 'ag-header-custom',
      cellRenderer: (rowData) => {
        return (
          <span
            style={{
              fontSize: TYPOGRAPHY.employeeId,
              color: COLORS.textMuted,
              fontWeight: "400",
              fontFamily: "monospace",
            }}
          >
            {rowData.data.employeeId || "-"}
          </span>
        );
      },
      cellStyle: {
        display: "flex",
        alignItems: "center",
        justifyContent: "flex-start",
      }
    },
    {
      headerName: "Staff Name",
      field: "staffName",
      width: 250,
      pinned: "left",
      headerClass: 'ag-header-custom',
      cellRenderer: (rowData) => {
        const staffName = rowData.data.staffName || "Unknown";
        return (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: SPACING.sm,
              cursor: "pointer",
              height: "100%",
              width: "100%",
            }}
            onClick={() => handleShowAttendance(rowData)}
          >
            <div
              style={{
                width: "32px",
                height: "32px",
                borderRadius: RADIUS.avatar,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: getInitialColor(staffName),
                color: COLORS.textWhite,
                fontWeight: "500",
                fontSize: TYPOGRAPHY.badge,
                flexShrink: 0,
              }}
            >
              {getInitials(staffName)}
            </div>
            <span style={{
              fontSize: TYPOGRAPHY.tableCell,
              color: COLORS.textPrimary,
              fontWeight: "400",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }} className="link-hover">{staffName}</span>
          </div>
        );
      },
      cellStyle: {
        display: "flex",
        alignItems: "center",
      }
    },
    {
      headerName: "Designation",
      field: "designation",
      width: 160,
      headerClass: 'ag-header-custom',
      cellRenderer: (rowData) => {
        return (
          <span style={{
            fontSize: TYPOGRAPHY.tableCell,
            color: COLORS.textPrimary,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}>
            {rowData.data.designation ? rowData.data.designation : "-"}
          </span>
        );
      },
      cellStyle: {
        display: "flex",
        alignItems: "center",
      }
    },
    {
      headerName: "Branch",
      field: "branchName",
      width: 160,
      headerClass: 'ag-header-custom',
      cellRenderer: (rowData) => {
        return (
          <span style={{
            fontSize: TYPOGRAPHY.tableCell,
            color: COLORS.textPrimary,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}>
            {rowData.data.branchName ? rowData.data.branchName : "-"}
          </span>
        );
      },
      cellStyle: {
        display: "flex",
        alignItems: "center",
      }
    },
    {
      headerName: "Check In Image",
      field: "clockInImage",
      width: 120,
      headerClass: 'ag-header-custom',
      cellRenderer: (rowData) => {
        return rowData.data.clockInImage ? (
          <div
            style={{
              backgroundColor: getInitialColor(rowData.data.staffName || "Unknown"),
              width: "36px",
              height: "36px",
              borderRadius: RADIUS.avatar,
              overflow: "hidden",
              cursor: "pointer",
            }}
            onClick={() => showImage(rowData.data.clockInImage)}
          >
            <img
              src={rowData.data.clockInImage}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
              alt="check-in"
            />
          </div>
        ) : (
          <span style={{ color: COLORS.textMuted, fontSize: TYPOGRAPHY.tableCell }}>-</span>
        );
      },
      cellStyle: {
        display: "flex",
        alignItems: "center",
      }
    },
    {
      headerName: "First In",
      field: "checkInTime",
      width: 100,
      headerClass: 'ag-header-custom',
      cellRenderer: (rowData) => {
        return (
          <span style={{ fontSize: TYPOGRAPHY.tableCell, color: COLORS.textPrimary }}>
            {rowData.data.checkInTime ? rowData.data.checkInTime : "-"}
          </span>
        );
      },
      cellStyle: {
        display: "flex",
        alignItems: "center",
      }
    },
    {
      headerName: "Check In Location",
      field: "checkInLocation",
      width: 150,
      headerClass: 'ag-header-custom',
      cellRenderer: (rowData) => {
        return (
          <span style={{
            fontSize: TYPOGRAPHY.tableCell,
            color: COLORS.textPrimary,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}>
            {rowData.data.checkInLocation || "-"}
          </span>
        );
      },
      cellStyle: {
        display: "flex",
        alignItems: "center",
      }
    },
    {
      headerName: "Shift Start Time",
      field: "shiftStartTime",
      width: 120,
      headerClass: 'ag-header-custom',
      cellRenderer: (rowData) => {
        return (
          <span style={{ fontSize: TYPOGRAPHY.tableCell, color: COLORS.textPrimary }}>
            {rowData.data.shiftStartTime || "-"}
          </span>
        );
      },
      cellStyle: {
        display: "flex",
        alignItems: "center",
      }
    },
    {
      headerName: "Check Out Image",
      field: "clockOutImage",
      width: 120,
      headerClass: 'ag-header-custom',
      cellRenderer: (rowData) => {
        return rowData.data.clockOutImage ? (
          <div
            style={{
              backgroundColor: getInitialColor(rowData.data.staffName || "Unknown"),
              width: "36px",
              height: "36px",
              borderRadius: RADIUS.avatar,
              overflow: "hidden",
              cursor: "pointer",
            }}
            onClick={() => showImage(rowData.data.clockOutImage)}
          >
            <img
              src={rowData.data.clockOutImage}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
              alt="check-out"
            />
          </div>
        ) : (
          <span style={{ color: COLORS.textMuted, fontSize: TYPOGRAPHY.tableCell }}>-</span>
        );
      },
      cellStyle: {
        display: "flex",
        alignItems: "center",
      }
    },
    {
      headerName: "Last Out",
      field: "checkOutTime",
      width: 100,
      headerClass: 'ag-header-custom',
      cellRenderer: (rowData) => {
        return (
          <span style={{ fontSize: TYPOGRAPHY.tableCell, color: COLORS.textPrimary }}>
            {rowData.data.checkOutTime ? rowData.data.checkOutTime : "-"}
          </span>
        );
      },
      cellStyle: {
        display: "flex",
        alignItems: "center",
      }
    },
    {
      headerName: "Check Out Location",
      field: "checkOutLocation",
      width: 150,
      headerClass: 'ag-header-custom',
      cellRenderer: (rowData) => {
        return (
          <span style={{
            fontSize: TYPOGRAPHY.tableCell,
            color: COLORS.textPrimary,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}>
            {rowData.data.checkOutLocation ? rowData.data.checkOutLocation : "-"}
          </span>
        );
      },
      cellStyle: {
        display: "flex",
        alignItems: "center",
      }
    },
    {
      headerName: "Shift End Time",
      field: "shiftEndTime",
      width: 120,
      headerClass: 'ag-header-custom',
      cellRenderer: (rowData) => {
        return (
          <span style={{ fontSize: TYPOGRAPHY.tableCell, color: COLORS.textPrimary }}>
            {rowData.data.shiftEndTime ? rowData.data.shiftEndTime : "-"}
          </span>
        );
      },
      cellStyle: {
        display: "flex",
        alignItems: "center",
      }
    },
    {
      headerName: "Hours Worked",
      field: "totalHours",
      width: 110,
      headerClass: 'ag-header-custom',
      cellRenderer: (rowData) => {
        return (
          <span style={{ fontSize: TYPOGRAPHY.tableCell, color: COLORS.textPrimary }}>
            {rowData.data.totalHours || "-"}
          </span>
        );
      },
      cellStyle: {
        display: "flex",
        alignItems: "center",
      }
    },
    {
      headerName: "Status",
      field: "status",
      width: 130,
      pinned: "right",
      headerClass: 'ag-header-custom',
      cellRenderer: (rowData) => {
        const statusCode = rowData.data.statusCode;
        const status = rowData.data.status || "";

        let bgColor = COLORS.bgCard;
        let textColor = COLORS.textPrimary;

        if (statusCode === "1" || statusCode === "9") {
          bgColor = COLORS.badgeActive;
          textColor = COLORS.textWhite;
        } else if (statusCode === "2") {
          bgColor = COLORS.danger;
          textColor = COLORS.textWhite;
        } else if (statusCode === "3") {
          bgColor = COLORS.warning;
          textColor = COLORS.textWhite;
        } else if (statusCode === "4") {
          bgColor = COLORS.badgeInactive;
          textColor = COLORS.textWhite;
        } else if (statusCode === "5" || statusCode === "6" || statusCode === "7" || statusCode === "8") {
          bgColor = COLORS.chartGreen;
          textColor = COLORS.textWhite;
        } else if (statusCode === "10") {
          bgColor = COLORS.chartYellow;
          textColor = COLORS.textWhite;
        }

        return (
          <div
            style={{
              textAlign: "center",
              height: "28px",
              lineHeight: "28px",
              borderRadius: "4px", // Changed to rectangle
              padding: `0 ${SPACING.sm}`,
              backgroundColor: bgColor,
              color: textColor,
              fontSize: TYPOGRAPHY.badge,
              fontWeight: "600",
              display: "inline-block",
              minWidth: "80px",
            }}
          >
            {formatHeader(status) || "-"}
          </div>
        );
      },
      cellStyle: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }
    },
  ], [handleShowAttendance, showImage]);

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
      setCurrentDate(date);
    } else {
      toast.error("Invalid date selected");
    }
  };

  const resetData = () => {
    setCurrentDate(getCurrentDate());
    setBranchId("");
    setShiftId("");
    setDepartId("");
    setSearchQuery("");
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
    if (!attendanceType.staffId || !attendanceType.date) return;

    const data = {
      path: editAttendancePath,
      data: {
        userId: user.user_id,
        selectedDate: attendanceType.date,
        staffId: attendanceType.staffId,
        attendanceType: editAttValue,
      },
    };
    dispatch(commonSaveData(data));
  };

  const editLeaves = (type) => {
    setEditLeaveValue(type);
    if (!attendanceType.staffId || !attendanceType.date) return;

    const data = {
      path: editAttendancePath,
      data: {
        userId: user.user_id,
        selectedDate: attendanceType.date,
        staffId: attendanceType.staffId,
        attendanceType: type,
      },
    };
    dispatch(commonSaveData(data));
  };

  const searchEmployees = (val, dataList) => {
    setSearchQuery(val);
    const listToSearch = dataList || dailyAttendance;
    const filteredEmployees = listToSearch?.filter(
      (v) =>
        (v.staffName && v.staffName.toLowerCase().includes(val.toLowerCase())) ||
        (v.employeeId && v.employeeId.toLowerCase().includes(val.toLowerCase()))
    ) || [];
    setFilteredAttendance(filteredEmployees);
  };

  const handleDateSelection = (date) => {
    setValue(date);
    setSelectedDate(date);
  };

  const tileClassName = ({ date, view }) => {
    if (view === "month") {
      const isSameMonth =
        date.getMonth() + 1 === value.getMonth() + 1 &&
        date.getFullYear() === value.getFullYear();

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
    setSearchQuery("");
    setBranchId("");
    setShiftId("");
    setDepartId("");
    setCurrentDate(getCurrentDate());
  };

  // Get current date for comparison
  const today = getCurrentDate();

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
        </div>

        <Form className="d-flex align-items-center justify-content-start gap-3 mt-2">
          <Form.Control
            placeholder="Search by Employee Name & ID"
            value={searchQuery}
            onChange={(e) => searchEmployees(e.target.value, dailyAttendance)}
            className="universal-input-search"
            style={{
              width: "250px",
              height: HEIGHTS.input,
              backgroundColor: COLORS.bgSearch,
              border: `1px solid ${COLORS.borderInput}`,
              borderRadius: RADIUS.default,
              color: COLORS.textPrimary,
              fontSize: TYPOGRAPHY.input,
              padding: `0 ${SPACING.md}`,
            }}
          />
          <div style={{ width: "200px" }}>
            <DatePicker
              id="datePicker"
              selected={currentDate ? new Date(currentDate) : null}
              onChange={handleDateChange}
              dateFormat="yyyy-MM-dd"
              style={{
                position: "relative",
                outline: "none",
                fontSize: TYPOGRAPHY.input,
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
            style={{
              width: "200px",
              height: HEIGHTS.input,
              backgroundColor: COLORS.bgSearch,
              border: `1px solid ${COLORS.borderInput}`,
              borderRadius: RADIUS.default,
              color: COLORS.textPrimary,
              fontSize: TYPOGRAPHY.input,
            }}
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
            style={{
              width: "200px",
              height: HEIGHTS.input,
              backgroundColor: COLORS.bgSearch,
              border: `1px solid ${COLORS.borderInput}`,
              borderRadius: RADIUS.default,
              color: COLORS.textPrimary,
              fontSize: TYPOGRAPHY.input,
            }}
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
            style={{
              width: "200px",
              height: HEIGHTS.input,
              backgroundColor: COLORS.bgSearch,
              border: `1px solid ${COLORS.borderInput}`,
              borderRadius: RADIUS.default,
              color: COLORS.textPrimary,
              fontSize: TYPOGRAPHY.input,
            }}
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
                currentDate !== today ||
                shiftId ||
                departId ||
                branchId) && (
                <button
                  type="button"
                  className="clear"
                  onClick={clearFilter}
                  style={{
                    backgroundColor: COLORS.primaryBtn,
                    color: COLORS.textWhite,
                    border: 'none',
                    borderRadius: RADIUS.default,
                    padding: `${SPACING.xs} ${SPACING.md}`,
                    fontSize: TYPOGRAPHY.button,
                    fontWeight: '500',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: SPACING.xs,
                  }}
                >
                  <MdClear /> Clear
                </button>
              )
            }
          </Form.Group>
        </Form>

        <div
          className="ag-theme-quartz custom-grid mt-2"
          style={{ height: "calc(100vh - 320px)", width: "100%", overflow: "hidden", maxWidth: "100%" }}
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
              rowHeight={parseInt(HEIGHTS.tableRow)}
              headerHeight={parseInt(HEIGHTS.tableHdr)}
              defaultColDef={{
                cellStyle: {
                  display: "flex",
                  alignItems: "center",
                },
                resizable: true,
                sortable: true,
                minWidth: 80,
              }}
              suppressCellFocus={true}
              animateRows={true}
              domLayout="normal" // Changed from autoHeight to normal
              suppressHorizontalScroll={false}
              enableCellTextSelection={true}
              ensureDomOrder={true}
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
          PaperProps={{
            style: {
              backgroundColor: COLORS.bgCard,
              borderRadius: RADIUS.card,
            },
          }}
        >
          <DialogTitle id="alert-dialog-title" style={{
            color: COLORS.textWhite,
            fontSize: TYPOGRAPHY.h2,
            fontWeight: "600",
            marginBottom: SPACING.md,
          }}>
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
                  gap: SPACING.sm,
                }}
              >
                {[
                  { key: 'leave', label: 'Leave', count: dailySummary?.leave ?? 0 },
                  { key: 'lateCheckIn', label: 'Late Check In', count: dailySummary?.lateCheckIn ?? 0 },
                  { key: 'earlyCheckOut', label: 'Early Check Out', count: dailySummary?.earlyCheckOut ?? 0 },
                  { key: 'overtime', label: 'Overtime', count: dailySummary?.overtime ?? 0 },
                  { key: 'weekOff', label: 'WeekOff', count: dailySummary?.weekOff ?? 0 },
                  { key: 'holiday', label: 'Holiday', count: dailySummary?.holiday ?? 0 },
                  { key: 'Auto Clocked Out', label: 'Auto Clocked Out', count: dailySummary?.["Auto Clocked Out"] ?? 0 },
                  { key: 'lateCheckInEarlyCheckOut', label: 'Late In Early Out', count: dailySummary?.lateCheckInEarlyCheckOut ?? 0 },
                ].map((item) => (
                  <span
                    key={item.key}
                    onClick={() => filterUserAccordingStatusOne(item.key)}
                    style={{
                      backgroundColor: filterByValue === item.key ? COLORS.primary : 'transparent',
                      color: filterByValue === item.key ? COLORS.textWhite : COLORS.textMuted,
                      border: `1px solid ${COLORS.borderDefault}`,
                      borderRadius: RADIUS.pill,
                      padding: `${SPACING.xs} ${SPACING.sm}`,
                      cursor: "pointer",
                      fontSize: TYPOGRAPHY.badge,
                    }}
                  >
                    {item.label} ({item.count})
                  </span>
                ))}
              </div>
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button
              onClick={handleClose}
              style={{
                backgroundColor: 'transparent',
                color: COLORS.textMuted,
                border: `1px solid ${COLORS.borderDefault}`,
                borderRadius: RADIUS.default,
                padding: `${SPACING.xs} ${SPACING.lg}`,
                fontSize: TYPOGRAPHY.button,
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={filterEmployee}
              style={{
                backgroundColor: COLORS.primaryBtn,
                color: COLORS.textWhite,
                border: 'none',
                borderRadius: RADIUS.default,
                padding: `${SPACING.xs} ${SPACING.lg}`,
                fontSize: TYPOGRAPHY.button,
              }}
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
          PaperProps={{
            style: {
              backgroundColor: COLORS.bgCard,
              borderRadius: RADIUS.card,
              margin: "20px",
              maxHeight: "90vh",
            },
          }}
        >
          <DialogTitle
            style={{
              fontSize: TYPOGRAPHY.h2,
              fontWeight: "600",
              color: COLORS.textWhite,
              padding: "20px 24px",
              borderBottom: `1px solid ${COLORS.borderDefault}`,
            }}
          >
            Select Time
          </DialogTitle>

          <DialogContent
            style={{
              padding: "24px",
              overflow: "visible",
            }}
          >
            <Form.Group style={{ width: "100%" }}>
              <Select
                closeMenuOnSelect={true}
                components={animatedComponents}
                value={selectedTimeArray}
                placeholder="Select time"
                options={timeList}
                onChange={handleTimeChange}
                styles={customStyles}
                menuPlacement="auto"
                menuPortalTarget={document.body}
                maxMenuHeight={250}
                isClearable={false}
                backspaceRemovesValue={false}
                className="time-select-dropdown"
                classNamePrefix="react-select"
              />
            </Form.Group>
          </DialogContent>

          <DialogActions style={{
            padding: "16px 24px 24px 24px",
            borderTop: `1px solid ${COLORS.borderDefault}`,
            justifyContent: "flex-end",
            gap: "12px",
          }}>
            <Button
              onClick={handleTimeClose}
              style={{
                backgroundColor: 'transparent',
                color: COLORS.textMuted,
                border: `1px solid ${COLORS.borderDefault}`,
                borderRadius: RADIUS.default,
                padding: '8px 24px',
                fontSize: TYPOGRAPHY.button,
                minWidth: '100px',
                textTransform: 'none',
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleAddTimeChange}
              disabled={!selectedTime}
              style={{
                backgroundColor: selectedTime ? COLORS.primaryBtn : COLORS.borderDefault,
                color: COLORS.textWhite,
                border: 'none',
                borderRadius: RADIUS.default,
                padding: '8px 24px',
                fontSize: TYPOGRAPHY.button,
                minWidth: '100px',
                cursor: selectedTime ? 'pointer' : 'not-allowed',
                textTransform: 'none',
                opacity: selectedTime ? 1 : 0.6,
              }}
            >
              Add
            </Button>
          </DialogActions>
        </Dialog>
      </div>

      <div
        className={showAttendanceType ? "date-hamberger active" : "date-hamberger"}
        style={{
          position: "fixed",
          right: "0",
          top: "0",
          height: "100vh",
          width: "400px",
          backgroundColor: COLORS.bgCard,
          boxShadow: "-4px 0 20px rgba(0, 0, 0, 0.5)",
          transform: showAttendanceType ? "translateX(0)" : "translateX(100%)",
          transition: "transform 0.3s ease",
          zIndex: 1000,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          visibility: showAttendanceType ? "visible" : "hidden",
          pointerEvents: showAttendanceType ? "auto" : "none",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "20px",
            borderBottom: `1px solid ${COLORS.borderDefault}`,
            flexShrink: 0,
            backgroundColor: COLORS.bgCard,
          }}
        >
          <div style={{ color: COLORS.textWhite, display: "flex", alignItems: "center" }}>
            <RxCross2
              style={{
                fontSize: "18px",
                color: COLORS.textWhite,
                cursor: "pointer",
                marginRight: "10px",
              }}
              onClick={() => setShowAttendanceType(false)}
            />
            <span style={{ fontSize: TYPOGRAPHY.h3 }}>Edit Attendance</span>
          </div>
          <span style={{ color: COLORS.textWhite, fontSize: TYPOGRAPHY.h3 }}>
            {getCapitalizeWord(attendanceType.staffName || "")}
          </span>
        </div>

        {/* Body - Scrollable */}
        <div style={{
          padding: "20px",
          overflowY: "auto",
          flex: 1,
        }}>
          {/* Calendar */}
          <div style={{
            marginBottom: "20px",
            padding: "10px",
            backgroundColor: COLORS.bgSearch,
            borderRadius: RADIUS.default,
            border: `1px solid ${COLORS.borderDefault}`,
          }}>
            <Calendar
              onChange={handleDateSelection}
              value={value}
              tileClassName={tileClassName}
              calendarType="gregory"
            />
          </div>

          <h5 style={{ color: COLORS.textWhite, fontSize: TYPOGRAPHY.h3, marginBottom: "15px" }}>
            {currentDate && getDateWithMonthName(currentDate)}
          </h5>

          {/* Status Buttons - Rectangle shape */}
          <div style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "8px",
            marginBottom: "20px",
          }}>
            <button
              onClick={() => editAttendance("2")}
              style={{
                backgroundColor: editAttValue === "2" ? COLORS.danger : 'transparent',
                border: `1px solid ${COLORS.danger}`,
                color: editAttValue === "2" ? COLORS.textWhite : COLORS.danger,
                borderRadius: "4px",
                padding: "8px 16px",
                cursor: "pointer",
                minWidth: "80px",
                textAlign: "center",
                fontSize: TYPOGRAPHY.badge,
                fontWeight: "600",
              }}
            >
              Absent
            </button>
            <button
              onClick={() => editAttendance("3")}
              style={{
                backgroundColor: editAttValue === "3" ? COLORS.warning : 'transparent',
                border: `1px solid ${COLORS.warning}`,
                color: editAttValue === "3" ? COLORS.textWhite : COLORS.warning,
                borderRadius: "4px",
                padding: "8px 16px",
                cursor: "pointer",
                minWidth: "80px",
                textAlign: "center",
                fontSize: TYPOGRAPHY.badge,
                fontWeight: "600",
              }}
            >
              HalfDay
            </button>
            <button
              onClick={() => editAttendance("4")}
              style={{
                backgroundColor: editAttValue === "4" ? COLORS.badgeInactive : 'transparent',
                border: `1px solid ${COLORS.badgeInactive}`,
                color: editAttValue === "4" ? COLORS.textWhite : COLORS.badgeInactive,
                borderRadius: "4px",
                padding: "8px 16px",
                cursor: "pointer",
                minWidth: "80px",
                textAlign: "center",
                fontSize: TYPOGRAPHY.badge,
                fontWeight: "600",
              }}
            >
              Weekoff
            </button>
            <button
              onClick={() => editAttendance("5")}
              style={{
                backgroundColor: editAttValue === "5" ? COLORS.chartGreen : 'transparent',
                border: `1px solid ${COLORS.chartGreen}`,
                color: editAttValue === "5" ? COLORS.textWhite : COLORS.chartGreen,
                borderRadius: "4px",
                padding: "8px 16px",
                cursor: "pointer",
                minWidth: "80px",
                textAlign: "center",
                fontSize: TYPOGRAPHY.badge,
                fontWeight: "600",
              }}
            >
              Holiday
            </button>

            <Dropdown>
              <Dropdown.Toggle
                id="dropdown-basic"
                style={{
                  backgroundColor: editAttValue === "1" || editAttValue === "9"
                    ? COLORS.badgeActive
                    : 'transparent',
                  border: `1px solid ${COLORS.badgeActive}`,
                  color: editAttValue === "1" || editAttValue === "9"
                    ? COLORS.textWhite
                    : COLORS.badgeActive,
                  borderRadius: "4px",
                  padding: "8px 16px",
                  cursor: "pointer",
                  minWidth: "80px",
                  textAlign: "center",
                  fontSize: TYPOGRAPHY.badge,
                  fontWeight: "600",
                }}
              >
                Present
              </Dropdown.Toggle>

              <Dropdown.Menu style={{
                backgroundColor: COLORS.bgCard,
                border: `1px solid ${COLORS.borderDefault}`,
                borderRadius: "4px",
              }}>
                <Dropdown.Item
                  onClick={() => editAttendance("1")}
                  style={{
                    color: editAttValue === "1" ? COLORS.badgeActive : COLORS.textMuted,
                    fontSize: TYPOGRAPHY.badge,
                    padding: "8px 16px",
                  }}
                >
                  Present
                </Dropdown.Item>
                <Dropdown.Item
                  onClick={() => editAttendance("9")}
                  style={{
                    color: editAttValue === "9" ? COLORS.badgeActive : COLORS.textMuted,
                    fontSize: TYPOGRAPHY.badge,
                    padding: "8px 16px",
                  }}
                >
                  Double Present
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </div>

          <hr style={{ borderColor: COLORS.borderDefault, margin: "20px 0" }} />

          <h4 style={{ color: COLORS.textWhite, fontSize: TYPOGRAPHY.h2, marginBottom: "15px" }}>Leaves</h4>

          <div style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "8px",
            marginBottom: "20px",
          }}>
            <button
              onClick={() => editAttendance("6")}
              style={{
                backgroundColor: editAttValue === "6" ? COLORS.donutPurple : 'transparent',
                border: `1px solid ${COLORS.donutPurple}`,
                color: editAttValue === "6" ? COLORS.textWhite : COLORS.donutPurple,
                borderRadius: "4px",
                padding: "8px 16px",
                cursor: "pointer",
                textAlign: "center",
                fontSize: TYPOGRAPHY.badge,
                fontWeight: "600",
              }}
            >
              Paid Leave
            </button>
            <button
              onClick={() => editAttendance("8")}
              style={{
                backgroundColor: editAttValue === "8" ? COLORS.warning : 'transparent',
                border: `1px solid ${COLORS.warning}`,
                color: editAttValue === "8" ? COLORS.textWhite : COLORS.warning,
                borderRadius: "4px",
                padding: "8px 16px",
                cursor: "pointer",
                textAlign: "center",
                fontSize: TYPOGRAPHY.badge,
                fontWeight: "600",
              }}
            >
              Half Day Leave
            </button>
            <button
              onClick={() => editAttendance("7")}
              style={{
                backgroundColor: editAttValue === "7" ? COLORS.badgeInactive : 'transparent',
                border: `1px solid ${COLORS.badgeInactive}`,
                color: editAttValue === "7" ? COLORS.textWhite : COLORS.badgeInactive,
                borderRadius: "4px",
                padding: "8px 16px",
                cursor: "pointer",
                textAlign: "center",
                fontSize: TYPOGRAPHY.badge,
                fontWeight: "600",
              }}
            >
              Unpaid Leave
            </button>
          </div>

          <hr style={{ borderColor: COLORS.borderDefault, margin: "20px 0" }} />

          {/* Punch In/Out Display */}
          {editPunchIn && (
            <>
              <div style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "10px 0",
              }}>
                <div
                  style={{
                    width: "28px",
                    height: "28px",
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: getInitialColor(attendanceType.staffName || "Unknown"),
                    color: COLORS.textWhite,
                    fontWeight: "500",
                    fontSize: TYPOGRAPHY.badge,
                  }}
                >
                  {getInitials(attendanceType.staffName || "")}
                </div>
                <span style={{ color: COLORS.textPrimary }}>{editPunchIn} In</span>
              </div>
              <hr style={{ borderColor: COLORS.borderDefault }} />
            </>
          )}

          {editPunchOut && (
            <>
              <div style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "10px 0",
              }}>
                <div
                  style={{
                    width: "28px",
                    height: "28px",
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: getInitialColor(attendanceType.staffName || "Unknown"),
                    color: COLORS.textWhite,
                    fontWeight: "500",
                    fontSize: TYPOGRAPHY.badge,
                  }}
                >
                  {getInitials(attendanceType.staffName || "")}
                </div>
                <span style={{ color: COLORS.textPrimary }}>{editPunchOut} Out</span>
              </div>
              <hr style={{ borderColor: COLORS.borderDefault }} />
            </>
          )}

          {/* Add Punch Out Button - Now visible! */}
          {editPunchIn !== "" && editPunchOut === "" && HasPermission("Daily Attendance", "edit") && (
            <button
              style={{
                border: "none",
                padding: "12px 16px",
                borderRadius: "4px",
                backgroundColor: COLORS.chartYellow,
                color: COLORS.textWhite,
                fontSize: TYPOGRAPHY.badge,
                fontWeight: "600",
                cursor: "pointer",
                width: "100%",
                marginTop: "15px",
                marginBottom: "15px",
              }}
              onClick={() => setOpen(true)}
            >
              + Add Punch Out
            </button>
          )}

          {/* Add Punch In Button */}
          {editPunchIn === "" && HasPermission("Daily Attendance", "edit") && (
            <button
              style={{
                border: "none",
                padding: "12px 16px",
                borderRadius: "4px",
                backgroundColor: COLORS.badgeActive,
                color: COLORS.textWhite,
                fontSize: TYPOGRAPHY.badge,
                fontWeight: "600",
                cursor: "pointer",
                width: "100%",
                marginTop: "15px",
                marginBottom: "15px",
              }}
              onClick={() => setOpen(true)}
            >
              + Add Punch In
            </button>
          )}
        </div>

        {/* Footer with Save Button */}
        {HasPermission("Daily Attendance", "edit") && (
          <div style={{
            padding: "20px",
            borderTop: `1px solid ${COLORS.borderDefault}`,
            flexShrink: 0,
            backgroundColor: COLORS.bgCard,
          }}>
            <ButtonCom
              type={"button"}
              class_name={"p_btn universal-btn"}
              text="Save"
              url_or_onclick={saveAttendance}
              width={"100%"}
            />
          </div>
        )}
      </div>
    </>
  );
};

export default DailyAttendance;