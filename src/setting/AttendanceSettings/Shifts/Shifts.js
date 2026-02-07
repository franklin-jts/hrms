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
import Modal from "react-bootstrap/Modal";
import { ToastContainer, toast } from "react-toastify";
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

const animatedComponents = makeAnimated();

// ============= REUSABLE COMPONENTS =============
// ============= UPDATED REUSABLE COMPONENTS WITH PROPER ALIGNMENT =============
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
  width = "140px",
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

  // NO FORMATTING - just show the raw value
  const displayValue = value || "";
  
  const isDecreaseDisabled = parseFloat(value || 0) <= min;
  const isIncreaseDisabled = parseFloat(value || 0) >= max;

  // Get the unit display text
  const getUnitDisplay = () => {
    if (unit === "hours" || unit === "hr") {
      return "hr";
    } else if (unit === "minutes" || unit === "mins") {
      return "min";
    }
    return unit;
  };

  return (
    <div style={{ 
      ...style, 
      display: "flex", 
      flexDirection: "column", 
      gap: "6px",
      minWidth: width 
    }}>
      <label style={{
        fontSize: "12px",
        fontWeight: "600",
        color: colors.text,
        height: "20px",
        display: "flex",
        alignItems: "center"
      }}>
        {label}
      </label>

      <div style={{
        display: "flex",
        alignItems: "center",
        height: "34px",
        border: `1px solid ${colors.border}`,
        borderRadius: "4px",
        backgroundColor: colors.background,
        overflow: "hidden"
      }}>
        {/* MINUS (-) BUTTON on LEFT */}
        <button
          type="button"
          onClick={onDecrease}
          disabled={isDecreaseDisabled}
          style={{
            background: isDecreaseDisabled ? colors.buttonDisabled : colors.buttonBg,
            border: "none",
            color: isDecreaseDisabled ? colors.buttonTextDisabled : colors.buttonText,
            fontSize: "20px",
            fontWeight: "bold",
            cursor: isDecreaseDisabled ? "not-allowed" : "pointer",
            padding: "0",
            width: "28px",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "all 0.2s ease",
            opacity: isDecreaseDisabled ? 0.5 : 1
          }}
          onMouseEnter={(e) => !isDecreaseDisabled && (e.currentTarget.style.background = colors.buttonHover)}
          onMouseLeave={(e) => !isDecreaseDisabled && (e.currentTarget.style.background = isDecreaseDisabled ? colors.buttonDisabled : colors.buttonBg)}
        >
          <span style={{ 
            lineHeight: "1", 
            marginBottom: "2px",
            display: "block",
            width: "100%",
            textAlign: "center"
          }}>−</span>
        </button>

        {/* INPUT FIELD - JUST THE NUMBER (e.g., "60") */}
        <Form.Control
          value={displayValue}
          onChange={onChange}
          placeholder={placeholder}
          required
          style={{
            width: "50px",
            textAlign: "center",
            padding: "4px 2px",
            fontSize: "13px",
            height: "100%",
            border: "none",
            backgroundColor: "transparent !important",
            color: colors.text,
            borderRadius: "0",
            fontWeight: "500",
            outline: "none",
            boxShadow: "none"
          }}
          className="universal-input-one"
        />

        {/* PLUS (+) BUTTON on RIGHT */}
        <button
          type="button"
          onClick={onIncrease}
          disabled={isIncreaseDisabled}
          style={{
            background: isIncreaseDisabled ? colors.buttonDisabled : colors.buttonBg,
            border: "none",
            color: isIncreaseDisabled ? colors.buttonTextDisabled : colors.buttonText,
            fontSize: "20px",
            fontWeight: "bold",
            cursor: isIncreaseDisabled ? "not-allowed" : "pointer",
            padding: "0",
            width: "28px",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "all 0.2s ease",
            opacity: isIncreaseDisabled ? 0.5 : 1
          }}
          onMouseEnter={(e) => !isIncreaseDisabled && (e.currentTarget.style.background = colors.buttonHover)}
          onMouseLeave={(e) => !isIncreaseDisabled && (e.currentTarget.style.background = isIncreaseDisabled ? colors.buttonDisabled : colors.buttonBg)}
        >
          <span style={{ 
            lineHeight: "1", 
            marginBottom: "2px",
            display: "block",
            width: "100%",
            textAlign: "center"
          }}>+</span>
        </button>

        {/* UNIT LABEL (min/hr) */}
        <div
          style={{
            padding: "0 10px",
            fontSize: "12px",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: colors.buttonBg,
            color: colors.buttonText,
            minWidth: "45px",
            fontWeight: "600",
            borderLeft: `1px solid ${colors.border}`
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
    buttonBg: isDark ? "rgba(197, 102, 234, 0.2)" : "rgba(74, 42, 82, 0.1)",
    buttonText: isDark ? "#ffffff" : "#4a2a52",
  };

  return (
    <div style={{ 
      display: "flex", 
      flexDirection: "column", 
      gap: "6px",
      minWidth: "200px" 
    }}>
      <label style={{
        fontSize: "12px",
        fontWeight: "600",
        color: colors.text,
        height: "20px",
        display: "flex",
        alignItems: "center"
      }}>
        Shift Timings
      </label>

      <div style={{
        display: "flex",
        alignItems: "center",
        gap: "6px",
        height: "34px"
      }}>
        {/* Start Time */}
        <div style={{
          display: "flex",
          alignItems: "center",
          border: `1px solid ${colors.border}`,
          borderRadius: "4px",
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
              width: "55px",
              textAlign: "center",
              padding: "4px 2px",
              fontSize: "13px",
              height: "100%",
              border: "none",
              backgroundColor: "transparent !important",
              color: colors.text,
              outline: "none",
              boxShadow: "none"
            }}
            className="universal-input-one"
          />

          <div
            onClick={() => onChangeAmPm(idx, "from")}
            style={{
              cursor: "pointer",
              padding: "0 8px",
              fontSize: "12px",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: colors.buttonBg,
              color: colors.buttonText,
              minWidth: "45px",
              fontWeight: "600",
              borderLeft: `1px solid ${colors.border}`
            }}
          >
            {row.fromAmPm}
          </div>
        </div>

        {/* Divider */}
        <div style={{
          color: colors.text,
          fontSize: "14px",
          fontWeight: "bold",
          margin: "0 2px"
        }}>
          -
        </div>

        {/* End Time */}
        <div style={{
          display: "flex",
          alignItems: "center",
          border: `1px solid ${colors.border}`,
          borderRadius: "4px",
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
              width: "55px",
              textAlign: "center",
              padding: "4px 2px",
              fontSize: "13px",
              height: "100%",
              border: "none",
              backgroundColor: "transparent !important",
              color: colors.text,
              outline: "none",
              boxShadow: "none"
            }}
            className="universal-input-one"
          />

          <div
            onClick={() => onChangeAmPm(idx, "to")}
            style={{
              cursor: "pointer",
              padding: "0 8px",
              fontSize: "12px",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: colors.buttonBg,
              color: colors.buttonText,
              minWidth: "45px",
              fontWeight: "600",
              borderLeft: `1px solid ${colors.border}`
            }}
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
  theme = "light"
}) => {
  const isDark = theme === "dark";
  
  const handleRemoveWeekOffDay = (valueToRemove) => {
    const updatedWeekOffDays = row.weekOffDays.filter(
      (item) => item.value !== valueToRemove
    );
    onChange(updatedWeekOffDays, idx, type);
  };

  const getOptionLabel = (value) => {
    switch(value) {
      case 1: return "1st";
      case 2: return "2nd";
      case 3: return "3rd";
      case 4: return "Last";
      case 5: return "All";
      default: return "";
    }
  };

  const getDayName = (dayValue) => {
    switch(parseInt(dayValue)) {
      case 1: return "Monday";
      case 2: return "Tuesday";
      case 3: return "Wednesday";
      case 4: return "Thursday";
      case 5: return "Friday";
      case 6: return "Saturday";
      case 7: return "Sunday";
      default: return "";
    }
  };

  const dayName = getDayName(row.days);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px", width: "100%" }}>
      <label style={{
        fontSize: "12px",
        fontWeight: "600",
        color: isDark ? "#fff" : "#26112c",
        height: "20px",
        display: "flex",
        alignItems: "center"
      }}>
        Week Off Days
      </label>
      
      {/* SINGLE ROW WITH PROPER ALIGNMENT */}
      <div style={{ 
        display: "flex", 
        alignItems: "center", 
        gap: "10px",
        height: "34px"
      }}>
        {/* Dropdown - properly sized and aligned */}
        <div style={{ 
          width: "210px", 
          height: "34px"
        }}>
          <FormControl style={{ width: "100%", height: "100%" }}>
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
                ...customStyles,
                control: (provided, state) => ({
                  ...provided,
                  minHeight: "34px",
                  height: "34px",
                  border: row.weekOffDays.length == 0 && !selectIs 
                    ? "1px solid red" 
                    : isDark ? "1px solid rgba(255, 255, 255, 0.3)" : "1px solid rgba(74, 42, 82, 0.3)",
                  backgroundColor: isDark ? "rgba(255, 255, 255, 0.05)" : "rgba(255, 255, 255, 0.9)",
                  borderRadius: "4px",
                  '&:hover': {
                    border: isDark ? "1px solid rgba(255, 255, 255, 0.4)" : "1px solid rgba(74, 42, 82, 0.4)"
                  }
                }),
                container: (provided) => ({
                  ...provided,
                  height: "34px"
                }),
                valueContainer: (provided) => ({
                  ...provided,
                  height: "34px",
                  padding: "0 8px"
                }),
                indicatorsContainer: (provided) => ({
                  ...provided,
                  height: "34px"
                })
              }}
            />
          </FormControl>
        </div>
        
        {/* Day Name - properly aligned with same height */}
        {row.days && (
          <div style={{ 
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            minWidth: "100px",
            height: "34px",
            padding: "0 12px",
            backgroundColor: isDark ? "rgba(197, 102, 234, 0.2)" : "rgba(74, 42, 82, 0.08)",
            borderRadius: "4px",
            border: `1px solid ${isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(74, 42, 82, 0.1)"}`,
            margin: "0"
          }}>
            <span style={{ 
              fontSize: "12px",
              color: isDark ? "#fff" : "#4a2a52",
              fontWeight: "500"
            }}>
              {dayName}
            </span>
          </div>
        )}
        
        {/* Selected items section - only shows when there are selections */}
        {row.weekOffDays && row.weekOffDays.length > 0 && (
          <div style={{ 
            display: "flex", 
            alignItems: "center", 
            gap: "8px",
            height: "34px",
            marginLeft: "10px"
          }}>
            <span style={{
              fontSize: "12px",
              color: isDark ? "rgba(255, 255, 255, 0.7)" : "rgba(74, 42, 82, 0.7)",
              fontWeight: "500",
              whiteSpace: "nowrap"
            }}>
              Selected:
            </span>
            
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "8px"
            }}>
              {row.weekOffDays.map((selectedDay) => {
                const displayText = getOptionLabel(selectedDay.value);
                
                return (
                  <div
                    key={selectedDay.value}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "4px",
                      padding: "4px 8px",
                      backgroundColor: isDark ? "rgba(197, 102, 234, 0.2)" : "rgba(74, 42, 82, 0.1)",
                      borderRadius: "4px",
                      border: `1px solid ${isDark ? "rgba(197, 102, 234, 0.2)" : "rgba(74, 42, 82, 0.2)"}`,
                      height: "28px"
                    }}
                  >
                    <span style={{
                      fontSize: "12px",
                      color: isDark ? "#fff" : "#4a2a52",
                      fontWeight: "500"
                    }}>
                      {displayText}
                    </span>
                    
                    <button
                      type="button"
                      onClick={() => handleRemoveWeekOffDay(selectedDay.value)}
                      style={{
                        background: "none",
                        border: "none",
                        color: isDark ? "#fff" : "#4a2a52",
                        fontSize: "16px",
                        fontWeight: "bold",
                        cursor: "pointer",
                        padding: "0",
                        width: "16px",
                        height: "16px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        margin: "0 2px"
                      }}
                    >
                      ×
                    </button>
                    
                    <span style={{
                      fontSize: "12px",
                      color: isDark ? "rgba(255, 255, 255, 0.8)" : "rgba(74, 42, 82, 0.8)",
                      fontWeight: "500",
                      marginLeft: "4px"
                    }}>
                      {dayName}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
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
    // For first row, check individual day properties
    if (idx === 0) {
      const dayKey = days.find(d => d.value === dayValue)?.key;
      return row[dayKey] === 1;
    }
    // For other rows, check if this row represents this specific day
    else {
      return parseInt(row.days) === dayValue;
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px", minWidth: "140px" }}>
      <label style={{
        fontSize: "12px",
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
        gap: "3px",
        flexWrap: "wrap",
        height: "34px",
        alignItems: "center"
      }}>
        {days.map((day) => {
          const isSelected = isDaySelected(day.value);
          
          return (
            <button
              key={day.key}
              type="button"
              onClick={() => {
                // For idx 0, toggle the day selection
                if (idx === 0) {
                  onDayClick(day.key);
                }
                // For all rows, handle adding/removing fields
                onAddField(day.value);
              }}
              style={{
                padding: "4px 6px",
                border: `1px solid ${isSelected ? "rgba(102, 126, 234, 0.3)" : isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)"}`,
                borderRadius: "3px",
                backgroundColor: isSelected ? "rgba(102, 126, 234, 0.2)" : "transparent",
                color: isSelected ? "#fff" : (isDark ? "#fff" : "#111"),
                cursor: "pointer",
                fontSize: "11px",
                fontWeight: "500",
                minWidth: "28px",
                height: "28px",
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
  const handleIncrement = (index, fieldName, type = "fixed", maxValue = null, step = 1) => {
    if (type === "fixed") {
      setFixedData(prev => {
        const newData = [...prev];
        const currentValue = parseFloat(newData[index][fieldName]) || 0;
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
        const currentValue = parseFloat(newData[index][fieldName]) || 0;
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
        const currentValue = parseFloat(newData[index][fieldName]) || 0;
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
        const currentValue = parseFloat(newData[index][fieldName]) || 0;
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
    if (value > 480) {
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
    if (value > 12) {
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
    if (value > 480) {
    } else {
      newArr[index][name] = value;
      setFlexibleData(newArr);
    }
    setIsAlert(true)
  };

  const handleMandatoryHrsFlexible = (e, index) => {
    const { name, value } = e.target;
    const newArr = [...flexibleData];
    if (value > 24) {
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
        headerName: "If Late By (Hours)",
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
                  
                  {/* Fixed Data ---------------------- */}
{shiftData.shiftType == "1" && (
  <Row className="mt-3">
    <Col sm="12">
      {fixedData.map((row, idx) => (
        <div key={idx} style={{
          display: "flex",
          flexDirection: "column",
          gap: "12px",
          padding: "12px",
          border: `1px solid ${themeStore.theme === "light" ? "rgba(74, 42, 82, 0.1)" : "rgba(255, 255, 255, 0.1)"}`,
          borderRadius: "6px",
          marginBottom: "12px",
          backgroundColor: themeStore.theme === "light" ? "rgba(74, 42, 82, 0.02)" : "rgba(255, 255, 255, 0.02)"
        }}>
          {/* First Row: All Fields in Order */}
          <div style={{
            display: "flex",
            alignItems: "flex-end",
            gap: "12px",
            flexWrap: "wrap"
          }}>
            {/* Days Selection - FIRST */}
            <DayButtons 
              row={row} 
              idx={idx} 
              onDayClick={selectDays} 
              onAddField={addFixedDataFields}
              type="fixed"
              theme={themeStore.theme}
            />
            
            {/* Week Off Checkbox - SECOND (BETWEEN DAYS AND SHIFT TIMINGS) */}
         {/* Week Off Checkbox - IMPROVED VISIBILITY & ALIGNMENT */}
<div style={{
  display: "flex",
  alignItems: "center",
  gap: "6px",
  minWidth: "100px",
  height: "34px",
  marginBottom: "0" // Changed from 6px to 0 for better alignment
}}>
  <div
    onClick={() => {
      // Toggle week off
      const syntheticEvent = {
        target: {
          checked: !(row.weekOff === 1 || row.weekOff == "1")
        }
      };
      handleCheckChange(syntheticEvent, idx, "fixed"); // or "flexible" for flexible section
    }}
    style={{
      width: "18px",
      height: "18px",
      border: `2px solid ${themeStore.theme === "light" ? "#4a2a52" : "#rgba(197, 102, 234, 0.2)"}`,
      borderRadius: "3px",
      backgroundColor: row.weekOff === 1 || row.weekOff == "1" 
        ? (themeStore.theme === "light" ? "#4a2a52" : "#rgba(197, 102, 234, 0.2)") 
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
        color: themeStore.theme === "light" ? "#fff" : "#fff",
        fontSize: "12px",
        fontWeight: "bold",
        lineHeight: "1"
      }}>
        ✓
      </span>
    )}
  </div>
  
  <label 
    onClick={() => {
      const syntheticEvent = {
        target: {
          checked: !(row.weekOff === 1 || row.weekOff == "1")
        }
      };
      handleCheckChange(syntheticEvent, idx, "fixed"); // or "flexible" for flexible section
    }}
    style={{
      fontSize: "12px",
      fontWeight: "600",
      color: themeStore.theme === "light" ? "#111" : "#fff",
      cursor: "pointer",
      height: "100%",
      display: "flex",
      alignItems: "center",
      userSelect: "none",
      whiteSpace: "nowrap"
    }}
  >
    Week Off
  </label>
</div>
            {/* Shift Timings - THIRD */}
            <ShiftTimingField
              row={row}
              idx={idx}
              onChange={handleFixedTimeChange}
              onChangeAmPm={changeAmPm}
              theme={themeStore.theme}
            />
            
            {/* Break Duration - FOURTH */}
        {/* Break Duration - Should show +60- min */}
<NumberInputField
  label="Break Duration"
  value={row.breakDuration}
  onChange={(e) => handleBreakDuration(e, idx)}
  placeholder="60"
  unit="mins"
  onIncrease={() => handleIncrement(idx, "breakDuration", "fixed", 480, 15)}
  onDecrease={() => handleDecrement(idx, "breakDuration", "fixed", 0, 15)}
  max={480}
  step={15}
  theme={themeStore.theme}
  formatType="plusMinus"  // This gives +60- format
/>

{/* Mandatory work - Should show 8+ hr */}
<NumberInputField
  label="Mandatory work"
  value={row.gracePeriod}
  onChange={(e) => handleMandatoryHrs(e, idx)}
  placeholder="8"
  unit="hours"
  onIncrease={() => handleIncrement(idx, "gracePeriod", "fixed", 12, 0.5)}
  onDecrease={() => handleDecrement(idx, "gracePeriod", "fixed", 0, 0.5)}
  max={12}
  step={0.5}
  width="140px"
  theme={themeStore.theme}
  formatType="plusAfter"  // This gives X+ format
/>

{/* Half Day - Should show 1 hr (no plus) */}
<NumberInputField
  label="Half Day"
  value={row.lateByHours}
  onChange={(e) => handleFixedLateBy(e, idx)}
  placeholder="1"
  unit="hours"
  onIncrease={() => handleIncrement(idx, "lateByHours", "fixed", 8, 0.5)}
  onDecrease={() => handleDecrement(idx, "lateByHours", "fixed", 0, 0.5)}
  max={8}
  step={0.5}
  theme={themeStore.theme}
  formatType="simple"  // This gives simple number format
/>
          </div>
          
          {/* Second Row: Week Off Days Selector (Only for additional rows) */}
          {(row.weekOff === 1 || row.weekOff == "1") && idx !== 0 && (
            <div style={{ 
              marginTop: "12px",
              paddingTop: "12px",
              borderTop: `1px solid ${themeStore.theme === "light" ? "rgba(74, 42, 82, 0.1)" : "rgba(255, 255, 255, 0.1)"}`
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
      ))}
    </Col>
  </Row>
)}

             
{shiftData.shiftType == "2" && (
  <Row className="mt-3">
    <Col sm="12">
      {flexibleData.map((row, idx) => (
        <div key={idx} style={{
          display: "flex",
          flexDirection: "column",
          gap: "12px",
          padding: "12px",
          border: `1px solid ${themeStore.theme === "light" ? "rgba(74, 42, 82, 0.1)" : "rgba(255, 255, 255, 0.1)"}`,
          borderRadius: "6px",
          marginBottom: "12px",
          backgroundColor: themeStore.theme === "light" ? "rgba(74, 42, 82, 0.02)" : "rgba(255, 255, 255, 0.02)"
        }}>
          {/* First Row: All Fields in Order */}
          <div style={{
            display: "flex",
            alignItems: "flex-end",
            gap: "12px",
            flexWrap: "wrap"
          }}>
            {/* Days Selection - FIRST */}
            <DayButtons 
              row={row} 
              idx={idx} 
              onDayClick={selectFlexibleDays} 
              onAddField={addFlexibleDataFields}
              type="flexible"
              theme={themeStore.theme}
            />
            
            {/* Week Off Checkbox - SECOND (BETWEEN DAYS AND GROSS HOURS) */}
         {/* Week Off Checkbox - Updated with better visibility */}
<div style={{
  display: "flex",
  alignItems: "center",
  gap: "6px",
  minWidth: "100px",
  height: "34px",
  marginBottom: "6px"
}}>
  <div
    onClick={() => {
      // Create a synthetic event to toggle the checkbox
      const syntheticEvent = {
        target: {
          checked: !(row.weekOff === 1 || row.weekOff == "1")
        }
      };
      handleCheckChange(syntheticEvent, idx, "fixed");
    }}
    style={{
      width: "20px",
      height: "20px",
      border: `2px solid ${themeStore.theme === "light" ? "#4a2a52" : "#667eea"}`,
      borderRadius: "4px",
      backgroundColor: row.weekOff === 1 || row.weekOff == "1" 
        ? (themeStore.theme === "light" ? "#4a2a52" : "#667eea") 
        : "transparent",
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      transition: "all 0.2s ease"
    }}
  >
    {(row.weekOff === 1 || row.weekOff == "1") && (
      <span style={{
        color: themeStore.theme === "light" ? "#fff" : "#fff",
        fontSize: "14px",
        fontWeight: "bold"
      }}>
        ✓
      </span>
    )}
  </div>
  
  <label 
    htmlFor={`weekOff-fixed-${idx}`}
    onClick={() => {
      const syntheticEvent = {
        target: {
          checked: !(row.weekOff === 1 || row.weekOff == "1")
        }
      };
      handleCheckChange(syntheticEvent, idx, "fixed");
    }}
    style={{
      fontSize: "12px",
      fontWeight: "600",
      color: themeStore.theme === "light" ? "#111" : "#fff",
      cursor: "pointer",
      height: "20px",
      display: "flex",
      alignItems: "center",
      userSelect: "none"
    }}
  >
    Week Off
  </label>
</div>
            
            {/* Gross Hours - THIRD */}
            <NumberInputField
              label="Gross Hours"
              value={row.grossHours}
              onChange={(e) => handleMandatoryHrsFlexible(e, idx)}
              placeholder="9"
              unit="Hours"
              onIncrease={() => handleIncrement(idx, "grossHours", "flexible", 24, 0.5)}
              onDecrease={() => handleDecrement(idx, "grossHours", "flexible", 0, 0.5)}
              max={24}
              step={0.5}
              theme={themeStore.theme}
              showPlusMinusFormat={true}
            />
            
            {/* Break Duration - FOURTH */}
            <NumberInputField
              label="Break Duration"
              value={row.breakDuration}
              onChange={(e) => handleBreakDurationFlexible(e, idx)}
              placeholder="120"
              unit="mins"
              onIncrease={() => handleIncrement(idx, "breakDuration", "flexible", 480, 15)}
              onDecrease={() => handleDecrement(idx, "breakDuration", "flexible", 0, 15)}
              max={480}
              step={15}
              theme={themeStore.theme}
              showPlusMinusFormat={true}
            />
            
            {/* Half Day Hours - FIFTH */}
            <NumberInputField
              label="Half Day"
              value={row.lateByHours}
              onChange={(e) => handleFlexibleLateBy(e, idx)}
              placeholder="1"
              unit="hours"
              onIncrease={() => handleIncrement(idx, "lateByHours", "flexible", 8, 0.5)}
            onDecrease={() => handleDecrement(idx, "lateByHours", "flexible", 0, 0.5)}
              max={8}
              step={0.5}
              theme={themeStore.theme}
              showPlusMinusFormat={true}
            />
          </div>
          
          {/* Second Row: Week Off Days Selector (Only for additional rows) */}
          {(row.weekOff === 1 || row.weekOff == "1") && idx !== 0 && (
            <div style={{ 
              marginTop: "12px",
              paddingTop: "12px",
              borderTop: `1px solid ${themeStore.theme === "light" ? "rgba(74, 42, 82, 0.1)" : "rgba(255, 255, 255, 0.1)"}`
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