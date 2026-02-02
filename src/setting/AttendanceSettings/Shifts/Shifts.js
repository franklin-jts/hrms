import "./Shifts.css";
import { useCallback, useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Button from "@mui/material/Button";
import { Form, InputGroup, Row, Col } from "react-bootstrap";
import ButtonCom from "../../../components/button/button";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import AddIcon from "@mui/icons-material/Add";
import { PiPencilSimpleLineBold } from "react-icons/pi";
import { MdOutlineAssignmentTurnedIn } from "react-icons/md";
import { PiUserCheck } from "react-icons/pi";
import { RiDeleteBinLine } from "react-icons/ri";
import { IoIosArrowUp, IoIosArrowDown } from "react-icons/io";
import Modal from "react-bootstrap/Modal";
import { ToastContainer, toast } from "react-toastify";
import { AgGridReact } from "ag-grid-react";
import Select from "react-select";
import FormControl from "@mui/material/FormControl";
import makeAnimated from "react-select/animated";

import Widgets from "../../../components/Widgets";
import WidgetsIcon from "../../../components/Widgets/icon";

import CustomPagination from "../../../components/CustomPagination";
import { HasPermission } from "../../../services/hasPermission";
import AssignEmployee from "../../../components/AssignEmployee";
// Redux =================================
import { useDispatch, useSelector } from "react-redux";
import {
  saveShift,
  fetchData,
  initState,
} from "../../../redux/slices/shiftsSlice";
import {
  commonSaveData,
  initCommonState,
  commonGetDataFourth,
} from "../../../redux/slices/commonSlice";
import {
  getStaffListPath,
  updateShiftPath,
  deleteShiftPath,
  assignEmployeeShiftPath,
} from "../../../services/config";
import {
  fetchBranchData,
  initBranchState,
} from "../../../redux/slices/branchSlice";
import {
  fetchDepartmentData,
  initDepartState,
} from "../../../redux/slices/departmentSlice.js";
// Shifts

const animatedComponents = makeAnimated();

// ============= REUSABLE COMPONENTS =============
const NumberInputField = ({
  label,
  value,
  onChange,
  placeholder,
  unit,
  onIncrease,
  onDecrease,
  max = 999,
  min = 0,
  width = "200px",
  style = {},
  theme = "light" // Add theme prop
}) => {
  const isDark = theme === "dark";
  
const getColors = () => ({
  // Text colors
  text: isDark ? "#ffffff" : "#26112c",
  
  // Border colors
  border: isDark ? "rgba(255, 255, 255, 0.2)" : "rgba(74, 42, 82, 0.3)",
  
  // Background colors
  background: isDark ? "rgba(255, 255, 255, 0.05)" : "rgba(74, 42, 82, 0.08)",
  
  // Button background colors - slightly darker in dark mode for better contrast
  buttonBg: isDark ? "rgba(102, 126, 234, 0.2)" : "rgba(74, 42, 82, 0.1)", // Increased from 0.1 to 0.2
  
  // FIXED: Use white text for +- buttons in dark mode for better visibility
  buttonText: isDark ? "#f6f6f6" : "#848383", // Changed from "#667eea" to "#ffffff"
  
  // Additional colors for better theming
  buttonHover: isDark ? "rgba(102, 126, 234, 0.3)" : "rgba(74, 42, 82, 0.15)",
  buttonActive: isDark ? "rgba(102, 126, 234, 0.4)" : "rgba(74, 42, 82, 0.2)",
  // borderHover: isDark ? "rgba(255, 255, 255, 0.3)" : "rgba(74, 42, 82, 0.5)",
  borderFocus: isDark ? "#667eea" : "#8a4daf",
  placeholder: isDark ? "rgba(255, 255, 255, 0.5)" : "rgba(74, 42, 82, 0.5)",
});

  const colors = getColors();

  return (
    <div style={{ ...style, display: "flex", flexDirection: "column", gap: "8px" }}>
      <label className="color-white" style={{
        fontSize: "14px",
        fontWeight: "600",
        minWidth: "180px",
        marginBottom: "4px",
        color: colors.text,
      }}>
        {label}
      </label>

      <div style={{
        display: "flex",
        alignItems: "center",
        gap: "0px",
        border: `1px solid ${colors.border}`,
        borderRadius: "6px",
        padding: "0",
        width: width,
        backgroundColor: colors.background
      }}>
        <button
          type="button"
          onClick={onIncrease}
          disabled={parseInt(value || 0) >= max}
          style={{
            background: colors.buttonBg,
            border: "none",
            borderRight: "none",
            color: colors.buttonText,
            fontSize: "18px",
            fontWeight: "600",
            cursor: "pointer",
            padding: "0",
            width: "40px",
            height: "36px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "6px 0 0 6px",
            transition: "all 0.2s ease"
          }}
          onMouseEnter={(e) => e.currentTarget.style.background = colors.buttonHover}
          onMouseLeave={(e) => e.currentTarget.style.background = colors.buttonBg}
        >
          <span style={{ lineHeight: "1" }}>+</span>
        </button>

        <Form.Control
          value={value}
          onChange={onChange}
          className="universal-input-one"
          placeholder={placeholder}
          required
          style={{
            width: "60px",
            textAlign: "center",
            padding: "6px 4px",
            fontSize: "14px",
            height: "36px",
            border: "none",
            borderRadius: "0",
            backgroundColor: "transparent",
            color: colors.text
          }}
        />

        <button
          type="button"
          onClick={onDecrease}
          disabled={parseInt(value || 0) <= min}
          style={{
            background: colors.buttonBg,
            border: "none",
            borderRight: "none",
            color: colors.buttonText,
            fontSize: "18px",
            fontWeight: "600",
            cursor: "pointer",
            padding: "0",
            width: "40px",
            height: "36px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "0",
            transition: "all 0.2s ease"
          }}
          onMouseEnter={(e) => e.currentTarget.style.background = colors.buttonHover}
          onMouseLeave={(e) => e.currentTarget.style.background = colors.buttonBg}
        >
          <span style={{ lineHeight: "1" }}>−</span>
        </button>

        <div
          style={{
            padding: "6px 12px",
            fontSize: "14px",
            height: "36px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: colors.buttonBg,
            color: colors.buttonText,
            borderRadius: "0 6px 6px 0",
            minWidth: "60px",
            fontWeight: "500"
          }}
          className="universal-input-one"
        >
          {unit}
        </div>
      </div>
    </div>
  );
};

const ShiftTimingField = ({ row, idx, onChange, onChangeAmPm, theme = "light" }) => {
  const isDark = theme === "dark";
  
 const getColors = () => ({
  // Text colors
  text: isDark ? "#ffffff" : "#26112c", // Pure white in dark, dark purple in light
  
  // Border colors
  border: isDark ? "rgba(255, 255, 255, 0.2)" : "rgba(74, 42, 82, 0.3)", // Subtle white border in dark, purple border in light
  
  // Background colors
  background: isDark ? "rgba(255, 255, 255, 0.05)" : "rgba(74, 42, 82, 0.08)", // Very subtle white overlay in dark, very light purple in light
  
  // Button background colors
  buttonBg: isDark ? "rgba(102, 126, 234, 0.1)" : "rgba(74, 42, 82, 0.1)", // Light blue in dark, light purple in light
  
  // Button text colors
  buttonText: isDark ? "#ffffff" : "#4a2a52", // White in dark, purple in light
  
  // Additional colors for better theming
  buttonHover: isDark ? "rgba(102, 126, 234, 0.2)" : "rgba(74, 42, 82, 0.15)", // Hover states
  buttonActive: isDark ? "rgba(102, 126, 234, 0.3)" : "rgba(74, 42, 82, 0.2)", // Active states
  borderHover: isDark ? "rgba(255, 255, 255, 0.3)" : "rgba(74, 42, 82, 0.5)", // Border on hover
  borderFocus: isDark ? "#667eea" : "#8a4daf", // Border on focus
  placeholder: isDark ? "rgba(255, 255, 255, 0.5)" : "rgba(74, 42, 82, 0.5)", // Placeholder text
});

  const colors = getColors();

  return (
    <div className="shift-timing-container" style={{
      display: "flex",
      flexDirection: "column",
      gap: "6px"
    }}>
      <label className="color-white" style={{
        fontSize: "14px",
        fontWeight: "600",
        minWidth: "180px",
        marginBottom: "4px",
        color: colors.text,
      }}>
        Shift Timings
      </label>

      <div style={{
        display: "flex",
        alignItems: "center",
        gap: "12px"
      }}>
        {/* Start Time */}
        <div style={{
          display: "inline-flex",
          alignItems: "center",
          border: `1px solid ${colors.border}`,
          borderRadius: "6px",
          background: colors.background,
          height: "36px",
          overflow: "hidden"
        }}>
          <Form.Control
            value={row.shiftStartTime}
            name="shiftStartTime"
            onChange={(e) => onChange(e, idx)}
            className="universal-input-one"
            placeholder="10:00"
            required
            style={{
              width: "60px",
              textAlign: "center",
              padding: "6px 4px",
              fontSize: "14px",
              height: "36px",
              border: "none",
              borderRadius: "6px 0 0 6px",
              backgroundColor: "transparent",
              color: colors.text
            }}
          />

          <div
            onClick={() => onChangeAmPm(idx, "from")}
            style={{
              cursor: "pointer",
              padding: "6px 8px",
              fontSize: "14px",
              height: "36px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: colors.buttonBg,
              color: colors.buttonText,
              borderRadius: "0",
              minWidth: "50px",
              fontWeight: "600"
            }}
            className="universal-input-one"
          >
            {row.fromAmPm}
          </div>
        </div>

        {/* Divider */}
        <div style={{
          color: colors.text,
          fontSize: "16px",
          fontWeight: "bold"
        }}>
          -
        </div>

        {/* End Time */}
        <div style={{
          display: "inline-flex",
          alignItems: "center",
          border: `1px solid ${colors.border}`,
          borderRadius: "6px",
          background: colors.background,
          height: "36px",
          overflow: "hidden"
        }}>
          <Form.Control
            value={row.shiftEndTime}
            name="shiftEndTime"
            onChange={(e) => onChange(e, idx)}
            className="universal-input-one"
            placeholder="07:00"
            required
            style={{
              width: "60px",
              textAlign: "center",
              padding: "6px 4px",
              fontSize: "14px",
              height: "36px",
              border: "none",
              borderRadius: "6px 0 0 6px",
              backgroundColor: "transparent",
              color: colors.text
            }}
          />

          <div
            onClick={() => onChangeAmPm(idx, "to")}
            style={{
              cursor: "pointer",
              padding: "6px 8px",
              fontSize: "14px",
              height: "36px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: colors.buttonBg,
              color: colors.buttonText,
              borderRadius: "0 6px 6px 0",
              minWidth: "50px",
              fontWeight: "600"
            }}
            className="universal-input-one"
          >
            {row.toAmPm}
          </div>
        </div>
      </div>
    </div>
  );
};

const WeekOffDaysSelector = ({ 
  row, 
  idx, 
  type, 
  onChange, 
  selectIs, 
  customStyles,
  theme = "light" // Add theme prop
}) => {
  const isDark = theme === "dark";
  
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
      <label className="color-white" style={{
        fontSize: "14px",
        fontWeight: "600",
        marginBottom: "4px",
        color: isDark ? "#fff" : "#26112c" // Add theme-aware color
      }}>
        Week Off Days
      </label>
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <FormControl
          style={{
            width: "210px",
          }}
          className="universal-input-one"
        >
          <Select
            closeMenuOnSelect={false}
            components={animatedComponents}
            value={row.weekOffDays}
            name={"weekOffDays"}
            isMulti
            placeholder="Select week off days"
            options={[
              { label: "1st ", value: 1 },
              { label: "2nd ", value: 2 },
              { label: "3rd ", value: 3 },
              { label: "Last ", value: 4 },
              { label: "All ", value: 5 },
            ]}
            menuPlacement="auto"
            onChange={(e) => onChange(e, idx, type)}
            required
            styles={{
              ...customStyles, // Use the customStyles passed from parent
              // Remove the hardcoded dark mode styles
              menu: (provided) => ({
                ...provided,
                backgroundColor: isDark ? "#1e1d2e" : "#fff",
                border: isDark ? "1px solid rgba(255, 255, 255, 0.1)" : "1px solid #ccc",
              }),
              option: (provided, state) => ({
                ...provided,
                backgroundColor: state.isFocused 
                  ? (isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(74, 42, 82, 0.1)")
                  : "transparent",
                color: isDark ? "#fff" : "#26112c",
                "&:hover": {
                  backgroundColor: isDark ? "rgba(255, 255, 255, 0.15)" : "rgba(74, 42, 82, 0.15)",
                }
              }),
              control: (provided) => ({
                ...provided,
                border: row.weekOffDays.length == 0 && !selectIs 
                  ? "1px solid red" 
                  : isDark ? "1px solid rgba(255, 255, 255, 0.3)" : "1px solid rgba(74, 42, 82, 0.3)",
                backgroundColor: isDark ? "rgba(255, 255, 255, 0.05)" : "rgba(255, 255, 255, 0.9)",
                borderRadius: "6px",
                minHeight: "36px",
                "&:hover": {
                  borderColor: isDark ? "rgba(255, 255, 255, 0.5)" : "rgba(74, 42, 82, 0.5)",
                }
              }),
              singleValue: (provided) => ({
                ...provided,
                color: isDark ? "#fff" : "#26112c",
              }),
              input: (provided) => ({
                ...provided,
                color: isDark ? "#fff" : "#26112c",
              }),
              placeholder: (provided) => ({
                ...provided,
                color: isDark ? "rgba(255, 255, 255, 0.6)" : "rgba(74, 42, 82, 0.6)",
              }),
              multiValue: (provided) => ({
                ...provided,
                backgroundColor: isDark ? "rgba(102, 126, 234, 0.2)" : "rgba(74, 42, 82, 0.1)",
              }),
              multiValueLabel: (provided) => ({
                ...provided,
                color: isDark ? "#fff" : "#26112c",
              }),
              multiValueRemove: (provided) => ({
                ...provided,
                color: isDark ? "#fff" : "#26112c",
                "&:hover": {
                  backgroundColor: isDark ? "rgba(255, 255, 255, 0.2)" : "rgba(74, 42, 82, 0.2)",
                  color: isDark ? "#fff" : "#26112c",
                }
              }),
            }}
          />
        </FormControl>
        <span className="color-white" style={{ 
          fontSize: "14px",
          color: isDark ? "#fff" : "#26112c" // Add theme-aware color
        }}>
          {row.days == 1 && "Monday"}
          {row.days == 2 && "Tuesday"}
          {row.days == 3 && "Wednesday"}
          {row.days == 4 && "Thursday"}
          {row.days == 5 && "Friday"}
          {row.days == 6 && "Saturday"}
          {row.days == 7 && "Sunday"}
        </span>
      </div>
    </div>
  );
};
const DayButtons = ({ row, idx, isFixed = true, onDayClick, onAddField }) => {
  const days = [
    { key: "sun", label: isFixed ? "SUN" : "S", value: 7 },
    { key: "mon", label: isFixed ? "Mon" : "M", value: 1 },
    { key: "tue", label: isFixed ? "Tue" : "T", value: 2 },
    { key: "wed", label: isFixed ? "Wed" : "W", value: 3 },
    { key: "thi", label: isFixed ? "Thu" : "T", value: 4 },
    { key: "fri", label: isFixed ? "Fri" : "F", value: 5 },
    { key: "sat", label: isFixed ? "Sat" : "S", value: 6 },
  ];

  return (
    <div className="days-container mt-3">
      <label className="title color-white">Days</label>
      <div className="button-container">
        {days.map((day) => (
          <button
            key={day.key}
            className={
              idx == 0
                ? row[day.key] == 1
                  ? "color-white active"
                  : null
                : row.days == day.value
                  ? "color-white active"
                  : null
            }
            type="button"
            onClick={() => {
              if (idx == 0) {
                onDayClick(day.key);
                onAddField(day.value);
              }
            }}
          >
            {day.label}
          </button>
        ))}
      </div>
    </div>
  );
};
// ============= END REUSABLE COMPONENTS =============

// Main Component ===========================================
const Shifts = () => {
  const user = JSON.parse(localStorage.getItem("user_data")) || {};
  const dispatch = useDispatch();
  const state = useSelector((state) => state.shift);
  const commonState = useSelector((state) => state.common);
  const departmentStore = useSelector((state) => state.department);
  const branchStore = useSelector((state) => state.branch);
  const themeStore = useSelector((state) => state.theme)

  const [open, setOpen] = useState(false);
  const [validated, setValidated] = useState(false);
  const [shiftId, setShiftId] = useState("");
  const [show1, setShow1] = useState(false);
  const [employeeList, setEmployeeList] = useState([]);
  const [filterEmployeeList, setFilterEmployeeList] = useState([]);
  const [shiftList, setShiftList] = useState([]);
  const [shiftType, setShiftType] = useState("")
  const [shiftData, setShiftData] = useState({
    userId: user.user_id,
    shiftId: null,
    shiftName: "",
    shiftType: null,
  });
  const [fixedData, setFixedData] = useState([
    {
      sun: 1,
      mon: 1,
      tue: 1,
      wed: 1,
      thi: 1,
      fri: 1,
      sat: 1,
      shiftStartTime: "",
      shiftEndTime: "",
      breakDuration: "",
      gracePeriod: "",
      lateByHours: "",
      weekOff: "",
      fromAmPm: "AM",
      toAmPm: "AM",
      weekOffDays: [],
    },
  ]);

  const [flexibleData, setFlexibleData] = useState([
    {
      sun: 1,
      mon: 1,
      tue: 1,
      wed: 1,
      thi: 1,
      fri: 1,
      sat: 1,
      grossHours: "",
      breakDuration: "",
      lateByHours: "",
      weekOff: "",
      weekOffDays: [],
    },
  ]);
  const [isAlert, setIsAlert] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [show, setShow] = useState(false);
  const [delId, setDelId] = useState(null);
  const [selectIs, setSelectIs] = useState(true);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [selectedUsersList, setSelectedUsersList] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const paginationPageSize = 10;
  const paginationPageSizeSelector = [10, 20, 50, 100];
  const isSelectAll =
    selectedUsers.length === employeeList.length && employeeList.length > 0;

  const [branchList, setBranchList] = useState([]);
  const [departmentList, setDepartmentList] = useState([]);
  const [dbState, setDbState] = useState({
    branchId: "",
    departmentId: "",
  });

  const [gridApi, setGridApi] = useState(null);

  const onGridReady = useCallback((params) => {
    setGridApi(params.api);
  }, []);

  const handleModalClose1 = () => {
    setShow1(false);
    setSelectedUsers([]);
    setSelectedUsersList([]);
    setSearchQuery("");
    setDbState((pre) => ({
      ...pre,
      branchId: "",
      departmentId: "",
    }))
  };

  const handleShow1 = () => setShow1(true);

  const getEmployeeList = useCallback((shiftId) => {
    const path = getStaffListPath(user.user_id, shiftId, dbState.branchId, dbState.departmentId);
    dispatch(commonGetDataFourth(path));
  }, []);

  useEffect(() => {
    const path = getStaffListPath(user.user_id, shiftId, dbState.branchId, dbState.departmentId);
    dispatch(commonGetDataFourth(path));
  }, [dbState.branchId, dbState.departmentId])

  useEffect(() => {
    if (commonState.commonGetFourthSuccess) {
      if (searchQuery != "") {
        searchEmployees(searchQuery, commonState.commonGetFourthData)
      } else {
        setEmployeeList(commonState.commonGetFourthData);
        setFilterEmployeeList(commonState.commonGetFourthData);
        const initiallySelected = commonState.commonGetFourthData
          .filter((row) => row.shiftAssignedStatus === "1")
          .map((row) => row.staffId);

        setSelectedUsers(initiallySelected);
        const initiallySelectedUsers = commonState.commonGetFourthData
          .filter((row) => row.shiftAssignedStatus === "1")
          .map((row) => row);
        setSelectedUsersList(initiallySelectedUsers);
      }

      dispatch(initCommonState());
    }
  }, [commonState]);

  const [outletName, setOutletName] = useState("");
  const handleAssignId = (data) => {
    setShiftId(data.shiftId);
    setOutletName(data.shiftName);
    getEmployeeList(data.shiftId);
    setTimeout(() => {
      handleShow1();
    }, 100);
  };

  const getShiftList = useCallback(() => {
    dispatch(fetchData(shiftData.userId));
    dispatch(fetchBranchData());
    dispatch(fetchDepartmentData(user.user_id));
  }, []);

  useEffect(() => {
    getShiftList();
  }, []);

  useEffect(() => {
    if (state.shiftGetSuccess) {
      setShiftList(state.shiftGetData);
    }
  }, [state.shiftGetSuccess]);

  const handleClickOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setIsAlert(false)
    setShiftType("")
    setShiftData({
      ...shiftData,
      shiftName: "",
      shiftType: null,
    });
    setFixedData([
      {
        sun: 1,
        mon: 1,
        tue: 1,
        wed: 1,
        thi: 1,
        fri: 1,
        sat: 1,
        shiftStartTime: "",
        shiftEndTime: "",
        breakDuration: "",
        gracePeriod: "",
        lateByHours: "",
        weekOff: "",
        fromAmPm: "AM",
        toAmPm: "AM",
        weekOffDays: [],
      },
    ]);
    setFlexibleData([
      {
        sun: 1,
        mon: 1,
        tue: 1,
        wed: 1,
        thi: 1,
        fri: 1,
        sat: 1,
        grossHours: "",
        breakDuration: "",
        lateByHours: "",
        weekOff: "",
        weekOffDays: [],
      },
    ]);
    setValidated(false);
    setOpen(false);
    setTimeout(() => {
      setIsEdit(false);
    }, 500);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setShiftData({
      ...shiftData,
      [name]: value,
    });
  };

  const validateTimeInput = (value) => {
    if (!/^(\d{0,2})(:?)(\d{0,2})?$/.test(value)) return false;

    const [hourStr, minuteStr] = value.split(":");

    const hour = parseInt(hourStr, 10);
    if (
      hourStr &&
      (isNaN(hour) ||
        hourStr.length > 2 ||
        hourStr == "00" ||
        hour < 0 ||
        hour > 12)
    )
      return false;

    if (minuteStr !== undefined) {
      const minute = parseInt(minuteStr, 10);
      if (minuteStr && (isNaN(minute) || minute < 0 || minute > 59))
        return false;
      if (hour === 12 && minute > 0) return false;
    }

    return true;
  };

  const handleFixedTimeChange = (e, index) => {
    const { name, value } = e.target;
    const newArr = [...fixedData];
    if (/^[0-9:]*$/.test(value)) {
      if (validateTimeInput(value)) {
        newArr[index][name] = value;
        setFixedData(newArr);
      }
    }
    setIsAlert(true)
  };

  const handleFixedChange = (e, index) => {
    const { name, value } = e.target;
    const newArr = [...fixedData];
    if (/^[0-9:]*$/.test(value)) {
      if (value.length > 3) {
      } else {
        newArr[index][name] = value;
        setFixedData(newArr);
      }
    }
  };

  const handleBreakDuration = (e, index) => {
    const { name, value } = e.target;
    const newArr = [...fixedData];
    if (value > 120) {
    } else {
      newArr[index][name] = value;
      setFixedData(newArr);
    }
    setIsAlert(true)
  };

  const handleFixedLateBy = (e, index) => {
    const { name, value } = e.target;
    const newArr = [...fixedData];
    if (value > 8) {
    } else {
      newArr[index][name] = value;
      setFixedData(newArr);
    }
    setIsAlert(true)
  };

  const handleFlexibleLateBy = (e, index) => {
    const { name, value } = e.target;
    const newArr = [...flexibleData];
    if (value > 8) {
    } else {
      newArr[index][name] = value;
      setFlexibleData(newArr);
    }

    setIsAlert(true)
  };

  const handleMandatoryHrs = (e, index) => {
    const { name, value } = e.target;
    const newArr = [...fixedData];
    if (value > 9) {
    } else {
      newArr[index][name] = value;
      setFixedData(newArr);
    }
    setIsAlert(true)
  };

  const handleCheckChange = (e, idx, type) => {
    const { checked } = e.target;
    if (type == "fixed") {
      const newArr = [...fixedData];
      newArr[idx].weekOff = checked ? 1 : 0;
      setFixedData(newArr);
      if (!checked) {
        newArr[idx].shiftStartTime = "";
        newArr[idx].shiftEndTime = "";
        newArr[idx].gracePeriod = "";
        newArr[idx].lateByHours = "";
        newArr[idx].weekOff = "";
        newArr[idx].fromAmPm = "AM";
        newArr[idx].toAmPm = "AM";
        newArr[idx].weekOffDays = [];
      }
    }
    if (type == "flexible") {
      const newArr = [...flexibleData];
      newArr[idx].weekOff = checked ? 1 : 0;
      setFlexibleData(newArr);
      if (!checked) {
        newArr[idx].grossHours = "";
        newArr[idx].lateByHours = "";
        newArr[idx].weekOff = "";
        newArr[idx].weekOffDays = [];
      }
    }

    setIsAlert(true)
  };

  const handleShiftType = (val) => {
    setValidated(false);
    setShiftData({
      ...shiftData,
      shiftType: val,
    });
    if (val == 1) {
      setFlexibleData([
        {
          sun: 1,
          mon: 1,
          tue: 1,
          wed: 1,
          thi: 1,
          fri: 1,
          sat: 1,
          grossHours: "",
          breakDuration: "",
          lateByHours: "",
          weekOff: "",
          weekOffDays: [],
        },
      ]);
    }
    if (val == 2) {
      setFixedData([
        {
          sun: 1,
          mon: 1,
          tue: 1,
          wed: 1,
          thi: 1,
          fri: 1,
          sat: 1,
          shiftStartTime: "",
          shiftEndTime: "",
          breakDuration: "",
          gracePeriod: "",
          lateByHours: "",
          weekOff: "",
          fromAmPm: "AM",
          toAmPm: "AM",
          weekOffDays: [],
        },
      ]);
    }
  };

  // Add increase/decrease handlers for Fixed shift
  const handleBreakDurationIncrease = (index) => {
    const newArr = [...fixedData];
    const currentValue = parseInt(newArr[index].breakDuration || 0);
    if (currentValue < 120) {
      newArr[index] = {
        ...newArr[index],
        breakDuration: (currentValue + 1).toString()
      };
      setFixedData(newArr);
      setIsAlert(true);
    }
  };

  const handleBreakDurationDecrease = (index) => {
    const newArr = [...fixedData];
    const currentValue = parseInt(newArr[index].breakDuration || 0);
    if (currentValue > 0) {
      newArr[index] = {
        ...newArr[index],
        breakDuration: (currentValue - 1).toString()
      };
      setFixedData(newArr);
      setIsAlert(true);
    }
  };

  const handleMandatoryHrsIncrease = (index) => {
    const newArr = [...fixedData];
    const currentValue = parseInt(newArr[index].gracePeriod || 0);
    if (currentValue < 9) {
      newArr[index] = {
        ...newArr[index],
        gracePeriod: (currentValue + 1).toString()
      };
      setFixedData(newArr);
      setIsAlert(true);
    }
  };

  const handleMandatoryHrsDecrease = (index) => {
    const newArr = [...fixedData];
    const currentValue = parseInt(newArr[index].gracePeriod || 0);
    if (currentValue > 0) {
      newArr[index] = {
        ...newArr[index],
        gracePeriod: (currentValue - 1).toString()
      };
      setFixedData(newArr);
      setIsAlert(true);
    }
  };

  const handleLateByIncrease = (index) => {
    const newArr = [...fixedData];
    const currentValue = parseInt(newArr[index].lateByHours || 0);
    if (currentValue < 8) {
      newArr[index] = {
        ...newArr[index],
        lateByHours: (currentValue + 1).toString()
      };
      setFixedData(newArr);
      setIsAlert(true);
    }
  };

  const handleLateByDecrease = (index) => {
    const newArr = [...fixedData];
    const currentValue = parseInt(newArr[index].lateByHours || 0);
    if (currentValue > 0) {
      newArr[index] = {
        ...newArr[index],
        lateByHours: (currentValue - 1).toString()
      };
      setFixedData(newArr);
      setIsAlert(true);
    }
  };

  // Add increase/decrease handlers for Flexible shift
  const handleFlexibleBreakDurationIncrease = (index) => {
    const newArr = [...flexibleData];
    const currentValue = parseInt(newArr[index].breakDuration || 0);
    if (currentValue < 120) {
      newArr[index] = {
        ...newArr[index],
        breakDuration: (currentValue + 1).toString()
      };
      setFlexibleData(newArr);
      setIsAlert(true);
    }
  };

  const handleFlexibleBreakDurationDecrease = (index) => {
    const newArr = [...flexibleData];
    const currentValue = parseInt(newArr[index].breakDuration || 0);
    if (currentValue > 0) {
      newArr[index] = {
        ...newArr[index],
        breakDuration: (currentValue - 1).toString()
      };
      setFlexibleData(newArr);
      setIsAlert(true);
    }
  };

  const handleFlexibleGrossHoursIncrease = (index) => {
    const newArr = [...flexibleData];
    const currentValue = parseInt(newArr[index].grossHours || 0);
    if (currentValue < 10) {
      newArr[index] = {
        ...newArr[index],
        grossHours: (currentValue + 1).toString()
      };
      setFlexibleData(newArr);
      setIsAlert(true);
    }
  };

  const handleFlexibleGrossHoursDecrease = (index) => {
    const newArr = [...flexibleData];
    const currentValue = parseInt(newArr[index].grossHours || 0);
    if (currentValue > 0) {
      newArr[index] = {
        ...newArr[index],
        grossHours: (currentValue - 1).toString()
      };
      setFlexibleData(newArr);
      setIsAlert(true);
    }
  };

  const handleFlexibleLateByIncrease = (index) => {
    const newArr = [...flexibleData];
    const currentValue = parseInt(newArr[index].lateByHours || 0);
    if (currentValue < 8) {
      newArr[index] = {
        ...newArr[index],
        lateByHours: (currentValue + 1).toString()
      };
      setFlexibleData(newArr);
      setIsAlert(true);
    }
  };

  const handleFlexibleLateByDecrease = (index) => {
    const newArr = [...flexibleData];
    const currentValue = parseInt(newArr[index].lateByHours || 0);
    if (currentValue > 0) {
      newArr[index] = {
        ...newArr[index],
        lateByHours: (currentValue - 1).toString()
      };
      setFlexibleData(newArr);
      setIsAlert(true);
    }
  };

  const selectDays = (name) => {
    const newArr = [...fixedData];
    newArr[0][name] = newArr[0][name] == 1 ? 0 : 1;
    setFixedData(newArr);
  };

  const changeAmPm = (val, type) => {
    const newArr = [...fixedData];
    if (type == "from") {
      newArr[val].fromAmPm = newArr[val].fromAmPm == "AM" ? "PM" : "AM";
    }
    if (type == "to") {
      newArr[val].toAmPm = newArr[val].toAmPm == "AM" ? "PM" : "AM";
    }
    setFixedData(newArr);
    setIsAlert(true)
  };

  const addFixedDataFields = (val) => {
    const newArr = [...fixedData];
    const index = newArr.findIndex(
      (item) => parseInt(item.id) === parseInt(val)
    );

    if (index !== -1) {
      newArr.splice(index, 1);
    } else {
      newArr.push({
        id: val,
        days: val,
        shiftStartTime: "",
        shiftEndTime: "",
        breakDuration: "",
        gracePeriod: "",
        lateByHours: "",
        weekOff: "",
        fromAmPm: "AM",
        toAmPm: "AM",
        weekOffDays: [],
      });
    }
    setFixedData(newArr);
  };

  const selectFlexibleDays = (name) => {
    const newArr = [...flexibleData];
    newArr[0][name] = newArr[0][name] == 1 ? 0 : 1;
    setFlexibleData(newArr);
  };

  const handleFlexibleChange = (e, index) => {
    const { name, value } = e.target;
    const newArr = [...flexibleData];

    if (/^[0-9:]*$/.test(value)) {
      newArr[index][name] = value;
      setFlexibleData(newArr);
    }
  };

  const handleBreakDurationFlexible = (e, index) => {
    const { name, value } = e.target;
    const newArr = [...flexibleData];
    if (value > 120) {
    } else {
      newArr[index][name] = value;
      setFlexibleData(newArr);
    }
    setIsAlert(true)
  };

  const handleMandatoryHrsFlexible = (e, index) => {
    const { name, value } = e.target;
    const newArr = [...flexibleData];
    if (value > 10) {
    } else {
      newArr[index][name] = value;
      setFlexibleData(newArr);
    }
    setIsAlert(true)
  };

  const addFlexibleDataFields = (val) => {
    const newArr = [...flexibleData];
    const index = newArr.findIndex(
      (item) => parseInt(item.id) === parseInt(val)
    );

    if (index !== -1) {
      newArr.splice(index, 1);
    } else {
      newArr.push({
        id: val,
        days: val,
        grossHours: "",
        breakDuration: "",
        lateByHours: "",
        weekOff: "",
        weekOffDays: [],
      });
    }
    setFlexibleData(newArr);
  };

  const handleWeekOffDaysChange = (e, index, type) => {
    setSelectIs(true);
    if (type == "fixed") {
      const newArr = [...fixedData];

      const existsByValue = e.some((obj) => obj.value === 5);
      if (existsByValue) {
        newArr[index].weekOffDays = e.filter((obj) => obj.value === 5);
      } else {
        newArr[index].weekOffDays = e;
      }
      setFixedData(newArr);
    }
    if (type == "flexible") {
      const newArr = [...flexibleData];

      const existsByValue = e.some((obj) => obj.value === 5);
      if (existsByValue) {
        newArr[index].weekOffDays = e.filter((obj) => obj.value === 5);
      } else {
        newArr[index].weekOffDays = e;
      }
      setFlexibleData(newArr);
    }
    setIsAlert(true)
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const form = e.currentTarget;
    if (form.checkValidity() === false) {
      setValidated(true);
      setSelectIs(false);
    } else {
      const fixedArr = [];
      const flexArr = [];
      setSelectIs(true);
      fixedData.map((row, idx) => {
        if (idx == 0) {
          const d = [];
          row.sun == 1 ? d.push(7) : null;
          row.mon == 1 ? d.push(1) : null;
          row.tue == 1 ? d.push(2) : null;
          row.wed == 1 ? d.push(3) : null;
          row.thi == 1 ? d.push(4) : null;
          row.fri == 1 ? d.push(5) : null;
          row.sat == 1 ? d.push(6) : null;

          let fixedObj = {
            days: d.toString(),
            shiftStartTime: row.shiftStartTime + " " + row.fromAmPm,
            shiftEndTime: row.shiftEndTime + " " + row.toAmPm,
            breakDuration: row.breakDuration,
            gracePeriod: row.gracePeriod,
            lateByHours: row.lateByHours,
            weekOff: row.weekOff,
          };
          fixedArr.push(fixedObj);
        } else {
          let fixedObj = {
            days: row.days.toString(),
            shiftStartTime:
              row.shiftStartTime == ""
                ? ""
                : row.shiftStartTime + " " + row.fromAmPm,
            shiftEndTime:
              row.shiftEndTime == "" ? "" : row.shiftEndTime + " " + row.toAmPm,
            breakDuration: row.breakDuration,
            gracePeriod: row.gracePeriod,
            lateByHours: row.lateByHours,
            weekOff: row.weekOff,
            weekOffDays: row.weekOffDays
              .map((val) => {
                return val.value;
              })
              .toString(),
          };
          fixedArr.push(fixedObj);
        }
      });

      flexibleData.map((row, idx) => {
        if (idx == 0) {
          const d = [];
          row.sun == 1 ? d.push(7) : null;
          row.mon == 1 ? d.push(1) : null;
          row.tue == 1 ? d.push(2) : null;
          row.wed == 1 ? d.push(3) : null;
          row.thi == 1 ? d.push(4) : null;
          row.fri == 1 ? d.push(5) : null;
          row.sat == 1 ? d.push(6) : null;

          let flexObj = {
            days: d.toString(),
            grossHours: row.grossHours + " Hours",
            breakDuration: row.breakDuration + "  Mins",
            lateByHours: row.lateByHours,
            weekOff: row.weekOff,
            weekOffDays: "",
          };
          flexArr.push(flexObj);
        } else {
          let flexObj = {
            days: row.days.toString(),
            grossHours: row.grossHours + " Hours",
            breakDuration: row.breakDuration + "  Mins",
            lateByHours: row.lateByHours,
            weekOff: row.weekOff,
            weekOffDays: row.weekOffDays
              .map((val) => {
                return val.value;
              })
              .toString(),
          };
          flexArr.push(flexObj);
        }
      });

      const fData = {
        shiftId: shiftData.shiftId,
        userId: shiftData.userId,
        shiftName: shiftData.shiftName,
        shiftType: shiftData.shiftType,
        shiftData: fixedArr,
      };

      const fleData = {
        shiftId: shiftData.shiftId,
        userId: shiftData.userId,
        shiftName: shiftData.shiftName,
        shiftType: shiftData.shiftType,
        shiftData: flexArr,
      };

      let data = shiftData.shiftType == 1 ? fData : fleData;
      if (isEdit) {
        let d = {
          path: updateShiftPath,
          data,
        };
        dispatch(commonSaveData(d));
      } else {
        dispatch(saveShift(data));
      }
    }
  };

  useEffect(() => {
    if (state.shiftSuccess) {
      handleClose();
      toast.success(state.shiftMessage);
      dispatch(initState());
      setShiftData({
        ...shiftData,
        shiftName: "",
        shiftType: null,
      });
      setFixedData([
        {
          sun: 1,
          mon: 1,
          tue: 1,
          wed: 1,
          thi: 1,
          fri: 1,
          sat: 1,
          shiftStartTime: "",
          shiftEndTime: "",
          breakDuration: "",
          gracePeriod: "",
          lateByHours: "",
          weekOff: "",
          fromAmPm: "AM",
          toAmPm: "AM",
          weekOffDays: [],
        },
      ]);
      setFlexibleData([
        {
          sun: 1,
          mon: 1,
          tue: 1,
          wed: 1,
          thi: 1,
          fri: 1,
          sat: 1,
          grossHours: "",
          breakDuration: "",
          lateByHours: "",
          weekOff: "",
          weekOffDays: [],
        },
      ]);
      getShiftList();
    }
    if (state.shiftError) {
      toast.error(state.shiftMessage);
      dispatch(initState());
      handleClose();
    }
  }, [state.shiftSuccess, state.shiftError]);

  const handleModalClose = () => setShow(false);
  const handleShow = () => setShow(true);

  const handleEdit = (row) => {
    setIsAlert(true)
    setIsEdit(true);

    setShiftType(row.shiftType)

    setShiftData({
      ...shiftData,
      shiftId: row.shiftId,
      shiftName: row.shiftName,
      shiftType: row.shiftType,
    });

    if (row.shiftType == 1) {
      const arr = [];
      row.details.map((v, idx) => {
        if (idx == 0) {
          const daysArr = v.days.split(",");
          let fl = {
            sun: daysArr.includes("7") ? 1 : 0,
            mon: daysArr.includes("1") ? 1 : 0,
            tue: daysArr.includes("2") ? 1 : 0,
            wed: daysArr.includes("3") ? 1 : 0,
            thi: daysArr.includes("4") ? 1 : 0,
            fri: daysArr.includes("5") ? 1 : 0,
            sat: daysArr.includes("6") ? 1 : 0,
            shiftStartTime:
              v.shiftStartTime != ""
                ? v.shiftStartTime.replace(/[^0-9:]/g, "")
                : "",
            fromAmPm:
              v.shiftStartTime != "" ? v.shiftStartTime.match(/AM|PM/)[0] : "",
            shiftEndTime:
              v.shiftEndTime != ""
                ? v.shiftEndTime.replace(/[^0-9:]/g, "")
                : "",
            toAmPm:
              v.shiftEndTime != "" ? v.shiftEndTime.match(/AM|PM/)[0] : "",
            breakDuration:
              v.breakDuration != ""
                ? v.breakDuration.replace(/[^0-9:]/g, "")
                : "",
            gracePeriod: v.gracePeriod != "" ? v.gracePeriod : "",
            lateByHours: v.lateByHours != "" ? v.lateByHours : "",
            weekOff: v.weekOff,
          };
          arr.push(fl);
        } else {
          const weekOffDays_ = [];
          if (v.weekOffDays != null) {
            v.weekOffDays.split(",").forEach((el) => {
              weekOffDays_.push({
                label:
                  el == 1
                    ? "1st"
                    : el == 2
                      ? "2nd"
                      : el == 3
                        ? "3rd"
                        : el == 4
                          ? "Las"
                          : "All",
                value: el,
              });
            });
          }

          let fl1 = {
            id: v.days,
            days: v.days,
            shiftStartTime:
              v.shiftStartTime != ""
                ? v.shiftStartTime.replace(/[^0-9:]/g, "")
                : "",
            fromAmPm:
              v.shiftStartTime != "" ? v.shiftStartTime.match(/AM|PM/)[0] : "",
            shiftEndTime:
              v.shiftEndTime != ""
                ? v.shiftEndTime.replace(/[^0-9:]/g, "")
                : "",
            toAmPm:
              v.shiftEndTime != "" ? v.shiftEndTime.match(/AM|PM/)[0] : "",
            breakDuration:
              v.breakDuration != ""
                ? v.breakDuration.replace(/[^0-9:]/g, "")
                : "",
            gracePeriod: v.gracePeriod != "" ? v.gracePeriod : "",
            lateByHours: v.lateByHours != "" ? v.lateByHours : "",
            weekOff: v.weekOff,
            weekOffDays: weekOffDays_,
          };
          arr.push(fl1);
        }
      });

      setFixedData(arr);
    } else {
      const arr = [];
      row.details.map((v, idx) => {
        if (idx == 0) {
          const daysArr = v.days.split(",");
          let fl = {
            sun: daysArr.includes("7") ? 1 : 0,
            mon: daysArr.includes("1") ? 1 : 0,
            tue: daysArr.includes("2") ? 1 : 0,
            wed: daysArr.includes("3") ? 1 : 0,
            thi: daysArr.includes("4") ? 1 : 0,
            fri: daysArr.includes("5") ? 1 : 0,
            sat: daysArr.includes("6") ? 1 : 0,
            grossHours:
              v.grossHours != "" ? v.grossHours.replace(/\D/g, "") : "",
            breakDuration:
              v.breakDuration != "" ? v.breakDuration.replace(/\D/g, "") : "",
            lateByHours:
              v.lateByHours != "" && v.lateByHours != undefined
                ? v.lateByHours.replace(/\D/g, "")
                : "",
            weekOff: v.weekOff,
          };
          arr.push(fl);
        } else {
          const weekOffDays_ = [];
          if (v.weekOffDays != null) {
            v.weekOffDays.split(",").forEach((el) => {
              weekOffDays_.push({
                label:
                  el == 1
                    ? "1st"
                    : el == 2
                      ? "2nd"
                      : el == 3
                        ? "3rd"
                        : el == 4
                          ? "Las"
                          : "All",
                value: el,
              });
            });
          }

          let fl1 = {
            id: v.days,
            days: v.days,
            grossHours:
              v.grossHours != "" ? v.grossHours.replace(/\D/g, "") : "",
            breakDuration:
              v.breakDuration != "" ? v.breakDuration.replace(/\D/g, "") : "",
            lateByHours:
              v.lateByHours != "" && v.lateByHours != undefined
                ? v.lateByHours.replace(/\D/g, "")
                : "",
            weekOff: v.weekOff,
            weekOffDays: weekOffDays_,
          };
          arr.push(fl1);
        }
      });

      setFlexibleData(arr);
    }

    handleClickOpen();
  };

  const handleDelete = (row) => {
    setDelId(row.shiftId);
    handleShow();
  };

  const handleDeleteSubmit = () => {
    let d = {
      path: deleteShiftPath,
      data: {
        userId: user?.user_id,
        shiftId: delId,
      },
    };
    dispatch(commonSaveData(d));
    handleModalClose();
  };

  useEffect(() => {
    if (commonState.commonSuccess || commonState.commonError) {
      commonState.commonSuccess
        ? toast.success(commonState.commonMessage)
        : toast.error(commonState.commonMessage);

      setOpen(false);
      getShiftList();
      setSearchQuery("");
      setIsEdit(false);
      dispatch(initCommonState());
      handleModalClose();
      handleModalClose1();
      setIsAlert(false)
      setShiftType("")
    }

    if (departmentStore.depGetSuccess) {
      setDepartmentList(departmentStore.depGetData);
      dispatch(initDepartState());
      console.log(departmentStore.depGetData);
    }

    if (branchStore.brnGetSuccess) {
      setBranchList(branchStore.brnGetData);
      dispatch(initBranchState());
    }
  }, [commonState, branchStore, departmentStore]);

  const columns = useMemo(
    () => [
      {
        headerName: "Shift Name",
        field: "shiftName",
        flex: 1,
      },
      {
        headerName: "Shift Type",
        cellRenderer: (rowData) => {
          return rowData.data.shiftType == "1" ? "Fixed" : "Flexible";
        },
        flex: 1,
      },
      {
        headerName: "Shift Timing",
        autoHeight: true,
        cellRenderer: (rowData) => {
          return (
            <ul className="tbl-row-list">
              {rowData?.data?.details?.map((row, idx) => {
                return (
                  <>
                    <li key={idx}>
                      {row.shiftStartTime + " - " + row.shiftEndTime}
                    </li>
                  </>
                );
              })}
            </ul>
          );
        },
        flex: 1,
      },
      {
        headerName: "Gross Hours",
        autoHeight: true,
        cellRenderer: (rowData) => {
          return (
            <ul className="tbl-row-list">
              {rowData?.data?.details?.map((row, idx) => {
                return (
                  <>
                    <li key={idx}>
                      {row.grossHours == null || row.grossHours == ""
                        ? "-"
                        : row.grossHours}
                    </li>
                  </>
                );
              })}
            </ul>
          );
        },
        flex: 1,
      },
      {
        headerName: "Break Time (Mins)",
        autoHeight: true,
        cellRenderer: (rowData) => {
          return (
            <ul className="tbl-row-list">
              {rowData?.data?.details?.map((row, idx) => {
                return (
                  <>
                    <li key={idx}>
                      {row.breakDuration == null || row.breakDuration == ""
                        ? "-"
                        : row.breakDuration.includes("Mins")
                          ? row.breakDuration
                          : row.breakDuration + " Mins"}
                    </li>
                  </>
                );
              })}
            </ul>
          );
        },
        flex: 1,
      },
      {
        headerName: "Mandatory work (Hours)",
        autoHeight: true,
        cellRenderer: (rowData) => {
          return (
            <ul className="tbl-row-list">
              {rowData?.data?.details?.map((row, idx) => {
                return (
                  <>
                    <li key={idx}>
                      {row.gracePeriod == null || row.gracePeriod == ""
                        ? "-"
                        : row.gracePeriod.includes("Hours")
                          ? row.gracePeriod
                          : row.gracePeriod + " Hours"}
                    </li>
                  </>
                );
              })}
            </ul>
          );
        },
        flex: 1,
      },

      {
        headerName: "Half Day (Hours)",
        autoHeight: true,
        cellRenderer: (rowData) => {
          return (
            <ul className="tbl-row-list">
              {rowData?.data?.details?.map((row, idx) => {
                return (
                  <>
                    <li key={idx}>
                      {row.lateByHours == null || row.lateByHours == ""
                        ? "-"
                        : row.lateByHours.includes("Hours")
                          ? row.lateByHours
                          : row.lateByHours + " Hours"}
                    </li>
                  </>
                );
              })}
            </ul>
          );
        },
        flex: 1,
      },
      {
        headerName: "Actions",
        cellRenderer: (row) => {
          return (
            <div>
              {HasPermission("Shifts", "create") && (
                <PiUserCheck
                  style={{
                    cursor: "pointer",
                    fontSize: 25,
                    marginRight: "10px",
                  }}
                  className="assign-icon"
                  onClick={() => {
                    handleAssignId(row.data);
                  }}
                />
              )}

              {HasPermission("Shifts", "edit") && (
                <PiPencilSimpleLineBold
                  style={{
                    cursor: "pointer",
                    fontSize: 30,
                    marginRight: "10px",
                  }}
                  className="edit-icon"
                  onClick={() => {
                    handleEdit(row.data);
                  }}
                />
              )}

              {HasPermission("Shifts", "delete") && (
                <RiDeleteBinLine className="delete-icon"
                  style={{ cursor: "pointer", fontSize: 30, color: "red" }}
                  onClick={() => handleDelete(row.data)}
                />
              )}

              {!HasPermission("Shifts", "approve") &&
                !HasPermission("Shifts", "edit") &&
                !HasPermission("Shifts", "delete") &&
                "-"}
            </div>
          );
        },
        ignoreRowClick: true,
        allowOverflow: true,
        button: true,
        width: "200px",
      },
    ],
    []
  );

  const selectUser = (event, userId, user) => {
    const isChecked = event.target.checked;
    setSelectedUsers((prevSelected) => {
      const updatedList = isChecked
        ? [...prevSelected, userId]
        : prevSelected.filter((id) => id !== userId);
      return updatedList;
    });

    setSelectedUsersList((prevSelected) =>
      isChecked
        ? [...prevSelected, user]
        : prevSelected.filter((u) => u.staffId !== user.staffId)
    );
  };

  const SelectAll = (event) => {
    const isChecked = event.target.checked;
    if (isChecked) {
      const allUserIds = employeeList.map((row) => row.staffId);
      setSelectedUsers(allUserIds);
      const allUserList = employeeList.map((row) => row);
      setSelectedUsersList(allUserList);
    } else {
      setSelectedUsers([]);
      setSelectedUsersList([]);
    }
  };

  const searchEmployees = (val, dataList) => {
    setSearchQuery(val);
    const filteredEmployees = dataList.filter(
      (v) =>
        v.full_name.toLowerCase().includes(val.toLowerCase()) ||
        v.employee_id.toLowerCase().includes(val.toLowerCase())
    );
    setEmployeeList(filteredEmployees);
    setFilterEmployeeList(dataList)
  };

  const handleAssignShiftSubmit = (e) => {
    e.preventDefault();
    const data = {
      path: assignEmployeeShiftPath,
      data: {
        userId: user.user_id,
        staffId: selectedUsers.toString(),
        shiftId: shiftId,
      },
    };
    dispatch(commonSaveData(data));
  };

  const [confirm, setConfirm] = useState(false);
  const [preAttType, setPreAttType] = useState(null);

  const handlePreType = (val) => {
    setPreAttType(val);
    if (isAlert) {
      setConfirm(true);
      if (val == "1") {
        setShiftData({
          ...shiftData,
          shiftType: "2",
        });
        setShiftType("2")
      } else {
        setShiftData({
          ...shiftData,
          shiftType: "1",
        });
        setShiftType("1")
      }
    } else {
      setShiftData({
        ...shiftData,
        shiftType: val,
      });
      setShiftType(val)
    }

  };

  const handleFlexChangeYesNo = () => {
    handleShiftType(2);
    setPreAttType(null);
    setConfirm(false);
    setIsAlert(false)
    setShiftType("2")
  };

  const handleFixedChangeYesNo = () => {
    handleShiftType(1);
    setPreAttType(null);
    setConfirm(false);
    setIsAlert(false)
    setShiftType("1")
  };

  const cancelChange = () => {
    setConfirm(false);
    setPreAttType(null);
  };

  const handleInputChange = ({ target: { name, value } }) => {
    setDbState((preState) => ({
      ...preState,
      [name]: value,
    }));
  };

 const customStyles = {
  menuPortal: (base) => ({
    ...base,
    zIndex: 1600,
    width: "340px",
    border: "none"
  }),

  control: (provided, state) => ({
    ...provided,
    border: "none",
    boxShadow: "none",
    backgroundColor: "transparent",
    color: themeStore.theme === "light" ? "#111" : "#fff", // Add text color
  }),
  input: (provided) => ({
    ...provided,
    color: themeStore.theme === "light" ? "#111" : "#fff", // Input text color
  }),
  singleValue: (provided) => ({
    ...provided,
    color: themeStore.theme === "light" ? "#111" : "#fff", // Selected value color
  }),
  placeholder: (provided) => ({
    ...provided,
    color: themeStore.theme === "light" ? "rgba(17, 17, 17, 0.6)" : "rgba(255, 255, 255, 0.6)", // Placeholder color
  }),
  option: (provided, state) => ({
    ...provided,
    backgroundColor: state.isFocused
      ? themeStore.theme === "light"
        ? "#e2e2e4ff"
        : "#2a2a2a"
      : "transparent",
    color: themeStore.theme === "light" ? "#111" : "#fff",
    cursor: "pointer",
    border: "none",
    "&:hover": {
      backgroundColor: themeStore.theme === "light" ? "#e2e2e4ff" : "#2a2a2a",
    }
  }),
  menu: (provided) => ({
    ...provided,
    backgroundColor: themeStore.theme === "light" ? "#fff" : "#1e1d2e",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
  }),
  menuList: (provided) => ({
    ...provided,
    backgroundColor: themeStore.theme === "light" ? "#fff" : "#1e1d2e",
    padding: "8px",
    maxHeight: "200px",
  }),
  multiValue: (provided) => ({
    ...provided,
    backgroundColor: themeStore.theme === "light" ? "#e2e2e4ff" : "#2a2a2a",
  }),
  multiValueLabel: (provided) => ({
    ...provided,
    color: themeStore.theme === "light" ? "#111" : "#fff",
  }),
  multiValueRemove: (provided) => ({
    ...provided,
    color: themeStore.theme === "light" ? "#111" : "#fff",
    "&:hover": {
      backgroundColor: themeStore.theme === "light" ? "#d1d1d1" : "#3a3a3a",
      color: themeStore.theme === "light" ? "#111" : "#fff",
    }
  }),
  indicatorSeparator: (provided) => ({
    ...provided,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
  }),
  dropdownIndicator: (provided) => ({
    ...provided,
    color: themeStore.theme === "light" ? "#666" : "rgba(255, 255, 255, 0.6)",
    "&:hover": {
      color: themeStore.theme === "light" ? "#333" : "#fff",
    }
  }),
  clearIndicator: (provided) => ({
    ...provided,
    color: themeStore.theme === "light" ? "#666" : "rgba(255, 255, 255, 0.6)",
    "&:hover": {
      color: themeStore.theme === "light" ? "#333" : "#fff",
    }
  }),
};

  const [backPath, setBackPath] = useState("/setting/")

  useEffect(() => {
    if (localStorage.getItem("emp-redirect")) {
      setBackPath(localStorage.getItem("emp-redirect"))
    } else {
      setBackPath("/setting/")
    }
  }, [])

  // ============================================
  return (
    <div
      className="SettingBody"
      style={{
        position: "fixed",
        width: "calc(100%)",
        height: "calc(100vh - 50px)",
        marginTop: "-25px",
      }}
    >
      <AssignEmployee
        isOpen={show1}
        closeOpenDialog={handleModalClose1}
        submitData={handleAssignShiftSubmit}
        isSelectAll={isSelectAll}
        SelectAll={SelectAll}
        selectedUsersList={selectedUsersList}
        employeeList={employeeList}
        selectedUsers={selectedUsers}
        selectUser={selectUser}
        branchList={branchList}
        departmentList={departmentList}
        state={dbState}
        handleInputChange={handleInputChange}
        getData={""}
        searchQuery={searchQuery}
        searchEmployees={searchEmployees}
        outletName={outletName}
        dataList={filterEmployeeList}
      />

      <Modal show={show} onHide={handleModalClose} backdrop="static">
        <Modal.Header closeButton>
          <Modal.Title>Delete Shift</Modal.Title>
        </Modal.Header>
        <Modal.Body>Are you sure! to delete this record?</Modal.Body>
        <Modal.Footer>
          <Button
            style={{
              backgroundColor: "gray",
              color: "#fff",
              marginRight: "5px",
            }}
            onClick={handleModalClose}
          >
            Cancel
          </Button>
          <Button
            style={{ backgroundColor: "red", color: "#fff" }}
            onClick={handleDeleteSubmit}
          >
            Delete
          </Button>
        </Modal.Footer>
      </Modal>

      <ToastContainer
        position="top-right"
        autoClose={2000}
        className="toast-custom"
      />

      <div
        className="SettingBody-card mt-1"
        style={{ width: "100%", padding: "0 60px" }}
      >
        <div
          className="Branches-body"
          style={{ borderRadius: "7px", backgroundColor: "transparent" }}
        >
          <Widgets
            icon={
              <WidgetsIcon
                icon={
                  <Link to={backPath} className="icon-color">
                    <ArrowBackIcon />
                  </Link>
                }
                title="Company Shifts"
              />
            }
            button={
              HasPermission("Shifts", "create") && (
                <ButtonCom
                  type={"button"}
                  class_name={"border-radius-8px universal-btn"}
                  text={"Add Shift"}
                  url_or_onclick={handleClickOpen}
                  icon={<AddIcon style={{ position: "relative", top: "-2px" }} />}
                  width={""}
                />
              )
            }
            body={
              <>
                <div
                  className="ag-theme-quartz custom-grid"
                  style={{ height: "calc(100vh - 210px)", width: "100%" }}
                >
                  <AgGridReact
                    rowData={Array.isArray(shiftList) ? shiftList : []}
                    columnDefs={columns}
                    omLayout="autoHeight"
                    pagination={true}
                    paginationPageSize={paginationPageSize}
                    onGridReady={onGridReady}
                  />
                </div>

                <div className="d-flex align-items-center justify-content-between custom-pagination">
                  {gridApi && <CustomPagination gridApi={gridApi} />}
                </div>
              </>
            }
          />

          <Dialog
            fullWidth={true}
            maxWidth={"xl"}
            open={open}
            onClose={handleClose}
          >
            <DialogTitle
              style={{ 
                fontSize: "18px", 
                fontWeight: "bold",
                display: "flex",
                alignItems: "center",
                gap: "10px",
                color: themeStore.theme === "light" ? "#111" : "#fff",
                backgroundColor: themeStore.theme === "light" ? "#fff" : "#1e1d2e",
              }}
            >
              {isEdit && (
                <button
                  type="button"
                  onClick={handleClose}
                  style={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: themeStore.theme === "light" ? "#111" : "#fff",
                    padding: "4px",
                    borderRadius: "4px",
                    transition: "all 0.2s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = themeStore.theme === "light" ? "#f0f0f0" : "#2a2a2a";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "transparent";
                  }}
                >
                  <ArrowBackIcon />
                </button>
              )}
              {isEdit ? "Update Shift" : "Add New Shift"}
            </DialogTitle>
            <div style={{ 
              overflow: "auto",
              backgroundColor: themeStore.theme === "light" ? "#fff" : "#1e1d2e",
              color: themeStore.theme === "light" ? "#111" : "#fff",
            }}>
              <Form noValidate validated={validated} onSubmit={handleSubmit}>
                <DialogContent style={{ height: "400px" }}>
                  <Row>
                    <Col sm="4">
                      <Form.Group className="mb-2">
                        <Form.Label style={{ color: themeStore.theme === "light" ? "#111" : "#fff" }}>
                          Shift Name <span style={{ color: "red" }}> *</span>
                        </Form.Label>
                        <Form.Control
                          type="text"
                          name="shiftName"
                          value={shiftData.shiftName}
                          placeholder="Enter Shift Name"
                          onChange={handleChange}
                          required
                          readOnly={isEdit ? true : false}
                          className="universal-input-one"
                          style={{
                            backgroundColor: themeStore.theme === "light" ? "#fff" : "rgba(255, 255, 255, 0.05)",
                            color: themeStore.theme === "light" ? "#111" : "#fff",
                            border: themeStore.theme === "light" ? "1px solid #ccc" : "1px solid rgba(255, 255, 255, 0.3)",
                          }}
                        />
                        <Form.Control.Feedback type={"invalid"}>
                          Please provide valid shift name.
                        </Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                  </Row>
                  <Row className="mt-3">
                    <Form.Label style={{ color: themeStore.theme === "light" ? "#111" : "#fff" }}>
                      Select Shift Type
                    </Form.Label>
                    <Col
                      sm={6}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "20px",
                      }}
                    >
                      <div className={"radio-div-containe"} onClick={() => handlePreType("1")}>
                        <div className={shiftType == "1" ? "radio-btn active" : "radio-btn"}>
                          <div className="center-circle"></div>
                        </div>
                        <span style={{ color: themeStore.theme === "light" ? "#111" : "#fff" }}>Fixed shift timing</span>
                      </div>

                      <div className={"radio-div-containe"} onClick={() => handlePreType("2")}>
                        <div className={shiftType == "2" ? "radio-btn active" : "radio-btn"}>
                          <div className="center-circle"></div>
                        </div>
                        <span style={{ color: themeStore.theme === "light" ? "#111" : "#fff" }}>Flexible work hours</span>
                      </div>
                    </Col>
                  </Row>

                  {/* Fixed Data ---------------------- */}
                  {shiftData.shiftType == "1" && (
                    <Row className="mt-3">
                      <Col sm="12">
                        {fixedData.map((row, idx) => (
                          <div className="shift-type-container mb-3" key={idx}>
                            <DayButtons
                              row={row}
                              idx={idx}
                              isFixed={true}
                              onDayClick={selectDays}
                              onAddField={addFixedDataFields}
                            />

                            {idx == 0 && (
                              <div className="table-row-layout" style={{
                                display: "flex",
                                alignItems: "flex-start",
                                gap: "40px",
                                marginTop: "20px",
                                flexWrap: "wrap"
                              }}>
                                <ShiftTimingField
                                  row={row}
                                  idx={idx}
                                  onChange={handleFixedTimeChange}
                                  onChangeAmPm={changeAmPm}
                                />

                                <NumberInputField
                                  label="Break Duration"
                                  value={row.breakDuration}
                                  onChange={(e) => handleBreakDuration(e, idx)}
                                  placeholder="60"
                                  unit="mins"
                                  onIncrease={() => handleBreakDurationIncrease(idx)}
                                  onDecrease={() => handleBreakDurationDecrease(idx)}
                                  max={120}
                                />

                                <NumberInputField
                                  label="Mandatory work (Hours)"
                                  value={row.gracePeriod}
                                  onChange={(e) => handleMandatoryHrs(e, idx)}
                                  placeholder="8"
                                  unit="hours"
                                  onIncrease={() => handleMandatoryHrsIncrease(idx)}
                                  onDecrease={() => handleMandatoryHrsDecrease(idx)}
                                  max={9}
                                />

                                <NumberInputField
                                  label="Half Day (Hours)"
                                  value={row.lateByHours}
                                  onChange={(e) => handleFixedLateBy(e, idx)}
                                  placeholder="1"
                                  unit="hours"
                                  onIncrease={() => handleLateByIncrease(idx)}
                                  onDecrease={() => handleLateByDecrease(idx)}
                                  max={8}
                                />
                              </div>
                            )}

                            {/* Week Off Checkbox and Logic for idx != 0 */}
                            {idx != 0 && (
                              <>
                                <div className="week-off-container" style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "10px",
                                  marginBottom: "15px"
                                }}>
                                  <label style={{
                                    fontSize: "14px",
                                    fontWeight: "600",
                                    minWidth: "100px",
                                    color: themeStore.theme === "light" ? "#111" : "#fff"
                                  }}>
                                    Week Off
                                  </label>
                                  <Form.Check
                                    type="checkbox"
                                    name="weekOff"
                                    checked={row.weekOff === 1 || row.weekOff == "1"}
                                    onChange={(e) => handleCheckChange(e, idx, "fixed")}
                                    className="week-off"
                                  />
                                </div>

                                {/* Show Week Off Days selector when Week Off is checked */}
                                {(row.weekOff === 1 || row.weekOff == "1") && (
                                  <div style={{
                                    marginBottom: "20px",
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: "15px"
                                  }}>
<WeekOffDaysSelector
  row={row}
  idx={idx}
  type="flexible"
  onChange={handleWeekOffDaysChange}
  selectIs={selectIs}
  customStyles={customStyles}
  theme={themeStore?.theme || "light"} // Pass theme prop
/>

                                    {/* Show Half Day field when specific week off days are selected (not "All") */}
                                    {row.weekOffDays && row.weekOffDays.length > 0 &&
                                      row.weekOffDays.some(obj => obj.value != 5) && (
                                        <NumberInputField
                                          label="Half Day (Hours)"
                                          value={row.lateByHours}
                                          onChange={(e) => handleFixedLateBy(e, idx)}
                                          placeholder="e.g:1"
                                          unit="hours"
                                          onIncrease={() => handleLateByIncrease(idx)}
                                          onDecrease={() => handleLateByDecrease(idx)}
                                          max={8}
                                        />
                                      )}
                                  </div>
                                )}

                                {/* Show regular shift details when Week Off is NOT checked */}
                                {!(row.weekOff === 1 || row.weekOff == "1") && (
                                  <div className="regular-shift-details" style={{
                                    display: "flex",
                                    alignItems: "flex-start",
                                    gap: "40px",
                                    marginTop: "15px",
                                    flexWrap: "wrap"
                                  }}>
                                    <ShiftTimingField
                                      row={row}
                                      idx={idx}
                                      onChange={handleFixedTimeChange}
                                      onChangeAmPm={changeAmPm}
                                    />

                                    <NumberInputField
                                      label="Break Duration"
                                      value={row.breakDuration}
                                      onChange={(e) => handleBreakDuration(e, idx)}
                                      placeholder="120"
                                      unit="mins"
                                      onIncrease={() => handleBreakDurationIncrease(idx)}
                                      onDecrease={() => handleBreakDurationDecrease(idx)}
                                      max={120}
                                    />

                                    <NumberInputField
                                      label="Mandatory work (Hours)"
                                      value={row.gracePeriod}
                                      onChange={(e) => handleMandatoryHrs(e, idx)}
                                      placeholder="e.g:1"
                                      unit="hours"
                                      onIncrease={() => handleMandatoryHrsIncrease(idx)}
                                      onDecrease={() => handleMandatoryHrsDecrease(idx)}
                                      max={9}
                                    />

                                    <NumberInputField
                                      label="Half Day (Hours)"
                                      value={row.lateByHours}
                                      onChange={(e) => handleFixedLateBy(e, idx)}
                                      placeholder="e.g:1"
                                      unit="hours"
                                      onIncrease={() => handleLateByIncrease(idx)}
                                      onDecrease={() => handleLateByDecrease(idx)}
                                      max={8}
                                    />
                                  </div>
                                )}

                                {/* Show additional shift details when specific week off days are selected AND week off is checked */}
                                {(row.weekOff === 1 || row.weekOff == "1") &&
                                  row.weekOffDays && row.weekOffDays.length > 0 &&
                                  row.weekOffDays.some(obj => obj.value != 5) && (
                                    <div className="partial-week-off-details" style={{
                                      display: "flex",
                                      alignItems: "flex-start",
                                      gap: "40px",
                                      marginTop: "15px",
                                      flexWrap: "wrap"
                                    }}>
                                      <ShiftTimingField
                                        row={row}
                                        idx={idx}
                                        onChange={handleFixedTimeChange}
                                        onChangeAmPm={changeAmPm}
                                      />

                                      <NumberInputField
                                        label="Break Duration"
                                        value={row.breakDuration}
                                        onChange={(e) => handleBreakDuration(e, idx)}
                                        placeholder="120"
                                        unit="mins"
                                        onIncrease={() => handleBreakDurationIncrease(idx)}
                                        onDecrease={() => handleBreakDurationDecrease(idx)}
                                        max={120}
                                      />

                                      <NumberInputField
                                        label="Mandatory work (Hours)"
                                        value={row.gracePeriod}
                                        onChange={(e) => handleMandatoryHrs(e, idx)}
                                        placeholder="e.g:1"
                                        unit="hours"
                                        onIncrease={() => handleMandatoryHrsIncrease(idx)}
                                        onDecrease={() => handleMandatoryHrsDecrease(idx)}
                                        max={9}
                                      />

                                      <NumberInputField
                                        label="Half Day (Hours)"
                                        value={row.lateByHours}
                                        onChange={(e) => handleFixedLateBy(e, idx)}
                                        placeholder="e.g:1"
                                        unit="hours"
                                        onIncrease={() => handleLateByIncrease(idx)}
                                        onDecrease={() => handleLateByDecrease(idx)}
                                        max={8}
                                      />
                                    </div>
                                  )}
                              </>
                            )}
                          </div>
                        ))}
                      </Col>
                    </Row>
                  )}

                  {/* Flexible Data ---------------------- */}
                  {shiftData.shiftType == "2" && (
                    <Row className="mt-3">
                      <Col sm="12">
                        {flexibleData.map((row, idx) => (
                          <div className="shift-type-container mb-3" key={idx}>
                            <DayButtons
                              row={row}
                              idx={idx}
                              isFixed={false}
                              onDayClick={selectFlexibleDays}
                              onAddField={addFlexibleDataFields}
                            />

                            {idx == 0 && (
                              <div className="table-row-layout" style={{
                                display: "flex",
                                alignItems: "flex-start",
                                gap: "40px",
                                marginTop: "20px",
                                flexWrap: "wrap"
                              }}>
                                <NumberInputField
                                  label="Gross Hours"
                                  value={row.grossHours}
                                  onChange={(e) => handleMandatoryHrsFlexible(e, idx)}
                                  placeholder="9"
                                  unit="Hours"
                                  onIncrease={() => handleFlexibleGrossHoursIncrease(idx)}
                                  onDecrease={() => handleFlexibleGrossHoursDecrease(idx)}
                                  max={10}
                                />

                                <NumberInputField
                                  label="Break Duration"
                                  value={row.breakDuration}
                                  onChange={(e) => handleBreakDurationFlexible(e, idx)}
                                  placeholder="120"
                                  unit="mins"
                                  onIncrease={() => handleFlexibleBreakDurationIncrease(idx)}
                                  onDecrease={() => handleFlexibleBreakDurationDecrease(idx)}
                                  max={120}
                                />

                                <NumberInputField
                                  label="Half Day (Hours)"
                                  value={row.lateByHours}
                                  onChange={(e) => handleFlexibleLateBy(e, idx)}
                                  placeholder="e.g:1"
                                  unit="hours"
                                  onIncrease={() => handleFlexibleLateByIncrease(idx)}
                                  onDecrease={() => handleFlexibleLateByDecrease(idx)}
                                  max={8}
                                />
                              </div>
                            )}

                            {/* Week Off Logic for Flexible shift (idx != 0) */}
                            {idx != 0 && (
                              <>
                                <div className="week-off-container" style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "10px",
                                  marginBottom: "15px"
                                }}>
                                  <label style={{
                                    fontSize: "14px",
                                    fontWeight: "600",
                                    minWidth: "100px",
                                    color: themeStore.theme === "light" ? "#111" : "#fff"
                                  }}>
                                    Week Off
                                  </label>
                                  <Form.Check
                                    type="checkbox"
                                    name="weekOff"
                                    checked={row.weekOff === 1 || row.weekOff == "1"}
                                    onChange={(e) => handleCheckChange(e, idx, "flexible")}
                                    className="week-off"
                                  />
                                </div>

                                {/* Show Week Off Days selector when Week Off is checked */}
                                {(row.weekOff === 1 || row.weekOff == "1") && (
                                  <WeekOffDaysSelector
                                    row={row}
                                    idx={idx}
                                    type="flexible"
                                    onChange={handleWeekOffDaysChange}
                                    selectIs={selectIs}
                                    customStyles={customStyles}
                                  />
                                )}

                                {/* Show Gross Hours when Week Off is NOT checked */}
                                {!(row.weekOff === 1 || row.weekOff == "1") && (
                                  <NumberInputField
                                    label="Gross Hours"
                                    value={row.grossHours}
                                    onChange={(e) => handleMandatoryHrsFlexible(e, idx)}
                                    placeholder="9"
                                    unit="Hours"
                                    onIncrease={() => handleFlexibleGrossHoursIncrease(idx)}
                                    onDecrease={() => handleFlexibleGrossHoursDecrease(idx)}
                                    max={10}
                                  />
                                )}

                                {/* Show full details when specific week off days are selected */}
                                {row.weekOffDays && row.weekOffDays.length > 0 &&
                                  row.weekOffDays.some(obj => obj.value != 5) && (
                                    <div className="table-row-layout" style={{
                                      display: "flex",
                                      alignItems: "flex-start",
                                      gap: "40px",
                                      marginTop: "20px",
                                      flexWrap: "wrap"
                                    }}>
                                      <NumberInputField
                                        label="Gross Hours"
                                        value={row.grossHours}
                                        onChange={(e) => handleMandatoryHrsFlexible(e, idx)}
                                        placeholder="8"
                                        unit="Hours"
                                        onIncrease={() => handleFlexibleGrossHoursIncrease(idx)}
                                        onDecrease={() => handleFlexibleGrossHoursDecrease(idx)}
                                        max={10}
                                        width="140px"
                                      />

                                      <NumberInputField
                                        label="Break Duration"
                                        value={row.breakDuration}
                                        onChange={(e) => handleBreakDurationFlexible(e, idx)}
                                        placeholder="120"
                                        unit="mins"
                                        onIncrease={() => handleFlexibleBreakDurationIncrease(idx)}
                                        onDecrease={() => handleFlexibleBreakDurationDecrease(idx)}
                                        max={120}
                                        width="140px"
                                      />

                                      <NumberInputField
                                        label="Half Day (Hours)"
                                        value={row.lateByHours}
                                        onChange={(e) => handleFlexibleLateBy(e, idx)}
                                        placeholder="1"
                                        unit="hours"
                                        onIncrease={() => handleFlexibleLateByIncrease(idx)}
                                        onDecrease={() => handleFlexibleLateByDecrease(idx)}
                                        max={8}
                                        width="140px"
                                      />
                                    </div>
                                  )}
                              </>
                            )}
                          </div>
                        ))}
                      </Col>
                    </Row>
                  )}
                </DialogContent>
                <DialogActions style={{
                  backgroundColor: themeStore.theme === "light" ? "#fff" : "#1e1d2e",
                  borderTop: themeStore.theme === "light" ? "1px solid #e0e0e0" : "1px solid rgba(255, 255, 255, 0.1)"
                }}>
                  <Button
                    onClick={handleClose}
                    style={{
                      fontWeight: "300",
                      fontSize: "14px",
                      height: "30px",
                      width: "100px",
                      backgroundColor: themeStore.theme === "light" ? "#f5f5f5" : "#2a2a2a",
                      color: themeStore.theme === "light" ? "#111" : "#fff",
                      border: themeStore.theme === "light" ? "1px solid #ccc" : "1px solid rgba(255, 255, 255, 0.2)",
                    }}
                    className="secondary-btn border-radius-8px"
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="contained"
                    color="info"
                    type="submit"
                    style={{
                      fontWeight: "300",
                      height: "30px",
                      width: "100px",
                      backgroundColor: themeStore.theme === "light" ? "#1976d2" : "#667eea",
                      color: "#fff",
                    }}
                    className="universal-btn border-radius-8px"
                  >
                    {isEdit ? "Update" : "Save"}
                  </Button>
                </DialogActions>
              </Form>
            </div>
          </Dialog>
        </div>
      </div>

      <Dialog
        fullWidth={true}
        open={confirm}
        onClose={cancelChange}
        style={{ width: "30%", margin: "0 auto" }}
      >
        <DialogContent
          style={{
            fontSize: "16px",
            fontWeight: "400",
            backgroundColor: themeStore.theme === "light" ? "#fff" : "#1e1d2e",
            color: themeStore.theme === "light" ? "#111" : "#fff",
          }}
        >
          You will loss your previous data if you change attendance type.
        </DialogContent>
        <DialogActions style={{ 
          borderTop: themeStore.theme === "light" ? "1px solid #e0e0e0" : "1px solid rgba(255, 255, 255, 0.1)",
          backgroundColor: themeStore.theme === "light" ? "#fff" : "#1e1d2e",
        }}>
          <Button
            variant="contained"
            color="gray"
            onClick={cancelChange}
            style={{
              fontWeight: "300",
              fontSize: "14px",
              height: "38px",
              width: "100px",
              backgroundColor: "gray",
              color: "white",
            }}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            color="info"
            onClick={
              preAttType == "2" ? handleFlexChangeYesNo : handleFixedChangeYesNo
            }
            style={{
              fontWeight: "300",
              fontSize: "14px",
              height: "38px",
              width: "100px",
              color: "white",
              backgroundColor: themeStore.theme === "light" ? "#1976d2" : "#667eea",
            }}
            className="universal-btn"
          >
            ok
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default Shifts;