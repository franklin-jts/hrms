import "./Style.css";
import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import AddIcon from "@mui/icons-material/Add";
import { MdDelete } from "react-icons/md";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Button from "@mui/material/Button";
import { Form, Row, Col } from "react-bootstrap";
import ButtonCom from "../../components/button/button";
import Spinner from "react-bootstrap/Spinner";
import { PiPencilSimpleLineBold } from "react-icons/pi";
import Modal from "react-bootstrap/Modal";
import Switch from "@mui/material/Switch";
import { useDispatch, useSelector } from "react-redux";
import {
  commonSaveData,
  commonGetData,
  initState,
  initCommonState,
} from "../../redux/slices/commonSlice";
import {
  insertLeavePath,
  updateLeavePath,
  deleteLeavePath,
  getLeavePath,
} from "../../services/config";
import Widgets from "../../components/Widgets";
import WidgetsIcon from "../../components/Widgets/icon";
import { useGlobalToast } from "../../stopOldToastGlobally";

const LeaveSettings = () => {
  const navigate = useNavigate();
  const params = useParams();
  const dispatch = useDispatch();
  const state = useSelector((state) => state.common);
  const Toast = useGlobalToast();

  const themeStore = useSelector((state) => state.theme);
  const isDark = themeStore?.theme === "dark" || !themeStore?.theme;

  const user = localStorage.getItem("user_data")
    ? JSON.parse(localStorage.getItem("user_data"))
    : null;
  // Add these to your state declarations at the top
  const [carryforwardUnit, setCarryforwardUnit] = useState("days");
  const [encashmentUnit, setEncashmentUnit] = useState("days");
  const insertPath = insertLeavePath;
  const updatePath = updateLeavePath;
  const deletePath = deleteLeavePath;
  const getPath = `${getLeavePath}${params.id}`;

  const [open, setOpen] = useState(false);
  const [validated, setValidated] = useState(false);
  const [leaveList, setLeaveList] = useState([]);
  const [carryforwardChecked, setCarryforwardChecked] = useState(false);
  const [encashmentChecked, setEncashmentChecked] = useState(false);
  const [allEncashmentChecked, setAllEncashmentChecked] = useState(false);
  const [allCarryforwardChecked, setAllCarryforwardChecked] = useState(false);

  const [carryforward, setCarryforward] = useState({
    userId: user?.user_id,
    leaveId: "",
    leaveName: "",
    periodFrom: "",
    periodTo: "",
    leaveCarryforward: "0",
    leaveEncashment: "0",
    allLeaveCarryForward: "0",
    allowMaxLeaveCarryForward: "",
    allLeaveEncashment: "0",
    allowMaxLeaveEncashment: "",
  });

  const [leaveData, setLeaveData] = useState({
    userId: user?.user_id,
    leaveId: "",
    leaveName: "",
    leaveBalance: "",
    leavePeriod: "",
    periodFrom: "",
    periodTo: "",
  });

  const [count, setCount] = useState(0);
  const [show, setShow] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [delId, setDelId] = useState(null);
  const [validatedLeave, setValidatedLeave] = useState(false);
  const [carryforwardSubmit, setCarryforwardSubmit] = useState(false);
  const [editingLeaveId, setEditingLeaveId] = useState(null);
  const [editingLeaveName, setEditingLeaveName] = useState("");

  // Combined Rules state
  const [combinedRulesChecked, setCombinedRulesChecked] = useState(false);
  const [combinedRules, setCombinedRules] = useState({
    carryforwardValue: "0",
    carryforwardUnit: "days",
    encashmentValue: "0",
    encashmentUnit: "days"
  });

  // Helper function to get month name from number
  const getMonthName = (monthNumber) => {
    if (!monthNumber || monthNumber === "") return "";

    const monthNum = parseInt(monthNumber);
    if (isNaN(monthNum) || monthNum < 1 || monthNum > 12) return "";

    const monthNames = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];

    return monthNames[monthNum - 1] || "";
  };

  // Optional: If you want abbreviated month names
  const getShortMonthName = (monthNumber) => {
    if (!monthNumber || monthNumber === "") return "";

    const monthNum = parseInt(monthNumber);
    if (isNaN(monthNum) || monthNum < 1 || monthNum > 12) return "";

    const monthNames = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    ];

    return monthNames[monthNum - 1] || "";
  };

  // Handle toggle for carryforward
  const handleToggleCarryforward = (event) => {
    const isChecked = event.target.checked;

    if (isChecked && combinedRulesChecked) {
      // If turning on carryforward while combined rules are on, turn off combined rules
      setCombinedRulesChecked(false);
    }

    setCarryforwardChecked(isChecked);
    setCarryforward(prev => ({
      ...prev,
      leaveCarryforward: isChecked ? "1" : "0",
      allLeaveCarryForward: isChecked ? prev.allLeaveCarryForward : "0",
    }));

    if (!isChecked) {
      setAllCarryforwardChecked(false);
    }
    setCount(1);
  };


  // Handle toggle for all carryforward
  const handleToggleAllCarryforward = (event) => {
    const isChecked = event.target.checked;
    setAllCarryforwardChecked(isChecked);

    setCarryforward(prev => ({
      ...prev,
      allLeaveCarryForward: isChecked ? "1" : "0",
    }));
    setCount(1);
  };
  const handleToggleEncashment = (event) => {
    const isChecked = event.target.checked;

    if (isChecked && combinedRulesChecked) {
      // If turning on encashment while combined rules are on, turn off combined rules
      setCombinedRulesChecked(false);
    }

    setEncashmentChecked(isChecked);
    setCarryforward(prev => ({
      ...prev,
      leaveEncashment: isChecked ? "1" : "0",
      allLeaveEncashment: isChecked ? prev.allLeaveEncashment : "0",
    }));

    if (!isChecked) {
      setAllEncashmentChecked(false);
    }
    setCount(1);
  };

  // Handle toggle for all encashment
  const handleToggleAllEncashment = (event) => {
    const isChecked = event.target.checked;
    setAllEncashmentChecked(isChecked);

    setCarryforward(prev => ({
      ...prev,
      allLeaveEncashment: isChecked ? "1" : "0",
    }));
    setCount(1);
  };

  // Handle toggle for combined rules
  const handleToggleCombinedRules = (event) => {
    const isChecked = event.target.checked;

    if (isChecked) {
      // If turning on combined rules, turn off all individual rules
      setCarryforwardChecked(false);
      setEncashmentChecked(false);
      setAllCarryforwardChecked(false);
      setAllEncashmentChecked(false);

      setCarryforward(prev => ({
        ...prev,
        leaveCarryforward: "0",
        allLeaveCarryForward: "0",
        leaveEncashment: "0",
        allLeaveEncashment: "0",
      }));
    }

    setCombinedRulesChecked(isChecked);
    setCount(1);
  };

  // Handle combined rules input changes
  const handleCombinedRulesChange = (field, value) => {
    setCombinedRules(prev => ({
      ...prev,
      [field]: value
    }));
    setCount(1);
  };

  // Handle increase/decrease for combined rules
  const handleCombinedIncrease = (field) => {
    const currentValue = parseInt(combinedRules[field] || 0);
    setCombinedRules(prev => ({
      ...prev,
      [field]: (currentValue + 1).toString()
    }));
    setCount(1);
  };

  const handleCombinedDecrease = (field) => {
    const currentValue = parseInt(combinedRules[field] || 0);
    if (currentValue > 0) {
      setCombinedRules(prev => ({
        ...prev,
        [field]: (currentValue - 1).toString()
      }));
      setCount(1);
    }
  };

  // Handle changes in carryforward fields
  const handleLeaveChanges = (event) => {
    const { name, value } = event.target;
    setCarryforward(prev => ({
      ...prev,
      [name]: value,
    }));
    setCount(1);
  };

  // Handle period changes (from/to)
  const handlePeriodChange = (event) => {
    const { name, value } = event.target;
    setCarryforward(prev => ({
      ...prev,
      [name]: value,
    }));
    setCount(1);
  };

  // Handle increase for any input field
  const handleIncrease = (fieldName, currentValue = "0") => {
    const newValue = parseInt(currentValue || 0) + 1;
    setCarryforward(prev => ({
      ...prev,
      [fieldName]: newValue.toString(),
    }));
    setCount(1);
  };

  // Handle decrease for any input field
  const handleDecrease = (fieldName, currentValue = "0") => {
    const numValue = parseInt(currentValue || 0);
    if (numValue > 0) {
      const newValue = numValue - 1;
      setCarryforward(prev => ({
        ...prev,
        [fieldName]: newValue.toString(),
      }));
      setCount(1);
    }
  };

  // Handle increase for leave list items
  const handleListIncrease = (index) => {
    const newArr = [...leaveList];
    const currentValue = parseInt(newArr[index].leaveBalance || 0);
    newArr[index] = {
      ...newArr[index],
      leaveBalance: (currentValue + 1).toString()
    };
    setLeaveList(newArr);
    setCount(1);
  };

  // Handle decrease for leave list items
  const handleListDecrease = (index) => {
    const newArr = [...leaveList];
    const currentValue = parseInt(newArr[index].leaveBalance || 0);
    if (currentValue > 0) {
      newArr[index] = {
        ...newArr[index],
        leaveBalance: (currentValue - 1).toString()
      };
      setLeaveList(newArr);
      setCount(1);
    }
  };

  const submitLeaveCarryForward = (e) => {
    e.preventDefault();
    e.stopPropagation();

    const form = e.currentTarget;
    if (form.checkValidity() === false) {
      setValidatedLeave(true);
    } else {
      const data = {
        path: updatePath,
        data: JSON.parse(localStorage.getItem("carryforward")),
      };
      setCarryforwardSubmit(true);
      dispatch(commonSaveData(data));
    }
  };

  const getLeaveList = useCallback(() => {
    dispatch(commonGetData(getPath));
  }, []);

  useEffect(() => {
    getLeaveList();
  }, []);
