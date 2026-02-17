import React from "react";
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import AddIcon from "@mui/icons-material/Add";
import { PiPencilSimpleLineBold } from "react-icons/pi";
import { PiUserCheck } from "react-icons/pi";
import { RiDeleteBinLine } from "react-icons/ri";
import { MdOutlineCalendarMonth } from "react-icons/md";
import { IoTimeOutline } from "react-icons/io5";
import { HiOutlineUserGroup } from "react-icons/hi2";
import { TbCalendarStats } from "react-icons/tb";
import { BiMoneyWithdraw } from "react-icons/bi";
import { BsArrowRepeat } from "react-icons/bs";
import Button from "react-bootstrap/Button";
import ButtonCom from "../../components/button/button";
import { ToastContainer } from "react-toastify";
import Modal from "react-bootstrap/Modal";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import { Col, Form, Row } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";

import {
  fetchBranchData,
  initBranchState,
} from "../../redux/slices/branchSlice";

import {
  fetchDepartmentData,
  initDepartState,
} from "../../redux/slices/departmentSlice.js";

import {
  commonGetData,
  commonGetDataFourth,
  commonSaveData,
  initCommonState,
} from "../../redux/slices/commonSlice";
import {
  deleteLeaveMainPath,
  getLeaveMain,
  insertLeaveMainPath,
  getStaffLeaveListPath,
  assignLeaveEmployee,
} from "../../services/config";
import Widgets from "../../components/Widgets";
import WidgetsIcon from "../../components/Widgets/icon";
import { HasPermission } from "../../services/hasPermission";
import AssignEmployee from "../../components/AssignEmployee";
import { useToast } from "../../CustomToast/ToastContext.js";

const getLeaveTypeListPath = (userId, moduleId) => `/get-leave-type-main/${userId}/${moduleId}`;

// Helper function to safely parse JSON response
const safeFetch = async (url) => {
  try {
    const response = await fetch(url, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });
    
    if (!response.ok) {
      console.warn(`API returned ${response.status} for ${url}`);
      return null;
    }
    
    const contentType = response.headers.get("content-type");
    if (!contentType || !contentType.includes("application/json")) {
      console.warn(`Non-JSON response from ${url}: ${contentType}`);
      return null;
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error(`Error fetching from ${url}:`, error);
    return null;
  }
};

// Enhanced styles with gorgeous animations
const responsiveStyles = `
  .leave-module-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: 16px;
    max-width: 1600px;
    margin: 0 auto;
  }

  @media (max-width: 1400px) {
    .leave-module-grid {
      grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
      gap: 14px;
    }
  }

  @media (max-width: 768px) {
    .leave-module-grid {
      grid-template-columns: 1fr;
      gap: 12px;
    }
  }

  .professional-card {
    position: relative;
    background: var(--card-bg);
    border-radius: 12px;
    overflow: hidden;
    cursor: pointer;
    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
    height: auto;
  }

  .professional-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 16px 32px rgba(0, 0, 0, 0.14);
  }

  .card-shimmer {
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(
      90deg,
      transparent,
      rgba(255, 255, 255, 0.1),
      transparent
    );
    transition: left 0.5s;
  }

  .professional-card:hover .card-shimmer {
    left: 100%;
  }

  .leave-type-tag {
    transition: all 0.3s ease;
  }

  .leave-type-tag:hover {
    transform: scale(1.05);
  }

  .action-button {
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    position: relative;
    overflow: hidden;
  }

  .action-button::before {
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    width: 0;
    height: 0;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.2);
    transform: translate(-50%, -50%);
    transition: width 0.4s, height 0.4s;
  }

  .action-button:hover::before {
    width: 300px;
    height: 300px;
  }

  .action-button:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
  }

  .stat-value {
    animation: countUp 0.6s ease-out;
  }

  @keyframes countUp {
    from {
      opacity: 0;
      transform: translateY(10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .leave-module-container::-webkit-scrollbar {
    width: 10px;
  }

  .leave-module-container::-webkit-scrollbar-track {
    background: transparent;
  }

  .leave-module-container::-webkit-scrollbar-thumb {
    background: rgba(139, 92, 246, 0.3);
    border-radius: 5px;
    transition: background 0.3s;
  }

  .leave-module-container::-webkit-scrollbar-thumb:hover {
    background: rgba(139, 92, 246, 0.5);
  }

  .pulse-badge {
    animation: pulse 2s infinite;
  }

  @keyframes pulse {
    0%, 100% {
      opacity: 1;
    }
    50% {
      opacity: 0.7;
    }
  }

  .slide-in {
    animation: slideIn 0.5s ease-out;
  }

  @keyframes slideIn {
    from {
      opacity: 0;
      transform: translateX(-20px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }
`;

