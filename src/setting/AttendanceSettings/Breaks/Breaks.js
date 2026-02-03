import "./Breaks.css";
import { useToast } from '../../../CustomToast/customToast.js';
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import AddIcon from "@mui/icons-material/Add";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Button from "@mui/material/Button";
import { Form, Row, Col } from "react-bootstrap";
import ButtonCom from "../../../components/button/button";
import { MdOutlineAssignmentTurnedIn } from "react-icons/md";
import { PiUserCheck } from "react-icons/pi";
import { PiPencilSimpleLineBold } from "react-icons/pi";
import { RiDeleteBinLine } from "react-icons/ri";
import Modal from "react-bootstrap/Modal";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import DataTable from "react-data-table-component";
import { AgGridReact } from "ag-grid-react";
import AssignEmployee from "../../../components/AssignEmployee";
import { useDispatch, useSelector } from "react-redux";
import { useTheme } from "../../../themeContext.js";
import {
  commonSaveData,
  commonGetData,
  commonGetDataOne,
  commonGetDataFourth,
  initState,
  initCommonState,
} from "../../../redux/slices/commonSlice";

import {
  fetchBranchData,
  initBranchState,
} from "../../../redux/slices/branchSlice";

import {
  fetchDepartmentData,
  initDepartState,
} from "../../../redux/slices/departmentSlice.js";

import {
  getEmployeeDataOne,
  initEmpState,
} from "../../../redux/slices/employeeSlice.js";

import {
  getMyBreaksListPath,
  createMyBreaksPath,
  updateBreaksPath,
  deleteBreaksPath,
  getBreakStaffListPath,
  assignEmployeeBreakPath,
} from "../../../services/config";

import Widgets from "../../../components/Widgets";
import WidgetsIcon from "../../../components/Widgets/icon";

import CustomPagination from "../../../components/CustomPagination";
import { HasPermission } from "../../../services/hasPermission";


const TOAST_COLORS = {
  // 🌙 DARK MODE COLORS
  dark: {
    success: {
      iconBg: "#2e7d32",              // ✅ Success icon background (green)
      iconShadow: "rgba(46, 125, 50, 0.6)",
    },
    error: {
      iconBg: "#d32f2f",              // ❌ Error icon background (red) - CHANGE THIS!
      iconShadow: "rgba(211, 47, 47, 0.6)",
    },
    modal: {
      background: "#2d1741",          // 🎨 Modal background - CHANGE THIS!
      border: "#2e1440",              // 🔲 Modal border
      titleText: "#ffffff",           // 📝 "Error!" / "Success!" text
      messageText: "#d0d0d0",         // 💬 Message text
      overlayBg: "rgba(0, 0, 0, 0.75)", // 🌫️ Backdrop overlay
    }
  },
  
  // ☀️ LIGHT MODE COLORS
  light: {
    success: {
      iconBg: "#4caf50",
      iconShadow: "rgba(76, 175, 80, 0.4)",
    },
    error: {
      iconBg: "#f44336",
      iconShadow: "rgba(244, 67, 54, 0.4)",
    },
    modal: {
      background: "#ffffff",
      border: "#e0e0e0",
      titleText: "#333333",
      messageText: "#0e0d0d",
      overlayBg: "rgba(0, 0, 0, 0.5)",
    }
  }
};

// ============================================
// 🎨 POPULAR COLOR PRESETS (Copy & Replace)
// ============================================

// 💡 PRESET 1: Softer Dark Mode (Less Intense)
const PRESET_SOFT_DARK = {
  error: {
    iconBg: "#ef5350",              // Softer red
    iconShadow: "rgba(239, 83, 80, 0.5)",
  },
  modal: {
    background: "#2d2d2d",          // Lighter gray
    border: "#444444",
    titleText: "#ffffff",
    messageText: "#cccccc",
    overlayBg: "rgba(0, 0, 0, 0.65)",
  }
};

// 🔥 PRESET 2: Vibrant Dark Mode (Bold & Bright)
const PRESET_VIBRANT_DARK = {
  error: {
    iconBg: "#ff5252",              // Bright red
    iconShadow: "rgba(255, 82, 82, 0.7)",
  },
  modal: {
    background: "#1a1a1a",          // Darker black
    border: "#ff5252",              // Red border
    titleText: "#ffffff",
    messageText: "#e8e8e8",
    overlayBg: "rgba(0, 0, 0, 0.85)",
  }
};