useEffect(() => {
  if (state.commonGetSuccess) {
    console.log("=== API Response Data ===", state.commonGetData);
    console.log("Full Response:", JSON.stringify(state.commonGetData, null, 2));

    // Set period data from module level (not from individual leaves)
    const periodFromValue = state.commonGetData?.periodFrom || state.commonGetData?.period_from || "";
    const periodToValue = state.commonGetData?.periodTo || state.commonGetData?.period_to || "";

    console.log("=== Period Values ===");
    console.log("Period From:", periodFromValue);
    console.log("Period To:", periodToValue);
    console.log("Period From Type:", typeof periodFromValue);
    console.log("Period To Type:", typeof periodToValue);

    // ============ ADD THIS CODE ============
    // Save to localStorage for LeaveModule to read
    if (params.id && (periodFromValue || periodToValue)) {
      localStorage.setItem(`leavePeriod_${params.id}`, JSON.stringify({
        periodFrom: periodFromValue,
        periodTo: periodToValue,
        loadedAt: new Date().toISOString()
      }));
      console.log("✅ Saved period to localStorage from API response for module:", params.id);
    }
    // ============ END ADDED CODE ============

    let arr = state.commonGetData?.leaves?.filter(
      (v) => v.leaveName == "Casual Leave"
    );

    if (arr && arr.length > 0) {
      const newCarryforward = {
        userId: user?.user_id,
        leaveId: arr[0].leaveId,
        leaveName: arr[0].leaveName,
        periodFrom: periodFromValue,
        periodTo: periodToValue,
        leaveCarryforward: arr[0].leave_carryforward || "0",
        allLeaveCarryForward: arr[0].all_leave_carryforward || "0",
        allowMaxLeaveCarryForward: arr[0].allow_max_leave_carryforward || "",
        leaveEncashment: arr[0].leave_encashment || "0",
        allLeaveEncashment: arr[0].all_leave_encashment || "0",
        allowMaxLeaveEncashment: arr[0].allow_max_leave_encashment || "",
      };

      console.log("=== Setting Carryforward State ===", newCarryforward);
      setCarryforward(newCarryforward);

      setCarryforwardChecked(arr[0].leave_carryforward == "1");
      setAllCarryforwardChecked(arr[0].all_leave_carryforward == "1");
      setEncashmentChecked(arr[0].leave_encashment == "1");
      setAllEncashmentChecked(arr[0].all_leave_encashment == "1");
    } else {
      // If no Casual Leave found, still set the period data
      const newCarryforward = {
        ...carryforward,
        periodFrom: periodFromValue,
        periodTo: periodToValue,
      };

      console.log("=== Setting Period Only (No Casual Leave) ===", newCarryforward);
      setCarryforward(newCarryforward);
    }

    setLeaveData(prev => ({
      ...prev,
      leavePeriod: state.commonGetData?.leavePeriod || state.commonGetData?.leave_period || "1",
    }));

    setLeaveList(state.commonGetData.leaves || []);

    // Load combined rules data if available
    if (state.commonGetData?.combinedRulesEnabled) {
      setCombinedRulesChecked(state.commonGetData.combinedRulesEnabled === "1");
      setCombinedRules({
        carryforwardValue: state.commonGetData.combinedCarryforwardValue || "0",
        carryforwardUnit: state.commonGetData.combinedCarryforwardUnit || "days",
        encashmentValue: state.commonGetData.combinedEncashmentValue || "0",
        encashmentUnit: state.commonGetData.combinedEncashmentUnit || "days"
      });
    }

    dispatch(initState());
  }
}, [state.commonGetSuccess]);

  const handleClickOpen = () => {
    setIsEdit(false);
    setLeaveData({
      userId: user?.user_id,
      leaveId: "",
      leaveName: "",
      leaveBalance: "",
      leavePeriod: leaveData.leavePeriod,
      periodFrom: "",
      periodTo: "",
    });
    setOpen(true);
  };

  const handleClose = () => {
    setLeaveData({
      userId: user?.user_id,
      leaveId: "",
      leaveName: "",
      leaveBalance: "",
      leavePeriod: leaveData.leavePeriod,
      periodFrom: "",
      periodTo: "",
    });
    setValidated(false);
    setOpen(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setLeaveData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

const handleSubmit = (e) => {
  e.preventDefault();
  e.stopPropagation();
  const form = e.currentTarget;
  if (form.checkValidity() === false) {
    setValidated(true);
    return;
  }

  // Add new leave to the list
  const newLeave = {
    leaveId: "", // Empty for new leaves
    leaveName: leaveData.leaveName.trim(),
    leaveBalance: leaveData.leaveBalance.toString()
  };

  const newLeaveList = [...leaveList, newLeave];

  // Prepare leave module data
  const leaveModuleData = newLeaveList.map(leave => ({
    leaveId: leave.leaveId || "", // Include leaveId even if empty
    leaveName: leave.leaveName,
    leaveBalance: leave.leaveBalance || "0"
  }));

  const payload = {
    moduleId: params.id,
    userId: user?.user_id || "",
    leavePeriod: leaveData.leavePeriod || "1",
    periodFrom: carryforward.periodFrom || "",
    periodTo: carryforward.periodTo || "",
    leaveModule: leaveModuleData,
    // Include current settings
    leaveCarryforward: carryforward.leaveCarryforward || "0",
    allLeaveCarryForward: carryforward.allLeaveCarryForward || "0",
    allowMaxLeaveCarryForward: carryforward.allowMaxLeaveCarryForward || "",
    leaveEncashment: carryforward.leaveEncashment || "0",
    allLeaveEncashment: carryforward.allLeaveEncashment || "",
    allowMaxLeaveEncashment: carryforward.allowMaxLeaveEncashment || "",
  };

  console.log("=== Adding New Leave ===");
  console.log("New leave:", newLeave);
  console.log("Payload:", payload);

  const d = {
    path: updatePath, // Use updatePath for consistency
    data: payload,
  };

  dispatch(commonSaveData(d));
};

  useEffect(() => {
    if (state.commonSuccess) {
      Toast.success(state.commonMessage || "Operation successful");

      if (!carryforwardSubmit) {
        handleClose();
      }

      dispatch(initState());
      getLeaveList();

      if (carryforwardSubmit) {
        setCarryforwardSubmit(false);
        localStorage.removeItem("carryforward");
      }

      if (count == 1) {
        let elm = document.getElementById("leave-button");
        if (elm) {
          setTimeout(() => {
            elm.click();
            setCount(0);
          }, 1000);
        }
      }
    }
  }, [state.commonSuccess]);

  const handleModalClose = () => setShow(false);
  const handleShow = () => setShow(true);

  const handleEdit = (row) => {
    setIsEdit(true);
    setLeaveData({
      userId: user?.user_id,
      leaveId: row.leaveId,
      leaveName: row.leaveName,
      leaveBalance: row.leaveBalance,
      leavePeriod: leaveData.leavePeriod || row.leavePeriod || "1",
      periodFrom: "",
      periodTo: "",
    });
    setOpen(true);
  };

  const handelArrayChange = (e, index) => {
    const { name, value } = e.target;
    const newArr = [...leaveList];
    const updatedItem = { ...newArr[index], [name]: value };
    newArr[index] = updatedItem;
    setLeaveList(newArr);
    setCount(1);
  };

const handleEditSubmit = (e) => {
  e.preventDefault();
  e.stopPropagation();

  const form = e.currentTarget;
  if (form.checkValidity() === false) {
    setValidated(true);
    return; // Stop execution if form is invalid
  }

  // Validate required fields
  if (!params.id) {
    Toast.error("Module ID is required");
    return;
  }

  if (!leaveData.leaveName || !leaveData.leaveBalance) {
    Toast.error("Leave name and balance are required");
    return;
  }

  // Update the leave in the list
  const updatedLeaveList = leaveList.map(leave =>
    leave.leaveId === leaveData.leaveId
      ? {
          ...leave,
          leaveName: leaveData.leaveName.trim(),
          leaveBalance: leaveData.leaveBalance.toString()
        }
      : leave
  );

  // Prepare leave module data with proper structure
  const leaveModuleData = updatedLeaveList.map(leave => {
    const leaveObj = {
      leaveName: leave.leaveName,
      leaveBalance: leave.leaveBalance || "0"
    };
    
    // Only include leaveId if it exists (not for new leaves)
    if (leave.leaveId && leave.leaveId !== "") {
      leaveObj.leaveId = leave.leaveId;
    }
    
    return leaveObj;
  });

  // Create the payload with all current state values
  const payload = {
    moduleId: params.id,
    userId: user?.user_id || "",
    leavePeriod: leaveData.leavePeriod || "1",
    periodFrom: carryforward.periodFrom || "",
    periodTo: carryforward.periodTo || "",
    leaveModule: leaveModuleData,
    leaveCarryforward: carryforward.leaveCarryforward || "0",
    allLeaveCarryForward: carryforward.allLeaveCarryForward || "0",
    allowMaxLeaveCarryForward: carryforward.allowMaxLeaveCarryForward || "",
    leaveEncashment: carryforward.leaveEncashment || "0",
    allLeaveEncashment: carryforward.allLeaveEncashment || "0",
    allowMaxLeaveEncashment: carryforward.allowMaxLeaveEncashment || "",
  };

  console.log("=== Editing Leave ===");
  console.log("Editing leave ID:", leaveData.leaveId);
  console.log("New leave name:", leaveData.leaveName);
  console.log("New leave balance:", leaveData.leaveBalance);
  console.log("Updated leave list count:", updatedLeaveList.length);
  console.log("Full payload:", JSON.stringify(payload, null, 2));

  const d = {
    path: updatePath,
    data: payload,
  };

  // Save period to localStorage (optional)
  if (params.id && (carryforward.periodFrom || carryforward.periodTo)) {
    localStorage.setItem(`leavePeriod_${params.id}`, JSON.stringify({
      periodFrom: carryforward.periodFrom,
      periodTo: carryforward.periodTo,
      updatedAt: new Date().toISOString()
    }));
  }

  dispatch(commonSaveData(d));
};

  const handleDelete = (id) => {
    setDelId(id);
    handleShow();
  };

  const handleDeleteSubmit = () => {
    let d = {
      path: deletePath,
      data: {
        userId: user?.user_id,
        leaveId: delId,
      },
    };
    dispatch(commonSaveData(d));
    handleModalClose();
  };

  useEffect(() => {
    if (state.commonError) {
      Toast.error(state.commonMessage || "Operation failed");
      dispatch(initCommonState());
    }
  }, [state.commonError]);

const handleUpdate = () => {
  // Find Casual Leave
  const casualLeave = leaveList.find(leave => 
    leave.leaveName === "Casual Leave" || 
    leave.leaveName?.toLowerCase().includes("casual")
  );

  if (!casualLeave?.leaveId) {
    Toast.error("Please add Casual Leave first");
    return;
  }

  // ✅ CORRECT PAYLOAD - EXACTLY LIKE POSTMAN
  const payload = {
    userId: user?.user_id,
    leaveId: casualLeave.leaveId,
    leaveName: casualLeave.leaveName,
    periodFrom: carryforward.periodFrom || "1",
    periodTo: carryforward.periodTo || "12",
    leaveCarryforward: carryforwardChecked ? "1" : "0",
    allLeaveCarryForward: allCarryforwardChecked ? "1" : "0",
    allowMaxLeaveCarryForward: carryforward.allowMaxLeaveCarryForward || "",
    leaveEncashment: encashmentChecked ? "1" : "0",
    allLeaveEncashment: allEncashmentChecked ? "1" : "0",
    allowMaxLeaveEncashment: carryforward.allowMaxLeaveEncashment || ""
  };

  console.log("✅ FINAL CORRECT PAYLOAD:", payload);

  dispatch(commonSaveData({
    path: "/admin/updateLeaveCarryForward",
    data: payload
  }));
};
  const preSubmit = () => {
    let elem = document.querySelector("#newLeaveId");
    if (elem) {
      elem.click();
    }
  };

  // Inline edit functions
  const handleLeaveNameClick = (row) => {
    setEditingLeaveId(row.leaveId);
    setEditingLeaveName(row.leaveName);
  };

  const handleLeaveNameChange = (e) => {
    setEditingLeaveName(e.target.value);
  };

  const handleLeaveNameBlur = (index, leaveId) => {
    if (editingLeaveName.trim() !== "") {
      const newArr = [...leaveList];
      newArr[index] = {
        ...newArr[index],
        leaveName: editingLeaveName.trim()
      };
      setLeaveList(newArr);
      setCount(1);
    }
    setEditingLeaveId(null);
    setEditingLeaveName("");
  };

  const handleLeaveNameKeyPress = (e, index, leaveId) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleLeaveNameBlur(index, leaveId);
    }
  };

  // Enhanced theme colors
  const backgroundColor = isDark ? "#0a0514" : "#f5f7fa";
  const cardBackground = isDark ? "#1a1429" : "#ffffff";
  const textColor = isDark ? "#ffffff" : "#1a202c";
  const lightTextColor = isDark ? "#e0e0ff" : "#2d3748";
  const borderColor = isDark ? "#2a2342" : "#e2e8f0";
  const inputBackground = isDark ? "#211C35" : "#E7E7E7";
  const headerBackground = isDark ? "#1a1429" : "#ffffff";
  const mutedTextColor = isDark ? "#9ca3af" : "#718096";
  const sectionBorderColor = isDark ? "#2a2342" : "#e2e8f0";
  const innerBackground = isDark ? "#0f0b1a" : "#f7fafc";
  const switchBorderColor = isDark ? "#3d3358" : "#cbd5e0";
  const selectBackground = isDark ? "#0f0b1a" : "#ffffff";
  const accentColor = isDark ? "#8b5cf6" : "#7c3aed";
  const accentHover = isDark ? "#9d6dff" : "#6d28d9";
  const addCardBackground = isDark ? "rgba(139, 92, 246, 0.1)" : "rgba(124, 58, 237, 0.05)";
  const addCardBorder = isDark ? "rgba(139, 92, 246, 0.3)" : "rgba(124, 58, 237, 0.2)";

  // Component for input with +- buttons
  // Replace the existing InputWithButtons component with this enhanced version
