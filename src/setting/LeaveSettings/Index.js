import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import AddIcon from "@mui/icons-material/Add";
import { PiPencilSimpleLineBold, PiUserCheck } from "react-icons/pi";
import { RiDeleteBinLine } from "react-icons/ri";
import { MdOutlineCalendarMonth } from "react-icons/md";
import { IoTimeOutline } from "react-icons/io5";
import { HiOutlineUserGroup } from "react-icons/hi2";
import { TbCalendarStats } from "react-icons/tb";
import ButtonCom from "../../components/button/button";
import { ToastContainer } from "react-toastify";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import { Form } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import { fetchBranchData, initBranchState } from "../../redux/slices/branchSlice";
import { fetchDepartmentData, initDepartState } from "../../redux/slices/departmentSlice.js";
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

const getLeaveTypeListPath = (userId, moduleId) =>
  `/get-leave-type-main/${userId}/${moduleId}`;

const safeFetch = async (url) => {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    const response = await fetch(url, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    if (!response.ok) return null;
    const ct = response.headers.get("content-type");
    if (!ct || !ct.includes("application/json")) return null;
    return await response.json();
  } catch {
    return null;
  }
};

// ─── Helper: extract leave balance from any field name ───────────────────────
const getLeaveBalance = (leave) =>
  leave?.leaveBalance ??
  leave?.leave_balance ??
  leave?.leaveCount ??
  leave?.leave_count ??
  leave?.days ??
  leave?.totalDays ??
  leave?.total_days ??
  leave?.leaveDay ??
  leave?.leave_day ??
  0;

// ─── Helper: extract leave name from any field name ───────────────────────────
const getLeaveName = (leave) =>
  leave?.leaveName ||
  leave?.leave_name ||
  leave?.leaveTypeName ||
  leave?.leave_type_name ||
  leave?.name ||
  "Unnamed Leave";

// ─── Theme tokens ─────────────────────────────────────────────────────────────
const buildTheme = (isDark) => ({
  bgPage:      isDark ? "#0D0B19" : "#F5F7FA",
  bgCard:      isDark ? "#19152C" : "#FFFFFF",
  bgCardAlt:   isDark ? "#1E1932" : "#F8FAFF",
  bgInput:     isDark ? "#161421" : "#FFFFFF",
  textPrimary: isDark ? "#E3E2EB" : "#1A1A2E",
  textMuted:   isDark ? "#9998A2" : "#6B6B8A",
  textPlaceholder: isDark ? "#9998A2" : "#8A8AA8",
  border:      isDark ? "#2D2A45" : "#E0E0F0",
  borderInput: isDark ? "#3D3A58" : "#E0E0F0",
  borderFocus: isDark ? "#8660F8" : "#6C63FF",
  focusShadow: isDark ? "rgba(134,96,248,0.18)" : "rgba(108,99,255,0.15)",
  primary:     isDark ? "#8660F8" : "#6C63FF",
  gradient:    isDark
    ? "linear-gradient(135deg,#8660F8,#7550E8)"
    : "linear-gradient(135deg,#6C63FF,#5A52D5)",
  success:     isDark ? "#22C55E" : "#16A34A",
  successBg:   isDark ? "rgba(34,197,94,0.12)"  : "rgba(22,163,74,0.08)",
  successBrd:  isDark ? "rgba(34,197,94,0.35)"  : "rgba(22,163,74,0.35)",
  danger:      "#EF4444",
  dangerBg:    isDark ? "rgba(239,68,68,0.12)"  : "rgba(239,68,68,0.08)",
  dangerBrd:   isDark ? "rgba(239,68,68,0.4)"   : "rgba(239,68,68,0.3)",
  warning:     isDark ? "#F59E0B" : "#D97706",
  warningBg:   isDark ? "rgba(245,158,11,0.12)" : "rgba(217,119,6,0.08)",
  warningBrd:  isDark ? "rgba(245,158,11,0.4)"  : "rgba(217,119,6,0.35)",
  info:        "#37AC7E",
  infoBg:      isDark ? "rgba(55,172,126,0.12)" : "rgba(55,172,126,0.08)",
  infoBrd:     isDark ? "rgba(55,172,126,0.4)"  : "rgba(55,172,126,0.35)",
  typeRowBg:   isDark ? "rgba(134,96,248,0.08)" : "rgba(108,99,255,0.05)",
  typeRowBrd:  isDark ? "rgba(134,96,248,0.2)"  : "rgba(108,99,255,0.12)",
  typeBadgeBg: isDark ? "rgba(134,96,248,0.15)" : "rgba(108,99,255,0.1)",
  emptyBg:     isDark ? "rgba(255,255,255,0.03)": "rgba(108,99,255,0.03)",
  addHoverBg:  isDark ? "#1E1932" : "#F8FAFF",
  cardShadow:  isDark
    ? "0 2px 16px rgba(0,0,0,0.4)"
    : "0 2px 10px rgba(0,0,0,0.05),0 1px 3px rgba(0,0,0,0.03)",
  cardHoverShadow: isDark
    ? "0 10px 28px rgba(134,96,248,0.22)"
    : "0 8px 22px rgba(108,99,255,0.13)",
  dialogShadow: isDark
    ? "0 24px 60px rgba(0,0,0,0.65)"
    : "0 16px 48px rgba(0,0,0,0.1)",
  primaryShadow: isDark
    ? "0 4px 14px rgba(134,96,248,0.4)"
    : "0 4px 12px rgba(108,99,255,0.32)",
  dangerShadow: "0 4px 12px rgba(239,68,68,0.28)",
  successShadow:"0 3px 10px rgba(34,197,94,0.28)",
  shimmerColor: isDark ? "rgba(255,255,255,0.04)" : "rgba(108,99,255,0.03)",
});

