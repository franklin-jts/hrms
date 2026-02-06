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

  // Handle toggle for carryforward
  const handleToggleCarryforward = (event) => {
    const isChecked = event.target.checked;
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

  // Handle toggle for encashment
  const handleToggleEncashment = (event) => {
    const isChecked = event.target.checked;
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

  // Handle changes in carryforward fields
  const handleLeaveChanges = (event) => {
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
      let arr = state.commonGetData?.leaves?.filter(
        (v) => v.leaveName == "Casual Leave"
      );
      
      if (arr && arr.length > 0) {
        setCarryforward(prev => ({
          ...prev,
          leaveId: arr[0].leaveId,
          leaveName: arr[0].leaveName,
          periodFrom: state.commonGetData.periodFrom,
          periodTo: state.commonGetData.periodTo,
          leaveCarryforward: arr[0].leave_carryforward || "0",
          allLeaveCarryForward: arr[0].all_leave_carryforward || "0",
          allowMaxLeaveCarryForward: arr[0].allow_max_leave_carryforward || "",
          leaveEncashment: arr[0].leave_encashment || "0",
          allLeaveEncashment: arr[0].all_leave_encashment || "0",
          allowMaxLeaveEncashment: arr[0].allow_max_leave_encashment || "",
        }));

        setCarryforwardChecked(arr[0].leave_carryforward == "1");
        setAllCarryforwardChecked(arr[0].all_leave_carryforward == "1");
        setEncashmentChecked(arr[0].leave_encashment == "1");
        setAllEncashmentChecked(arr[0].all_leave_encashment == "1");
      }

      setLeaveData(prev => ({
        ...prev,
        leavePeriod: state.commonGetData?.leavePeriod,
      }));

      setLeaveList(state.commonGetData.leaves || []);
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
    } else {
      const newArr = [...leaveList];
      newArr.push({
        leaveId: "",
        leaveName: leaveData.leaveName,
        leaveBalance: leaveData.leaveBalance,
      });
      const d = {
        path: insertPath,
        data: {
          moduleId: params.id,
          leavePeriod: leaveData.leavePeriod,
          leaveModule: newArr,
        },
      };

      dispatch(commonSaveData(d));
    }
  };

  useEffect(() => {
    if (state.commonSuccess) {
      // Use customToast instead of react-toastify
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
    setLeaveData(prev => ({
      ...prev,
      leaveId: row.leaveId,
      leaveName: row.leaveName,
      leaveBalance: row.leaveBalance,
      leavePeriod: row.leavePeriod,
    }));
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
    const d = {
      path: insertPath,
      data: {
        moduleId: params.id,
        leavePeriod: leaveData.leavePeriod,
        leaveModule: leaveList,
      },
    };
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
      // Use customToast instead of react-toastify
       Toast.error(state.commonMessage || "Operation failed");
      dispatch(initCommonState());
    }
  }, [state.commonError]);

  const handleUpdate = () => {
    const d = {
      path: insertPath,
      data: {
        moduleId: params.id,
        leavePeriod: leaveData.leavePeriod,
        leaveModule: leaveList,
      },
    };
    localStorage.setItem("carryforward", JSON.stringify(carryforward));
    dispatch(commonSaveData(d));
  };

  const preSubmit = () => {
    let elem = document.querySelector("#newLeaveId");
    if (elem) {
      elem.click();
    }
  };

  // Enhanced theme colors
  const backgroundColor = isDark ? "#0a0514" : "#f5f7fa";
  const cardBackground = isDark ? "#1a1429" : "#ffffff";
  const textColor = isDark ? "#ffffff" : "#1a202c";
  const lightTextColor = isDark ? "#e0e0ff" : "#2d3748";
  const borderColor = isDark ? "#2a2342" : "#e2e8f0";
  const inputBackground = isDark ? "#0f0b1a" : "#ffffff";
  const headerBackground = isDark ? "#1a1429" : "#ffffff";
  const mutedTextColor = isDark ? "#9ca3af" : "#718096";
  const sectionBorderColor = isDark ? "#2a2342" : "#e2e8f0";
  const innerBackground = isDark ? "#0f0b1a" : "#f7fafc";
  const switchBorderColor = isDark ? "#3d3358" : "#cbd5e0";
  const selectBackground = isDark ? "#0f0b1a" : "#ffffff";
  const accentColor = isDark ? "#8b5cf6" : "#7c3aed";
  const accentHover = isDark ? "#9d6dff" : "#6d28d9";

  // Component for input with +- buttons
  const InputWithButtons = ({ 
    value, 
    onChange, 
    name, 
    placeholder = "", 
    min = 0,
    onIncrease,
    onDecrease
  }) => {
    return (
      <div style={{ 
        display: "flex", 
        alignItems: "center",
        background: inputBackground,
        borderRadius: "10px",
        border: `1px solid ${borderColor}`,
        overflow: "hidden",
        transition: "all 0.2s ease",
        minWidth: "200px"
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = accentColor;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = borderColor;
      }}>
        {/* Decrease Button (-) */}
        <button
          onClick={onDecrease}
          style={{
            width: "40px",
            height: "40px",
            border: "none",
            background: "transparent",
            color: textColor,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            fontSize: "24px",
            fontWeight: "bold",
            transition: "all 0.2s ease",
            borderRight: `1px solid ${borderColor}`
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
        
        {/* Input Field */}
        <input
          type="number"
          min={min}
          name={name}
          value={value}
          onChange={onChange}
          style={{
            width: "60px",
            padding: "8px 12px",
            textAlign: "center",
            background: "transparent",
            color: textColor,
            border: "none",
            fontSize: "1rem",
            fontWeight: 600,
            outline: "none",
            flex: 1
          }}
          onFocus={(e) => {
            e.target.parentElement.style.borderColor = accentColor;
          }}
          onBlur={(e) => {
            e.target.parentElement.style.borderColor = borderColor;
          }}
        />
        
        {/* Days Label */}
        <span style={{ 
          color: mutedTextColor, 
          fontSize: "0.9rem",
          padding: "0 12px",
          display: "flex",
          alignItems: "center",
          height: "40px",
          fontWeight: 500,
          borderLeft: `1px solid ${borderColor}`,
          minWidth: "50px"
        }}>
          days
        </span>
        
        {/* Increase Button (+) */}
        <button
          onClick={onIncrease}
          style={{
            width: "40px",
            height: "40px",
            border: "none",
            background: "transparent",
            color: textColor,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            fontSize: "24px",
            fontWeight: "bold",
            transition: "all 0.2s ease",
            borderLeft: `1px solid ${borderColor}`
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
      </div>
    );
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
                onChange={handleLeaveChanges}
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
                onChange={handleLeaveChanges}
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

              <ButtonCom
                type="button"
                class_name="universal-btn"
                text="Add Leave Type"
                url_or_onclick={handleClickOpen}
                icon={<AddIcon />}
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
              gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", 
              gap: "24px" 
            }}>
              {leaveList.map((row, idx) => (
                <div
                  key={row.leaveId || idx}
                  style={{
                    background: cardBackground,
                    borderRadius: "16px",
                    padding: "24px",
                    border: `1px solid ${borderColor}`,
                    boxShadow: isDark 
                      ? "0 8px 24px rgba(0,0,0,0.5)" 
                      : "0 8px 24px rgba(0,0,0,0.08)",
                    transition: "all 0.3s ease",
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
                  <div style={{ 
                    display: "flex", 
                    justifyContent: "space-between", 
                    alignItems: "center",
                    marginBottom: "20px" 
                  }}>
                    <h5 style={{ 
                      margin: 0, 
                      color: lightTextColor, 
                      fontWeight: 700,
                      fontSize: "1.2rem",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px"
                    }}>
                      <span style={{
                        width: "6px",
                        height: "6px",
                        borderRadius: "50%",
                        background: accentColor,
                        display: "inline-block"
                      }}></span>
                      {row.leaveName}
                    </h5>

                    {row.leaveName !== "Casual Leave" && row.leaveName !== "Sick Leave" && (
                      <div
                        onClick={() => handleDelete(row.leaveId)}
                        style={{ 
                          width: "36px",
                          height: "36px",
                          borderRadius: "10px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          cursor: "pointer",
                          transition: "all 0.2s ease",
                          background: isDark ? "rgba(171, 68, 239, 0.1)" : "rgba(239,68,68,0.05)"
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
                        <MdDelete style={{ color: "#ef4444", fontSize: "20px" }} />
                      </div>
                    )}
                  </div>

                  {/* Leave Balance Control */}
                  <div style={{ marginBottom: "16px" }}>
                    <div style={{ 
                      display: "flex", 
                      alignItems: "center",
                      justifyContent: "space-between"
                    }}>
                      <span style={{ 
                        color: mutedTextColor, 
                        fontSize: "0.9rem",
                        fontWeight: 500
                      }}>
                        Balance
                      </span>
                      
                      {/* Use the InputWithButtons component */}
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
                </div>
              ))}
            </div>
          </div>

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

            {/* Carryforward Section */}
            <div style={{ marginBottom: "32px" }}>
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
                    
                    {/* Use InputWithButtons for carryforward limit */}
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
                    
                    {/* Use InputWithButtons for encashment limit */}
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
                      />
                    </div>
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