// Component for input with +- buttons - Enhanced version
// Component for input with +- buttons - Fixed cursor visibility
const InputWithButtons = ({
  value,
  onChange,
  name,
  placeholder = "0",
  min = 0,
  max = 999,
  onIncrease,
  onDecrease,
  showUnitDropdown = false,
  unit = "days",
  onUnitChange,
  maxLength = 3
}) => {
  // Local state to manage input value during typing
  const [inputValue, setInputValue] = useState(value);
  const [isFocused, setIsFocused] = useState(false);

  // Update local state when prop value changes
  useEffect(() => {
    setInputValue(value);
  }, [value]);

  // Handle input change
  const handleInputChange = (e) => {
    let newValue = e.target.value;
    
    // Allow empty string during typing
    if (newValue === '') {
      setInputValue('');
      return;
    }
    
    // Allow only digits
    if (!/^\d*$/.test(newValue)) {
      return;
    }
    
    // Limit to maxLength digits
    if (newValue.length > maxLength) {
      newValue = newValue.slice(0, maxLength);
    }
    
    setInputValue(newValue);
  };

  // Handle blur - validate and update parent
  const handleBlur = (e) => {
    setIsFocused(false);
    
    let finalValue = inputValue;
    
    // If empty, set to min value
    if (finalValue === '') {
      finalValue = min.toString();
    }
    
    // Ensure numeric value
    let numValue = parseInt(finalValue) || 0;
    
    // Apply min/max constraints
    if (numValue < min) {
      numValue = min;
    } else if (numValue > max) {
      numValue = max;
    }
    
    finalValue = numValue.toString();
    setInputValue(finalValue);
    
    // Update parent
    const syntheticEvent = {
      target: {
        name: name,
        value: finalValue
      }
    };
    onChange(syntheticEvent);
    
    e.target.style.borderColor = borderColor;
  };

  // Handle focus
  const handleFocus = (e) => {
    setIsFocused(true);
    e.target.style.borderColor = accentColor;
    // Don't select all immediately to allow cursor positioning
  };

  // Handle key press
  const handleKeyDown = (e) => {
    // Allow: backspace, delete, tab, escape, enter, arrows, numbers
    if (
      e.key === 'Backspace' || 
      e.key === 'Delete' || 
      e.key === 'Tab' || 
      e.key === 'Escape' || 
      e.key === 'Enter' ||
      e.key === 'ArrowLeft' || 
      e.key === 'ArrowRight' ||
      e.key === 'Home' ||
      e.key === 'End' ||
      (e.key >= '0' && e.key <= '9')
    ) {
      // Let it happen
      return;
    }
    e.preventDefault();
  };

  // Handle increase button
  const handleIncreaseClick = () => {
    const currentValue = parseInt(inputValue || '0');
    const newValue = Math.min(currentValue + 1, max).toString();
    setInputValue(newValue);
    
    const syntheticEvent = {
      target: {
        name: name,
        value: newValue
      }
    };
    onChange(syntheticEvent);
    if (onIncrease) onIncrease();
  };

  // Handle decrease button
  const handleDecreaseClick = () => {
    const currentValue = parseInt(inputValue || '0');
    if (currentValue > min) {
      const newValue = (currentValue - 1).toString();
      setInputValue(newValue);
      
      const syntheticEvent = {
        target: {
          name: name,
          value: newValue
        }
      };
      onChange(syntheticEvent);
      if (onDecrease) onDecrease();
    }
  };

  return (
    <div style={{
      display: "flex",
      alignItems: "center",
      background: inputBackground,
      borderRadius: "8px",
      border: `1px solid ${isFocused ? accentColor : borderColor}`,
      overflow: "hidden",
      transition: "all 0.2s ease",
      minWidth: showUnitDropdown ? "240px" : "180px",
      position: "relative",
      boxShadow: isFocused ? `0 0 0 2px ${accentColor}20` : 'none'
    }}
    onMouseEnter={(e) => {
      if (!isFocused) {
        e.currentTarget.style.borderColor = accentColor;
      }
    }}
    onMouseLeave={(e) => {
      if (!isFocused) {
        e.currentTarget.style.borderColor = borderColor;
      }
    }}>
      <button
        type="button"
        onClick={handleDecreaseClick}
        style={{
          width: "36px",
          height: "40px",
          border: "none",
          background: "transparent",
          color: textColor,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          fontSize: "20px",
          fontWeight: "bold",
          transition: "all 0.2s ease",
          borderRight: `1px solid ${isFocused ? accentColor : borderColor}`,
          flexShrink: 0,
          opacity: parseInt(inputValue || '0') <= min ? 0.5 : 1,
          pointerEvents: parseInt(inputValue || '0') <= min ? 'none' : 'auto'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = isDark ? "#2a2342" : "#f0f4f8";
          e.currentTarget.style.color = accentColor;
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = "transparent";
          e.currentTarget.style.color = textColor;
        }}
      >
        <span style={{ marginTop: "-2px" }}>-</span>
      </button>

      <div style={{ 
        position: 'relative',
        flex: 1,
        height: '40px',
        display: 'flex',
        alignItems: 'center'
      }}>
        <input
          type="text"
          inputMode="numeric"
          name={name}
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={placeholder}
          maxLength={maxLength}
          style={{
            width: '100%',
            height: '100%',
            padding: "0 8px",
            textAlign: "center",
            background: "transparent",
            color: textColor,
            border: "none",
            fontSize: "0.95rem",
            fontWeight: 600,
            outline: "none",
            caretColor: accentColor,
            lineHeight: 'normal',
            WebkitAppearance: 'none',
            MozAppearance: 'textfield'
          }}
        />
        {/* Cursor indicator for debugging */}
        {isFocused && (
          <div style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: '2px',
            background: accentColor,
            opacity: 0.5
          }} />
        )}
      </div>

      <button
        type="button"
        onClick={handleIncreaseClick}
        style={{
          width: "36px",
          height: "40px",
          border: "none",
          background: "transparent",
          color: textColor,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          fontSize: "20px",
          fontWeight: "bold",
          transition: "all 0.2s ease",
          borderLeft: `1px solid ${isFocused ? accentColor : borderColor}`,
          flexShrink: 0,
          opacity: parseInt(inputValue || '0') >= max ? 0.5 : 1,
          pointerEvents: parseInt(inputValue || '0') >= max ? 'none' : 'auto'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = isDark ? "#2a2342" : "#f0f4f8";
          e.currentTarget.style.color = accentColor;
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = "transparent";
          e.currentTarget.style.color = textColor;
        }}
      >
        <span style={{ marginTop: "-2px" }}>+</span>
      </button>

      {showUnitDropdown ? (
        <Form.Select
          value={unit}
          onChange={onUnitChange}
          style={{
            width: "120px",
            height: "40px",
            padding: "0 8px",
            background: "transparent",
            color: textColor,
            border: "none",
            borderLeft: `1px solid ${isFocused ? accentColor : borderColor}`,
            fontSize: "0.85rem",
            fontWeight: 500,
            cursor: "pointer",
            outline: "none",
            flexShrink: 0
          }}
        >
          <option value="days">Days</option>
          <option value="percentage">Percentage</option>
        </Form.Select>
      ) : (
        <span style={{
          color: mutedTextColor,
          fontSize: "0.85rem",
          padding: "0 10px",
          display: "flex",
          alignItems: "center",
          height: "40px",
          fontWeight: 500,
          borderLeft: `1px solid ${isFocused ? accentColor : borderColor}`,
          minWidth: "45px",
          flexShrink: 0
        }}>
          days
        </span>
      )}
    </div>
  );
};

  // Component for combined rules input with dropdown