// 🌊 PRESET 3: Blue-Tinted Dark Mode (Modern)
const PRESET_BLUE_DARK = {
  error: {
    iconBg: "#f44336",
    iconShadow: "rgba(244, 67, 54, 0.6)",
  },
  modal: {
    background: "#1a1f2e",          // Blue-gray
    border: "#2d3748",
    titleText: "#e2e8f0",
    messageText: "#a0aec0",
    overlayBg: "rgba(26, 31, 46, 0.75)",
  }
};

// 🟠 PRESET 4: Orange-Red Error (Warmer)
const PRESET_WARM_DARK = {
  error: {
    iconBg: "#ff6b35",              // Orange-red
    iconShadow: "rgba(255, 107, 53, 0.6)",
  },
  modal: {
    background: "#252525",
    border: "#3a3a3a",
    titleText: "#ffffff",
    messageText: "#c0c0c0",
    overlayBg: "rgba(0, 0, 0, 0.7)",
  }
};

// 💜 PRESET 5: Purple-Tinted Dark (Premium)
const PRESET_PURPLE_DARK = {
  error: {
    iconBg: "#d32f2f",
    iconShadow: "rgba(211, 47, 47, 0.6)",
  },
  modal: {
    background: "#1e1833",          // Purple-tinted
    border: "#2d2448",
    titleText: "#f0e7ff",
    messageText: "#b8a9d4",
    overlayBg: "rgba(30, 24, 51, 0.75)",
  }
};




const ToastModal = ({ show, type, message, onClose, theme }) => {
  if (!show) return null;

  const getStyles = () => {
    const isDark = theme === "dark";
    const colors = isDark ? TOAST_COLORS.dark : TOAST_COLORS.light;
    const typeColors = type === "success" ? colors.success : colors.error;
    
    return {
      modalOverlay: {
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: colors.modal.overlayBg,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
        backdropFilter: "blur(2px)",
      },
      modalContent: {
        backgroundColor: colors.modal.background,
        borderRadius: "12px",
        padding: "25px",
        width: "350px",
        maxWidth: "90%",
        textAlign: "center",
        boxShadow: isDark 
          ? "0 8px 32px rgba(0, 0, 0, 0.6)" 
          : "0 8px 32px rgba(0, 0, 0, 0.15)",
        border: `1px solid ${colors.modal.border}`,
        animation: "slideIn 0.3s ease-out",
      },
      iconContainer: {
        marginBottom: "15px",
      },
      icon: {
        width: "70px",
        height: "70px",
        borderRadius: "50%",
        backgroundColor: typeColors.iconBg,
        color: "white",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "32px",
        fontWeight: "bold",
        margin: "0 auto",
        boxShadow: `0 4px 20px ${typeColors.iconShadow}`,
        animation: "scaleIn 0.4s ease-out",
      },
      title: {
        fontSize: "22px",
        fontWeight: "600",
        color: colors.modal.titleText,
        marginBottom: "10px",
      },
      message: {
        fontSize: "16px",
        color: colors.modal.messageText,
        lineHeight: "1.5",
        padding: "10px 0",
      },
    };
  };

  const styles = getStyles();

  return (
    <div 
      style={styles.modalOverlay} 
      onClick={onClose}
    >
      <div 
        style={styles.modalContent}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={styles.iconContainer}>
          <div style={styles.icon}>
            {type === "success" ? (
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            ) : (
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            )}
          </div>
        </div>
        <div style={styles.title}>
          {type === "success" ? "Success!" : "Error!"}
        </div>
        <div style={styles.message}>
          {message}
        </div>
      </div>
    </div>
  );
};

