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
    
    // Check if response is ok
    if (!response.ok) {
      console.warn(`API returned ${response.status} for ${url}`);
      return null;
    }
    
    // Check content type to ensure it's JSON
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

// Simplified CSS - all animations removed
const responsiveStyles = `
  .leave-module-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 20px;
    max-width: 1400px;
    margin: 0 auto;
  }

  @media (max-width: 1200px) {
    .leave-module-grid {
      grid-template-columns: repeat(2, 1fr);
      gap: 18px;
    }
  }

  @media (max-width: 768px) {
    .leave-module-grid {
      grid-template-columns: 1fr;
      gap: 16px;
    }
  }

  .professional-card {
    position: relative;
    background: var(--card-bg);
    border-radius: 16px;
    overflow: hidden;
    cursor: pointer;
  }

  .professional-card:hover {
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
  }

  /* Scrollbar styling */
  .leave-module-container::-webkit-scrollbar {
    width: 8px;
  }

  .leave-module-container::-webkit-scrollbar-track {
    background: transparent;
  }

  .leave-module-container::-webkit-scrollbar-thumb {
    background: rgba(139, 92, 246, 0.3);
    border-radius: 4px;
  }

  .leave-module-container::-webkit-scrollbar-thumb:hover {
    background: rgba(139, 92, 246, 0.5);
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

  // Professional Theme
  const theme = {
    bg: isDark ? "#2f1f4292" : "#f5f7fa",
    card: isDark ? "#38294e" : "#ffffffd9",
    text: isDark ? "#ffffff" : "#1a202c",
    lightText: isDark ? "#e2e8f0" : "#2d3748",
    border: isDark ? "#3c2d44" : "#e2e8f0",
    muted: isDark ? "#94a3b8" : "#64748b",
    accent: isDark ? "#6366f1" : "#9046e5",
    accentHover: isDark ? "#818cf8" : "#8638ca",
    gradient: isDark 
      ? "linear-gradient(135deg, #9963f1 0%, #8b5cf6 100%)"
      : "linear-gradient(135deg, #9d67f3 0%, #a287d2 100%)",
    success: "#10b981",
    successLight: "#d1fae5",
    warning: "#f59e0b",
    warningLight: "#fef3c7",
    danger: "#ef4444",
    dangerLight: "#fee2e2",
    info: "#3b82f6",
    cardShadow: isDark
      ? "0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -1px rgba(0, 0, 0, 0.2)"
      : "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
    cardHoverShadow: isDark
      ? "0 20px 25px -5px rgba(99, 102, 241, 0.3), 0 10px 10px -5px rgba(99, 102, 241, 0.2)"
      : "0 20px 25px -5px rgba(79, 70, 229, 0.2), 0 10px 10px -5px rgba(79, 70, 229, 0.1)",
  };

  // Helper functions
  const getShortMonthName = (monthNumber) => {
    if (!monthNumber || monthNumber === "") return "";
    const monthNum = parseInt(monthNumber);
    if (isNaN(monthNum) || monthNum < 1 || monthNum > 12) return "";
    const names = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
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
              let staffData = null;
              
              try {
                staffData = await safeFetch(staffPath);
                if (staffData && Array.isArray(staffData)) {
                  assigned = staffData.filter((v) => v.leaveAssignedStatus === "1").length;
                  console.log(`Module ${mod.moduleId} - Assigned employees:`, assigned);
                }
              } catch (error) {
                console.warn(`Could not fetch staff for module ${mod.moduleId}`);
              }

              // Fetch leave types count
              const leaveTypePath = getLeaveTypeListPath(user.user_id, mod.moduleId);
              let totalLeaves = 0;
              let leaveData = null;
              
              try {
                leaveData = await safeFetch(leaveTypePath);
                if (leaveData && Array.isArray(leaveData)) {
                  totalLeaves = leaveData.length;
                  console.log(`Module ${mod.moduleId} - Leave types:`, totalLeaves);
                }
              } catch (error) {
                console.warn(`Could not fetch leave types for module ${mod.moduleId}`);
              }

              return { 
                ...mod, 
                assignedEmployees: assigned, 
                totalLeaves: totalLeaves 
              };
            })
          );
          
          console.log("Updated module list with stats:", updated);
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

  const getModuleStats = (module) => ({
    totalLeaves: module.totalLeaves || 0,
    assignedEmployees: module.assignedEmployees || 0,
  });

  
 // Simplified Module Card Component - No animations
const ProfessionalModuleCard = ({ module }) => {

  const totalLeaves = module.totalLeaves || module.leaveTypesCount || module.leave_count || 0;
  const assignedEmployees = module.assignedEmployees || module.employeeCount || module.employee_count || 0;
  
  const periodFrom = module.periodFrom || module.period_from;
  const periodTo = module.periodTo || module.period_to;
  const fromMonth = getShortMonthName(periodFrom);
  const toMonth = getShortMonthName(periodTo);

  // Log the module data to see what structure we're getting
  console.log('Module data:', module);

  return (
    <div
      className="professional-card"
      style={{
        '--card-bg': theme.card,
        '--accent-color': theme.accent,
        '--accent-hover': theme.accentHover,
        background: theme.card,
        border: `1px solid ${theme.border}`,
        boxShadow: theme.cardShadow,
      }}
    >
      {/* Card Header with Icon */}
      <div style={{
        padding: "16px 18px 14px",
        borderBottom: `1px solid ${theme.border}`,
        background: isDark ? 'rgba(99, 102, 241, 0.05)' : 'rgba(79, 70, 229, 0.02)',
      }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "12px" }}>
          {/* Module Icon */}
          <div style={{
            width: "40px",
            height: "40px",
            borderRadius: "10px",
            background: theme.gradient,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: `0 4px 12px ${isDark ? 'rgba(99, 102, 241, 0.3)' : 'rgba(79, 70, 229, 0.2)'}`,
          }}>
            <MdOutlineCalendarMonth style={{ fontSize: "20px", color: "#fff" }} />
          </div>

          {/* Active Status Badge */}
          <div style={{
            padding: "4px 12px",
            borderRadius: "20px",
            background: isDark ? 'rgba(16, 185, 129, 0.15)' : theme.successLight,
            border: `1px solid ${theme.success}`,
            display: "flex",
            alignItems: "center",
            gap: "6px",
          }}>
            <div style={{
              width: "6px",
              height: "6px",
              borderRadius: "50%",
              background: theme.success,
            }} />
            <span style={{
              fontSize: "0.7rem",
              fontWeight: 600,
              color: theme.success,
              textTransform: "uppercase",
              letterSpacing: "0.5px",
            }}>
              ACTIVE
            </span>
          </div>
        </div>

        {/* Module Title */}
        <h3 style={{
          margin: "0 0 10px 0",
          color: theme.text,
          fontSize: "1.1rem",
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
            gap: "5px",
            padding: "4px 10px",
            borderRadius: "6px",
            background: isDark ? 'rgba(59, 130, 246, 0.15)' : 'rgba(59, 130, 246, 0.1)',
            border: `1px solid ${isDark ? 'rgba(59, 130, 246, 0.3)' : 'rgba(59, 130, 246, 0.2)'}`,
          }}>
            <MdOutlineCalendarMonth style={{ fontSize: "12px", color: theme.info }} />
            <span style={{
              fontSize: "0.7rem",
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
            gap: "5px",
            padding: "4px 10px",
            borderRadius: "6px",
            background: isDark ? 'rgba(245, 158, 11, 0.15)' : theme.warningLight,
            border: `1px solid ${theme.warning}`,
          }}>
            <IoTimeOutline style={{ fontSize: "12px", color: theme.warning }} />
            <span style={{
              fontSize: "0.7rem",
              fontWeight: 600,
              color: theme.warning,
            }}>
              Period Not Set
            </span>
          </div>
        )}
      </div>

      {/* Stats Section */}
      <div style={{ padding: "14px 18px" }}>
        <div style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "10px",
          marginBottom: "14px",
        }}>
          {/* Leave Types Stat */}
          <div style={{
            padding: "16px 12px",
            borderRadius: "10px",
            background: isDark ? 'rgba(99, 102, 241, 0.1)' : 'rgba(79, 70, 229, 0.05)',
            border: `1px solid ${isDark ? 'rgba(99, 102, 241, 0.2)' : 'rgba(79, 70, 229, 0.1)'}`,
            textAlign: "center",
          }}>
            <div style={{
              fontSize: "0.7rem",
              fontWeight: 700,
              color: theme.muted,
              textTransform: "uppercase",
              letterSpacing: "0.8px",
              marginBottom: "8px",
            }}>
              LEAVE TYPES
            </div>
            <div style={{
              fontSize: "2rem",
              fontWeight: 800,
              color: theme.accent,
              lineHeight: 1,
            }}>
              {totalLeaves}
            </div>
          </div>

          {/* Assigned Employees Stat */}
          <div style={{
            padding: "16px 12px",
            borderRadius: "10px",
            background: isDark ? 'rgba(16, 185, 129, 0.1)' : 'rgba(16, 185, 129, 0.05)',
            border: `1px solid ${isDark ? 'rgba(16, 185, 129, 0.2)' : 'rgba(16, 185, 129, 0.1)'}`,
            textAlign: "center",
          }}>
            <div style={{
              fontSize: "0.7rem",
              fontWeight: 700,
              color: theme.muted,
              textTransform: "uppercase",
              letterSpacing: "0.8px",
              marginBottom: "8px",
            }}>
              EMPLOYEES
            </div>
            <div style={{
              fontSize: "2rem",
              fontWeight: 800,
              color: theme.success,
              lineHeight: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
            }}>
              {assignedEmployees}
              <HiOutlineUserGroup style={{ fontSize: "1.2rem", opacity: 0.7 }} />
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: "8px",
        }}>
          {HasPermission("Leave Settings", "create") && (
            <button
              onClick={(e) => { e.stopPropagation(); handleShow2(); handleAssignId(module); }}
              style={{
                padding: "10px 6px",
                borderRadius: "8px",
                border: "none",
                background: isDark ? 'rgba(16, 185, 129, 0.15)' : 'rgba(16, 185, 129, 0.1)',
                color: theme.success,
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "4px",
                fontWeight: 600,
                fontSize: "0.7rem",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
              }}
            >
              <PiUserCheck style={{ fontSize: "18px" }} />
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
                style={{
                  width: "100%",
                  padding: "10px 6px",
                  borderRadius: "8px",
                  border: "none",
                  background: theme.gradient,
                  color: "#ffffff",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "4px",
                  fontWeight: 600,
                  fontSize: "0.7rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                }}
              >
                <PiPencilSimpleLineBold style={{ fontSize: "18px" }} />
                <span>EDIT</span>
              </button>
            </Link>
          )}

          {HasPermission("Leave Settings", "delete") && (
            <button
              onClick={(e) => { e.stopPropagation(); handleDelete(module.moduleId); }}
              style={{
                padding: "10px 6px",
                borderRadius: "8px",
                border: "none",
                background: isDark ? 'rgba(239, 68, 68, 0.15)' : 'rgba(239, 68, 68, 0.1)',
                color: theme.danger,
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "4px",
                fontWeight: 600,
                fontSize: "0.7rem",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
              }}
            >
              <RiDeleteBinLine style={{ fontSize: "18px" }} />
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
        style={{
          background: theme.card,
          borderRadius: "16px",
          border: `2px dashed ${theme.border}`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "250px",
          cursor: "pointer",
          position: "relative",
          overflow: "hidden",
          boxShadow: "none",
        }}
      >
        <div style={{
          width: "60px",
          height: "60px",
          borderRadius: "50%",
          background: theme.gradient,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: "16px",
          boxShadow: `0 8px 24px ${isDark ? 'rgba(99, 102, 241, 0.4)' : 'rgba(79, 70, 229, 0.3)'}`,
        }}>
          <AddIcon style={{ fontSize: "32px", color: "#ffffff" }} />
        </div>

        <h4 style={{
          color: theme.text,
          fontWeight: 700,
          fontSize: "1rem",
          marginBottom: "6px",
        }}>
          Create New Module
        </h4>

        <p style={{
          color: theme.muted,
          fontSize: "0.8rem",
          textAlign: "center",
          margin: 0,
          maxWidth: "220px",
          lineHeight: 1.4,
        }}>
          Set up a new leave management module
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
            borderRadius: "20px",
            boxShadow: isDark
              ? "0 25px 50px -12px rgba(0, 0, 0, 0.7)"
              : "0 25px 50px -12px rgba(0, 0, 0, 0.15)",
          },
        }}
      >
        <DialogTitle style={{
          backgroundColor: theme.card,
          borderBottom: `1px solid ${theme.border}`,
          padding: "28px",
          color: theme.text,
        }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <div style={{
                width: "56px",
                height: "56px",
                borderRadius: "14px",
                background: theme.gradient,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: `0 8px 16px ${isDark ? 'rgba(99, 102, 241, 0.4)' : 'rgba(79, 70, 229, 0.3)'}`,
              }}>
                <AddIcon style={{ color: "#d7d2d2", fontSize: "28px" }} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: "1.375rem", fontWeight: 700, color: theme.text }}>
                  Create Leave Module
                </h3>
                <p style={{ margin: "6px 0 0", fontSize: "0.875rem", color: theme.muted }}>
                  Set up a new leave management module
                </p>
              </div>
            </div>
          </div>
        </DialogTitle>
        <Form onSubmit={createHolidayModule}>
          <DialogContent style={{ backgroundColor: theme.card, padding: "28px" }}>
            <Row>
              <Col sm="12">
                <Form.Group className="mb-3">
                  <Form.Label style={{
                    color: theme.text,
                    fontWeight: 600,
                    fontSize: "0.875rem",
                    marginBottom: "10px",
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
                      padding: "14px 18px",
                      borderRadius: "12px",
                      border: `2px solid ${theme.border}`,
                      backgroundColor: isDark ? "#553b70" : "#ffffffcc",
                      color: theme.text,
                      fontSize: "0.95rem",
                    }}
                  />
                </Form.Group>
              </Col>
            </Row>
          </DialogContent>
          <DialogActions style={{
            backgroundColor: theme.card,
            padding: "20px 28px",
            borderTop: `1px solid ${theme.border}`,
            gap: "12px",
          }}>
            <Button
              onClick={handleModalClose1}
              style={{
                padding: "12px 28px",
                borderRadius: "12px",
                border: `2px solid ${theme.border}`,
                backgroundColor: "transparent",
                color: theme.text,
                fontWeight: 600,
                fontSize: "0.875rem",
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              style={{
                padding: "12px 28px",
                borderRadius: "12px",
                border: "none",
                background: theme.gradient,
                color: "#ffffff",
                fontWeight: 600,
                fontSize: "0.875rem",
                boxShadow: `0 4px 14px ${isDark ? 'rgba(99, 102, 241, 0.4)' : 'rgba(79, 70, 229, 0.3)'}`,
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
            padding: "24px 28px",
          }}
        >
          <Modal.Title style={{
            fontWeight: 700,
            fontSize: "1.25rem",
            display: "flex",
            alignItems: "center",
            gap: "12px",
          }}>
            <div style={{
              width: "44px",
              height: "44px",
              borderRadius: "12px",
              background: isDark ? 'rgba(239, 68, 68, 0.15)' : theme.dangerLight,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}>
              <RiDeleteBinLine style={{ color: theme.danger, fontSize: "22px" }} />
            </div>
            Delete Leave Module
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ backgroundColor: theme.card, color: theme.text, padding: "28px" }}>
          <p style={{ margin: 0, fontSize: "0.95rem", lineHeight: 1.7, color: theme.lightText }}>
            Are you sure you want to delete this leave module? This action will permanently remove
            all associated data and cannot be undone.
          </p>
          <div style={{
            marginTop: "20px",
            padding: "14px 18px",
            borderRadius: "12px",
            background: isDark ? 'rgba(239, 68, 68, 0.1)' : theme.dangerLight,
            border: `1px solid ${isDark ? 'rgba(239, 68, 68, 0.3)' : 'rgba(239, 68, 68, 0.2)'}`,
            fontSize: "0.85rem",
            color: theme.muted,
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}>
            <span style={{ fontSize: "1.2rem" }}>⚠️</span>
            <span>This will affect all employees assigned to this module.</span>
          </div>
        </Modal.Body>
        <Modal.Footer style={{
          backgroundColor: theme.card,
          borderTop: `1px solid ${theme.border}`,
          padding: "20px 28px",
          gap: "12px",
        }}>
          <Button
            onClick={handleModalClose}
            style={{
              padding: "12px 28px",
              borderRadius: "12px",
              border: `2px solid ${theme.border}`,
              backgroundColor: "transparent",
              color: theme.text,
              fontWeight: 600,
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleDeleteSubmit}
            style={{
              padding: "12px 28px",
              borderRadius: "12px",
              border: "none",
              backgroundColor: theme.danger,
              color: "#ffffff",
              fontWeight: 600,
              boxShadow: "0 4px 14px rgba(239, 68, 68, 0.4)",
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
                  padding: "32px 24px",
                  backgroundColor: theme.bg,
                  minHeight: "calc(100vh - 200px)",
                  overflowY: "auto",
                }}
              >
                {isLoadingStats && (
                  <div style={{ textAlign: "center", padding: "40px", color: theme.muted }}>
                    Loading module statistics...
                  </div>
                )}
                
                {statsError && (
                  <div style={{ 
                    textAlign: "center", 
                    padding: "20px", 
                    color: theme.danger,
                    backgroundColor: theme.dangerLight,
                    borderRadius: "8px",
                    marginBottom: "20px"
                  }}>
                    Error loading some statistics. Please refresh the page.
                  </div>
                )}
                
                <div className="leave-module-grid">
                  {Array.isArray(moduleList) && moduleList.length > 0 ? (
                    moduleList.map((module, idx) => (
                      <ProfessionalModuleCard key={module.moduleId || idx} module={module} />
                    ))
                  ) : (
                    !isLoadingStats && (
                      <div style={{ gridColumn: "1/-1", textAlign: "center", padding: "60px", color: theme.muted }}>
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
    </div>
  );
};

export default React.memo(LeaveModule);