// ─── Static styles (injected once) ───────────────────────────────────────────
const STATIC_STYLES = `
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap');

.lm-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px,1fr));
  gap: 16px;
  max-width: 1600px;
  margin: 0 auto;
}
@media(max-width:1200px){ .lm-grid{ grid-template-columns:repeat(auto-fill,minmax(240px,1fr)); gap:14px; } }
@media(max-width:768px) { .lm-grid{ grid-template-columns:1fr; gap:12px; } }

.lm-card {
  position: relative;
  border-radius: 12px;
  overflow: hidden;
  font-family: 'Outfit',sans-serif;
  transition: transform 0.28s cubic-bezier(0.4,0,0.2,1), box-shadow 0.28s ease;
  will-change: transform;
}
.lm-card:hover { transform: translateY(-3px); }

.lm-shimmer {
  position: absolute; top:0; left:-100%;
  width:100%; height:100%; z-index:1; pointer-events:none;
  transition: left 0.5s;
}
.lm-card:hover .lm-shimmer { left:100%; }

.lm-sep { border-bottom-width: 1px; border-bottom-style: solid; }

.lm-add-card {
  border-radius: 12px;
  border-width: 2px;
  border-style: dashed;
  min-height: 290px;
  display: flex; flex-direction:column;
  align-items:center; justify-content:center;
  cursor:pointer;
  font-family:'Outfit',sans-serif;
  transition: border-color 0.22s, background 0.22s, box-shadow 0.22s;
}

.lm-type-row {
  display:flex; justify-content:space-between; align-items:center;
  padding: 4px 8px; border-radius:5px; margin-bottom:4px;
  border-width:1px; border-style:solid;
  transition: transform 0.15s;
}
.lm-type-row:last-child { margin-bottom:0; }
.lm-type-row:hover { transform:scale(1.01); }

.lm-btn {
  display:flex; flex-direction:column; align-items:center; gap:2px;
  padding:7px 6px;
  border:none; border-radius:7px;
  cursor:pointer;
  font-family:'Outfit',sans-serif;
  font-size:10px; font-weight:600;
  text-transform:uppercase; letter-spacing:0.5px;
  color:#ffffff;
  transition: transform 0.18s ease, box-shadow 0.18s ease;
  position:relative; overflow:hidden;
}
.lm-btn::after {
  content:''; position:absolute; inset:0;
  background:rgba(255,255,255,0);
  transition:background 0.18s;
}
.lm-btn:hover::after { background:rgba(255,255,255,0.1); }
.lm-btn:hover { transform:translateY(-1px); }
.lm-btn:active { transform:scale(0.97); }
.lm-btn-link { text-decoration:none; }

.lm-skel {
  border-radius:4px;
  animation: lmSkelPulse 1.5s ease-in-out infinite;
}
@keyframes lmSkelPulse {
  0%,100%{ opacity:0.45; }
  50%{ opacity:0.9; }
}

.lm-in { animation: lmIn 0.35s ease-out; }
@keyframes lmIn {
  from{ opacity:0; transform:translateY(10px); }
  to{ opacity:1; transform:translateY(0); }
}

.lm-num { animation: lmNum 0.4s ease-out; }
@keyframes lmNum {
  from{ opacity:0; transform:translateY(5px); }
  to{ opacity:1; transform:translateY(0); }
}

.lm-scroll::-webkit-scrollbar{ width:4px; }
.lm-scroll::-webkit-scrollbar-track{ background:transparent; }

.lm-dialog .form-control {
  font-family:'Outfit',sans-serif !important;
  font-size:12px !important;
  border-radius:8px !important;
  padding:9px 12px !important;
  transition: border-color 0.2s, box-shadow 0.2s !important;
}

.MuiDialog-root { position: fixed !important; z-index: 1300 !important; }
.MuiBackdrop-root { position: fixed !important; top: 0 !important; left: 0 !important; right: 0 !important; bottom: 0 !important; }
.SettingBody { position: relative !important; z-index: 1 !important; }
`;

if (typeof document !== "undefined" && !document.getElementById("lm-static-styles")) {
  const el = document.createElement("style");
  el.id = "lm-static-styles";
  el.textContent = STATIC_STYLES;
  document.head.appendChild(el);
}