// Alternative: Minimal Toast
const MinimalToast = ({ show, type, message, onClose, theme }) => {
  if (!show) return null;

  const isDark = theme === "dark";
  const colors = isDark ? TOAST_COLORS.dark : TOAST_COLORS.light;
  const typeColors = type === "success" ? colors.success : colors.error;

  const getStyles = () => ({
    modalOverlay: {
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: "transparent",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 9999,
      pointerEvents: "none",
    },
    toastContent: {
      backgroundColor: typeColors.iconBg,
      borderRadius: "8px",
      padding: "20px 24px",
      width: "320px",
      maxWidth: "90%",
      textAlign: "center",
      boxShadow: `0 6px 20px ${typeColors.iconShadow}`,
      color: "white",
      pointerEvents: "auto",
      animation: "slideInBottom 0.3s ease-out",
    },
    iconContainer: {
      marginBottom: "12px",
      fontSize: "40px",
      fontWeight: "bold",
    },
    message: {
      fontSize: "16px",
      fontWeight: "500",
      lineHeight: "1.4",
    },
  });

  const styles = getStyles();

  return (
    <div style={styles.modalOverlay} onClick={onClose}>
      <div style={styles.toastContent} onClick={(e) => e.stopPropagation()}>
        <div style={styles.iconContainer}>
          {type === "success" ? "✓" : "✗"}
        </div>
        <div style={styles.message}>{message}</div>
      </div>
    </div>
  );
};