// Component for combined rules input with dropdown - Enhanced version
// Component for combined rules input with dropdown - Fixed cursor
const CombinedInputWithDropdown = ({ 
  value, 
  unit,
  onValueChange,
  onUnitChange,
  onIncrease,
  onDecrease,
  label,
  hasError = false,
  maxLength = 3
}) => {
  const [inputValue, setInputValue] = useState(value);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    setInputValue(value);
  }, [value]);

  const handleInputChange = (e) => {
    let newValue = e.target.value;
    
    if (newValue === '') {
      setInputValue('');
      return;
    }
    
    if (!/^\d*$/.test(newValue)) {
      return;
    }
    
    if (newValue.length > maxLength) {
      newValue = newValue.slice(0, maxLength);
    }
    
    setInputValue(newValue);
  };

  const handleBlur = () => {
    setIsFocused(false);
    
    let finalValue = inputValue;
    if (finalValue === '') {
      finalValue = '0';
    }
    
    let numValue = parseInt(finalValue) || 0;
    if (numValue > 999) {
      numValue = 999;
    }
    
    finalValue = numValue.toString();
    setInputValue(finalValue);
    onValueChange(finalValue);
  };

  const handleFocus = () => {
    setIsFocused(true);
  };

  const handleKeyDown = (e) => {
    if (
      e.key === 'Backspace' || 
      e.key === 'Delete' || 
      e.key === 'Tab' || 
      e.key === 'Escape' || 
      e.key === 'Enter' ||
      e.key === 'ArrowLeft' || 
      e.key === 'ArrowRight' ||
      e.key === 'Home' ||
      e.key === 'End' ||
      (e.key >= '0' && e.key <= '9')
    ) {
      return;
    }
    e.preventDefault();
  };

  const handleIncreaseClick = () => {
    const currentValue = parseInt(inputValue || '0');
    if (currentValue < 999) {
      const newValue = (currentValue + 1).toString();
      setInputValue(newValue);
      onValueChange(newValue);
      if (onIncrease) onIncrease();
    }
  };

  const handleDecreaseClick = () => {
    const currentValue = parseInt(inputValue || '0');
    if (currentValue > 0) {
      const newValue = (currentValue - 1).toString();
      setInputValue(newValue);
      onValueChange(newValue);
      if (onDecrease) onDecrease();
    }
  };

  return (
    <div style={{ flex: 1, maxWidth: "280px" }}>
      <label style={{ 
        color: mutedTextColor, 
        fontSize: "0.85rem",
        fontWeight: 500,
        display: "block",
        marginBottom: "8px"
      }}>
        {label} <span style={{ color: "#ef4444" }}>*</span>
      </label>
      <div style={{ 
        display: "flex", 
        alignItems: "center",
        background: inputBackground,
        borderRadius: "8px",
        border: `1px solid ${hasError ? "#ef4444" : isFocused ? accentColor : borderColor}`,
        overflow: "hidden",
        transition: "all 0.2s ease",
        width: "fit-content",
        boxShadow: isFocused ? `0 0 0 2px ${accentColor}20` : 'none'
      }}
      onMouseEnter={(e) => {
        if (!hasError && !isFocused) {
          e.currentTarget.style.borderColor = accentColor;
        }
      }}
      onMouseLeave={(e) => {
        if (!hasError && !isFocused) {
          e.currentTarget.style.borderColor = borderColor;
        }
      }}>
        <button
          type="button"
          onClick={handleDecreaseClick}
          style={{
            width: "32px",
            height: "40px",
            border: "none",
            background: "transparent",
            color: textColor,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            fontSize: "20px",
            fontWeight: "bold",
            transition: "all 0.2s ease",
            borderRight: `1px solid ${hasError ? "#ef4444" : isFocused ? accentColor : borderColor}`,
            flexShrink: 0,
            opacity: parseInt(inputValue || '0') <= 0 ? 0.5 : 1,
            pointerEvents: parseInt(inputValue || '0') <= 0 ? 'none' : 'auto'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = isDark ? "#2a2342" : "#f0f4f8";
            e.currentTarget.style.color = accentColor;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.color = textColor;
          }}
        >
          <span style={{ marginTop: "-2px" }}>-</span>
        </button>
        
        <div style={{ 
          position: 'relative',
          width: '50px',
          height: '40px',
          display: 'flex',
          alignItems: 'center'
        }}>
          <input
            type="text"
            inputMode="numeric"
            value={inputValue}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onFocus={handleFocus}
            onBlur={handleBlur}
            maxLength={maxLength}
            style={{
              width: '100%',
              height: '100%',
              padding: "0 4px",
              textAlign: "center",
              background: "transparent",
              color: textColor,
              border: "none",
              fontSize: "0.95rem",
              fontWeight: 600,
              outline: "none",
              caretColor: accentColor,
              lineHeight: 'normal',
              WebkitAppearance: 'none',
              MozAppearance: 'textfield'
            }}
          />
          {isFocused && (
            <div style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: '2px',
              background: accentColor,
              opacity: 0.5
            }} />
          )}
        </div>
        
        <button
          type="button"
          onClick={handleIncreaseClick}
          style={{
            width: "32px",
            height: "40px",
            border: "none",
            background: "transparent",
            color: textColor,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            fontSize: "20px",
            fontWeight: "bold",
            transition: "all 0.2s ease",
            borderLeft: `1px solid ${hasError ? "#ef4444" : isFocused ? accentColor : borderColor}`,
            flexShrink: 0,
            opacity: parseInt(inputValue || '0') >= 999 ? 0.5 : 1,
            pointerEvents: parseInt(inputValue || '0') >= 999 ? 'none' : 'auto'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = isDark ? "#2a2342" : "#f0f4f8";
            e.currentTarget.style.color = accentColor;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.color = textColor;
          }}
        >
          <span style={{ marginTop: "-2px" }}>+</span>
        </button>
        
        <Form.Select
          value={unit}
          onChange={(e) => onUnitChange(e.target.value)}
          style={{
            width: "110px",
            height: "40px",
            padding: "0 8px",
            background: "transparent",
            color: textColor,
            border: "none",
            borderLeft: `1px solid ${hasError ? "#ef4444" : isFocused ? accentColor : borderColor}`,
            fontSize: "0.85rem",
            fontWeight: 500,
            cursor: "pointer",
            outline: "none",
            flexShrink: 0
          }}
        >
          <option value="days">Days</option>
          <option value="percentage">Percentage</option>
        </Form.Select>
      </div>
      {hasError && (
        <div style={{
          color: "#ef4444",
          fontSize: "0.75rem",
          marginTop: "4px",
          fontWeight: 500
        }}>
          This field is required
        </div>
      )}
    </div>
  );
};

  // Get leave period text
  const getLeavePeriodText = () => {
    return leaveData.leavePeriod === "1" ? "year" : "month";
  };

  return (
    <Widgets
      icon={
        <WidgetsIcon
          icon={
            <Link to="/leave-module" className="icon-color">
              <ArrowBackIcon />
            </Link>
          }
          title="Leave Settings"
        />
      }
      body={
        <div style={{
          padding: "24px",
          maxWidth: "1400px",
          margin: "0 auto",
          backgroundColor: backgroundColor,
          minHeight: "100vh"
        }}>
          {/* Header Controls */}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "16px",
              padding: "20px 24px",
              background: headerBackground,
              borderRadius: "16px",
              marginBottom: "32px",
              border: `1px solid ${borderColor}`,
              boxShadow: isDark
                ? "0 4px 20px rgba(0,0,0,0.4)"
                : "0 4px 20px rgba(0,0,0,0.06)",
            }}
          >
            {/* Period From and To */}
            <div style={{ display: "flex", alignItems: "center", gap: "12px", color: textColor }}>
              <span style={{ fontWeight: 500 }}>Period From</span>
              <Form.Select
                value={carryforward.periodFrom}
                name="periodFrom"
                onChange={handlePeriodChange}
                style={{
                  width: "150px",
                  padding: "10px 14px",
                  border: `1px solid ${borderColor}`,
                  borderRadius: "10px",
                  backgroundColor: selectBackground,
                  color: textColor,
                  fontWeight: 500,
                  cursor: "pointer"
                }}
              >
                <option value="">Select start</option>
                {Array.from({ length: 12 }, (_, i) => i + 1).map((month) => (
                  <option key={month} value={month}>
                    {new Date(2000, month - 1).toLocaleString('default', { month: 'long' })}
                  </option>
                ))}
              </Form.Select>

              <span style={{ fontWeight: 500 }}>To</span>
              <Form.Select
                value={carryforward.periodTo}
                name="periodTo"
                onChange={handlePeriodChange}
                style={{
                  width: "150px",
                  padding: "10px 14px",
                  border: `1px solid ${borderColor}`,
                  borderRadius: "10px",
                  backgroundColor: selectBackground,
                  color: textColor,
                  fontWeight: 500,
                  cursor: "pointer"
                }}
              >
                <option value="">Select end</option>
                {Array.from({ length: 12 }, (_, i) => i + 1).map((month) => (
                  <option key={month} value={month}>
                    {new Date(2000, month - 1).toLocaleString('default', { month: 'long' })}
                  </option>
                ))}
              </Form.Select>
            </div>

            {/* Leave Period */}
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span style={{ color: textColor, fontWeight: 500 }}>Leave Period</span>
              <Form.Select
                value={leaveData.leavePeriod}
                name="leavePeriod"
                onChange={handleChange}
                style={{
                  width: "130px",
                  padding: "10px 14px",
                  border: `1px solid ${borderColor}`,
                  borderRadius: "10px",
                  backgroundColor: selectBackground,
                  color: textColor,
                  fontWeight: 500,
                  cursor: "pointer"
                }}
              >
                <option value="1">Yearly</option>
                <option value="2">Monthly</option>
              </Form.Select>
            </div>

            {/* Buttons */}
            <div style={{ marginLeft: "auto", display: "flex", gap: "12px" }}>
              <ButtonCom
                type="button"
                class_name="universal-btn"
                text="Save Settings"
                url_or_onclick={handleUpdate}
                icon={<PiPencilSimpleLineBold />}
              />
            </div>
          </div>

          {/* Leave Types & Balances Section */}
          <div style={{ marginBottom: "40px" }}>
            <h3 style={{
              color: textColor,
              marginBottom: "24px",
              fontWeight: 700,
              fontSize: "1.5rem"
            }}>
              Leave Types & Balances
            </h3>

            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
              gap: "20px"
            }}>
              {/* Existing Leave Cards */}
             {leaveList.map((row, idx) => (
  <div
    key={row.leaveId || idx}
    style={{
      background: cardBackground,
      borderRadius: "14px",
      padding: "18px",
      border: `1px solid ${borderColor}`,
      boxShadow: isDark
        ? "0 6px 20px rgba(0,0,0,0.5)"
        : "0 6px 20px rgba(0,0,0,0.08)",
      transition: "all 0.3s ease",
      position: "relative"
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.transform = "translateY(-6px)";
      e.currentTarget.style.boxShadow = isDark
        ? "0 16px 40px rgba(139,92,246,0.3)"
        : "0 16px 40px rgba(124,58,237,0.15)";
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.transform = "translateY(0)";
      e.currentTarget.style.boxShadow = isDark
        ? "0 8px 24px rgba(0,0,0,0.5)"
        : "0 8px 24px rgba(0,0,0,0.08)";
    }}
  >
    {/* Delete Icon */}
    <div
      onClick={() => handleDelete(row.leaveId)}
      style={{
        position: "absolute",
        top: "12px",
        right: "12px",
        width: "32px",
        height: "32px",
        borderRadius: "8px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        transition: "all 0.2s ease",
        background: isDark ? "rgba(239, 68, 68, 0.1)" : "rgba(239,68,68,0.05)",
        zIndex: 10
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = "rgba(239,68,68,0.2)";
        e.currentTarget.style.transform = "scale(1.1)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = isDark ? "rgba(239,68,68,0.1)" : "rgba(239,68,68,0.05)";
        e.currentTarget.style.transform = "scale(1)";
      }}
    >
      <MdDelete style={{ color: "#ef4444", fontSize: "18px" }} />
    </div>

    {/* Leave Type Name - Inline Editable */}
    {editingLeaveId === row.leaveId ? (
      <input
        type="text"
        value={editingLeaveName}
        onChange={handleLeaveNameChange}
        onBlur={() => handleLeaveNameBlur(idx, row.leaveId)}
        onKeyPress={(e) => handleLeaveNameKeyPress(e, idx, row.leaveId)}
        autoFocus
        style={{
          margin: 0,
          marginBottom: "6px",
          color: lightTextColor,
          fontWeight: 700,
          fontSize: "1.1rem",
          background: "transparent",
          border: `2px solid ${accentColor}`,
          borderRadius: "6px",
          padding: "3px 6px",
          outline: "none",
          width: "calc(100% - 45px)",
          display: "block"
        }}
      />
    ) : (
      <h5
        onClick={() => handleLeaveNameClick(row)}
        style={{
          margin: 0,
          marginBottom: "6px",
          color: lightTextColor,
          fontWeight: 700,
          fontSize: "1.1rem",
          cursor: "pointer",
          transition: "all 0.2s ease",
          display: "inline-block",
          position: "relative",
          padding: "3px 6px",
          borderRadius: "6px"
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = isDark ? "rgba(139, 92, 246, 0.1)" : "rgba(124, 58, 237, 0.05)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = "transparent";
        }}
      >
        {row.leaveName}
      </h5>
    )}

    {/* Leave Count Display */}
    <div style={{
      display: "flex",
      alignItems: "baseline",
      gap: "6px",
      marginBottom: "18px"
    }}>
      <span style={{
        fontSize: "2.5rem",
        fontWeight: 800,
        color: accentColor,
        lineHeight: 1
      }}>
        {row.leaveBalance || "0"}
      </span>
      <span style={{
        fontSize: "0.95rem",
        color: mutedTextColor,
        fontWeight: 500
      }}>
        leaves / {getLeavePeriodText()}
      </span>
    </div>

    {/* Adjust Balance Controls */}
    <div style={{
      borderTop: `1px solid ${borderColor}`,
      paddingTop: "12px"
    }}>
      <span style={{
        color: mutedTextColor,
        fontSize: "0.8rem",
        fontWeight: 500,
        display: "block",
        marginBottom: "6px"
      }}>
        No.of Balance
      </span>

      <InputWithButtons
        value={row.leaveBalance || "0"}
        onChange={(e) => handelArrayChange(e, idx)}
        name="leaveBalance"
        min="0"
        onIncrease={() => handleListIncrease(idx)}
        onDecrease={() => handleListDecrease(idx)}
      />
    </div>
  </div>
))}

              {/* Add New Leave Type Card */}
              <div
                onClick={handleClickOpen}
                style={{
                  background: addCardBackground,
                  borderRadius: "14px",
                  padding: "18px",
                  border: `2px dashed ${addCardBorder}`,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  minHeight: "220px",
                  cursor: "pointer",
                  transition: "all 0.3s ease"
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-6px)";
                  e.currentTarget.style.borderColor = accentColor;
                  e.currentTarget.style.background = isDark
                    ? "rgba(139, 92, 246, 0.15)"
                    : "rgba(124, 58, 237, 0.1)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.borderColor = addCardBorder;
                  e.currentTarget.style.background = addCardBackground;
                }}
              >
                <div style={{
                  width: "60px",
                  height: "60px",
                  borderRadius: "50%",
                  background: isDark ? "rgba(139, 92, 246, 0.2)" : "rgba(124, 58, 237, 0.1)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: "12px"
                }}>
                  <AddIcon style={{
                    fontSize: "32px",
                    color: accentColor
                  }} />
                </div>

                <h5 style={{
                  color: accentColor,
                  fontWeight: 700,
                  fontSize: "1.1rem",
                  marginBottom: "6px"
                }}>
                  Add Leave Type
                </h5>

                <p style={{
                  color: mutedTextColor,
                  fontSize: "0.85rem",
                  textAlign: "center",
                  margin: 0
                }}>
                  Click to create a new leave category
                </p>
              </div>
            </div>
          </div>

          {/* Advanced Leave Rules Section */}
          {/* Advanced Leave Rules Section */}
          <div style={{
            background: cardBackground,
            borderRadius: "16px",
            padding: "28px",
            border: `1px solid ${sectionBorderColor}`,
            marginBottom: "40px",
            boxShadow: isDark
              ? "0 8px 24px rgba(0,0,0,0.5)"
              : "0 8px 24px rgba(0,0,0,0.08)"
          }}>
            <h3 style={{
              color: textColor,
              marginBottom: "28px",
              fontWeight: 700,
              fontSize: "1.5rem"
            }}>
              Advanced Leave Rules
            </h3>

            {/* Individual Rules Section */}
            <div style={{ marginBottom: "32px" }}>
              <h4 style={{
                color: textColor,
                marginBottom: "20px",
                fontWeight: 600,
                fontSize: "1.1rem"
              }}>
              
              </h4>

              {/* Carryforward Section */}
              <div style={{ marginBottom: "24px" }}>
                <div style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "20px",
                  padding: "16px 20px",
                  background: innerBackground,
                  borderRadius: "12px",
                  border: `1px solid ${borderColor}`
                }}>
                  <div>
                    <span style={{
                      fontSize: "1.15rem",
                      color: textColor,
                      fontWeight: 600,
                      display: "block",
                      marginBottom: "4px"
                    }}>
                      Allow Leave Carryforward
                    </span>
                    <span style={{
                      fontSize: "0.85rem",
                      color: mutedTextColor
                    }}>
                      Enable employees to carry forward unused leaves
                    </span>
                  </div>
                  <Switch
                    checked={carryforwardChecked}
                    onChange={handleToggleCarryforward}
                    sx={{
                      '& .MuiSwitch-switchBase.Mui-checked': {
                        color: accentColor,
                      },
                      '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                        backgroundColor: accentColor,
                      },
                    }}
                  />
                </div>

                {carryforwardChecked && (
                  <div style={{
                    background: innerBackground,
                    padding: "24px",
                    borderRadius: "12px",
                    border: `1px solid ${switchBorderColor}`,
                    marginLeft: "20px"
                  }}>
                    <div style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "20px",
                      padding: "12px 16px",
                      background: cardBackground,
                      borderRadius: "10px"
                    }}>
                      <span style={{ color: lightTextColor, fontWeight: 500 }}>
                        Carry forward all unused leaves
                      </span>
                      <Switch
                        checked={allCarryforwardChecked}
                        onChange={handleToggleAllCarryforward}
                        size="small"
                        sx={{
                          '& .MuiSwitch-switchBase.Mui-checked': {
                            color: accentColor,
                          },
                          '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                            backgroundColor: accentColor,
                          },
                        }}
                      />
                    </div>

                    <div style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "12px",
                      color: lightTextColor,
                      padding: "12px 16px",
                      background: cardBackground,
                      borderRadius: "10px"
                    }}>
                      <span style={{ fontWeight: 500 }}>Maximum carry-forward limit:</span>

                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <InputWithButtons
                          value={carryforward.allowMaxLeaveCarryForward || ""}
                          onChange={handleLeaveChanges}
                          name="allowMaxLeaveCarryForward"
                          placeholder="Unlimited"
                          min="0"
                          onIncrease={() => handleIncrease(
                            "allowMaxLeaveCarryForward",
                            carryforward.allowMaxLeaveCarryForward
                          )}
                          onDecrease={() => handleDecrease(
                            "allowMaxLeaveCarryForward",
                            carryforward.allowMaxLeaveCarryForward
                          )}
                          showUnitDropdown={true}
                          unit={carryforwardUnit}
                          onUnitChange={(e) => setCarryforwardUnit(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Encashment Section */}
              <div>
                <div style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "20px",
                  padding: "16px 20px",
                  background: innerBackground,
                  borderRadius: "12px",
                  border: `1px solid ${borderColor}`
                }}>
                  <div>
                    <span style={{
                      fontSize: "1.15rem",
                      color: textColor,
                      fontWeight: 600,
                      display: "block",
                      marginBottom: "4px"
                    }}>
                      Allow Leave Encashment
                    </span>
                    <span style={{
                      fontSize: "0.85rem",
                      color: mutedTextColor
                    }}>
                      Enable employees to encash unused paid leaves
                    </span>
                  </div>
                  <Switch
                    checked={encashmentChecked}
                    onChange={handleToggleEncashment}
                    sx={{
                      '& .MuiSwitch-switchBase.Mui-checked': {
                        color: accentColor,
                      },
                      '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                        backgroundColor: accentColor,
                      },
                    }}
                  />
                </div>

                {encashmentChecked && (
                  <div style={{
                    background: innerBackground,
                    padding: "24px",
                    borderRadius: "12px",
                    border: `1px solid ${switchBorderColor}`,
                    marginLeft: "20px"
                  }}>
                    <div style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "20px",
                      padding: "12px 16px",
                      background: cardBackground,
                      borderRadius: "10px"
                    }}>
                      <span style={{ color: lightTextColor, fontWeight: 500 }}>
                        Encash all unused paid leaves
                      </span>
                      <Switch
                        checked={allEncashmentChecked}
                        onChange={handleToggleAllEncashment}
                        size="small"
                        sx={{
                          '& .MuiSwitch-switchBase.Mui-checked': {
                            color: accentColor,
                          },
                          '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                            backgroundColor: accentColor,
                          },
                        }}
                      />
                    </div>

                    <div style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "12px",
                      color: lightTextColor,
                      padding: "12px 16px",
                      background: cardBackground,
                      borderRadius: "10px"
                    }}>
                      <span style={{ fontWeight: 500 }}>Maximum encashment limit:</span>

                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <InputWithButtons
                          value={carryforward.allowMaxLeaveEncashment || ""}
                          onChange={handleLeaveChanges}
                          name="allowMaxLeaveEncashment"
                          placeholder="Unlimited"
                          min="0"
                          onIncrease={() => handleIncrease(
                            "allowMaxLeaveEncashment",
                            carryforward.allowMaxLeaveEncashment
                          )}
                          onDecrease={() => handleDecrease(
                            "allowMaxLeaveEncashment",
                            carryforward.allowMaxLeaveEncashment
                          )}
                          showUnitDropdown={true}
                          unit={encashmentUnit}
                          onUnitChange={(e) => setEncashmentUnit(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* OR Separator */}
<div style={{
  display: "flex",
  alignItems: "center",
  margin: "32px 0",
  position: "relative"
}}>
  <div style={{
    flex: 1,
    height: "1px",
    background: borderColor
  }}></div>
  <div style={{
    margin: "0 20px",
    padding: "8px 20px",
    background: isDark ? "#2a2342" : "#f0f4f8",
    borderRadius: "20px",
    border: `1px solid ${borderColor}`
  }}>
    <span style={{
      color: mutedTextColor,
      fontWeight: 600,
      fontSize: "0.9rem"
    }}>
      OR
    </span>
  </div>
  <div style={{
    flex: 1,
    height: "1px",
    background: borderColor
  }}></div>
</div>

            {/* Combined Rules Section */}
            <div>
              <h4 style={{
                color: textColor,
                marginBottom: "20px",
                fontWeight: 600,
                fontSize: "1.1rem"
              }}>
                Combined Rules
              </h4>

              <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "20px",
                padding: "16px 20px",
                background: innerBackground,
                borderRadius: "12px",
                border: `1px solid ${borderColor}`
              }}>
                <div>
                  <span style={{
                    fontSize: "1.15rem",
                    color: textColor,
                    fontWeight: 600,
                    display: "block",
                    marginBottom: "4px"
                  }}>
                    Combined Policy
                  </span>
                  <span style={{
                    fontSize: "0.85rem",
                    color: mutedTextColor
                  }}>
                    Design a combined policy for leave carryforward and encashment
                  </span>
                </div>
                <Switch
                  checked={combinedRulesChecked}
                  onChange={handleToggleCombinedRules}
                  sx={{
                    '& .MuiSwitch-switchBase.Mui-checked': {
                      color: accentColor,
                    },
                    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                      backgroundColor: accentColor,
                    },
                  }}
                />
              </div>

              {combinedRulesChecked && (
                <div style={{
                  background: innerBackground,
                  padding: "24px",
                  borderRadius: "12px",
                  border: `1px solid ${switchBorderColor}`,
                  marginLeft: "20px"
                }}>
                  <div style={{
                    display: "flex",
                    gap: "20px",
                    flexWrap: "wrap"
                  }}>
                    <CombinedInputWithDropdown
                      label="Leave Carryforward"
                      value={combinedRules.carryforwardValue}
                      unit={combinedRules.carryforwardUnit}
                      onValueChange={(val) => handleCombinedRulesChange('carryforwardValue', val)}
                      onUnitChange={(unit) => handleCombinedRulesChange('carryforwardUnit', unit)}
                      onIncrease={() => handleCombinedIncrease('carryforwardValue')}
                      onDecrease={() => handleCombinedDecrease('carryforwardValue')}
                    />

                    <CombinedInputWithDropdown
                      label="Leave Encashment"
                      value={combinedRules.encashmentValue}
                      unit={combinedRules.encashmentUnit}
                      onValueChange={(val) => handleCombinedRulesChange('encashmentValue', val)}
                      onUnitChange={(unit) => handleCombinedRulesChange('encashmentUnit', unit)}
                      onIncrease={() => handleCombinedIncrease('encashmentValue')}
                      onDecrease={() => handleCombinedDecrease('encashmentValue')}
                    />
                  </div>

                  <div style={{
                    marginTop: "20px",
                    padding: "12px 16px",
                    background: cardBackground,
                    borderRadius: "10px",
                    border: `1px dashed ${borderColor}`
                  }}>
                    <p style={{
                      margin: 0,
                      fontSize: "0.85rem",
                      color: mutedTextColor,
                      fontStyle: "italic"
                    }}>
                      <strong>Note:</strong> When Combined Policy is enabled, individual carryforward and encashment rules will be disabled.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Delete Confirmation Modal */}
          <Modal show={show} onHide={handleModalClose} backdrop="static" centered>
            <Modal.Header
              closeButton
              style={{
                backgroundColor: cardBackground,
                borderBottom: `1px solid ${borderColor}`,
                color: textColor
              }}
            >
              <Modal.Title style={{ fontWeight: 700 }}>Delete Leave Type</Modal.Title>
            </Modal.Header>
            <Modal.Body style={{
              backgroundColor: cardBackground,
              color: textColor,
              padding: "24px"
            }}>
              Are you sure you want to delete this leave type? This action cannot be undone.
            </Modal.Body>
            <Modal.Footer style={{
              backgroundColor: cardBackground,
              borderTop: `1px solid ${borderColor}`
            }}>
              <Button
                style={{
                  backgroundColor: isDark ? "#2a2342" : "#e2e8f0",
                  color: isDark ? "#fff" : "#1a202c",
                  marginRight: "8px",
                  padding: "10px 20px",
                  borderRadius: "10px",
                  border: "none",
                  fontWeight: 600
                }}
                onClick={handleModalClose}
              >
                Cancel
              </Button>
              <Button
                style={{
                  backgroundColor: "#ef4444",
                  color: "#fff",
                  padding: "10px 20px",
                  borderRadius: "10px",
                  border: "none",
                  fontWeight: 600
                }}
                onClick={handleDeleteSubmit}
              >
                Delete
              </Button>
            </Modal.Footer>
          </Modal>

          {/* Add/Edit Leave Modal */}
          <Dialog fullWidth={true} maxWidth={"sm"} open={open} onClose={handleClose}>
            <DialogTitle className="dialog-title" style={{
              backgroundColor: cardBackground,
              color: textColor,
              borderBottom: `1px solid ${borderColor}`
            }}>
              <div className="dialog-title-icon">
                <span className="close-icon" onClick={handleClose} style={{ color: textColor }}>
                  ✕
                </span>
                <span className="title" style={{ color: textColor, fontWeight: 700 }}>
                  {isEdit ? "Edit Leave Type" : "Add New Leave Type"}
                </span>
              </div>
              <button className="universal-btn" onClick={preSubmit}>
                {isEdit ? "Update Leave" : "Add Leave"}
              </button>
            </DialogTitle>

            <div style={{
              overflow: "auto",
              backgroundColor: cardBackground
            }}>
              <Form
                noValidate
                validated={validated}
                onSubmit={isEdit ? handleEditSubmit : handleSubmit}
              >
                <DialogContent style={{ backgroundColor: cardBackground, padding: "24px" }}>
                  <Row>
                    <Col sm="12">
                      <Form.Group className="mb-3">
                        <Form.Label style={{ color: textColor, fontWeight: 600 }}>
                          Leave Name <span style={{ color: "#ef4444" }}> *</span>
                        </Form.Label>
                        <Form.Control
                          type="text"
                          name="leaveName"
                          value={leaveData.leaveName}
                          placeholder="Enter Leave Name"
                          className="universal-input-one"
                          onChange={handleChange}
                          required
                          style={{
                            backgroundColor: inputBackground,
                            color: textColor,
                            borderColor: borderColor,
                            padding: "12px 16px",
                            borderRadius: "10px",
                            border: `2px solid ${borderColor}`,
                            outline: "none"
                          }}
                          onFocus={(e) => e.target.style.borderColor = accentColor}
                          onBlur={(e) => e.target.style.borderColor = borderColor}
                        />
                        <Form.Control.Feedback type={"invalid"}>
                          Please provide valid leave name.
                        </Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                    <Col sm="12">
                      <Form.Group className="mb-3">
                        <Form.Label style={{ color: textColor, fontWeight: 600 }}>
                          Leave Balance
                          <span style={{ color: "#ef4444" }}> *</span>
                        </Form.Label>
                        <Form.Control
                          type="number"
                          name="leaveBalance"
                          value={leaveData.leaveBalance}
                          placeholder="Enter Balance"
                          className="universal-input-one"
                          onChange={handleChange}
                          required
                          style={{
                            backgroundColor: inputBackground,
                            color: textColor,
                            borderColor: borderColor,
                            padding: "12px 16px",
                            borderRadius: "10px",
                            border: `2px solid ${borderColor}`,
                            outline: "none"
                          }}
                          onFocus={(e) => e.target.style.borderColor = accentColor}
                          onBlur={(e) => e.target.style.borderColor = borderColor}
                        />
                        <Form.Control.Feedback type={"invalid"}>
                          Please provide valid value.
                        </Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                  </Row>
                </DialogContent>
                <DialogActions style={{ backgroundColor: cardBackground, padding: "16px 24px" }}>
                  <Button
                    variant="contained"
                    color="info"
                    type="submit"
                    style={{
                      display: "none",
                    }}
                    id="newLeaveId"
                  >
                    Save &nbsp;
                    {state.commonLoading && (
                      <Spinner animation="border" variant="light" size="sm" />
                    )}
                  </Button>
                </DialogActions>
              </Form>
            </div>
          </Dialog>
        </div>
      }
    />
  );
};

export default LeaveSettings;