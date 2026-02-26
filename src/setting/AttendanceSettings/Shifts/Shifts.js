import "./Shifts.css";
// Add these imports with your other imports
import LateComingEarlyLeavingRules from "./LateComingEarlyLeavingRules";
import WorkingHoursRules from "./WorkingHoursRules";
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
import Modal from "react-bootstrap/Modal";
import { ToastContainer } from "react-toastify";
import { AgGridReact } from "ag-grid-react";
import Select from "react-select";
import FormControl from "@mui/material/FormControl";
import makeAnimated from "react-select/animated";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import RemoveCircleOutlineIcon from "@mui/icons-material/RemoveCircleOutline";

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
import { useGlobalToast } from "../../../stopOldToastGlobally.js";
const animatedComponents = makeAnimated();


// ============= REUSABLE COMPONENTS =============
// ============= UPDATED REUSABLE COMPONENTS WITH PROPER ALIGNMENT =============
// Update the NumberInputField component with better multi-line handling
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
  step = 1,
  width = "100px",
  style = {},
  theme = "light"
}) => {
  const isDark = theme === "dark";

  const colors = {
    text: isDark ? "#ffffff" : "#26112c",
    border: isDark ? "rgba(255, 255, 255, 0.2)" : "rgba(74, 42, 82, 0.3)",
    background: isDark ? "rgba(255, 255, 255, 0.05)" : "rgba(74, 42, 82, 0.08)",
    buttonBg: isDark ? "rgba(197, 102, 234, 0.2)" : "rgba(74, 42, 82, 0.15)",
    buttonText: isDark ? "#ffffff" : "#4a2a52",
    buttonHover: isDark ? "rgba(102, 126, 234, 0.4)" : "rgba(74, 42, 82, 0.25)",
    buttonDisabled: isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(74, 42, 82, 0.05)",
    buttonTextDisabled: isDark ? "rgba(255, 255, 255, 0.3)" : "rgba(74, 42, 82, 0.3)",
  };

  const displayValue = value || "";
  const isDecreaseDisabled = parseFloat(value || 0) <= min;
  const isIncreaseDisabled = parseFloat(value || 0) >= max;

  const getUnitDisplay = () => {
    if (unit === "hours" || unit === "hr") return "hr";
    if (unit === "minutes" || unit === "mins") return "min";
    return unit;
  };

  return (
    <div style={{
      ...style,
      display: "flex",
      flexDirection: "column",
      gap: "4px",
      width: width,
      minWidth: width,
      height: "52px",
    }}>
      <label style={{
        fontSize: "12px",
        fontWeight: "600",
        color: colors.text,
        height: "18px",
        display: "flex",
        alignItems: "center",
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
        width: "100%"
      }}>
        {label}
      </label>

      <div style={{
        display: "flex",
        alignItems: "center",
        height: "28px",
        border: `1px solid ${colors.border}`,
        borderRadius: "6px",
        backgroundColor: colors.background,
        overflow: "hidden",
        width: "100%"
      }}>
        {/* Minus button */}
        <button
          type="button"
          onClick={onDecrease}
          disabled={isDecreaseDisabled}
          style={{
            background: isDecreaseDisabled ? colors.buttonDisabled : colors.buttonBg,
            border: "none",
            color: isDecreaseDisabled ? colors.buttonTextDisabled : colors.buttonText,
            fontSize: "16px",
            fontWeight: "bold",
            cursor: isDecreaseDisabled ? "not-allowed" : "pointer",
            padding: "0",
            width: "24px",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0
          }}
        >
          <span>−</span>
        </button>

        {/* Input */}
        <Form.Control
          type="text"
          inputMode="decimal"
          value={displayValue}
          onChange={onChange}
          placeholder={placeholder}
          style={{
            width: "calc(100% - 72px)", // Adjust for buttons and unit
            textAlign: "center",
            padding: "0",
            fontSize: "12px",
            height: "100%",
            border: "none",
            backgroundColor: "transparent",
            color: colors.text,
            borderRadius: "0",
            fontWeight: "500",
            outline: "none",
            boxShadow: "none",
            minWidth: "30px"
          }}
          className="universal-input-one"
        />

        {/* Plus button */}
        <button
          type="button"
          onClick={onIncrease}
          disabled={isIncreaseDisabled}
          style={{
            background: isIncreaseDisabled ? colors.buttonDisabled : colors.buttonBg,
            border: "none",
            color: isIncreaseDisabled ? colors.buttonTextDisabled : colors.buttonText,
            fontSize: "16px",
            fontWeight: "bold",
            cursor: isIncreaseDisabled ? "not-allowed" : "pointer",
            padding: "0",
            width: "24px",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0
          }}
        >
          <span>+</span>
        </button>

        {/* Unit label */}
        <div
          style={{
            padding: "0 3px",
            fontSize: "11px",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: colors.buttonBg,
            color: colors.buttonText,
            minWidth: "28px",
            fontWeight: "600",
            borderLeft: `1px solid ${colors.border}`,
            borderRadius: "0 6px 6px 0",
            flexShrink: 0
          }}
        >
          {getUnitDisplay()}
        </div>
      </div>
    </div>
  );
};
const ShiftTimingField = ({ row, idx, onChange, onChangeAmPm, theme = "light" }) => {
  const isDark = theme === "dark";

  const colors = {
    text: isDark ? "#ffffff" : "#26112c",
    border: isDark ? "rgba(255, 255, 255, 0.2)" : "rgba(74, 42, 82, 0.3)",
    background: isDark ? "rgba(255, 255, 255, 0.05)" : "rgba(74, 42, 82, 0.08)",
    buttonBg: isDark ? "rgba(197, 102, 234, 0)" : "rgba(74, 42, 82, 0.1)",
    buttonText: isDark ? "#ffffff" : "#4a2a52",
  };

  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      gap: "6px",
      minWidth: "200px" // Keep this width for label
    }}>
      <label style={{
        fontSize: "14px",
        fontWeight: "600",
        color: colors.text,
        height: "22px",
        display: "flex",
        alignItems: "center"
      }}>
        Shift Timings
      </label>

      <div style={{
        display: "flex",
        alignItems: "center",
        gap: "6px",
        height: "28px" // Match day button height (24px)
      }}>
        {/* Start Time */}
        <div style={{
          display: "flex",
          alignItems: "center",
          border: `1px solid ${colors.border}`,
          borderRadius: "6px", // Same as day buttons
          background: colors.background,
          height: "100%",
          overflow: "hidden"
        }}>
          <Form.Control
            value={row.shiftStartTime}
            name="shiftStartTime"
            onChange={(e) => onChange(e, idx)}
            placeholder="10:00"
            required
            style={{
              width: "50px",
              textAlign: "center",
              padding: "0", // No padding to match day buttons
              fontSize: "14px", // Match day button font size
              height: "100%",
              border: "none",
              backgroundColor: "transparent !important",
              color: colors.text,
              outline: "none",
              boxShadow: "none",
              lineHeight: "1"
            }}
            className="universal-input-one"
          />

          <div
            onClick={() => onChangeAmPm(idx, "from")}
            style={{
              cursor: "pointer",
              padding: "0 4px",
              fontSize: "14px", // Match day button font size
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: colors.buttonBg,
              color: colors.buttonText,
              minWidth: "36px",
              fontWeight: "600",
              borderLeft: `1px solid ${colors.border}`,
              lineHeight: "1"
            }}
          >
            {row.fromAmPm}
          </div>
        </div>

        {/* Divider */}
        <div style={{
          color: colors.text,
          fontSize: "14px", // Match font size
          fontWeight: "bold",
          margin: "0 1px"
        }}>
          -
        </div>

        {/* End Time */}
        <div style={{
          display: "flex",
          alignItems: "center",
          border: `1px solid ${colors.border}`,
          borderRadius: "6px", // Same as day buttons
          background: colors.background,
          height: "100%",
          overflow: "hidden"
        }}>
          <Form.Control
            value={row.shiftEndTime}
            name="shiftEndTime"
            onChange={(e) => onChange(e, idx)}
            placeholder="07:00"
            required
            style={{
              width: "50px",
              textAlign: "center",
              padding: "0", // No padding to match day buttons
              fontSize: "14px", // Match day button font size
              height: "100%",
              border: "none",
              backgroundColor: "transparent !important",
              color: colors.text,
              outline: "none",
              boxShadow: "none",
              lineHeight: "1"
            }}
            className="universal-input-one"
          />

          <div
            onClick={() => onChangeAmPm(idx, "to")}
            style={{
              cursor: "pointer",
              padding: "0 4px",
              fontSize: "14px", // Match day button font size
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: colors.buttonBg,
              color: colors.buttonText,
              minWidth: "36px",
              fontWeight: "600",
              borderLeft: `1px solid ${colors.border}`,
              lineHeight: "1"
            }}
          >
            {row.toAmPm}
          </div>
        </div>
      </div>
    </div>
  );
};
// ... (keeping all imports and initial code the same until WeekOffDaysSelector component)
const WeekOffDaysSelector = ({
  row,
  idx,
  type,
  onChange,
  selectIs,
  customStyles,
  theme = "light"
}) => {
  const isDark = theme === "dark";

  const getDayName = (dayValue) => {
    switch (parseInt(dayValue)) {
      case 1: return "Mon";
      case 2: return "Tue";
      case 3: return "Wed";
      case 4: return "Thu";
      case 5: return "Fri";
      case 6: return "Sat";
      case 7: return "Sun";
      default: return "";
    }
  };

  const dayName = getDayName(row.days);

  // Check if "All" is selected
  const isAllSelected = row.weekOffDays && row.weekOffDays.some(day => day.value === 5);

  // Check if any specific week is selected (1st, 2nd, 3rd, Last)
  const hasSpecificWeekSelected = row.weekOffDays && row.weekOffDays.some(day => [1, 2, 3, 4].includes(day.value));

  return (
    <div style={{
      display: "flex",
      alignItems: "center",
      width: "100%",
      gap: "10px",
      position: "relative" // Added relative positioning
    }}>
      {/* Dropdown container - FIXED */}
      <div style={{
        width: "130px",
        minWidth: "130px",
        height: "28px",
        position: "relative",
        flexShrink: 0,
        zIndex: 1000 // Ensure dropdown container has proper z-index
      }}>
        <FormControl style={{ width: "100%", height: "100%" }}>
          <Select
            closeMenuOnSelect={false}
            components={animatedComponents}
            value={row.weekOffDays || []}
            name={"weekOffDays"}
            isMulti
            placeholder="Select week off"
            hideSelectedOptions={false}
            isClearable={false}
            controlShouldRenderValue={true}
            menuPortalTarget={document.body} // IMPORTANT: Render menu outside component
            menuShouldBlockScroll={true}
            menuPosition="fixed" // Ensure menu is positioned correctly
            options={[
              { label: "1st", value: 1 },
              { label: "2nd", value: 2 },
              { label: "3rd", value: 3 },
              { label: "Last", value: 4 },
              { label: "All", value: 5 },
            ]}
            menuPlacement="auto"
            onChange={(e) => onChange(e, idx, type)}
            required
            styles={{
              control: (provided, state) => ({
                ...provided,
                minHeight: "28px",
                height: "28px",
                minWidth: "130px",
                border: (!row.weekOffDays || row.weekOffDays.length === 0) && !selectIs
                  ? "1px solid red"
                  : isDark ? "1px solid rgba(255, 255, 255, 0.3)" : "1px solid rgba(74, 42, 82, 0.3)",
                backgroundColor: isDark ? "rgba(255, 255, 255, 0.05)" : "rgba(255, 255, 255, 0.9)",
                borderRadius: "6px",
                '&:hover': {
                  border: isDark ? "1px solid rgba(255, 255, 255, 0.4)" : "1px solid rgba(74, 42, 82, 0.4)"
                },
                boxShadow: 'none',
                cursor: 'pointer',
                overflow: 'hidden',
                width: "100%"
              }),
              container: (provided) => ({
                ...provided,
                width: "100%",
                position: "relative",
              }),
              valueContainer: (provided) => ({
                ...provided,
                height: "26px",
                padding: "0 6px",
                flexWrap: "nowrap",
                overflow: "hidden",
                gap: "4px"
              }),
              placeholder: (provided) => ({
                ...provided,
                color: isDark ? "rgba(255, 255, 255, 0.6)" : "rgba(17, 17, 17, 0.6)",
                fontSize: "13px",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                margin: 0
              }),
              multiValue: (provided) => ({
                ...provided,
                backgroundColor: isDark ? "rgba(197, 102, 234, 0.3)" : "rgba(153, 77, 245, 0.2)",
                borderRadius: "5px",
                margin: 0,
                fontSize: "12px",
                height: "22px",
                maxWidth: "40px",
                minWidth: "0",
                flexShrink: 0
              }),
              multiValueLabel: (provided) => ({
                ...provided,
                color: isDark ? "#fff" : "#4a2a52",
                fontSize: "12px",
                fontWeight: "600",
                padding: "1px 4px",
                lineHeight: "1.2",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap"
              }),
              multiValueRemove: (provided) => ({
                ...provided,
                color: isDark ? "#fff" : "#4a2a52",
                padding: "0 2px",
                "&:hover": {
                  backgroundColor: isDark ? "rgba(197, 102, 234, 0.5)" : "rgba(153, 77, 245, 0.3)",
                  color: isDark ? "#fff" : "#4a2a52",
                }
              }),
              menuPortal: (provided) => ({
                ...provided,
                zIndex: 9999, // VERY HIGH z-index to ensure visibility
              }),
              menu: (provided) => ({
                ...provided,
                zIndex: 9999,
                backgroundColor: isDark ? "#1e1d2e" : "#fff",
                border: `1px solid ${isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)"}`,
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
                minWidth: "140px",
                position: "absolute",
              }),
              menuList: (provided) => ({
                ...provided,
                backgroundColor: isDark ? "#1e1d2e" : "#fff",
                padding: "4px",
                maxHeight: "200px",
              }),
              option: (provided, state) => ({
                ...provided,
                backgroundColor: state.isSelected
                  ? (isDark ? "rgba(197, 102, 234, 0.3)" : "rgba(153, 77, 245, 0.2)")
                  : state.isFocused
                    ? (isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.05)")
                    : "transparent",
                color: isDark ? "#fff" : "#111",
                fontSize: "13px",
                padding: "4px 8px",
                "&:active": {
                  backgroundColor: isDark ? "rgba(197, 102, 234, 0.4)" : "rgba(153, 77, 245, 0.3)",
                }
              }),
              input: (provided) => ({
                ...provided,
                fontSize: "13px",
                margin: 0,
                padding: 0,
                width: "1px",
                minWidth: "1px"
              }),
              dropdownIndicator: (provided) => ({
                ...provided,
                padding: "4px 6px",
                color: isDark ? "rgba(255, 255, 255, 0.6)" : "rgba(74, 42, 82, 0.6)"
              }),
              indicatorsContainer: (provided) => ({
                ...provided,
                height: "26px",
                width: "28px"
              }),
              singleValue: (provided) => ({
                ...provided,
                color: isDark ? "#fff" : "#4a2a52",
                fontSize: "13px",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis"
              })
            }}
          />
        </FormControl>
      </div>

      {/* Day name badge - ONLY SHOW WHEN SPECIFIC WEEKS ARE SELECTED AND NOT "ALL" */}
      {row.weekOffDays && row.weekOffDays.length > 0 && hasSpecificWeekSelected && !isAllSelected && (
        <div style={{
          display: "flex",
          alignItems: "center",
          height: "28px",
          flexShrink: 0,
        }}>
          <div style={{
            display: "flex",
            alignItems: "center",
            padding: "2px 10px",
            backgroundColor: isDark ? "rgba(197, 102, 234, 0.2)" : "rgba(74, 42, 82, 0.1)",
            borderRadius: "5px",
            border: `1px solid ${isDark ? "rgba(197, 102, 234, 0.2)" : "rgba(74, 42, 82, 0.2)"}`,
            height: "28px",
            minWidth: "45px",
            justifyContent: "center"
          }}>
            <span style={{
              fontSize: "14px",
              color: isDark ? "#fff" : "#4a2a52",
              fontWeight: "600",
              whiteSpace: "nowrap"
            }}>
              {dayName}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
const DayButtons = ({ row, idx, onDayClick, onAddField, type, theme = "light" }) => {
  const days = [
    { key: "sun", label: "S", value: 7 },
    { key: "mon", label: "M", value: 1 },
    { key: "tue", label: "T", value: 2 },
    { key: "wed", label: "W", value: 3 },
    { key: "thi", label: "T", value: 4 },
    { key: "fri", label: "F", value: 5 },
    { key: "sat", label: "S", value: 6 },
  ];

  const isDark = theme === "dark";

  // Check if a day is selected
  const isDaySelected = (dayValue) => {
    if (idx === 0) {
      const dayKey = days.find(d => d.value === dayValue)?.key;
      return row[dayKey] === 1;
    } else {
      return parseInt(row.days) === dayValue;
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px", minwidth: "140px" }}>
      <label style={{
        fontSize: "13px",
        fontWeight: "600",
        color: isDark ? "#fff" : "#111",
        height: "20px",
        display: "flex",
        alignItems: "center"
      }}>
        Days
      </label>
      <div style={{
        display: "flex",
        gap: "4px",
        flexWrap: "wrap",
        height: "30px",
        alignItems: "center"
      }}>
        {days.map((day) => {
          const isSelected = isDaySelected(day.value);

          return (
            <button
              key={day.key}
              type="button"
              onClick={() => {
                if (idx === 0) {
                  onDayClick(day.key);
                }
                onAddField(day.value);
              }}
              style={{
                padding: "2px 4px",
                border: `1px solid ${isSelected ? "rgba(102, 126, 234, 0.3)" : isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)"}`,
                borderRadius: "2px",
                backgroundColor: isSelected ? "rgba(153, 77, 245, 0.5)" : "transparent",
                color: isSelected ? "#fff" : (isDark ? "#fff" : "#111"),
                cursor: "pointer",
                fontSize: "12px",
                fontWeight: "500",
                minWidth: "20px",
                height: "20px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "all 0.2s ease"
              }}
            >
              {day.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};



// Main Component ===========================================
const Shifts = () => {
  const user = JSON.parse(localStorage.getItem("user_data")) || {};
  const dispatch = useDispatch();
  const state = useSelector((state) => state.shift);
  const commonState = useSelector((state) => state.common);
  const departmentStore = useSelector((state) => state.department);
  const branchStore = useSelector((state) => state.branch);
  const themeStore = useSelector((state) => state.theme);
  const toast = useGlobalToast();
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

  // Helper functions for +/- controls
  // Helper functions for +/- controls with integer steps
  const handleIncrement = (index, fieldName, type = "fixed", maxValue = null, step = 1) => {
    if (type === "fixed") {
      setFixedData(prev => {
        const newData = [...prev];
        const currentValue = parseInt(newData[index][fieldName]) || 0;
        const newValue = currentValue + step;

        if (maxValue !== null && newValue > maxValue) {
          return prev;
        }

        newData[index][fieldName] = newValue.toString();
        setIsAlert(true);
        return newData;
      });
    } else if (type === "flexible") {
      setFlexibleData(prev => {
        const newData = [...prev];
        const currentValue = parseInt(newData[index][fieldName]) || 0;
        const newValue = currentValue + step;

        if (maxValue !== null && newValue > maxValue) {
          return prev;
        }

        newData[index][fieldName] = newValue.toString();
        setIsAlert(true);
        return newData;
      });
    }
  };

  const handleDecrement = (index, fieldName, type = "fixed", minValue = 0, step = 1) => {
    if (type === "fixed") {
      setFixedData(prev => {
        const newData = [...prev];
        const currentValue = parseInt(newData[index][fieldName]) || 0;
        const newValue = currentValue - step;

        if (newValue < minValue) {
          return prev;
        }

        newData[index][fieldName] = newValue.toString();
        setIsAlert(true);
        return newData;
      });
    } else if (type === "flexible") {
      setFlexibleData(prev => {
        const newData = [...prev];
        const currentValue = parseInt(newData[index][fieldName]) || 0;
        const newValue = currentValue - step;

        if (newValue < minValue) {
          return prev;
        }

        newData[index][fieldName] = newValue.toString();
        setIsAlert(true);
        return newData;
      });
    }
  };

  // Rest of your existing functions remain the same...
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


  const hasAllWeekOffSelected = (weekOffDays) => {
    if (!weekOffDays || !Array.isArray(weekOffDays)) return false;
    return weekOffDays.some(day => day.value === 5); // 5 = "All"
  };

  // ============================================
  // CRITICAL UPDATE: Helper function to check if any specific week is selected (1st, 2nd, 3rd, Last)
  // ============================================
  const hasSpecificWeekSelected = (weekOffDays) => {
    if (!weekOffDays || !Array.isArray(weekOffDays)) return false;
    return weekOffDays.some(day => [1, 2, 3, 4].includes(day.value)); // 1=1st, 2=2nd, 3=3rd, 4=Last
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

  const handleBreakDuration = (e, index) => {
    const { name, value } = e.target;
    const newArr = [...fixedData];

    // Allow empty or numeric input
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      // Only validate max if there's a value
      if (value === '' || parseFloat(value) <= 480) {
        newArr[index][name] = value;
        setFixedData(newArr);
      }
    }
    setIsAlert(true);
  };

  const handleFixedLateBy = (e, index) => {
    const { name, value } = e.target;
    const newArr = [...fixedData];

    // Allow empty or numeric input with decimal
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      if (value === '' || parseFloat(value) <= 8) {
        newArr[index][name] = value;
        setFixedData(newArr);
      }
    }
    setIsAlert(true);
  };

  const handleFlexibleLateBy = (e, index) => {
    const { name, value } = e.target;
    const newArr = [...flexibleData];

    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      if (value === '' || parseFloat(value) <= 8) {
        newArr[index][name] = value;
        setFlexibleData(newArr);
      }
    }
    setIsAlert(true);
  };

  const handleMandatoryHrs = (e, index) => {
    const { name, value } = e.target;
    const newArr = [...fixedData];

    // Allow empty or numeric input with decimal
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      if (value === '' || parseFloat(value) <= 12) {
        newArr[index][name] = value;
        setFixedData(newArr);
      }
    }
    setIsAlert(true);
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

    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      if (value === '' || parseFloat(value) <= 480) {
        newArr[index][name] = value;
        setFlexibleData(newArr);
      }
    }
    setIsAlert(true);
  };

  const handleMandatoryHrsFlexible = (e, index) => {
    const { name, value } = e.target;
    const newArr = [...flexibleData];

    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      if (value === '' || parseFloat(value) <= 24) {
        newArr[index][name] = value;
        setFlexibleData(newArr);
      }
    }
    setIsAlert(true);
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

  const weekOffDays = [
    { label: "1st ", value: 1 },
    { label: "2nd ", value: 2 },
    { label: "3rd ", value: 3 },
    { label: "Last ", value: 4 },
    { label: "All ", value: 5 },
  ];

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
        valueGetter: (params) => params?.data?.shiftName || "-", // ADD THIS
      },
      {
        headerName: "Shift Type",
        cellRenderer: (params) => { // Changed from rowData to params
          // SAFE ACCESS
          const data = params?.data;
          if (!data) return "-";
          return data.shiftType == "1" ? "Fixed" : "Flexible";
        },
        flex: 1,
      },
      {
        headerName: "Shift Timing",
        autoHeight: true,
        cellRenderer: (params) => { // Changed from rowData to params
          // SAFE ACCESS
          const data = params?.data;
          const details = data?.details;

          if (!details || !Array.isArray(details)) return "-";

          return (
            <ul className="tbl-row-list">
              {details.map((row, idx) => {
                // SAFE ACCESS to row properties
                const startTime = row?.shiftStartTime || "";
                const endTime = row?.shiftEndTime || "";
                return (
                  <li key={idx}>
                    {startTime + " - " + endTime}
                  </li>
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
        cellRenderer: (params) => { // Changed from rowData to params
          const data = params?.data;
          const details = data?.details;

          if (!details || !Array.isArray(details)) return "-";

          return (
            <ul className="tbl-row-list">
              {details.map((row, idx) => {
                const grossHours = row?.grossHours;
                return (
                  <li key={idx}>
                    {grossHours == null || grossHours == "" ? "-" : grossHours}
                  </li>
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
        cellRenderer: (params) => {
          const data = params?.data;
          const details = data?.details;

          if (!details || !Array.isArray(details)) return "-";

          return (
            <ul className="tbl-row-list">
              {details.map((row, idx) => {
                const breakDuration = row?.breakDuration;
                if (breakDuration == null || breakDuration == "") return <li key={idx}>-</li>;

                const displayText = breakDuration.includes("Mins")
                  ? breakDuration
                  : breakDuration + " Mins";
                return <li key={idx}>{displayText}</li>;
              })}
            </ul>
          );
        },
        flex: 1,
      },
      {
        headerName: "Mandatory work (Hours)",
        autoHeight: true,
        cellRenderer: (params) => {
          const data = params?.data;
          const details = data?.details;

          if (!details || !Array.isArray(details)) return "-";

          return (
            <ul className="tbl-row-list">
              {details.map((row, idx) => {
                const gracePeriod = row?.gracePeriod;
                if (gracePeriod == null || gracePeriod == "") return <li key={idx}>-</li>;

                const displayText = gracePeriod.includes("Hours")
                  ? gracePeriod
                  : gracePeriod + " Hours";
                return <li key={idx}>{displayText}</li>;
              })}
            </ul>
          );
        },
        flex: 1,
      },
      {
        headerName: "If Late By (Hours)",
        autoHeight: true,
        cellRenderer: (params) => {
          const data = params?.data;
          const details = data?.details;

          if (!details || !Array.isArray(details)) return "-";

          return (
            <ul className="tbl-row-list">
              {details.map((row, idx) => {
                const lateByHours = row?.lateByHours;
                if (lateByHours == null || lateByHours == "") return <li key={idx}>-</li>;

                const displayText = lateByHours.includes("Hours")
                  ? lateByHours
                  : lateByHours + " Hours";
                return <li key={idx}>{displayText}</li>;
              })}
            </ul>
          );
        },
        flex: 1,
      },
      {
        headerName: "Actions",
        cellRenderer: (params) => { // Changed from row to params
          const data = params?.data;
          if (!data) return null;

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
                    handleAssignId(data);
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
                    handleEdit(data);
                  }}
                />
              )}

              {HasPermission("Shifts", "delete") && (
                <RiDeleteBinLine className="delete-icon"
                  style={{ cursor: "pointer", fontSize: 30, color: "red" }}
                  onClick={() => handleDelete(data)}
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
      color: themeStore.theme === "light" ? "#111" : "#fff",
    }),
    input: (provided) => ({
      ...provided,
      color: themeStore.theme === "light" ? "#111" : "#fff",
    }),
    singleValue: (provided) => ({
      ...provided,
      color: themeStore.theme === "light" ? "#111" : "#fff",
    }),
    placeholder: (provided) => ({
      ...provided,
      color: themeStore.theme === "light" ? "rgba(17, 17, 17, 0.6)" : "rgba(255, 255, 255, 0.6)",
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
      padding: "10px",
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
                backgroundColor: themeStore.theme === "light" ? "#ffffffbc" : "#1e1d2e",
                color: themeStore.theme === "light" ? "#111" : "#fff"
              }}
            >
              {isEdit ? "Update Shift" : "Add New Shift"}
            </DialogTitle>
            <div style={{
              overflow: "auto",
              backgroundColor: themeStore.theme === "light" ? "#ffffffbc" : "#1e1d2e",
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
               {shiftData.shiftType == "1" && (
  <Row className="mt-3">
    <Col sm="12">
      {fixedData.map((row, idx) => {
        const isAllSelected = hasAllWeekOffSelected(row.weekOffDays);
        const hasSpecificWeeks = hasSpecificWeekSelected(row.weekOffDays);
        const isWeekOffChecked = row.weekOff === 1 || row.weekOff == "1";

        return (
          <div key={idx} style={{
            display: "flex",
            alignItems: "flex-start",
            gap: "12px",
            padding: "10px",
            border: `1px solid ${themeStore.theme === "light" ? "rgba(74, 42, 82, 0.1)" : "rgba(255, 255, 255, 0.1)"}`,
            borderRadius: "6px",
            marginBottom: "8px",
            backgroundColor: themeStore.theme === "light" ? "rgba(74, 42, 82, 0.02)" : "rgba(255, 255, 255, 0.02)",
            flexWrap: "nowrap",
            width: "100%",
            boxSizing: "border-box"
          }}>
            {/* Days buttons - FIXED HEIGHT CONTAINER */}
            <div style={{
              flexShrink: 0,
              height: "52px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between"
            }}>
              <div style={{
                display: "flex",
                flexDirection: "column",
                gap: "6px"
              }}>
                <label style={{
                  fontSize: "14px",
                  fontWeight: "600",
                  color: themeStore.theme === "light" ? "#111" : "#fff",
                  height: "22px",
                  display: "flex",
                  alignItems: "center"
                }}>
                  Days
                </label>
                <div style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "4px",
                  height: "28px"
                }}>
                  {/* Day buttons */}
                  {[
                    { key: "sun", label: "S", value: 7 },
                    { key: "mon", label: "M", value: 1 },
                    { key: "tue", label: "T", value: 2 },
                    { key: "wed", label: "W", value: 3 },
                    { key: "thi", label: "T", value: 4 },
                    { key: "fri", label: "F", value: 5 },
                    { key: "sat", label: "S", value: 6 },
                  ].map((day) => {
                    const isDaySelected = idx === 0 ?
                      row[day.key] === 1 :
                      parseInt(row.days) === day.value;

                    return (
                      <button
                        key={day.key}
                        type="button"
                        onClick={() => {
                          if (idx === 0) {
                            if (day.key === "sun") selectDays("sun");
                            if (day.key === "mon") selectDays("mon");
                            if (day.key === "tue") selectDays("tue");
                            if (day.key === "wed") selectDays("wed");
                            if (day.key === "thi") selectDays("thi");
                            if (day.key === "fri") selectDays("fri");
                            if (day.key === "sat") selectDays("sat");
                          }
                          addFixedDataFields(day.value);
                        }}
                        style={{
                          padding: "0",
                          margin: "0",
                          border: `1px solid ${isDaySelected ? "rgba(153, 77, 245, 0.5)" : themeStore.theme === "light" ? "rgba(74, 42, 82, 0.2)" : "rgba(255, 255, 255, 0.2)"}`,
                          borderRadius: "6px",
                          backgroundColor: isDaySelected ?
                            "rgba(153, 77, 245, 0.5)" :
                            themeStore.theme === "light" ? "rgba(74, 42, 82, 0.08)" : "rgba(255, 255, 255, 0.08)",
                          color: isDaySelected ? "#fff" : (themeStore.theme === "light" ? "#4a2a52" : "#fff"),
                          cursor: "pointer",
                          fontSize: "14px",
                          fontWeight: "600",
                          width: "24px",
                          height: "28px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          transition: "all 0.2s ease",
                          lineHeight: "1"
                        }}
                      >
                        {day.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Week Off section */}
            {idx !== 0 && (
              <div style={{
                display: "flex",
                flexDirection: "column",
                gap: "6px",
                flexShrink: 0,
                minWidth: isWeekOffChecked ? "180px" : "90px",
                height: "52px",
                justifyContent: "space-between"
              }}>
                <label style={{
                  fontSize: "14px",
                  fontWeight: "600",
                  color: themeStore.theme === "light" ? "#111" : "#fff",
                  height: "22px",
                  display: "flex",
                  alignItems: "center"
                }}>
                  Week Off
                </label>

                <div style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  height: "28px"
                }}>
                  {/* Checkbox */}
                  <div
                    onClick={() => {
                      const syntheticEvent = {
                        target: {
                          checked: !(row.weekOff === 1 || row.weekOff == "1")
                        }
                      };
                      handleCheckChange(syntheticEvent, idx, "fixed");
                    }}
                    style={{
                      width: "18px",
                      height: "22px",
                      border: `2px solid ${themeStore.theme === "light" ? "#4a2a52" : "#667eea"}`,
                      borderRadius: "5px",
                      backgroundColor: row.weekOff === 1 || row.weekOff == "1"
                        ? (themeStore.theme === "light" ? "#4a2a52" : "#667eea")
                        : "transparent",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transition: "all 0.2s ease",
                      flexShrink: 0
                    }}
                  >
                    {(row.weekOff === 1 || row.weekOff == "1") && (
                      <span style={{
                        color: "#fff",
                        fontSize: "14px",
                        fontWeight: "bold",
                        lineHeight: "1"
                      }}>
                        ✓
                      </span>
                    )}
                  </div>

                  {/* Dropdown - only show when checked */}
                  {isWeekOffChecked && (
                    <div style={{
                      width: "auto",
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      flexGrow: 1
                    }}>
                      <WeekOffDaysSelector
                        row={row}
                        idx={idx}
                        type="fixed"
                        onChange={handleWeekOffDaysChange}
                        selectIs={selectIs}
                        customStyles={customStyles}
                        theme={themeStore.theme}
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* SHIFT TIMING FIELDS */}
            {(
              idx === 0 ||
              !isWeekOffChecked ||
              (isWeekOffChecked && hasSpecificWeeks && !isAllSelected)
            ) && (
              <div style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                flexWrap: "nowrap",
                flexShrink: 0,
                height: "52px",
                justifyContent: "space-between"
              }}>
                {/* Shift Timing */}
                <div style={{
                  flexShrink: 0,
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between"
                }}>
                  <ShiftTimingField
                    row={row}
                    idx={idx}
                    onChange={handleFixedTimeChange}
                    onChangeAmPm={changeAmPm}
                    theme={themeStore.theme}
                  />
                </div>

                {/* Break Duration */}
                <div style={{
                  flexShrink: 0,
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between"
                }}>
                  <NumberInputField
                    label="Break Duration"
                    value={row.breakDuration}
                    onChange={(e) => handleBreakDuration(e, idx)}
                    placeholder="60"
                    unit="mins"
                    onIncrease={() => handleIncrement(idx, "breakDuration", "fixed", 480, 15)}
                    onDecrease={() => handleDecrement(idx, "breakDuration", "fixed", 0, 15)}
                    max={480}
                    min={0}
                    step={15}
                    width="120px"
                    theme={themeStore.theme}
                  />
                </div>

                {/* Mandatory work */}
                <div style={{
                  flexShrink: 0,
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between"
                }}>
                  <NumberInputField
                    label="Mandatory work"
                    value={row.gracePeriod}
                    onChange={(e) => handleMandatoryHrs(e, idx)}
                    placeholder="8"
                    unit="hours"
                    onIncrease={() => handleIncrement(idx, "gracePeriod", "fixed", 12, 0.5)}
                    onDecrease={() => handleDecrement(idx, "gracePeriod", "fixed", 0, 0.5)}
                    max={12}
                    min={0}
                    step={0.5}
                    width="120px"
                    theme={themeStore.theme}
                  />
                </div>

                {/* Half Day */}
                <div style={{
                  flexShrink: 0,
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between"
                }}>
                  <NumberInputField
                    label="Half Day"
                    value={row.lateByHours}
                    onChange={(e) => handleFixedLateBy(e, idx)}
                    placeholder="1"
                    unit="hours"
                    onIncrease={() => handleIncrement(idx, "lateByHours", "fixed", 8, 0.5)}
                    onDecrease={() => handleDecrement(idx, "lateByHours", "fixed", 0, 0.5)}
                    max={8}
                    min={0}
                    step={0.5}
                    width="120px"
                    theme={themeStore.theme}
                  />
                </div>
              </div>
            )}
          </div>
        );
      })}
      
      {/* ========== NEW: ADDITIONAL RULES CARDS ========== */}
      {/* These cards will appear after all fixed shift rows */}
      <div style={{
        marginTop: "25px",
        padding: "15px",
        border: `2px dashed ${themeStore.theme === "light" ? "rgba(74, 42, 82, 0.2)" : "rgba(255, 255, 255, 0.2)"}`,
        borderRadius: "10px",
        backgroundColor: themeStore.theme === "light" ? "rgba(74, 42, 82, 0.02)" : "rgba(255, 255, 255, 0.02)"
      }}>
        <h5 style={{
          color: themeStore.theme === "light" ? "#4a2a52" : "#fff",
          marginBottom: "15px",
          fontSize: "16px",
          fontWeight: "600",
          paddingLeft: "5px"
        }}>
          Additional Rules (Common for all days)
        </h5>
        
        {/* Late Coming & Early Leaving Rules Card */}
        <LateComingEarlyLeavingRules 
          theme={themeStore.theme} 
          shiftType="fixed" 
        />
        
        {/* Working Hours Rules Card - with margin top for spacing */}
        <div style={{ marginTop: "15px" }}>
          <WorkingHoursRules 
            theme={themeStore.theme} 
            shiftType="fixed" 
          />
        </div>
      </div>
    </Col>
  </Row>
)}


               {shiftData.shiftType == "2" && (
  <Row className="mt-3">
    <Col sm="12">
      {flexibleData.map((row, idx) => {
        const isAllSelected = hasAllWeekOffSelected(row.weekOffDays);
        const hasSpecificWeeks = hasSpecificWeekSelected(row.weekOffDays);
        const isWeekOffChecked = row.weekOff === 1 || row.weekOff == "1";

        return (
          <div key={idx} style={{
            display: "flex",
            alignItems: "flex-start",
            gap: "12px",
            padding: "10px",
            border: `1px solid ${themeStore.theme === "light" ? "rgba(74, 42, 82, 0.1)" : "rgba(255, 255, 255, 0.1)"}`,
            borderRadius: "6px",
            marginBottom: "8px",
            backgroundColor: themeStore.theme === "light" ? "rgba(74, 42, 82, 0.02)" : "rgba(255, 255, 255, 0.02)",
            flexWrap: "nowrap",
            width: "100%",
            boxSizing: "border-box",
            minHeight: "70px"
          }}>
            {/* Days buttons - FIXED HEIGHT CONTAINER */}
            <div style={{
              flexShrink: 0,
              height: "52px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between"
            }}>
              <div style={{
                display: "flex",
                flexDirection: "column",
                gap: "6px"
              }}>
                <label style={{
                  fontSize: "14px",
                  fontWeight: "600",
                  color: themeStore.theme === "light" ? "#111" : "#fff",
                  height: "22px",
                  display: "flex",
                  alignItems: "center"
                }}>
                  Days
                </label>
                <div style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "4px",
                  height: "28px"
                }}>
                  {/* Day buttons */}
                  {[
                    { key: "sun", label: "S", value: 7 },
                    { key: "mon", label: "M", value: 1 },
                    { key: "tue", label: "T", value: 2 },
                    { key: "wed", label: "W", value: 3 },
                    { key: "thi", label: "T", value: 4 },
                    { key: "fri", label: "F", value: 5 },
                    { key: "sat", label: "S", value: 6 },
                  ].map((day) => {
                    const isDaySelected = idx === 0 ?
                      row[day.key] === 1 :
                      parseInt(row.days) === day.value;

                    return (
                      <button
                        key={day.key}
                        type="button"
                        onClick={() => {
                          if (idx === 0) {
                            if (day.key === "sun") selectFlexibleDays("sun");
                            if (day.key === "mon") selectFlexibleDays("mon");
                            if (day.key === "tue") selectFlexibleDays("tue");
                            if (day.key === "wed") selectFlexibleDays("wed");
                            if (day.key === "thi") selectFlexibleDays("thi");
                            if (day.key === "fri") selectFlexibleDays("fri");
                            if (day.key === "sat") selectFlexibleDays("sat");
                          }
                          addFlexibleDataFields(day.value);
                        }}
                        style={{
                          padding: "0",
                          margin: "0",
                          border: `1px solid ${isDaySelected ? "rgba(153, 77, 245, 0.5)" : themeStore.theme === "light" ? "rgba(74, 42, 82, 0.2)" : "rgba(255, 255, 255, 0.2)"}`,
                          borderRadius: "6px",
                          backgroundColor: isDaySelected ?
                            "rgba(153, 77, 245, 0.5)" :
                            themeStore.theme === "light" ? "rgba(74, 42, 82, 0.08)" : "rgba(255, 255, 255, 0.08)",
                          color: isDaySelected ? "#fff" : (themeStore.theme === "light" ? "#4a2a52" : "#fff"),
                          cursor: "pointer",
                          fontSize: "14px",
                          fontWeight: "600",
                          width: "24px",
                          height: "28px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          transition: "all 0.2s ease",
                          lineHeight: "1"
                        }}
                      >
                        {day.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Week Off section */}
            {idx !== 0 && (
              <div style={{
                display: "flex",
                flexDirection: "column",
                gap: "6px",
                flexShrink: 0,
                minWidth: isWeekOffChecked ? "180px" : "90px",
                height: "52px",
                justifyContent: "space-between"
              }}>
                <label style={{
                  fontSize: "14px",
                  fontWeight: "600",
                  color: themeStore.theme === "light" ? "#111" : "#fff",
                  height: "22px",
                  display: "flex",
                  alignItems: "center"
                }}>
                  Week Off
                </label>

                <div style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  height: "28px"
                }}>
                  {/* Checkbox */}
                  <div
                    onClick={() => {
                      const syntheticEvent = {
                        target: {
                          checked: !(row.weekOff === 1 || row.weekOff == "1")
                        }
                      };
                      handleCheckChange(syntheticEvent, idx, "flexible");
                    }}
                    style={{
                      width: "18px",
                      height: "22px",
                      border: `2px solid ${themeStore.theme === "light" ? "#4a2a52" : "#667eea"}`,
                      borderRadius: "5px",
                      backgroundColor: row.weekOff === 1 || row.weekOff == "1"
                        ? (themeStore.theme === "light" ? "#4a2a52" : "#667eea")
                        : "transparent",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transition: "all 0.2s ease",
                      flexShrink: 0
                    }}
                  >
                    {(row.weekOff === 1 || row.weekOff == "1") && (
                      <span style={{
                        color: "#fff",
                        fontSize: "14px",
                        fontWeight: "bold",
                        lineHeight: "1"
                      }}>
                        ✓
                      </span>
                    )}
                  </div>

                  {/* Dropdown - only show when checked */}
                  {isWeekOffChecked && (
                    <div style={{
                      width: "auto",
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      flexGrow: 1
                    }}>
                      <WeekOffDaysSelector
                        row={row}
                        idx={idx}
                        type="flexible"
                        onChange={handleWeekOffDaysChange}
                        selectIs={selectIs}
                        customStyles={customStyles}
                        theme={themeStore.theme}
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* FLEXIBLE SHIFT FIELDS - Show fields based on conditions */}
            {(
              idx === 0 ||
              !isWeekOffChecked ||
              (isWeekOffChecked && hasSpecificWeeks && !isAllSelected)
            ) && (
              <div style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                flexWrap: "nowrap",
                flexShrink: 0,
                height: "60px",
                justifyContent: "center"
              }}>
                {/* Gross Hours */}
                <div style={{
                  flexShrink: 0,
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center"
                }}>
                  <NumberInputField
                    label="Gross Hours"
                    value={row.grossHours}
                    onChange={(e) => handleMandatoryHrsFlexible(e, idx)}
                    placeholder="9"
                    unit="hours"
                    onIncrease={() => handleIncrement(idx, "grossHours", "flexible", 24, 0.5)}
                    onDecrease={() => handleDecrement(idx, "grossHours", "flexible", 0, 0.5)}
                    max={24}
                    min={0}
                    step={0.5}
                    width="120px"
                    theme={themeStore.theme}
                  />
                </div>

                {/* Break Duration */}
                <div style={{
                  flexShrink: 0,
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center"
                }}>
                  <NumberInputField
                    label="Break Duration"
                    value={row.breakDuration}
                    onChange={(e) => handleBreakDurationFlexible(e, idx)}
                    placeholder="120"
                    unit="mins"
                    onIncrease={() => handleIncrement(idx, "breakDuration", "flexible", 480, 15)}
                    onDecrease={() => handleDecrement(idx, "breakDuration", "flexible", 0, 15)}
                    max={480}
                    min={0}
                    step={15}
                    width="120px"
                    theme={themeStore.theme}
                  />
                </div>

                {/* Half Day */}
                {(
                  idx === 0 ||
                  !isWeekOffChecked ||
                  (isWeekOffChecked && hasSpecificWeeks && !isAllSelected)
                ) && (
                  <div style={{
                    flexShrink: 0,
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center"
                  }}>
                    <NumberInputField
                      label="Mark Auto Half Day if Late by"
                      value={row.lateByHours}
                      onChange={(e) => handleFlexibleLateBy(e, idx)}
                      placeholder="1"
                      unit="hours"
                      onIncrease={() => handleIncrement(idx, "lateByHours", "flexible", 8, 0.5)}
                      onDecrease={() => handleDecrement(idx, "lateByHours", "flexible", 0, 0.5)}
                      max={8}
                      min={0}
                      step={0.5}
                      width="120px"
                      theme={themeStore.theme}
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
      
      {/* ========== NEW: ADDITIONAL RULES CARDS FOR FLEXIBLE SHIFT ========== */}
      {/* These cards will appear after all flexible shift rows */}
      <div style={{
        marginTop: "25px",
        padding: "15px",
        border: `2px dashed ${themeStore.theme === "light" ? "rgba(74, 42, 82, 0.2)" : "rgba(255, 255, 255, 0.2)"}`,
        borderRadius: "10px",
        backgroundColor: themeStore.theme === "light" ? "rgba(74, 42, 82, 0.02)" : "rgba(255, 255, 255, 0.02)"
      }}>
        <h5 style={{
          color: themeStore.theme === "light" ? "#4a2a52" : "#fff",
          marginBottom: "15px",
          fontSize: "16px",
          fontWeight: "600",
          paddingLeft: "5px"
        }}>
          Additional Rules (Common for all days)
        </h5>
        
        {/* Late Coming & Early Leaving Rules Card */}
        <LateComingEarlyLeavingRules 
          theme={themeStore.theme} 
          shiftType="flexible" 
        />
        
        {/* Working Hours Rules Card - with margin top for spacing */}
        <div style={{ marginTop: "15px" }}>
          <WorkingHoursRules 
            theme={themeStore.theme} 
            shiftType="flexible" 
          />
        </div>
      </div>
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
                      width: "120px",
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
                      width: "120px",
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
        maxWidth={"xl"}
        onClose={cancelChange}
        PaperProps={{
          style: {
            maxWidth: "30vw", // Increase width to 95% of viewport
            width: "90vw", // Set width to 90% of viewport
            maxHeight: "90vh", // Increase height to 90% of viewport
            margin: "0", // Remove default margin
          }
        }}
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
          borderTop: themeStore.theme === "light" ? "1px solid #ffffffbc" : "1px solid rgba(255, 255, 255, 0.1)",
          backgroundColor: themeStore.theme === "light" ? "#ffffffbc" : "#1e1d2e",
        }}>
          <Button
            variant="contained"
            color="gray"
            onClick={cancelChange}
            style={{
              fontWeight: "300",
              fontSize: "14px",
              height: "38px",
              width: "120px",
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
              width: "120px",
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