const Breaks = () => {
  const dispatch = useDispatch();
  const state = useSelector((state) => state.common);
  const departmentStore = useSelector((state) => state.department);
  const branchStore = useSelector((state) => state.branch);
  const employeeState = useSelector((state) => state.employee);
  
  const { theme } = useTheme();

  const user = JSON.parse(localStorage.getItem("user_data")) || {};

  const [open, setOpen] = useState(false);
  const [showAssign, setShowAssign] = useState(false);
  const [validated, setValidated] = useState(false);
  const [breakList, setBreakList] = useState([]);

  const [breakData, setBreakData] = useState({
    userId: user?.user_id,
    breakId: null,
    breakName: "",
    breakType: "",
    break_hour: "",
    break_minutes: "",
    logoutTime: "",
    exceededTime: "",
    isLogoutOrExceeded: "0",
    breakTime: "",
    breakTimeValue: "",
    bufferTime: "",
    bufferTimeValue: "",
  });

  const [show, setShow] = useState(false);
  const handleModalClose = () => setShow(false);
  const handleShow = () => setShow(true);
  const [isEdit, setIsEdit] = useState(false);
  const [delId, setDelId] = useState(null);

  const [employeeList, setEmployeeList] = useState([]);
  const [filterEmployeeList, setFilterEmployeeList] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [selectedUsersList, setSelectedUsersList] = useState([]);

  const [branchList, setBranchList] = useState([]);
  const [departmentList, setDepartmentList] = useState([]);
  const [dbState, setDbState] = useState({
    branchId: "",
    departmentId: "",
  });

  const [searchQuery, setSearchQuery] = useState("");

  const isSelectAll =
    selectedUsers.length === employeeList.length && employeeList.length > 0;

  const [breakId, setBreakId] = useState("");

  const [gridApi, setGridApi] = useState(null);
  const onGridReady = (params) => {
    setGridApi(params.api);
  };

  const [toastModal, setToastModal] = useState({
    show: false,
    type: "success",
    message: "",
  });

  const showToastModal = (type, message) => {
    setToastModal({
      show: true,
      type,
      message,
    });
  };

  const hideToastModal = () => {
    setToastModal({
      show: false,
      type: "success",
      message: "",
    });
  };

  const getBreakList = useCallback(() => {
    dispatch(commonGetData(`${getMyBreaksListPath}${user?.user_id}`));
    dispatch(fetchBranchData());
    dispatch(fetchDepartmentData(user.user_id));
  }, []);

  useEffect(() => {
    getBreakList();
  }, []);

  useEffect(() => {
    if (state.commonGetSuccess) {
      setBreakList(state.commonGetData);
      dispatch(initState());
    }
    if (state.commonGetError) {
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
  }, [state, branchStore, departmentStore]);

  const handleClickOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setBreakData({
      ...breakData,
      breakName: "",
      breakType: "",
      break_hour: "",
      break_minutes: "",
      logoutTime: "",
      exceededTime: "",
      isLogoutOrExceeded: "0",
      breakTime: "",
      breakTimeValue: "",
      bufferTime: "",
      bufferTimeValue: "",
    });
    setValidated(false);
    setOpen(false);
    setIsEdit(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name == "break_hour") {
      if (parseInt(value) < 13) {
        setBreakData({
          ...breakData,
          [name]: value,
        });
      }
      return;
    }
    if (
      name == "break_minutes" ||
      name == "bufferTimeValue" ||
      name == "breakTimeValue"
    ) {
      if (value.length < 4) {
        setBreakData({
          ...breakData,
          [name]: value,
        });
      }
      return;
    }
    setBreakData({
      ...breakData,
      [name]: value,
    });
  };

  const incrementValue = (fieldName, maxValue = null) => {
    const currentValue = parseInt(breakData[fieldName] || 0);
    let newValue = currentValue + 1;
    
    if (fieldName === "break_hour" && newValue >= 13) {
      newValue = 12;
    } else if (fieldName === "break_minutes" && newValue >= 60) {
      newValue = 59;
    } else if (maxValue && newValue > maxValue) {
      newValue = maxValue;
    }
    
    setBreakData({
      ...breakData,
      [fieldName]: newValue.toString(),
    });
  };

  const decrementValue = (fieldName) => {
    const currentValue = parseInt(breakData[fieldName] || 0);
    let newValue = currentValue - 1;
    
    if (newValue < 0) {
      newValue = 0;
    }
    
    setBreakData({
      ...breakData,
      [fieldName]: newValue.toString(),
    });
  };

  const handleCheckboxChange = (e) => {
    const { name, checked } = e.target;
    setBreakData({
      ...breakData,
      [name]: checked ? "1" : "0",
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const form = e.currentTarget;
    if (form.checkValidity() === false) {
      setValidated(true);
    } else {
      const d = {
        path: createMyBreaksPath,
        data: breakData,
      };
      dispatch(commonSaveData(d));
    }
  };

  useEffect(() => {
    if (state.commonSuccess) {
      handleClose();
      dispatch(initState());
      setBreakData({
        ...breakData,
        breakName: "",
        breakType: "",
        break_hour: "",
        break_minutes: "",
        logoutTime: "",
        exceededTime: "",
        isLogoutOrExceeded: "0",
        breakTime: "",
        breakTimeValue: "",
        bufferTime: "",
        bufferTimeValue: "",
      });
      getBreakList();
    }

    if (state.commonError) {
      handleClose();
      dispatch(initState());
      setBreakData({
        ...breakData,
        breakName: "",
        breakType: "",
        break_hour: "",
        break_minutes: "",
        logoutTime: "",
        exceededTime: "",
        isLogoutOrExceeded: "0",
        breakTime: "",
        breakTimeValue: "",
        bufferTime: "",
        bufferTimeValue: "",
      });
      getBreakList();
    }
  }, [state]);

  const handleEdit = (row) => {
    setIsEdit(true);
    setBreakData({
      ...breakData,
      breakId: row.breakId,
      breakName: row.break_name,
      breakType: row.break_type,
      break_hour: row.break_duration_hour,
      break_minutes: row.break_duration_minutes,
      logoutTime: row.logoutTime,
      exceededTime: row.exceededTime,
      isLogoutOrExceeded: row.isLogoutOrExceeded,
      breakTime: row.breakTime,
      breakTimeValue: row.breakTimeValue,
      bufferTime: row.bufferTime,
      bufferTimeValue: row.bufferTimeValue,
    });
    handleClickOpen();
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    let d = {
      path: updateBreaksPath,
      data: breakData,
    };
    dispatch(commonSaveData(d));
  };

  const handleDelete = (row) => {
    setDelId(row.breakId);
    handleShow();
  };

  const handleDeleteSubmit = () => {
    let d = {
      path: deleteBreaksPath,
      data: {
        userId: user?.user_id,
        breakId: delId,
      },
    };
    dispatch(commonSaveData(d));
    handleModalClose();
  };

  useEffect(() => {
    if (state.commonSuccess) {
      showToastModal("success", state.commonMessage);
      setOpen(false);
      getBreakList();
      setIsEdit(false);
      closeAssign();
      dispatch(initCommonState());
      
      const timer = setTimeout(() => {
        hideToastModal();
      }, 2000);
      
      return () => clearTimeout(timer);
    }
    if (state.commonError) {
      showToastModal("error", state.commonMessage);
      setOpen(false);
      getBreakList();
      closeAssign();
      dispatch(initCommonState());
      
      const timer = setTimeout(() => {
        hideToastModal();
      }, 2000);
      
      return () => clearTimeout(timer);
    }

    if (employeeState.empGetSuccessOne) {
      const data = employeeState.empGetDataOne;

      if (searchQuery != "") {
        searchEmployees(searchQuery, data)
      } else {
        setEmployeeList(data);
        setFilterEmployeeList(data);

        const slU = data
          ?.filter((v) => v.breakAssignedStatus === "1")
          .map((v) => v.staffId);
        setSelectedUsers(slU);

        const list = data
          ?.filter((v) => v.breakAssignedStatus === "1")
          .map((v) => v);
        setSelectedUsersList(list);
      }
      dispatch(initEmpState())
    }
  }, [state, employeeState]);

  const columns = [
    {
      headerName: "S.No",
      valueGetter: (params) => {
        const currentPage = gridApi ? Math.floor(gridApi.paginationGetCurrentPage()) : 0;
        const pageSize = gridApi ? gridApi.paginationGetPageSize() : 10;
        return currentPage * pageSize + (params.node.rowIndex + 1);
      },
      width: 80,
      suppressSizeToFit: true,
    },
    {
      headerName: "Break Name",
      cellRenderer: (row) => row.data.break_name,
      flex: 1,
    },
    {
      headerName: "Duration Hour",
      cellRenderer: (row) => row.data.break_duration_hour + " h",
    },
    {
      headerName: "Duration Minutes",
      cellRenderer: (row) => row.data.break_duration_minutes + " m",
    },
    {
      headerName: "Status",
      cellRenderer: (rowData) => {
        return rowData.data.status == 1 ? "Active" : "InActive";
      },
    },
    {
      headerName: "Actions",
      width: "200px",
      cellRenderer: (row) => {
        return (
          <div>
            {HasPermission("Break", "create") && (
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

            {HasPermission("Break", "edit") && (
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

            {HasPermission("Break", "delete") && (
              <RiDeleteBinLine className="delete-icon"
                style={{ cursor: "pointer", fontSize: 30, color: "red" }}
                onClick={() => handleDelete(row.data)}
              />
            )}

            {!HasPermission("Break", "edit") &&
              !HasPermission("Break", "delete") &&
              "-"}
          </div>
        );
      },
      ignoreRowClick: true,
      allowOverflow: true,
      button: true,
      width: "200px",
    },
  ];

  const paginationPageSize = 10;
  const preSubmit = () => {
    let elem = document.querySelector("#submitBtn");
    if (elem) {
      elem.click();
    }
  };

  const openAssign = () => {
    setShowAssign(true);
  };

  const closeAssign = () => {
    setShowAssign(false);
    setSearchQuery("")
    setDbState((pre) => ({
      ...pre,
      branchId: "",
      departmentId: "",
    }))
  };

  useEffect(() => {
    const path = getBreakStaffListPath(user.user_id, breakId, dbState.branchId, dbState.departmentId);
    dispatch(getEmployeeDataOne(path));
  }, [breakId, dbState.branchId, dbState.departmentId])

  const [outletName, setOutletName] = useState("");

  const handleAssignId = (data) => {
    setBreakId(data.breakId);
    setOutletName(data.break_name);
    setTimeout(() => {
      openAssign();
    });
  };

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

  const handleInputChange = ({ target: { name, value } }) => {
    setDbState((preState) => ({
      ...preState,
      [name]: value,
    }));
  };

  const handleAssignBreakSubmit = (e) => {
    e.preventDefault();
    const data = {
      path: assignEmployeeBreakPath,
      data: {
        userId: user.user_id,
        staffId: selectedUsers.toString(),
        breakId: breakId,
      },
    };
    dispatch(commonSaveData(data));
  };

  const [backPath, setBackPath] = useState("/setting/")

  useEffect(() => {
    if (localStorage.getItem("emp-redirect")) {
      setBackPath(localStorage.getItem("emp-redirect"))
    } else {
      setBackPath("/setting/")
    }
  }, [])

  return (
    <div
      className="SettingBody"
      style={{
        position: "fixed",
        width: "calc(100%)",
        height: "100%",
        backgroundColor: "transparent",
      }}
    >
      <ToastModal
        show={toastModal.show}
        type={toastModal.type}
        message={toastModal.message}
        onClose={hideToastModal}
        theme={theme}
      />

      {/* Alternative minimal toast (uncomment to use) */}
      {/* <MinimalToast
        show={toastModal.show}
        type={toastModal.type}
        message={toastModal.message}
        onClose={hideToastModal}
        theme={theme}
      /> */}

      <Modal show={show} onHide={handleModalClose} backdrop="static">
        <Modal.Header closeButton>
          <Modal.Title className="color-white">Delete Break</Modal.Title>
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

      <div
        className="SettingBody-card mt-1"
        style={{ width: "100%", backgroundColor: "transparent" }}
      >
        <Widgets
          icon={
            <WidgetsIcon
              icon={
                <Link to={backPath} className="icon-color">
                  <ArrowBackIcon />
                </Link>
              }
              title="Company Breaks"
            />
          }
          button={
            HasPermission("Break", "create") && (
              <ButtonCom
                type={"button"}
                class_name={"universal-btn border-radius-8px"}
                text={"Add Break"}
                ext
                url_or_onclick={handleClickOpen}
                icon={<AddIcon />}
                width={""}
              />
            )
          }
          body={
            <>
              <div
                className="ag-theme-quartz custom-grid"
                style={{
                  height: "calc(100vh - 220px)",
                  width: "100%",
                  padding: "20px",
                }}
              >
                <AgGridReact
                  rowData={Array.isArray(breakList) ? breakList : []}
                  columnDefs={columns}
                  domLayout="autoHeight"
                  pagination={true}
                  paginationPageSize={paginationPageSize}
                  onGridReady={onGridReady}
                  onPaginationChanged={() => {
                    if (gridApi) {
                      gridApi.refreshCells({ force: true });
                    }
                  }}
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
          maxWidth={"sm"}
          open={open}
          onClose={handleClose}
        >
          <DialogTitle id="alert-dialog-title" className="dialog-title">
            <div className="dialog-title-icon">
              <span className="close-icon" onClick={handleClose}>
                X
              </span>
              <span className="title">
                {isEdit ? "Update Break" : "Add New Break"}
              </span>
            </div>
            <button className="universal-btn" onClick={preSubmit}>
              {isEdit ? "Update" : "Add"}
            </button>
          </DialogTitle>

          <div style={{ overflow: "auto" }}>
            <Form
              noValidate
              validated={validated}
              onSubmit={isEdit ? handleEditSubmit : handleSubmit}
            >
              <DialogContent>
                <Row>
                  <Col sm="12">
                    <Form.Group className="mb-2">
                      <Form.Label className="color-white">
                        Break Name <span style={{ color: "red" }}> *</span>
                      </Form.Label>
                      <Form.Control
                        type="text"
                        name="breakName"
                        value={breakData.breakName}
                        placeholder="Enter Break Name"
                        onChange={handleChange}
                        className="universal-input"
                        required
                      />
                      <Form.Control.Feedback type={"invalid"}>
                        Please provide valid break name.
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                </Row>
                <Row>
                  <Col sm="6">
                    <Form.Group>
                      <Form.Label className="color-white">Hour</Form.Label>
                      <div style={{ position: "relative" }}>
                        <Form.Control
                          type="text"
                          name="break_hour"
                          value={breakData.break_hour}
                          placeholder="Enter hours"
                          onChange={handleChange}
                          className="universal-input"
                          required
                          style={{ paddingRight: "45px" }}
                        />
                        <div style={{
                          position: "absolute",
                          right: "10px",
                          top: "50%",
                          transform: "translateY(-50%)",
                          display: "flex",
                          flexDirection: "column",
                          gap: "2px",
                          zIndex: 10
                        }}>
                          <button
                            type="button"
                            onClick={() => incrementValue("break_hour")}
                            style={{
                              border: "1px solid rgba(255, 255, 255, 0.2)",
                              background: "rgba(99, 102, 241, 0.1)",
                              cursor: "pointer",
                              padding: "0",
                              fontSize: "14px",
                              fontWeight: "bold",
                              lineHeight: "1",
                              color: "#ffffff",
                              width: "22px",
                              height: "18px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              borderRadius: "3px",
                              transition: "all 0.2s ease"
                            }}
                            onMouseOver={(e) => {
                              e.currentTarget.style.background = "rgba(99, 102, 241, 0.2)";
                              e.currentTarget.style.borderColor = "rgba(99, 102, 241, 0.4)";
                            }}
                            onMouseOut={(e) => {
                              e.currentTarget.style.background = "rgba(99, 102, 241, 0.1)";
                              e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.2)";
                            }}
                          >
                            +
                          </button>
                          <button
                            type="button"
                            onClick={() => decrementValue("break_hour")}
                            style={{
                              border: "1px solid rgba(255, 255, 255, 0.2)",
                              background: "rgba(99, 102, 241, 0.1)",
                              cursor: "pointer",
                              padding: "0",
                              fontSize: "16px",
                              fontWeight: "bold",
                              lineHeight: "1",
                              color: "#ffffff",
                              width: "22px",
                              height: "18px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              borderRadius: "3px",
                              transition: "all 0.2s ease"
                            }}
                            onMouseOver={(e) => {
                              e.currentTarget.style.background = "rgba(99, 102, 241, 0.2)";
                              e.currentTarget.style.borderColor = "rgba(99, 102, 241, 0.4)";
                            }}
                            onMouseOut={(e) => {
                              e.currentTarget.style.background = "rgba(99, 102, 241, 0.1)";
                              e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.2)";
                            }}
                          >
                            −
                          </button>
                        </div>
                      </div>
                      <Form.Control.Feedback type={"invalid"}>
                        Please provide valid hours.
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                  <Col sm="6">
                    <Form.Group>
                      <Form.Label className="color-white">Minutes</Form.Label>
                      <div style={{ position: "relative" }}>
                        <Form.Control
                          type="text"
                          name="break_minutes"
                          value={breakData.break_minutes}
                          placeholder="Enter minutes"
                          onChange={handleChange}
                          className="universal-input"
                          required
                          style={{ paddingRight: "45px" }}
                        />
                        <div style={{
                          position: "absolute",
                          right: "10px",
                          top: "50%",
                          transform: "translateY(-50%)",
                          display: "flex",
                          flexDirection: "column",
                          gap: "4px",
                          zIndex: 10
                        }}>
                          <button
                            type="button"
                            onClick={() => incrementValue("break_minutes")}
                            style={{
                              border: "1px solid rgba(255, 255, 255, 0.2)",
                              background: "rgba(99, 102, 241, 0.1)",
                              cursor: "pointer",
                              padding: "0",
                              fontSize: "14px",
                              fontWeight: "bold",
                              lineHeight: "1",
                              color: "#ffffff",
                              width: "22px",
                              height: "18px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              borderRadius: "3px",
                              transition: "all 0.2s ease"
                            }}
                            onMouseOver={(e) => {
                              e.currentTarget.style.background = "rgba(99, 102, 241, 0.2)";
                              e.currentTarget.style.borderColor = "rgba(99, 102, 241, 0.4)";
                            }}
                            onMouseOut={(e) => {
                              e.currentTarget.style.background = "rgba(99, 102, 241, 0.1)";
                              e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.2)";
                            }}
                          >
                            +
                          </button>
                          <button
                            type="button"
                            onClick={() => decrementValue("break_minutes")}
                            style={{
                              border: "1px solid rgba(255, 255, 255, 0.2)",
                              background: "rgba(99, 102, 241, 0.1)",
                              cursor: "pointer",
                              padding: "0",
                              fontSize: "16px",
                              fontWeight: "bold",
                              lineHeight: "1",
                              color: "#ffffff",
                              width: "22px",
                              height: "18px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              borderRadius: "3px",
                              transition: "all 0.2s ease"
                            }}
                            onMouseOver={(e) => {
                              e.currentTarget.style.background = "rgba(99, 102, 241, 0.2)";
                              e.currentTarget.style.borderColor = "rgba(99, 102, 241, 0.4)";
                            }}
                            onMouseOut={(e) => {
                              e.currentTarget.style.background = "rgba(99, 102, 241, 0.1)";
                              e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.2)";
                            }}
                          >
                            −
                          </button>
                        </div>
                      </div>
                      <Form.Control.Feedback type={"invalid"}>
                        Please provide valid minutes.
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>

                  <Col sm="12" className="mt-2">
                    <Form.Group>
                      <Form.Check
                        className="color-white"
                        type="radio"
                        name="isLogoutOrExceeded"
                        value={"1"}
                        label="Log out the user if break time exceeds"
                        checked={breakData.isLogoutOrExceeded == "1"}
                        onChange={(e) =>
                          setBreakData({
                            ...breakData,
                            isLogoutOrExceeded: e.target.value,
                          })
                        }
                      />
                    </Form.Group>
                  </Col>

                  <Col sm="6" className="mt-2">
                    <center>
                      <span
                        className="color-white"
                        style={{ position: "relative", top: "-3px" }}
                      >
                        OR
                      </span>
                    </center>
                  </Col>

                  <Col sm="12">
                    <Form.Group>
                      <Form.Check
                        className="color-white"
                        type="radio"
                        name="isLogoutOrExceeded"
                        value="2"
                        label="Deduct only the exceeded time from working hours"
                        checked={breakData.isLogoutOrExceeded == "2"}
                        onChange={(e) =>
                          setBreakData({
                            ...breakData,
                            isLogoutOrExceeded: e.target.value,
                          })
                        }
                      />
                    </Form.Group>
                  </Col>

                  <Col sm="12" className="mt-1">
                    <Form.Group>
                      <Form.Check
                        className="color-white"
                        type="checkbox"
                        name="breakTime"
                        label="Enable break time notification"
                        checked={breakData.breakTime == "1"}
                        onChange={(e) =>
                          setBreakData({
                            ...breakData,
                            breakTime: e.target.checked,
                          })
                        }
                      />

                      {breakData.breakTime == "1" && (
                        <Form.Control
                          className="universal-input mt-2 mb-2"
                          type="text"
                          name="breakTimeValue"
                          value={breakData.breakTimeValue}
                          placeholder="Enter notification time in minutes"
                          onChange={handleChange}
                        />
                      )}
                    </Form.Group>
                  </Col>

                  <Col sm="12" className="mt-1">
                    <Form.Group>
                      <Form.Check
                        className="color-white"
                        type="checkbox"
                        name="bufferTime"
                        label="Enable buffer time"
                        checked={breakData.bufferTime == "1"}
                        onChange={(e) =>
                          setBreakData({
                            ...breakData,
                            bufferTime: e.target.checked,
                          })
                        }
                      />

                      {breakData.bufferTime == "1" && (
                        <Form.Control
                          className="universal-input grayPlaceholder mt-2 mb-2"
                          type="text"
                          name="bufferTimeValue"
                          value={breakData.bufferTimeValue}
                          placeholder="Enter buffer time in minutes"
                          onChange={handleChange}
                        />
                      )}
                    </Form.Group>
                  </Col>
                </Row>
              </DialogContent>
              <DialogActions>
                <Button
                  variant="contained"
                  color="info"
                  type="submit"
                  style={{
                    fontWeight: "300",
                    fontSize: "14px",
                    height: "30px",
                    width: "100px",
                    display: "none",
                  }}
                  className="universal-btn"
                  id="submitBtn"
                >
                  Save
                </Button>
              </DialogActions>
            </Form>
          </div>
        </Dialog>

        <AssignEmployee
          isOpen={showAssign}
          closeOpenDialog={closeAssign}
          submitData={handleAssignBreakSubmit}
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
      </div>

      <style>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes scaleIn {
          from {
            transform: scale(0.8);
            opacity: 0;
          }
          to {
            transform: scale(1);
            opacity: 1;
          }
        }

        @keyframes slideInBottom {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
};

export default Breaks;