// ─── Theme style injection ────────────────────────────────────────────────────
const useThemeStyles = (isDark) => {
  const styleRef = useRef(null);
  useEffect(() => {
    const t = buildTheme(isDark);
    const css = `
      .lm-card { background:${t.bgCard}; border:1px solid ${t.border}; box-shadow:${t.cardShadow}; }
      .lm-card:hover { box-shadow:${t.cardHoverShadow}; }
      .lm-shimmer { background:linear-gradient(90deg,transparent,${t.shimmerColor},transparent); }
      .lm-sep { border-bottom-color:${t.border}; }
      .lm-add-card { background:${t.bgCard}; border-color:${t.border}; }
      .lm-add-card:hover { border-color:${t.primary}; background:${t.addHoverBg}; box-shadow:${t.cardHoverShadow}; }
      .lm-type-row { background:${t.typeRowBg}; border-color:${t.typeRowBrd}; }
      .lm-skel { background:${t.border}; }
      .lm-scroll::-webkit-scrollbar-thumb { background:${t.border}; border-radius:4px; }
      .lm-dialog .form-control { background-color:${t.bgInput} !important; color:${t.textPrimary} !important; border:1px solid ${t.borderInput} !important; }
      .lm-dialog .form-control::placeholder { color:${t.textPlaceholder} !important; opacity:1 !important; }
      .lm-dialog .form-control:focus { outline:none !important; border-color:${t.borderFocus} !important; box-shadow:0 0 0 3px ${t.focusShadow} !important; background-color:${t.bgInput} !important; }
    `;
    if (!styleRef.current) {
      const el = document.createElement("style");
      el.id = "lm-theme-styles";
      document.head.appendChild(el);
      styleRef.current = el;
    }
    styleRef.current.textContent = css;
  }, [isDark]);
};

// ─── Month helper ─────────────────────────────────────────────────────────────
const MONTHS = ["January","February","March","April","May","June",
  "July","August","September","October","November","December"];
const getFullMonthName = (m) => {
  const n = parseInt(m);
  return (!m || isNaN(n) || n < 1 || n > 12) ? "" : MONTHS[n - 1];
};