const LeaveModule = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const user = JSON.parse(localStorage.getItem("user_data")) || {};

  const dispatch = useDispatch();
  const commonStore = useSelector((state) => state.common);
  const branchStore = useSelector((state) => state.branch);
  const departmentStore = useSelector((state) => state.department);
  const themeStore = useSelector((state) => state.theme);
  const isDark = themeStore?.theme === "dark" || !themeStore?.theme;

  const [isSave, setIsSave] = useState(false);
  const [moduleList, setModuleList] = useState([]);
  const [branchList, setBranchList] = useState([]);
  const [departmentList, setDepartmentList] = useState([]);
  const [show, setShow] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [show1, setShow1] = useState(false);
  const [show2, setShow2] = useState(false);
  const [moduleName, setModuleName] = useState("");
  const [employeeList, setEmployeeList] = useState([]);
  const [filterEmployeeList, setFilterEmployeeList] = useState([]);
  const [leave_id, set_leave_id] = useState("");
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [selectedUsersList, setSelectedUsersList] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [outletName, setOutletName] = useState("");
  const [isLoadingStats, setIsLoadingStats] = useState(false);
  const [statsError, setStatsError] = useState(false);

  const isSelectAll =
    selectedUsers?.length === employeeList?.length && employeeList?.length > 0;

  const [state, setState] = useState({
    branchId: "",
    departmentId: "",
  });

  // Professional Theme - Enhanced
  const theme = {
    bg: isDark ? "#1a1625" : "#f8fafc",
    card: isDark ? "#2d1f3f" : "#ffffff",
    cardGradient: isDark 
      ? "linear-gradient(145deg, #2d1f3f 0%, #3a2650 100%)"
      : "linear-gradient(145deg, #ffffff 0%, #f8f9ff 100%)",
    text: isDark ? "#ffffff" : "#1e293b",
    lightText: isDark ? "#e2e8f0" : "#334155",
    border: isDark ? "#4a3660" : "#e2e8f0",
    muted: isDark ? "#94a3b8" : "#64748b",
    accent: isDark ? "#8b5cf6" : "#7c3aed",
    accentHover: isDark ? "#a78bfa" : "#6d28d9",
    gradient: isDark 
      ? "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 50%, #6d28d9 100%)"
      : "linear-gradient(135deg, #a78bfa 0%, #8b5cf6 50%, #7c3aed 100%)",
    success: "#10b981",
    successBg: isDark ? "rgba(16, 185, 129, 0.15)" : "rgba(16, 185, 129, 0.1)",
    successLight: isDark ? "rgba(16, 185, 129, 0.2)" : "#d1fae5",
    warning: "#f59e0b",
    warningBg: isDark ? "rgba(245, 158, 11, 0.15)" : "rgba(245, 158, 11, 0.1)",
    warningLight: isDark ? "rgba(245, 158, 11, 0.2)" : "#fef3c7",
    danger: "#ef4444",
    dangerBg: isDark ? "rgba(239, 68, 68, 0.15)" : "rgba(239, 68, 68, 0.1)",
    dangerLight: isDark ? "rgba(239, 68, 68, 0.2)" : "#fee2e2",
    info: "#3b82f6",
    infoBg: isDark ? "rgba(59, 130, 246, 0.15)" : "rgba(59, 130, 246, 0.1)",
    purple: "#a855f7",
    purpleBg: isDark ? "rgba(168, 85, 247, 0.15)" : "rgba(168, 85, 247, 0.1)",
    cardShadow: isDark
      ? "0 10px 30px -5px rgba(0, 0, 0, 0.5), 0 4px 6px -2px rgba(0, 0, 0, 0.3)"
      : "0 10px 30px -5px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
    cardHoverShadow: isDark
      ? "0 24px 48px -12px rgba(139, 92, 246, 0.4), 0 12px 20px -8px rgba(139, 92, 246, 0.3)"
      : "0 24px 48px -12px rgba(124, 58, 237, 0.25), 0 12px 20px -8px rgba(124, 58, 237, 0.15)",
  };

  // Helper functions
  const getShortMonthName = (monthNumber) => {
    if (!monthNumber || monthNumber === "") return "";
    const monthNum = parseInt(monthNumber);
    if (isNaN(monthNum) || monthNum < 1 || monthNum > 12) return "";
    const names = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    return names[monthNum - 1] || "";
  };

  const getFullMonthName = (monthNumber) => {
    if (!monthNumber || monthNumber === "") return "";
    const monthNum = parseInt(monthNumber);
    if (isNaN(monthNum) || monthNum < 1 || monthNum > 12) return "";
    const names = ["January","February","March","April","May","June","July","August","September","October","November","December"];
    return names[monthNum - 1] || "";
  };

  // Modal handlers
  const handleModalOpen = () => setShow(true);
  const handleModalClose = () => { setShow(false); setSearchQuery(""); };
  const handleDelete = (id) => { setDeleteId(id); handleModalOpen(); };

  const handleDeleteSubmit = () => {
    dispatch(commonSaveData({
      path: deleteLeaveMainPath,
      data: { userId: user.user_id, leaveId: deleteId },
    }));
    handleModalClose();
  };

  const handleModalClose1 = () => { setShow1(false); setModuleName(""); };
  const handleShow1 = () => setShow1(true);

  const handleModalClose2 = () => {
    setShow2(false);
    setSelectedUsers([]);
    setSearchQuery("");
    setState((pre) => ({ ...pre, branchId: "", departmentId: "" }));
  };
  const handleShow2 = () => setShow2(true);

  const leaveHandleChange = (e) => setModuleName(e.target.value);

  const createHolidayModule = (e) => {
    e.preventDefault();
    if (!moduleName.trim()) {
      toast.error("Please enter a module name");
      return;
    }
    dispatch(commonSaveData({
      path: insertLeaveMainPath,
      data: { userId: user.user_id, moduleName: moduleName },
    }));
    setIsSave(true);
  };

  const getLeaveModuleList = useCallback(() => {
    const path = `${getLeaveMain}${user.user_id}`;
    dispatch(commonGetDataFourth(path));
    dispatch(fetchBranchData());
    dispatch(fetchDepartmentData(user.user_id));
  }, []);

  const getEmployeeList = useCallback((leaveId) => {
    const path = getStaffLeaveListPath(
      user.user_id, leaveId, state.branchId, state.departmentId
    );
    dispatch(commonGetData(path));
  }, []);

  // Effects
  useEffect(() => { getLeaveModuleList(); }, []);

  useEffect(() => {
    if (commonStore.commonSuccess) {
      toast.success(commonStore.commonMessage);
      handleModalClose2();
      getLeaveModuleList();
      handleModalClose1();
      setSearchQuery("");
      setState((pre) => ({ ...pre, branchId: "", departmentId: "" }));
      if (isSave) {
        setIsSave(false);
        navigate(`/leave-attendance/${commonStore.commonData.id}`);
      }
    }
    if (commonStore.commonError) {
      toast.error(commonStore.commonMessage);
      setSearchQuery("");
    }
    if (departmentStore.depGetSuccess) {
      setDepartmentList(departmentStore.depGetData);
      dispatch(initDepartState());
    }
    if (branchStore.brnGetSuccess) {
      setBranchList(branchStore.brnGetData);
      dispatch(initBranchState());
    }
  }, [commonStore, departmentStore, branchStore, dispatch]);

  // Fetch stats for each module with better error handling
  useEffect(() => {
    if (commonStore.commonGetFourthSuccess) {
      const initialList = commonStore.commonGetFourthData || [];
      setModuleList(initialList);
      dispatch(initCommonState());

      const fetchModuleStats = async () => {
        setIsLoadingStats(true);
        setStatsError(false);
        
        try {
          const updated = await Promise.all(
            initialList.map(async (mod) => {
              // Fetch assigned employees count
              const staffPath = getStaffLeaveListPath(user.user_id, mod.moduleId, "", "");
              let assigned = 0;
              
              try {
                const staffData = await safeFetch(staffPath);
                if (staffData && Array.isArray(staffData)) {
                  assigned = staffData.filter((v) => v.leaveAssignedStatus === "1").length;
                }
              } catch (error) {
                console.warn(`Could not fetch staff for module ${mod.moduleId}`);
              }

              // Fetch leave types with details
              const leaveTypePath = getLeaveTypeListPath(user.user_id, mod.moduleId);
              let leaveTypes = [];
              
              try {
                const leaveData = await safeFetch(leaveTypePath);
                if (leaveData && Array.isArray(leaveData)) {
                  leaveTypes = leaveData;
                }
              } catch (error) {
                console.warn(`Could not fetch leave types for module ${mod.moduleId}`);
              }

              return { 
                ...mod, 
                assignedEmployees: assigned, 
                leaveTypes: leaveTypes 
              };
            })
          );
          
          setModuleList(updated);
        } catch (error) {
          console.error("Error fetching module stats:", error);
          setStatsError(true);
        } finally {
          setIsLoadingStats(false);
        }
      };

      fetchModuleStats();
    }
  }, [commonStore.commonGetFourthSuccess, user.user_id]);

  useEffect(() => {
    if (leave_id) {
      const path = getStaffLeaveListPath(
        user.user_id, leave_id, state.branchId, state.departmentId
      );
      dispatch(commonGetData(path));
    }
  }, [state.branchId, state.departmentId, leave_id]);

  useEffect(() => {
    if (commonStore.commonGetSuccess) {
      if (searchQuery !== "") {
        searchEmployees(searchQuery, commonStore.commonGetData);
      } else {
        setEmployeeList(commonStore.commonGetData || []);
        setFilterEmployeeList(commonStore.commonGetData || []);
        if (commonStore.commonGetData?.length > 0) {
          const initSelected = commonStore.commonGetData
            ?.filter((v) => v.leaveAssignedStatus === "1")
            .map((staff) => staff.staffId);
          setSelectedUsers(initSelected || []);
          const initSelectedList = commonStore.commonGetData
            ?.filter((v) => v.leaveAssignedStatus === "1");
          setSelectedUsersList(initSelectedList || []);
        }
      }
      dispatch(initCommonState());
    }
  }, [commonStore.commonGetSuccess]);

  const handleAssignId = (data) => {
    set_leave_id(data.moduleId);
    setOutletName(data.moduleName);
    getEmployeeList(data.moduleId);
  };

  const selectUser = (event, userId, userObj) => {
    const isChecked = event.target.checked;
    setSelectedUsers((prev) =>
      isChecked ? [...prev, userId] : prev.filter((id) => id !== userId)
    );
    setSelectedUsersList((prev) =>
      isChecked ? [...prev, userObj] : prev.filter((u) => u.staffId !== userObj.staffId)
    );
  };

  const SelectAll = (event) => {
    if (event.target.checked) {
      setSelectedUsers(employeeList.map((row) => row.staffId));
      setSelectedUsersList(employeeList);
    } else {
      setSelectedUsers([]);
      setSelectedUsersList([]);
    }
  };

  const searchEmployees = (val, dataList) => {
    setSearchQuery(val);
    if (!dataList) return;
    
    const filtered = dataList.filter(
      (v) =>
        v.full_name?.toLowerCase().includes(val.toLowerCase()) ||
        v.employee_id?.toLowerCase().includes(val.toLowerCase())
    );
    setEmployeeList(filtered);
  };

  const handleAssignShiftSubmit = (e) => {
    e.preventDefault();
    if (!selectedUsers || selectedUsers.length === 0) {
      toast.error("Please select at least one employee");
      return;
    }
    
    dispatch(commonSaveData({
      path: assignLeaveEmployee,
      data: {
        userId: user.user_id,
        staffId: selectedUsers.toString(),
        moduleId: leave_id,
      },
    }));
  };

  const handleInputChange = ({ target: { name, value } }) => {
    setState((pre) => ({ ...pre, [name]: value }));
  };

  // Button Color Reference for User
  const buttonColors = {
    assign: {
      light: "linear-gradient(135deg, #3fd18db8 0%, #11b85171 100%)", // Green gradient
      dark: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
    },
    edit: {
      light: "linear-gradient(135deg, #a78bfaa6 0%, #8b5cf6 50%, #7c3aed90 100%)", // Purple gradient
      dark: "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 50%, #6d28d9 100%)",
    },
    delete: {
      light: "linear-gradient(135deg, #ef4444d0 0%, #dc2626d5 100%)", // Red gradient
      dark: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
    }
  };

  // Enhanced Module Card Component
  const ProfessionalModuleCard = ({ module }) => {
    const periodFrom = module.periodFrom || module.period_from;
    const periodTo = module.periodTo || module.period_to;
    const fromMonth = getFullMonthName(periodFrom);
    const toMonth = getFullMonthName(periodTo);
    const assignedEmployees = module.assignedEmployees || 0;
    const leaveTypes = module.leaveTypes || [];

    return (
      <div
        className="professional-card slide-in"
        style={{
          '--card-bg': theme.cardGradient,
          '--accent-color': theme.accent,
          '--accent-hover': theme.accentHover,
          background: theme.cardGradient,
          border: `1px solid ${theme.border}`,
          boxShadow: theme.cardShadow,
        }}
      >
        <div className="card-shimmer" />
        
        {/* Decorative Top Border */}
        <div style={{
          height: "3px",
          background: theme.gradient,
        }} />

        {/* Card Header */}
        <div style={{
          padding: "10px 12px 8px",
          borderBottom: `1px solid ${theme.border}`,
        }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "8px" }}>
            {/* Module Icon with Employee Count Badge */}
            <div style={{ position: "relative" }}>
              <div style={{
                width: "36px",
                height: "36px",
                borderRadius: "8px",
                background: theme.gradient,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: `0 3px 12px ${isDark ? 'rgba(139, 92, 246, 0.3)' : 'rgba(124, 58, 237, 0.2)'}`,
              }}>
                <TbCalendarStats style={{ fontSize: "18px", color: "#fff" }} />
              </div>
              
              {/* Employee Count Badge */}
              {assignedEmployees > 0 && (
                <div style={{
                  position: "absolute",
                  top: "-4px",
                  right: "-4px",
                  minWidth: "18px",
                  height: "18px",
                  borderRadius: "50%",
                  background: theme.success,
                  border: `2px solid ${theme.card}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "0.6rem",
                  fontWeight: 700,
                  color: "#ffffff",
                  padding: "0 4px",
                  boxShadow: `0 2px 8px ${isDark ? 'rgba(16, 185, 129, 0.4)' : 'rgba(16, 185, 129, 0.3)'}`,
                }}>
                  {assignedEmployees}
                </div>
              )}
            </div>
            
          </div>

          {/* Module Title */}
          <h3 style={{
            margin: "0 0 8px 0",
            color: theme.text,
            fontSize: "0.95rem",
            fontWeight: 700,
            letterSpacing: "-0.02em",
            lineHeight: 1.3,
          }}>
            {module.moduleName || module.name || "Unnamed Module"}
          </h3>

          {/* Period Badge */}
          {fromMonth && toMonth ? (
            <div style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "4px",
              padding: "4px 8px",
              borderRadius: "5px",
              background: theme.infoBg,
              border: `1px solid ${theme.info}`,
            }}>
              <MdOutlineCalendarMonth style={{ fontSize: "11px", color: theme.info }} />
              <span style={{
                fontSize: "0.65rem",
                fontWeight: 600,
                color: theme.info,
              }}>
                {fromMonth} – {toMonth}
              </span>
            </div>
          ) : (
            <div style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "4px",
              padding: "4px 8px",
              borderRadius: "5px",
              background: theme.warningBg,
              border: `1px solid ${theme.warning}`,
            }}>
              <IoTimeOutline style={{ fontSize: "11px", color: theme.warning }} />
              <span style={{
                fontSize: "0.65rem",
                fontWeight: 600,
                color: theme.warning,
              }}>
                Period Not Set
              </span>
            </div>
          )}
        </div>

        {/* Leave Allocation & Employee Stats */}
        <div style={{ padding: "10px 12px", borderBottom: `1px solid ${theme.border}` }}>
          <div style={{
            display: "grid",
            gridTemplateColumns: "1fr auto",
            gap: "10px",
            alignItems: "center",
          }}>
            {/* Leave Allocation */}
            <div>
              <div style={{
                fontSize: "0.6rem",
                fontWeight: 700,
                color: theme.muted,
                textTransform: "uppercase",
                letterSpacing: "0.5px",
                marginBottom: "4px",
              }}>
                Leave Allocated
              </div>
              <div style={{
                fontSize: "1.15rem",
                fontWeight: 800,
                color: theme.accent,
                letterSpacing: "-0.02em",
                display: "flex",
                alignItems: "baseline",
                gap: "3px",
              }}>
                <span className="stat-value">{leaveTypes.length}</span>
                <span style={{ fontSize: "0.7rem", fontWeight: 600, color: theme.muted }}>
                  {fromMonth && toMonth ? "/ Yearly" : "Types"}
                </span>
              </div>
            </div>

            {/* Employees Count */}
            <div style={{
              padding: "8px 10px",
              borderRadius: "7px",
              background: theme.successBg,
              border: `1px solid ${theme.success}`,
              textAlign: "center",
              minWidth: "70px",
            }}>
              <div style={{
                fontSize: "0.55rem",
                fontWeight: 700,
                color: theme.muted,
                textTransform: "uppercase",
                letterSpacing: "0.4px",
                marginBottom: "2px",
              }}>
                EMPLOYEES
              </div>
              <div style={{
                fontSize: "1.2rem",
                fontWeight: 800,
                color: theme.success,
                lineHeight: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "3px",
              }}>
                <span className="stat-value">{assignedEmployees}</span>
                <HiOutlineUserGroup style={{ fontSize: "0.95rem", opacity: 0.8 }} />
              </div>
            </div>
          </div>
        </div>

        {/* Leave Types List */}
        <div style={{ padding: "10px 12px", borderBottom: `1px solid ${theme.border}` }}>
          <div style={{
            fontSize: "0.6rem",
            fontWeight: 700,
            color: theme.muted,
            textTransform: "uppercase",
            letterSpacing: "0.5px",
            marginBottom: "8px",
            display: "flex",
            alignItems: "center",
            gap: "4px",
          }}>
            <div style={{
              width: "3px",
              height: "9px",
              background: theme.gradient,
              borderRadius: "2px",
            }} />
            Leave Types ({leaveTypes.length})
          </div>

          {leaveTypes.length > 0 ? (
            <div style={{
              display: "flex",
              flexDirection: "column",
              gap: "5px",
            }}>
              {leaveTypes.map((leave, idx) => (
                <div
                  key={idx}
                  className="leave-type-tag"
                  style={{
                    padding: "6px 8px",
                    borderRadius: "5px",
                    background: isDark 
                      ? `linear-gradient(135deg, rgba(139, 92, 246, 0.1) 0%, rgba(124, 58, 237, 0.05) 100%)`
                      : `linear-gradient(135deg, rgba(167, 139, 250, 0.1) 0%, rgba(139, 92, 246, 0.05) 100%)`,
                    border: `1px solid ${isDark ? 'rgba(139, 92, 246, 0.3)' : 'rgba(124, 58, 237, 0.2)'}`,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span style={{
                    fontSize: "0.7rem",
                    fontWeight: 600,
                    color: theme.text,
                  }}>
                    {leave.leaveName || leave.leave_name || "Unnamed Leave"}
                  </span>
                  <span style={{
                    fontSize: "0.65rem",
                    fontWeight: 800,
                    color: theme.accent,
                    padding: "2px 6px",
                    borderRadius: "4px",
                    background: isDark ? 'rgba(139, 92, 246, 0.2)' : 'rgba(124, 58, 237, 0.15)',
                  }}>
                    {leave.leaveCount || leave.leave_count || 0} days
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div style={{
              padding: "12px",
              textAlign: "center",
              color: theme.muted,
              fontSize: "0.7rem",
              fontStyle: "italic",
              borderRadius: "5px",
              background: isDark ? 'rgba(100, 116, 139, 0.1)' : 'rgba(100, 116, 139, 0.05)',
            }}>
              No leave types configured yet
            </div>
          )}
        </div>

        {/* Policy Info - Simple Text */}
        <div style={{ padding: "10px 12px", borderBottom: `1px solid ${theme.border}` }}>
          <div style={{
            padding: "8px 10px",
            borderRadius: "5px",
            background: isDark ? 'rgba(139, 92, 246, 0.08)' : 'rgba(124, 58, 237, 0.05)',
            border: `1px solid ${isDark ? 'rgba(139, 92, 246, 0.2)' : 'rgba(124, 58, 237, 0.15)'}`,
          }}>
            <div style={{
              fontSize: "0.68rem",
              color: theme.lightText,
              lineHeight: 1.5,
              display: "flex",
              flexDirection: "column",
              gap: "4px",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <BiMoneyWithdraw style={{ fontSize: "13px", color: theme.accent, flexShrink: 0 }} />
                <span>
                  <strong style={{ color: theme.text, fontWeight: 700 }}>50%</strong> of leaves encashment allowed
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <BsArrowRepeat style={{ fontSize: "13px", color: theme.accent, flexShrink: 0 }} />
                <span>
                  <strong style={{ color: theme.text, fontWeight: 700 }}>30%</strong> of leave carry forward
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ padding: "8px 12px" }}>
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "4px",
          }}>
            {HasPermission("Leave Settings", "create") && (
              <button
                onClick={(e) => { e.stopPropagation(); handleShow2(); handleAssignId(module); }}
                className="action-button"
                style={{
                  padding: "2px 2px",
                  borderRadius: "4px",
                  border: "none",
                  background: buttonColors.assign[isDark ? 'dark' : 'light'],
                  color: "#2e2c2c",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "2px",
                  fontWeight: 600,
                  fontSize: "0.5rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.2px",
                  boxShadow: `0 1px 4px ${isDark ? 'rgba(16, 185, 129, 0.2)' : 'rgba(16, 185, 129, 0.15)'}`,
                }}
              >
                <PiUserCheck style={{ fontSize: "12px" }} />
                <span>ASSIGN</span>
              </button>
            )}

            {HasPermission("Leave Settings", "edit") && (
              <Link
                to={`/leave-attendance/${module.moduleId}`}
                style={{ textDecoration: "none" }}
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  className="action-button"
                  style={{
                    width: "100%",
                    padding: "2px 2px",
                    borderRadius: "4px",
                    border: "none",
                    background: buttonColors.edit[isDark ? 'dark' : 'light'],
                    color: "#292626",
                    cursor: "pointer",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "2px",
                    fontWeight: 600,
                    fontSize: "0.5rem",
                    textTransform: "uppercase",
                    letterSpacing: "0.2px",
                    boxShadow: `0 1px 4px ${isDark ? 'rgba(139, 92, 246, 0.25)' : 'rgba(124, 58, 237, 0.2)'}`,
                  }}
                >
                  <PiPencilSimpleLineBold style={{ fontSize: "12px" }} />
                  <span>EDIT</span>
                </button>
              </Link>
            )}

            {HasPermission("Leave Settings", "delete") && (
              <button
                onClick={(e) => { e.stopPropagation(); handleDelete(module.moduleId); }}
                className="action-button"
                style={{
                  padding: "2px 2px",
                  borderRadius: "4px",
                  border: "none",
                  background: buttonColors.delete[isDark ? 'dark' : 'light'],
                  color: "#232222",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "2px",
                  fontWeight: 600,
                  fontSize: "0.5rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.2px",
                  boxShadow: `0 1px 4px ${isDark ? 'rgba(239, 68, 68, 0.2)' : 'rgba(239, 68, 68, 0.15)'}`,
                }}
              >
                <RiDeleteBinLine style={{ fontSize: "12px" }} />
                <span>DELETE</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  // Add New Module Card
  const AddModuleCard = () => {
    return (
      <div
        onClick={handleShow1}
        className="professional-card"
        style={{
          background: theme.card,
          borderRadius: "12px",
          border: `2px dashed ${theme.border}`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "180px",
          cursor: "pointer",
          position: "relative",
          overflow: "hidden",
          boxShadow: "none",
        }}
      >
        <div style={{
          width: "48px",
          height: "48px",
          borderRadius: "50%",
          background: theme.gradient,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: "12px",
          boxShadow: `0 6px 20px ${isDark ? 'rgba(139, 92, 246, 0.35)' : 'rgba(124, 58, 237, 0.25)'}`,
        }}>
          <AddIcon style={{ fontSize: "24px", color: "#ffffff" }} />
        </div>

        <h4 style={{
          color: theme.text,
          fontWeight: 700,
          fontSize: "0.9rem",
          marginBottom: "4px",
          letterSpacing: "-0.01em",
        }}>
          Create New Module
        </h4>

        <p style={{
          color: theme.muted,
          fontSize: "0.7rem",
          textAlign: "center",
          margin: 0,
          maxWidth: "180px",
          lineHeight: 1.4,
        }}>
          Set up a new leave module
        </p>
      </div>
    );
  };

  return (
    <div style={{ position: "fixed", width: "100%", height: "100%", backgroundColor: "transparent" }}>
      <style>{responsiveStyles}</style>

      <ToastContainer position="top-right" autoClose={2000} className="toast-custom" />

      <AssignEmployee
        isOpen={show2}
        closeOpenDialog={handleModalClose2}
        submitData={handleAssignShiftSubmit}
        isSelectAll={isSelectAll}
        SelectAll={SelectAll}
        selectedUsersList={selectedUsersList}
        employeeList={employeeList}
        selectedUsers={selectedUsers}
        selectUser={selectUser}
        branchList={branchList}
        departmentList={departmentList}
        state={state}
        handleInputChange={handleInputChange}
        getData={""}
        searchQuery={searchQuery}
        searchEmployees={searchEmployees}
        outletName={outletName}
        dataList={filterEmployeeList}
      />

      {/* Create Module Dialog */}
      <Dialog
        fullWidth
        maxWidth="sm"
        open={show1}
        onClose={handleModalClose1}
        PaperProps={{
          style: {
            backgroundColor: theme.card,
            borderRadius: "24px",
            boxShadow: isDark
              ? "0 25px 50px -12px rgba(0, 0, 0, 0.7)"
              : "0 25px 50px -12px rgba(0, 0, 0, 0.15)",
          },
        }}
      >
        <DialogTitle style={{
          backgroundColor: theme.card,
          borderBottom: `1px solid ${theme.border}`,
          padding: "32px",
          color: theme.text,
        }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
              <div style={{
                width: "64px",
                height: "64px",
                borderRadius: "18px",
                background: theme.gradient,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: `0 12px 24px ${isDark ? 'rgba(139, 92, 246, 0.5)' : 'rgba(124, 58, 237, 0.4)'}`,
              }}>
                <AddIcon style={{ color: "#ffffff", fontSize: "32px" }} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: "1.5rem", fontWeight: 800, color: theme.text, letterSpacing: "-0.02em" }}>
                  Create Leave Module
                </h3>
                <p style={{ margin: "8px 0 0", fontSize: "0.9rem", color: theme.muted }}>
                  Set up a new leave management module
                </p>
              </div>
            </div>
          </div>
        </DialogTitle>
        <Form onSubmit={createHolidayModule}>
          <DialogContent style={{ backgroundColor: theme.card, padding: "32px" }}>
            <Row>
              <Col sm="12">
                <Form.Group className="mb-3">
                  <Form.Label style={{
                    color: theme.text,
                    fontWeight: 700,
                    fontSize: "0.9rem",
                    marginBottom: "12px",
                    display: "block",
                  }}>
                    Module Name <span style={{ color: theme.danger }}>*</span>
                  </Form.Label>
                  <Form.Control
                    placeholder="e.g., Annual Leave, Sick Leave, etc."
                    value={moduleName}
                    name="moduleName"
                    onChange={leaveHandleChange}
                    required
                    style={{
                      padding: "16px 20px",
                      borderRadius: "14px",
                      border: `2px solid ${theme.border}`,
                      backgroundColor: isDark ? "#3a2650" : "#f8f9ff",
                      color: theme.text,
                      fontSize: "1rem",
                      fontWeight: 500,
                    }}
                  />
                </Form.Group>
              </Col>
            </Row>
          </DialogContent>
          <DialogActions style={{
            backgroundColor: theme.card,
            padding: "24px 32px",
            borderTop: `1px solid ${theme.border}`,
            gap: "14px",
          }}>
            <Button
              onClick={handleModalClose1}
              style={{
                padding: "14px 32px",
                borderRadius: "14px",
                border: `2px solid ${theme.border}`,
                backgroundColor: "transparent",
                color: theme.text,
                fontWeight: 700,
                fontSize: "0.9rem",
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              style={{
                padding: "14px 32px",
                borderRadius: "14px",
                border: "none",
                background: theme.gradient,
                color: "#ffffff",
                fontWeight: 700,
                fontSize: "0.9rem",
                boxShadow: `0 6px 20px ${isDark ? 'rgba(139, 92, 246, 0.5)' : 'rgba(124, 58, 237, 0.4)'}`,
              }}
            >
              Create Module
            </Button>
          </DialogActions>
        </Form>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Modal show={show} onHide={handleModalClose} backdrop="static" centered>
        <Modal.Header
          closeButton
          style={{
            backgroundColor: theme.card,
            borderBottom: `1px solid ${theme.border}`,
            color: theme.text,
            padding: "28px 32px",
          }}
        >
          <Modal.Title style={{
            fontWeight: 800,
            fontSize: "1.4rem",
            display: "flex",
            alignItems: "center",
            gap: "14px",
          }}>
            <div style={{
              width: "52px",
              height: "52px",
              borderRadius: "14px",
              background: theme.dangerBg,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}>
              <RiDeleteBinLine style={{ color: theme.danger, fontSize: "26px" }} />
            </div>
            Delete Leave Module
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ backgroundColor: theme.card, color: theme.text, padding: "32px" }}>
          <p style={{ margin: 0, fontSize: "1rem", lineHeight: 1.8, color: theme.lightText }}>
            Are you sure you want to delete this leave module? This action will permanently remove
            all associated data and cannot be undone.
          </p>
          <div style={{
            marginTop: "24px",
            padding: "16px 20px",
            borderRadius: "14px",
            background: theme.dangerBg,
            border: `1.5px solid ${theme.danger}`,
            fontSize: "0.9rem",
            color: theme.muted,
            display: "flex",
            alignItems: "center",
            gap: "12px",
          }}>
            <span style={{ fontSize: "1.4rem" }}>⚠️</span>
            <span>This will affect all employees assigned to this module.</span>
          </div>
        </Modal.Body>
        <Modal.Footer style={{
          backgroundColor: theme.card,
          borderTop: `1px solid ${theme.border}`,
          padding: "24px 32px",
          gap: "14px",
        }}>
          <Button
            onClick={handleModalClose}
            style={{
              padding: "14px 32px",
              borderRadius: "14px",
              border: `2px solid ${theme.border}`,
              backgroundColor: "transparent",
              color: theme.text,
              fontWeight: 700,
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleDeleteSubmit}
            style={{
              padding: "14px 32px",
              borderRadius: "14px",
              border: "none",
              backgroundColor: theme.danger,
              color: "#ffffff",
              fontWeight: 700,
              boxShadow: "0 6px 20px rgba(239, 68, 68, 0.4)",
            }}
          >
            Delete Module
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Main Content */}
      <div className="SettingBody">
        <div className="SettingBody-card mt-3">
          <Widgets
            icon={
              <WidgetsIcon
                icon={
                  <Link to="/setting/" className="icon-color">
                    <ArrowBackIcon />
                  </Link>
                }
                title="Leave Module"
              />
            }
            button={
              HasPermission("Leave Settings", "create") && (
                <ButtonCom
                  type="button"
                  class_name="universal-btn border-radius-8px"
                  text="Create Leave Module"
                  url_or_onclick={handleShow1}
                  icon={<AddIcon />}
                  width=""
                />
              )
            }
            body={
              <div
                className="leave-module-container"
                style={{
                  padding: "40px 32px",
                  backgroundColor: theme.bg,
                  minHeight: "calc(100vh - 200px)",
                  overflowY: "auto",
                }}
              >
                {isLoadingStats && (
                  <div style={{ 
                    textAlign: "center", 
                    padding: "60px", 
                    color: theme.muted,
                    fontSize: "1.1rem",
                  }}>
                    <div style={{
                      width: "60px",
                      height: "60px",
                      margin: "0 auto 20px",
                      border: `4px solid ${theme.border}`,
                      borderTopColor: theme.accent,
                      borderRadius: "50%",
                      animation: "spin 1s linear infinite",
                    }} />
                    Loading module statistics...
                  </div>
                )}
                
                {statsError && (
                  <div style={{ 
                    textAlign: "center", 
                    padding: "24px", 
                    color: theme.danger,
                    backgroundColor: theme.dangerBg,
                    borderRadius: "14px",
                    marginBottom: "24px",
                    border: `1.5px solid ${theme.danger}`,
                    fontSize: "0.95rem",
                  }}>
                    ⚠️ Error loading some statistics. Please refresh the page.
                  </div>
                )}
                
                <div className="leave-module-grid">
                  {Array.isArray(moduleList) && moduleList.length > 0 ? (
                    moduleList.map((module, idx) => (
                      <ProfessionalModuleCard key={module.moduleId || idx} module={module} />
                    ))
                  ) : (
                    !isLoadingStats && (
                      <div style={{ 
                        gridColumn: "1/-1", 
                        textAlign: "center", 
                        padding: "80px 20px", 
                        color: theme.muted,
                        fontSize: "1.1rem",
                      }}>
                        <div style={{
                          width: "80px",
                          height: "80px",
                          margin: "0 auto 24px",
                          borderRadius: "50%",
                          background: theme.gradient,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          opacity: 0.5,
                        }}>
                          <TbCalendarStats style={{ fontSize: "40px", color: "#fff" }} />
                        </div>
                        No leave modules found. Click "Create Leave Module" to add one.
                      </div>
                    )
                  )}

                  {HasPermission("Leave Settings", "create") && <AddModuleCard />}
                </div>
              </div>
            }
          />
        </div>
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default React.memo(LeaveModule);