// ════════════════════════════════════════════════════════════════════════════════
const LeaveModule = () => {
  const navigate = useNavigate();
  const toast    = useToast();
  const user     = JSON.parse(localStorage.getItem("user_data")) || {};

  const dispatch        = useDispatch();
  const commonStore     = useSelector((s) => s.common);
  const branchStore     = useSelector((s) => s.branch);
  const departmentStore = useSelector((s) => s.department);
  const themeStore      = useSelector((s) => s.theme);

  const isDark = themeStore?.theme === "dark" || !themeStore?.theme;

  useThemeStyles(isDark);
  const t = useMemo(() => buildTheme(isDark), [isDark]);

  // ── State ──────────────────────────────────────────────────────────────────
  const [isSave, setIsSave]                         = useState(false);
  const [moduleList, setModuleList]                 = useState([]);
  const [branchList, setBranchList]                 = useState([]);
  const [departmentList, setDepartmentList]         = useState([]);
  const [showDelete, setShowDelete]                 = useState(false);
  const [deleteId, setDeleteId]                     = useState(null);
  const [showCreate, setShowCreate]                 = useState(false);
  const [showAssign, setShowAssign]                 = useState(false);
  const [moduleName, setModuleName]                 = useState("");
  const [employeeList, setEmployeeList]             = useState([]);
  const [filterEmployeeList, setFilterEmployeeList] = useState([]);
  const [leave_id, set_leave_id]                   = useState("");
  const [selectedUsers, setSelectedUsers]           = useState([]);
  const [selectedUsersList, setSelectedUsersList]   = useState([]);
  const [searchQuery, setSearchQuery]               = useState("");
  const [outletName, setOutletName]                 = useState("");
  const [isLoadingStats, setIsLoadingStats]         = useState(false);
  const [statsError, setStatsError]                 = useState(false);
  const [moduleStats, setModuleStats]               = useState({});
  const [filterState, setFilterState]               = useState({ branchId: "", departmentId: "" });

  const isSelectAll =
    selectedUsers?.length === employeeList?.length && employeeList?.length > 0;

  // ── Stable styles ──────────────────────────────────────────────────────────
  const btnCancel = useMemo(() => ({
    fontFamily: "'Outfit',sans-serif", fontSize: "12px", fontWeight: 600,
    borderRadius: "8px", cursor: "pointer", padding: "8px 20px",
    background: "transparent", border: `1px solid ${t.border}`, color: t.textPrimary,
    transition: "filter 0.15s",
  }), [t]);

  const btnPrimary = useMemo(() => ({
    fontFamily: "'Outfit',sans-serif", fontSize: "12px", fontWeight: 600,
    borderRadius: "8px", cursor: "pointer", padding: "8px 20px",
    border: "none", background: t.gradient, color: "#fff", boxShadow: t.primaryShadow,
  }), [t]);

  const btnDanger = useMemo(() => ({
    fontFamily: "'Outfit',sans-serif", fontSize: "12px", fontWeight: 600,
    borderRadius: "8px", cursor: "pointer", padding: "8px 20px",
    border: "none", background: "linear-gradient(135deg,#EF4444,#DC2626)",
    color: "#fff", boxShadow: t.dangerShadow,
  }), [t]);

  const dlgPaper = useMemo(() => ({
    backgroundColor: t.bgCard,
    border: `1px solid ${t.border}`,
    borderRadius: "12px",
    color: t.textPrimary,
    fontFamily: "'Outfit',sans-serif",
    boxShadow: t.dialogShadow,
  }), [t]);

  // ── Handlers ───────────────────────────────────────────────────────────────
  const handleDeleteClose   = useCallback(() => { setShowDelete(false); setDeleteId(null); }, []);
  const handleDelete        = useCallback((id) => { setDeleteId(id); setShowDelete(true); }, []);

  const handleDeleteSubmit  = useCallback(() => {
    dispatch(commonSaveData({
      path: deleteLeaveMainPath,
      data: { userId: user.user_id, leaveId: deleteId },
    }));
    handleDeleteClose();
  }, [dispatch, deleteId, user.user_id, handleDeleteClose]);

  const handleCreateClose   = useCallback(() => { setShowCreate(false); setModuleName(""); }, []);
  const handleCreateOpen    = useCallback(() => setShowCreate(true), []);

  const handleAssignClose   = useCallback(() => {
    setShowAssign(false);
    setSelectedUsers([]);
    setSearchQuery("");
    setFilterState({ branchId: "", departmentId: "" });
  }, []);
  const handleAssignOpen    = useCallback(() => setShowAssign(true), []);

  const createLeaveModule   = useCallback((e) => {
    e.preventDefault();
    if (!moduleName.trim()) { toast.error("Please enter a module name"); return; }
    dispatch(commonSaveData({
      path: insertLeaveMainPath,
      data: { userId: user.user_id, moduleName },
    }));
    setIsSave(true);
  }, [moduleName, dispatch, user.user_id, toast]);

  const getLeaveModuleList  = useCallback(() => {
    dispatch(commonGetDataFourth(`${getLeaveMain}${user.user_id}`));
    dispatch(fetchBranchData());
    dispatch(fetchDepartmentData(user.user_id));
  }, [user.user_id, dispatch]);

  const getEmployeeList     = useCallback((leaveId) => {
    dispatch(commonGetData(
      getStaffLeaveListPath(user.user_id, leaveId, filterState.branchId, filterState.departmentId)
    ));
  }, [user.user_id, filterState.branchId, filterState.departmentId, dispatch]);

  const handleAssignId      = useCallback((data) => {
    set_leave_id(data.moduleId);
    setOutletName(data.moduleName);
    getEmployeeList(data.moduleId);
  }, [getEmployeeList]);

  const selectUser          = useCallback((event, userId, userObj) => {
    const checked = event.target.checked;
    setSelectedUsers((p) => checked ? [...p, userId] : p.filter((id) => id !== userId));
    setSelectedUsersList((p) => checked ? [...p, userObj] : p.filter((u) => u.staffId !== userObj.staffId));
  }, []);

  const SelectAll           = useCallback((event) => {
    if (event.target.checked) {
      setSelectedUsers(employeeList.map((r) => r.staffId));
      setSelectedUsersList(employeeList);
    } else {
      setSelectedUsers([]);
      setSelectedUsersList([]);
    }
  }, [employeeList]);

  const handleAssignSubmit  = useCallback((e) => {
    e.preventDefault();
    if (!selectedUsers || selectedUsers.length === 0) {
      toast.error("Please select at least one employee"); return;
    }
    dispatch(commonSaveData({
      path: assignLeaveEmployee,
      data: { userId: user.user_id, staffId: selectedUsers.toString(), moduleId: leave_id },
    }));
  }, [selectedUsers, dispatch, user.user_id, leave_id, toast]);

  const handleInputChange   = useCallback(({ target: { name, value } }) =>
    setFilterState((p) => ({ ...p, [name]: value })), []);

  // ── Effects ────────────────────────────────────────────────────────────────
  useEffect(() => { getLeaveModuleList(); }, [getLeaveModuleList]);

  useEffect(() => {
    if (commonStore.commonSuccess) {
      toast.success(commonStore.commonMessage);
      handleAssignClose();
      getLeaveModuleList();
      handleCreateClose();
      setSearchQuery("");
      setFilterState({ branchId: "", departmentId: "" });
      if (isSave) {
        setIsSave(false);
        navigate(`/leave-attendance/${commonStore.commonData.id}`);
      }
    }
    if (commonStore.commonError) { toast.error(commonStore.commonMessage); setSearchQuery(""); }
    if (departmentStore.depGetSuccess) { setDepartmentList(departmentStore.depGetData); dispatch(initDepartState()); }
    if (branchStore.brnGetSuccess)     { setBranchList(branchStore.brnGetData);         dispatch(initBranchState()); }
  }, [commonStore, departmentStore, branchStore, dispatch, getLeaveModuleList, isSave, navigate, toast, handleCreateClose, handleAssignClose]);

  // ── Module list + stats ────────────────────────────────────────────────────
  useEffect(() => {
    if (!commonStore.commonGetFourthSuccess) return;
    const list = commonStore.commonGetFourthData || [];
    setModuleList(list);
    dispatch(initCommonState());

    if (list.length === 0) {
      setModuleStats({});
      setIsLoadingStats(false);
      return;
    }

    const init = {};
    list.forEach((m) => {
      init[m.moduleId] = { loading: true, assignedEmployees: 0, leaveTypes: [] };
    });
    setModuleStats(init);
    setIsLoadingStats(true);
    setStatsError(false);

    (async () => {
      try {
        const results = await Promise.allSettled(
          list.map(async (mod) => {
            try {
              const [staffData, leaveData] = await Promise.all([
                safeFetch(getStaffLeaveListPath(user.user_id, mod.moduleId, "", "")),
                safeFetch(getLeaveTypeListPath(user.user_id, mod.moduleId)),
              ]);

              // Debug: log first item to discover field names in dev
              if (process.env.NODE_ENV === "development") {
                if (leaveData?.length > 0) console.log("[LeaveModule] leaveData fields:", Object.keys(leaveData[0]), leaveData[0]);
                if (staffData?.length > 0)  console.log("[LeaveModule] staffData fields:",  Object.keys(staffData[0]),  staffData[0]);
              }

              const assigned = Array.isArray(staffData)
                ? staffData.filter((v) => v.leaveAssignedStatus === "1" || v.leaveAssignedStatus === 1).length
                : 0;

              return {
                moduleId: mod.moduleId,
                data: {
                  loading: false,
                  assignedEmployees: assigned,
                  leaveTypes: Array.isArray(leaveData) ? leaveData : [],
                },
              };
            } catch {
              return {
                moduleId: mod.moduleId,
                data: { loading: false, assignedEmployees: 0, leaveTypes: [] },
              };
            }
          })
        );

        setModuleStats((prev) => {
          const next = { ...prev };
          results.forEach((result) => {
            const r = result.status === "fulfilled" ? result.value : null;
            if (r) next[r.moduleId] = r.data;
          });
          list.forEach((m) => {
            if (next[m.moduleId]?.loading) {
              next[m.moduleId] = { loading: false, assignedEmployees: 0, leaveTypes: [] };
            }
          });
          return next;
        });
      } catch {
        setStatsError(true);
        setModuleStats((prev) => {
          const next = { ...prev };
          list.forEach((m) => {
            next[m.moduleId] = { loading: false, assignedEmployees: 0, leaveTypes: [] };
          });
          return next;
        });
      } finally {
        setIsLoadingStats(false);
      }
    })();
  }, [commonStore.commonGetFourthSuccess, commonStore.commonGetFourthData, user.user_id, dispatch]);

  useEffect(() => {
    if (leave_id) {
      dispatch(commonGetData(
        getStaffLeaveListPath(user.user_id, leave_id, filterState.branchId, filterState.departmentId)
      ));
    }
  }, [filterState.branchId, filterState.departmentId, leave_id, user.user_id, dispatch]);

  useEffect(() => {
    if (!commonStore.commonGetSuccess) return;
    const data = commonStore.commonGetData || [];
    setEmployeeList(data);
    setFilterEmployeeList(data);
    if (data.length > 0) {
      setSelectedUsers(data.filter((v) => v.leaveAssignedStatus === "1" || v.leaveAssignedStatus === 1).map((s) => s.staffId));
      setSelectedUsersList(data.filter((v) => v.leaveAssignedStatus === "1" || v.leaveAssignedStatus === 1));
    }
    dispatch(initCommonState());
  }, [commonStore.commonGetSuccess]);

  useEffect(() => {
    if (searchQuery !== "" && filterEmployeeList.length > 0) {
      setEmployeeList(
        filterEmployeeList.filter((v) =>
          v.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          v.employee_id?.toLowerCase().includes(searchQuery.toLowerCase())
        )
      );
    } else if (searchQuery === "") {
      setEmployeeList(filterEmployeeList);
    }
  }, [searchQuery, filterEmployeeList]);

  // ── Sub-components ─────────────────────────────────────────────────────────
  const SkeletonCard = useMemo(() => () => (
    <div className="lm-card" style={{ minHeight: "290px" }}>
      <div style={{ height: "3px", background: t.gradient }} />
      <div style={{ padding: "14px", display: "flex", flexDirection: "column", gap: "10px" }}>
        <div className="lm-skel" style={{ width: "36px", height: "36px", borderRadius: "9px" }} />
        <div className="lm-skel" style={{ width: "60%",  height: "13px" }} />
        <div className="lm-skel" style={{ width: "40%",  height: "11px" }} />
        <div className="lm-skel" style={{ width: "100%", height: "50px", borderRadius: "8px" }} />
        <div className="lm-skel" style={{ width: "100%", height: "50px", borderRadius: "8px" }} />
        <div style={{ display: "flex", gap: "6px" }}>
          {[1,2,3].map((i) => (
            <div key={i} className="lm-skel" style={{ flex: 1, height: "30px", borderRadius: "6px" }} />
          ))}
        </div>
      </div>
    </div>
  ), [t.gradient]);

  const ModuleCard = useMemo(() => React.memo(({ module }) => {
    const stats = moduleStats[module.moduleId] || { loading: true, assignedEmployees: 0, leaveTypes: [] };
    const Skel  = SkeletonCard;

    if (stats.loading) return <Skel />;

    const fromMonth = getFullMonthName(module.periodFrom || module.period_from);
    const toMonth   = getFullMonthName(module.periodTo   || module.period_to);
    const assigned  = stats.assignedEmployees || 0;
    const types     = stats.leaveTypes || [];

    return (
      <div className="lm-card lm-in">
        <div className="lm-shimmer" />
        <div style={{ height: "3px", background: t.gradient }} />

        {/* Header */}
        <div className="lm-sep" style={{ padding: "12px 14px 10px" }}>
          <div style={{ position: "relative", width: "fit-content", marginBottom: "9px" }}>
            <div style={{
              width: "36px", height: "36px", borderRadius: "9px",
              background: t.gradient,
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: t.primaryShadow,
            }}>
              <TbCalendarStats style={{ fontSize: "17px", color: "#fff" }} />
            </div>
            {assigned > 0 && (
              <div style={{
                position: "absolute", top: "-4px", right: "-5px",
                minWidth: "17px", height: "17px", borderRadius: "50%",
                background: t.success, border: `2px solid ${t.bgCard}`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "9px", fontWeight: 700, color: "#fff", padding: "0 2px",
              }}>
                {assigned}
              </div>
            )}
          </div>

          <p style={{
            margin: "0 0 7px",
            fontFamily: "'Outfit',sans-serif", fontSize: "13px", fontWeight: 600,
            color: t.textPrimary, lineHeight: 1.3,
          }}>
            {module.moduleName || module.name || "Unnamed Module"}
          </p>

          {fromMonth && toMonth ? (
            <span style={{
              display: "inline-flex", alignItems: "center", gap: "3px",
              padding: "3px 8px", borderRadius: "5px",
              background: t.infoBg, border: `1px solid ${t.infoBrd}`,
              fontFamily: "'Outfit',sans-serif", fontSize: "11px", fontWeight: 600, color: t.info,
            }}>
              <MdOutlineCalendarMonth style={{ fontSize: "11px" }} />{fromMonth} – {toMonth}
            </span>
          ) : (
            <span style={{
              display: "inline-flex", alignItems: "center", gap: "3px",
              padding: "3px 8px", borderRadius: "5px",
              background: t.warningBg, border: `1px solid ${t.warningBrd}`,
              fontFamily: "'Outfit',sans-serif", fontSize: "11px", fontWeight: 600, color: t.warning,
            }}>
              <IoTimeOutline style={{ fontSize: "11px" }} />Period Not Set
            </span>
          )}
        </div>

        {/* Stats */}
        <div className="lm-sep" style={{
          padding: "10px 14px",
          display: "grid", gridTemplateColumns: "1fr auto", gap: "10px", alignItems: "center",
        }}>
          <div>
            <p style={{
              margin: "0 0 2px", fontFamily: "'Outfit',sans-serif",
              fontSize: "10px", fontWeight: 500, color: t.textMuted,
              textTransform: "uppercase", letterSpacing: "0.5px",
            }}>
              Leave Allocated
            </p>
            <div style={{ display: "flex", alignItems: "baseline", gap: "4px" }}>
              <span className="lm-num" style={{
                fontFamily: "'Outfit',sans-serif", fontSize: "22px", fontWeight: 700, color: t.primary,
              }}>
                {types.length}
              </span>
              <span style={{
                fontFamily: "'Outfit',sans-serif", fontSize: "11px", fontWeight: 400, color: t.textMuted,
              }}>
                {fromMonth && toMonth ? "/ Yearly" : "Types"}
              </span>
            </div>
          </div>

          <div style={{
            padding: "7px 10px", borderRadius: "8px",
            background: t.successBg, border: `1px solid ${t.successBrd}`,
            textAlign: "center", minWidth: "66px",
          }}>
            <p style={{
              margin: "0 0 1px", fontFamily: "'Outfit',sans-serif",
              fontSize: "10px", fontWeight: 500, color: t.textMuted,
              textTransform: "uppercase", letterSpacing: "0.5px",
            }}>
              Employees
            </p>
            <div className="lm-num" style={{
              fontFamily: "'Outfit',sans-serif", fontSize: "18px", fontWeight: 700, color: t.success,
              display: "flex", alignItems: "center", justifyContent: "center", gap: "3px", lineHeight: 1,
            }}>
              {assigned}<HiOutlineUserGroup style={{ fontSize: "13px", opacity: 0.85 }} />
            </div>
          </div>
        </div>

        {/* Leave Types — shows real data from edit page */}
        <div className="lm-sep" style={{ padding: "10px 14px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "5px", marginBottom: "7px" }}>
            <div style={{ width: "3px", height: "10px", background: t.gradient, borderRadius: "2px" }} />
            <span style={{
              fontFamily: "'Outfit',sans-serif", fontSize: "10px", fontWeight: 500,
              color: t.textMuted, textTransform: "uppercase", letterSpacing: "0.5px",
            }}>
              Leave Types ({types.length})
            </span>
          </div>

          {types.length > 0 ? (
            <div className="lm-scroll" style={{ maxHeight: "96px", overflowY: "auto", paddingRight: "2px" }}>
              {types.slice(0, 4).map((leave, idx) => (
                <div key={idx} className="lm-type-row">
                  <span style={{
                    fontFamily: "'Outfit',sans-serif", fontSize: "11px", fontWeight: 500,
                    color: t.textPrimary,
                    whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "130px",
                  }}>
                    {getLeaveName(leave)}
                  </span>
                  <span style={{
                    fontFamily: "'Outfit',sans-serif", fontSize: "11px", fontWeight: 700,
                    color: t.primary, padding: "1px 6px", borderRadius: "4px",
                    background: t.typeBadgeBg, whiteSpace: "nowrap", flexShrink: 0,
                  }}>
                    {getLeaveBalance(leave)}d
                  </span>
                </div>
              ))}
              {types.length > 4 && (
                <p style={{
                  fontFamily: "'Outfit',sans-serif", fontSize: "11px", color: t.textMuted,
                  textAlign: "center", margin: "4px 0 0",
                  paddingTop: "4px", borderTop: `1px dashed ${t.border}`,
                }}>
                  +{types.length - 4} more types
                </p>
              )}
            </div>
          ) : (
            <div style={{
              padding: "10px 8px", textAlign: "center", borderRadius: "6px",
              background: t.emptyBg, border: `1px dashed ${t.border}`,
            }}>
              <span style={{
                fontFamily: "'Outfit',sans-serif", fontSize: "11px",
                color: t.textMuted, fontStyle: "italic",
              }}>
                No leave types configured yet
              </span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div style={{
          padding: "10px 12px 12px",
          display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "6px",
        }}>
          {HasPermission("Leave Settings", "create") && (
            <button
              className="lm-btn"
              style={{ background: "linear-gradient(135deg,#22C55E,#16A34A)", boxShadow: t.successShadow }}
              onClick={(e) => { e.stopPropagation(); handleAssignOpen(); handleAssignId(module); }}
            >
              <PiUserCheck style={{ fontSize: "14px" }} /><span>Assign</span>
            </button>
          )}
          {HasPermission("Leave Settings", "edit") && (
            <Link
              to={`/leave-attendance/${module.moduleId}`}
              className="lm-btn-link"
              onClick={(e) => e.stopPropagation()}
            >
              <button className="lm-btn" style={{ width: "100%", background: t.gradient, boxShadow: t.primaryShadow }}>
                <PiPencilSimpleLineBold style={{ fontSize: "14px" }} /><span>Edit</span>
              </button>
            </Link>
          )}
          {HasPermission("Leave Settings", "delete") && (
            <button
              className="lm-btn"
              style={{ background: "linear-gradient(135deg,#EF4444,#DC2626)", boxShadow: t.dangerShadow }}
              onClick={(e) => { e.stopPropagation(); handleDelete(module.moduleId); }}
            >
              <RiDeleteBinLine style={{ fontSize: "14px" }} /><span>Delete</span>
            </button>
          )}
        </div>
      </div>
    );
  }), [t, moduleStats, SkeletonCard, handleAssignOpen, handleAssignId, handleDelete]);

  const AddCard = useMemo(() => () => (
    <div className="lm-add-card" onClick={handleCreateOpen}>
      <div style={{
        width: "48px", height: "48px", borderRadius: "50%",
        background: t.gradient,
        display: "flex", alignItems: "center", justifyContent: "center",
        marginBottom: "12px", boxShadow: t.primaryShadow,
      }}>
        <AddIcon style={{ fontSize: "22px", color: "#fff" }} />
      </div>
      <p style={{ margin: "0 0 5px", fontFamily: "'Outfit',sans-serif", fontSize: "13px", fontWeight: 600, color: t.textPrimary }}>
        Create New Module
      </p>
      <p style={{ margin: 0, fontFamily: "'Outfit',sans-serif", fontSize: "11px", color: t.textMuted, textAlign: "center", maxWidth: "150px", lineHeight: 1.5 }}>
        Set up a new leave management module
      </p>
    </div>
  ), [t, handleCreateOpen]);

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <>
      <ToastContainer position="top-right" autoClose={2000} />

      {/* ══ Assign Employee Dialog ══ */}
      <AssignEmployee
        isOpen={showAssign}
        closeOpenDialog={handleAssignClose}
        submitData={handleAssignSubmit}
        isSelectAll={isSelectAll}
        SelectAll={SelectAll}
        selectedUsersList={selectedUsersList}
        employeeList={employeeList}
        selectedUsers={selectedUsers}
        selectUser={selectUser}
        branchList={branchList}
        departmentList={departmentList}
        state={filterState}
        handleInputChange={handleInputChange}
        getData={""}
        searchQuery={searchQuery}
        searchEmployees={(val) => setSearchQuery(val)}
        outletName={outletName}
        dataList={filterEmployeeList}
      />

      {/* ══ Create Module Dialog (MUI) ══ */}
      <Dialog
        open={showCreate}
        onClose={handleCreateClose}
        maxWidth="xs"
        fullWidth
        className="lm-dialog"
        PaperProps={{ style: dlgPaper }}
      >
        <DialogTitle style={{
          backgroundColor: t.bgCard,
          borderBottom: `1px solid ${t.border}`,
          padding: "14px 18px",
          display: "flex",
          alignItems: "center",
          gap: "10px",
        }}>
          <div style={{
            width: "30px", height: "30px", borderRadius: "7px",
            background: t.gradient,
            display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
            boxShadow: t.primaryShadow,
          }}>
            <AddIcon style={{ color: "#fff", fontSize: "16px" }} />
          </div>
          <span style={{
            fontFamily: "'Outfit',sans-serif", fontSize: "14px",
            fontWeight: 600, color: t.textPrimary, flex: 1,
          }}>
            Create Leave Module
          </span>
          <button
            onClick={handleCreateClose}
            style={{
              background: "transparent", border: "none", cursor: "pointer",
              color: t.textMuted, fontSize: "18px", lineHeight: 1,
              padding: "2px 6px", borderRadius: "6px",
            }}
          >
            ✕
          </button>
        </DialogTitle>

        <DialogContent style={{ backgroundColor: t.bgCard, padding: "16px 18px" }}>
          <p style={{
            fontFamily: "'Outfit',sans-serif", fontSize: "11px", fontWeight: 500,
            color: t.textMuted, marginBottom: "6px", textTransform: "uppercase", letterSpacing: "0.5px",
          }}>
            Module Name <span style={{ color: t.danger }}>*</span>
          </p>
          <Form.Control
            type="text"
            placeholder="e.g. Annual Leave 2025"
            value={moduleName}
            onChange={(e) => setModuleName(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") createLeaveModule(e); }}
          />
          <p style={{
            fontFamily: "'Outfit',sans-serif", fontSize: "11px",
            color: t.textMuted, margin: "8px 0 0", lineHeight: 1.5,
          }}>
            After creating, you'll be taken to the module settings page to configure leave types and periods.
          </p>
        </DialogContent>

        <DialogActions style={{
          backgroundColor: t.bgCard,
          borderTop: `1px solid ${t.border}`,
          padding: "12px 18px",
          justifyContent: "flex-end", gap: "10px",
        }}>
          <button style={btnCancel} onClick={handleCreateClose}>Cancel</button>
          <button style={btnPrimary} onClick={createLeaveModule}>Create Module</button>
        </DialogActions>
      </Dialog>

      {/* ══ Delete Confirm Dialog (MUI) ══ */}
      <Dialog
        open={showDelete}
        onClose={handleDeleteClose}
        maxWidth="xs"
        fullWidth
        PaperProps={{ style: dlgPaper }}
      >
        <DialogTitle style={{
          backgroundColor: t.bgCard,
          borderBottom: `1px solid ${t.border}`,
          padding: "14px 18px",
          display: "flex",
          alignItems: "center",
          gap: "10px",
        }}>
          <div style={{
            width: "30px", height: "30px", borderRadius: "7px",
            background: t.dangerBg, border: `1px solid ${t.dangerBrd}`,
            display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
          }}>
            <RiDeleteBinLine style={{ color: t.danger, fontSize: "15px" }} />
          </div>
          <span style={{
            fontFamily: "'Outfit',sans-serif", fontSize: "14px",
            fontWeight: 600, color: t.textPrimary, flex: 1,
          }}>
            Delete Leave Module
          </span>
          <button
            onClick={handleDeleteClose}
            style={{
              background: "transparent", border: "none", cursor: "pointer",
              color: t.textMuted, fontSize: "18px", lineHeight: 1,
              padding: "2px 6px", borderRadius: "6px",
            }}
          >
            ✕
          </button>
        </DialogTitle>

        <DialogContent style={{ backgroundColor: t.bgCard, padding: "16px 18px" }}>
          <p style={{
            fontFamily: "'Outfit',sans-serif", fontSize: "12px",
            lineHeight: 1.7, color: t.textPrimary, margin: "0 0 12px",
          }}>
            Are you sure you want to delete this leave module? This action will
            permanently remove all associated data and cannot be undone.
          </p>
          <div style={{
            padding: "10px 12px", borderRadius: "7px",
            background: t.dangerBg, border: `1px solid ${t.dangerBrd}`,
            display: "flex", alignItems: "center", gap: "10px",
          }}>
            <span style={{ fontSize: "14px", flexShrink: 0 }}>⚠️</span>
            <span style={{ fontFamily: "'Outfit',sans-serif", fontSize: "12px", color: t.textMuted }}>
              This will affect all employees assigned to this module.
            </span>
          </div>
        </DialogContent>

        <DialogActions style={{
          backgroundColor: t.bgCard,
          borderTop: `1px solid ${t.border}`,
          padding: "12px 18px",
          justifyContent: "flex-end", gap: "10px",
        }}>
          <button style={btnCancel} onClick={handleDeleteClose}>Cancel</button>
          <button style={btnDanger} onClick={handleDeleteSubmit}>Delete Module</button>
        </DialogActions>
      </Dialog>

      {/* ══ Main Page ══ */}
      <div className="SettingBody">
        <div className="SettingBody-card mt-3">
          <Widgets
            icon={
              <WidgetsIcon
                icon={<Link to="/setting/" className="icon-color"><ArrowBackIcon /></Link>}
                title="Leave Module"
              />
            }
            button={
              HasPermission("Leave Settings", "create") && (
                <ButtonCom
                  type="button"
                  class_name="universal-btn border-radius-8px"
                  text="Create Leave Module"
                  url_or_onclick={handleCreateOpen}
                  icon={<AddIcon />}
                  width=""
                />
              )
            }
            body={
              <div
                className="lm-scroll"
                style={{
                  padding: "20px 18px",
                  backgroundColor: t.bgPage,
                  minHeight: "calc(100vh - 200px)",
                  overflowY: "auto",
                }}
              >
                {statsError && (
                  <div style={{
                    fontFamily: "'Outfit',sans-serif", fontSize: "12px",
                    padding: "10px 14px", borderRadius: "8px", marginBottom: "16px",
                    color: t.danger, background: t.dangerBg, border: `1px solid ${t.dangerBrd}`,
                  }}>
                    ⚠️ Error loading some statistics. Please refresh the page.
                  </div>
                )}

                <div className="lm-grid">
                  {Array.isArray(moduleList) && moduleList.length > 0 ? (
                    moduleList.map((module, idx) => {
                      const MC = ModuleCard;
                      return <MC key={module.moduleId || idx} module={module} />;
                    })
                  ) : (
                    !isLoadingStats && (
                      <div style={{ gridColumn: "1/-1", textAlign: "center", padding: "60px 20px" }}>
                        <div style={{
                          width: "56px", height: "56px", margin: "0 auto 14px",
                          borderRadius: "50%", background: t.gradient, opacity: 0.4,
                          display: "flex", alignItems: "center", justifyContent: "center",
                        }}>
                          <TbCalendarStats style={{ fontSize: "28px", color: "#fff" }} />
                        </div>
                        <p style={{ fontFamily: "'Outfit',sans-serif", fontSize: "13px", color: t.textMuted, margin: 0 }}>
                          No leave modules found. Click "Create Leave Module" to add one.
                        </p>
                      </div>
                    )
                  )}
                  {HasPermission("Leave Settings", "create") && (() => { const AC = AddCard; return <AC />; })()}
                </div>
              </div>
            }
          />
        </div>
      </div>
    </>
  );
};

export default React.memo(LeaveModule);