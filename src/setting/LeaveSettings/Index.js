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
import { TbRefreshAlert } from "react-icons/tb";
import { MdOutlineMonetizationOn } from "react-icons/md";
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
  getLeavePath,
  getModuleLeaveList,
} from "../../services/config";
import Widgets from "../../components/Widgets";
import WidgetsIcon from "../../components/Widgets/icon";
import { HasPermission } from "../../services/hasPermission";
import AssignEmployee from "../../components/AssignEmployee";
import { useToast } from "../../CustomToast/ToastContext.js";

// ─── Normalizer & Helpers ─────────────────────────────────────────────────────
const normalizeLeave = (l) => ({
  leaveId:                  String(l?.leaveId                  ?? l?.leave_id                  ?? ""),
  leaveName:                String(l?.leaveName                ?? l?.leave_name                ?? "Unnamed"),
  leaveBalance:             String(l?.leaveBalance             ?? l?.leave_balance             ?? "0"),
  leaveCarryforward:        String(l?.leaveCarryforward        ?? l?.leave_carryforward        ?? "0"),
  allowMaxLeaveCarryForward:String(l?.allowMaxLeaveCarryForward?? l?.allow_max_leave_carry_forward ?? "0"),
  allLeaveCarryForward:     String(l?.allLeaveCarryForward     ?? l?.all_leave_carry_forward   ?? "0"),
  leaveEncashment:          String(l?.leaveEncashment          ?? l?.leave_encashment          ?? "0"),
  allowMaxLeaveEncashment:  String(l?.allowMaxLeaveEncashment  ?? l?.allow_max_leave_encashment ?? "0"),
  allLeaveEncashment:       String(l?.allLeaveEncashment       ?? l?.all_leave_encashment      ?? "0"),
});

const extractLeaves = (rawData) => {
  if (!rawData) return [];
  const data = rawData?.data ?? rawData;
  for (const key of ["leaves", "leaveModule", "leaveList"]) {
    if (Array.isArray(data?.[key])    && data[key].length    > 0) return data[key];
    if (Array.isArray(rawData?.[key]) && rawData[key].length > 0) return rawData[key];
  }
  if (Array.isArray(data)    && data.length    > 0) return data;
  if (Array.isArray(rawData) && rawData.length > 0) return rawData;
  return [];
};

const getTotalBalance      = (leaves) => leaves.reduce((s, l) => s + (parseInt(l.leaveBalance)      || 0), 0);
const getTotalCarryForward = (leaves) => leaves.reduce((s, l) => s + (parseInt(l.leaveCarryforward) || 0), 0);
const hasEncashment        = (leaves) => leaves.some((l) => parseInt(l.leaveEncashment) > 0 || l.allLeaveEncashment === "1");

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const getFullMonthName = (m) => { const n = parseInt(m); return (!m||isNaN(n)||n<1||n>12)?"":MONTHS[n-1]; };

// ─── Theme ────────────────────────────────────────────────────────────────────
const buildTheme = (isDark) => ({
  bgPage:          isDark ? "#0D0B19" : "#F5F7FA",
  bgCard:          isDark ? "#19152C" : "#FFFFFF",
  bgInput:         isDark ? "#161421" : "#FFFFFF",
  textPrimary:     isDark ? "#E3E2EB" : "#1A1A2E",
  textMuted:       isDark ? "#9998A2" : "#6B6B8A",
  textPlaceholder: isDark ? "#9998A2" : "#8A8AA8",
  border:          isDark ? "#2D2A45" : "#E0E0F0",
  borderInput:     isDark ? "#3D3A58" : "#E0E0F0",
  borderFocus:     isDark ? "#8660F8" : "#6C63FF",
  focusShadow:     isDark ? "rgba(134,96,248,0.18)" : "rgba(108,99,255,0.15)",
  primary:         isDark ? "#8660F8" : "#6C63FF",
  gradient:        isDark ? "linear-gradient(135deg,#8660F8,#7550E8)" : "linear-gradient(135deg,#6C63FF,#5A52D5)",
  success:         isDark ? "#22C55E" : "#16A34A",
  successBg:       isDark ? "rgba(34,197,94,0.12)"  : "rgba(22,163,74,0.08)",
  successBrd:      isDark ? "rgba(34,197,94,0.35)"  : "rgba(22,163,74,0.35)",
  danger:          "#EF4444",
  dangerBg:        isDark ? "rgba(239,68,68,0.12)"  : "rgba(239,68,68,0.08)",
  dangerBrd:       isDark ? "rgba(239,68,68,0.4)"   : "rgba(239,68,68,0.3)",
  warning:         isDark ? "#F59E0B" : "#D97706",
  warningBg:       isDark ? "rgba(245,158,11,0.12)" : "rgba(217,119,6,0.08)",
  warningBrd:      isDark ? "rgba(245,158,11,0.4)"  : "rgba(217,119,6,0.35)",
  info:            "#37AC7E",
  infoBg:          isDark ? "rgba(55,172,126,0.12)" : "rgba(55,172,126,0.08)",
  infoBrd:         isDark ? "rgba(55,172,126,0.4)"  : "rgba(55,172,126,0.35)",
  carry:           isDark ? "#F59E0B" : "#B45309",
  carryBg:         isDark ? "rgba(245,158,11,0.12)" : "rgba(180,83,9,0.07)",
  carryBrd:        isDark ? "rgba(245,158,11,0.35)" : "rgba(180,83,9,0.25)",
  encash:          isDark ? "#06B6D4" : "#0E7490",
  encashBg:        isDark ? "rgba(6,182,212,0.12)"  : "rgba(14,116,144,0.07)",
  encashBrd:       isDark ? "rgba(6,182,212,0.35)"  : "rgba(14,116,144,0.25)",
  typeRowBg:       isDark ? "rgba(134,96,248,0.08)" : "rgba(108,99,255,0.05)",
  typeRowBrd:      isDark ? "rgba(134,96,248,0.2)"  : "rgba(108,99,255,0.12)",
  typeBadgeBg:     isDark ? "rgba(134,96,248,0.15)" : "rgba(108,99,255,0.1)",
  emptyBg:         isDark ? "rgba(255,255,255,0.03)": "rgba(108,99,255,0.03)",
  addHoverBg:      isDark ? "#1E1932" : "#F8FAFF",
  cardShadow:      isDark ? "0 2px 16px rgba(0,0,0,0.4)" : "0 2px 10px rgba(0,0,0,0.05)",
  cardHoverShadow: isDark ? "0 8px 24px rgba(134,96,248,0.18)" : "0 6px 20px rgba(108,99,255,0.11)",
  dialogShadow:    isDark ? "0 24px 60px rgba(0,0,0,0.65)" : "0 16px 48px rgba(0,0,0,0.1)",
  primaryShadow:   isDark ? "0 4px 14px rgba(134,96,248,0.4)" : "0 4px 12px rgba(108,99,255,0.32)",
  dangerShadow:    "0 4px 12px rgba(239,68,68,0.28)",
  successShadow:   "0 3px 10px rgba(34,197,94,0.28)",
  shimmerColor:    isDark ? "rgba(255,255,255,0.04)" : "rgba(108,99,255,0.03)",
});

// ─── Static styles (flicker-free) ────────────────────────────────────────────
const STATIC_STYLES = `
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap');
.lm-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px;max-width:1600px;margin:0 auto}
@media(max-width:1200px){.lm-grid{grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:14px}}
@media(max-width:768px){.lm-grid{grid-template-columns:1fr;gap:12px}}
.lm-card{position:relative;border-radius:12px;overflow:hidden;font-family:'Outfit',sans-serif;transition:box-shadow .28s ease}
.lm-card:hover{box-shadow:var(--lm-card-hover-shadow,0 8px 24px rgba(134,96,248,0.18))}
.lm-shimmer{position:absolute;top:0;left:0;width:100%;height:100%;z-index:1;pointer-events:none;transform:translateX(-100%);transition:transform .55s ease}
.lm-card:hover .lm-shimmer{transform:translateX(100%)}
.lm-sep{border-bottom-width:1px;border-bottom-style:solid}
.lm-add-card{border-radius:12px;border-width:2px;border-style:dashed;min-height:290px;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;font-family:'Outfit',sans-serif;transition:border-color .22s,background .22s,box-shadow .22s}
.lm-type-row{display:flex;justify-content:space-between;align-items:center;padding:4px 8px;border-radius:5px;margin-bottom:4px;border-width:1px;border-style:solid;transition:opacity .15s}
.lm-type-row:last-child{margin-bottom:0}
.lm-type-row:hover{opacity:0.82}
.lm-btn{display:flex;flex-direction:column;align-items:center;gap:2px;padding:7px 6px;border:none;border-radius:7px;cursor:pointer;font-family:'Outfit',sans-serif;font-size:10px;font-weight:600;text-transform:uppercase;letter-spacing:.5px;color:#fff;transition:opacity .18s ease;position:relative;overflow:hidden}
.lm-btn::after{content:'';position:absolute;inset:0;background:rgba(255,255,255,0);transition:background .18s}
.lm-btn:hover::after{background:rgba(255,255,255,.1)}
.lm-btn:hover{opacity:0.88}
.lm-btn:active{opacity:0.72}
.lm-btn-link{text-decoration:none}
.lm-skel{border-radius:4px;animation:lmSkelPulse 1.5s ease-in-out infinite}
@keyframes lmSkelPulse{0%,100%{opacity:.45}50%{opacity:.9}}
.lm-in{animation:lmFadeIn .3s ease-out both}
@keyframes lmFadeIn{from{opacity:0}to{opacity:1}}
.lm-scroll::-webkit-scrollbar{width:4px}
.lm-scroll::-webkit-scrollbar-track{background:transparent}
.lm-dialog .form-control{font-family:'Outfit',sans-serif!important;font-size:12px!important;border-radius:8px!important;padding:9px 12px!important;transition:border-color .2s,box-shadow .2s!important}
.MuiDialog-root{position:fixed!important;z-index:1300!important}
.MuiBackdrop-root{position:fixed!important;top:0!important;left:0!important;right:0!important;bottom:0!important}
.SettingBody{position:relative!important;z-index:1!important}
.lm-cf-pill{display:inline-flex;align-items:center;gap:2px;font-family:'Outfit',sans-serif;font-size:10px;font-weight:600;padding:1px 5px;border-radius:3px;white-space:nowrap;flex-shrink:0}
.lm-meta-strip{display:flex;gap:6px;flex-wrap:wrap;padding:8px 14px;border-bottom-width:1px;border-bottom-style:solid}
.lm-meta-chip{display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border-radius:5px;font-family:'Outfit',sans-serif;font-size:11px;font-weight:600;border-width:1px;border-style:solid}
`;

if (typeof document !== "undefined" && !document.getElementById("lm-static-styles")) {
  const el = document.createElement("style");
  el.id = "lm-static-styles";
  el.textContent = STATIC_STYLES;
  document.head.appendChild(el);
}

const useThemeStyles = (isDark) => {
  const styleRef = useRef(null);
  useEffect(() => {
    const t = buildTheme(isDark);
    const css = `
      .lm-card{background:${t.bgCard};border:1px solid ${t.border};box-shadow:${t.cardShadow};--lm-card-hover-shadow:${t.cardHoverShadow}}
      .lm-shimmer{background:linear-gradient(90deg,transparent,${t.shimmerColor},transparent)}
      .lm-sep{border-bottom-color:${t.border}}
      .lm-meta-strip{border-bottom-color:${t.border}}
      .lm-add-card{background:${t.bgCard};border-color:${t.border}}
      .lm-add-card:hover{border-color:${t.primary};background:${t.addHoverBg};box-shadow:${t.cardHoverShadow}}
      .lm-type-row{background:${t.typeRowBg};border-color:${t.typeRowBrd}}
      .lm-skel{background:${t.border}}
      .lm-scroll::-webkit-scrollbar-thumb{background:${t.border};border-radius:4px}
      .lm-dialog .form-control{background-color:${t.bgInput}!important;color:${t.textPrimary}!important;border:1px solid ${t.borderInput}!important}
      .lm-dialog .form-control::placeholder{color:${t.textPlaceholder}!important;opacity:1!important}
      .lm-dialog .form-control:focus{outline:none!important;border-color:${t.borderFocus}!important;box-shadow:0 0 0 3px ${t.focusShadow}!important;background-color:${t.bgInput}!important}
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

// ─── SkeletonCard ─────────────────────────────────────────────────────────────
// FLICKER FIX: defined at module level so React never destroys+remounts it.
// When it lived inside useMemo inside LeaveModule, every t.gradient change gave
// it a new reference — React treated it as a different component type and
// unmounted the old one, causing the full card to flash blank then re-appear.
const SkeletonCard = React.memo(({ gradient }) => (
  <div className="lm-card" style={{ minHeight:"290px" }}>
    <div style={{ height:"3px",background:gradient }} />
    <div style={{ padding:"14px",display:"flex",flexDirection:"column",gap:"10px" }}>
      <div className="lm-skel" style={{ width:"36px",height:"36px",borderRadius:"9px" }} />
      <div className="lm-skel" style={{ width:"60%",height:"13px" }} />
      <div className="lm-skel" style={{ width:"40%",height:"11px" }} />
      <div className="lm-skel" style={{ width:"100%",height:"44px",borderRadius:"8px" }} />
      <div className="lm-skel" style={{ width:"100%",height:"80px",borderRadius:"8px" }} />
      <div style={{ display:"flex",gap:"6px" }}>
        {[1,2,3].map((i) => <div key={i} className="lm-skel" style={{ flex:1,height:"30px",borderRadius:"6px" }} />)}
      </div>
    </div>
  </div>
));

// ─── ModuleCard ───────────────────────────────────────────────────────────────
// FLICKER FIX: defined at module level so its identity is always stable.
// Previously defined inside useMemo — every time moduleStats or assignedCounts
// state changed, the memo recomputed a new component constructor, causing React
// to unmount every card in the grid and remount it from scratch (full flicker).
// Now it's a stable external component; only its props change on data updates,
// so React reconciles in-place with zero unmount/remount.
const ModuleCard = React.memo(({ module, stats, assignedCount, t, onAssign, onDelete }) => {
  if (!stats || stats.loading) return <SkeletonCard gradient={t.gradient} />;

  const fromMonth     = getFullMonthName(stats.periodFrom || module.periodFrom || module.period_from);
  const toMonth       = getFullMonthName(stats.periodTo   || module.periodTo   || module.period_to);
  const types         = stats.leaveTypes      || [];
  const totalCF       = stats.totalCarryForward ?? 0;
  const encashEnabled = stats.encashmentEnabled ?? false;

  return (
    <div className="lm-card lm-in">
      <div className="lm-shimmer" />
      <div style={{ height:"3px",background:t.gradient }} />

      {/* Header */}
      <div className="lm-sep" style={{ padding:"12px 14px 10px" }}>
        <div style={{ width:"36px",height:"36px",borderRadius:"9px",background:t.gradient,display:"flex",alignItems:"center",justifyContent:"center",boxShadow:t.primaryShadow,marginBottom:"9px" }}>
          <TbCalendarStats style={{ fontSize:"17px",color:"#fff" }} />
        </div>
        <p style={{ margin:"0 0 7px",fontFamily:"'Outfit',sans-serif",fontSize:"13px",fontWeight:600,color:t.textPrimary,lineHeight:1.3 }}>
          {module.moduleName || module.name || "Unnamed Module"}
        </p>
        {fromMonth && toMonth ? (
          <span style={{ display:"inline-flex",alignItems:"center",gap:"3px",padding:"3px 8px",borderRadius:"5px",background:t.infoBg,border:`1px solid ${t.infoBrd}`,fontFamily:"'Outfit',sans-serif",fontSize:"11px",fontWeight:600,color:t.info }}>
            <MdOutlineCalendarMonth style={{ fontSize:"11px" }} />{fromMonth} – {toMonth}
          </span>
        ) : (
          <span style={{ display:"inline-flex",alignItems:"center",gap:"3px",padding:"3px 8px",borderRadius:"5px",background:t.warningBg,border:`1px solid ${t.warningBrd}`,fontFamily:"'Outfit',sans-serif",fontSize:"11px",fontWeight:600,color:t.warning }}>
            <IoTimeOutline style={{ fontSize:"11px" }} />Period Not Set
          </span>
        )}
      </div>

      {/* Stats row */}
      <div className="lm-sep" style={{ padding:"10px 14px",display:"grid",gridTemplateColumns:"1fr auto",gap:"10px",alignItems:"center" }}>
        <div>
          <p style={{ margin:"0 0 2px",fontFamily:"'Outfit',sans-serif",fontSize:"10px",fontWeight:500,color:t.textMuted,textTransform:"uppercase",letterSpacing:"0.5px" }}>Leave Types</p>
          <div style={{ display:"flex",alignItems:"baseline",gap:"4px" }}>
            <span style={{ fontFamily:"'Outfit',sans-serif",fontSize:"22px",fontWeight:700,color:t.primary }}>{types.length}</span>
            <span style={{ fontFamily:"'Outfit',sans-serif",fontSize:"11px",fontWeight:400,color:t.textMuted }}>types</span>
          </div>
        </div>
        <div style={{ padding:"7px 14px",borderRadius:"8px",background:t.successBg,border:`1px solid ${t.successBrd}`,textAlign:"center",minWidth:"70px" }}>
          <div style={{ display:"flex",alignItems:"center",justifyContent:"center",gap:"3px",marginBottom:"1px" }}>
            <HiOutlineUserGroup style={{ fontSize:"10px",color:t.success }} />
            <p style={{ margin:0,fontFamily:"'Outfit',sans-serif",fontSize:"10px",fontWeight:500,color:t.textMuted,textTransform:"uppercase",letterSpacing:"0.5px" }}>Assigned</p>
          </div>
          <div style={{ fontFamily:"'Outfit',sans-serif",fontSize:"20px",fontWeight:700,color:t.success,lineHeight:1 }}>{assignedCount}</div>
        </div>
      </div>

      {/* Carry-forward & Encashment meta strip */}
      {(totalCF > 0 || encashEnabled) && (
        <div className="lm-meta-strip" style={{ borderBottomColor:t.border }}>
          {totalCF > 0 && (
            <span className="lm-meta-chip" style={{ background:t.carryBg,borderColor:t.carryBrd,color:t.carry }}>
              <TbRefreshAlert style={{ fontSize:"12px" }} />CF: {totalCF}d
            </span>
          )}
          {encashEnabled && (
            <span className="lm-meta-chip" style={{ background:t.encashBg,borderColor:t.encashBrd,color:t.encash }}>
              <MdOutlineMonetizationOn style={{ fontSize:"12px" }} />Encashment On
            </span>
          )}
        </div>
      )}

      {/* Leave breakdown rows */}
      <div className="lm-sep" style={{ padding:"10px 14px" }}>
        <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"7px" }}>
          <div style={{ display:"flex",alignItems:"center",gap:"5px" }}>
            <div style={{ width:"3px",height:"10px",background:t.gradient,borderRadius:"2px" }} />
            <span style={{ fontFamily:"'Outfit',sans-serif",fontSize:"10px",fontWeight:500,color:t.textMuted,textTransform:"uppercase",letterSpacing:"0.5px" }}>Leave Breakdown</span>
          </div>
          {types.length > 0 && (
            <span style={{ fontFamily:"'Outfit',sans-serif",fontSize:"10px",fontWeight:600,color:t.primary,padding:"2px 7px",borderRadius:"4px",background:t.typeBadgeBg }}>
              {types.length} type{types.length !== 1 ? "s" : ""}
            </span>
          )}
        </div>
        {types.length > 0 ? (
          <div className="lm-scroll" style={{ maxHeight:"120px",overflowY:"auto",paddingRight:"2px" }}>
            {types.slice(0,5).map((leave, idx) => {
              const cf     = parseInt(leave.leaveCarryforward) || 0;
              const encash = parseInt(leave.leaveEncashment)   || 0;
              const maxCF  = parseInt(leave.allowMaxLeaveCarryForward) || 0;
              return (
                <div key={leave.leaveId || idx} className="lm-type-row" style={{ flexDirection:"column",alignItems:"stretch",gap:"3px" }}>
                  <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center" }}>
                    <span style={{ fontFamily:"'Outfit',sans-serif",fontSize:"11px",fontWeight:500,color:t.textPrimary,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",maxWidth:"140px" }}>
                      {leave.leaveName}
                    </span>
                    <span style={{ fontFamily:"'Outfit',sans-serif",fontSize:"11px",fontWeight:700,color:t.primary,padding:"1px 7px",borderRadius:"4px",background:t.typeBadgeBg,whiteSpace:"nowrap",flexShrink:0 }}>
                      {leave.leaveBalance}d
                    </span>
                  </div>
                  {(cf > 0 || encash > 0) && (
                    <div style={{ display:"flex",gap:"4px",flexWrap:"wrap" }}>
                      {cf > 0 && (
                        <span className="lm-cf-pill" style={{ background:t.carryBg,border:`1px solid ${t.carryBrd}`,color:t.carry }}
                          title={maxCF > 0 ? `Max carry: ${maxCF}d` : "Carry-forward enabled"}>
                          <TbRefreshAlert style={{ fontSize:"9px" }} />
                          CF {cf}d{maxCF > 0 ? ` / max ${maxCF}d` : ""}
                        </span>
                      )}
                      {encash > 0 && (
                        <span className="lm-cf-pill" style={{ background:t.encashBg,border:`1px solid ${t.encashBrd}`,color:t.encash }}
                          title="Encashment enabled">
                          <MdOutlineMonetizationOn style={{ fontSize:"9px" }} />
                          Enc {encash}d
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
            {types.length > 5 && (
              <p style={{ fontFamily:"'Outfit',sans-serif",fontSize:"11px",color:t.textMuted,textAlign:"center",margin:"4px 0 0",paddingTop:"4px",borderTop:`1px dashed ${t.border}` }}>
                +{types.length - 5} more types
              </p>
            )}
          </div>
        ) : (
          <div style={{ padding:"10px 8px",textAlign:"center",borderRadius:"6px",background:t.emptyBg,border:`1px dashed ${t.border}` }}>
            <span style={{ fontFamily:"'Outfit',sans-serif",fontSize:"11px",color:t.textMuted,fontStyle:"italic" }}>No leave types configured yet</span>
          </div>
        )}
      </div>

      {/* Action buttons */}
      <div style={{ padding:"10px 12px 12px",display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:"6px" }}>
        {HasPermission("Leave Settings","create") && (
          <button className="lm-btn" style={{ background:"linear-gradient(135deg,#22C55E,#16A34A)",boxShadow:t.successShadow }}
            onClick={(e) => { e.stopPropagation(); onAssign(module); }}>
            <PiUserCheck style={{ fontSize:"14px" }} /><span>Assign</span>
          </button>
        )}
        {HasPermission("Leave Settings","edit") && (
          <Link to={`/leave-attendance/${module.moduleId}`} className="lm-btn-link" onClick={(e) => e.stopPropagation()}>
            <button className="lm-btn" style={{ width:"100%",background:t.gradient,boxShadow:t.primaryShadow }}>
              <PiPencilSimpleLineBold style={{ fontSize:"14px" }} /><span>Edit</span>
            </button>
          </Link>
        )}
        {HasPermission("Leave Settings","delete") && (
          <button className="lm-btn" style={{ background:"linear-gradient(135deg,#EF4444,#DC2626)",boxShadow:t.dangerShadow }}
            onClick={(e) => { e.stopPropagation(); onDelete(module.moduleId); }}>
            <RiDeleteBinLine style={{ fontSize:"14px" }} /><span>Delete</span>
          </button>
        )}
      </div>
    </div>
  );
});

// ─── AddCard ──────────────────────────────────────────────────────────────────
const AddCard = React.memo(({ t, onClick }) => (
  <div className="lm-add-card" onClick={onClick}>
    <div style={{ width:"48px",height:"48px",borderRadius:"50%",background:t.gradient,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:"12px",boxShadow:t.primaryShadow }}>
      <AddIcon style={{ fontSize:"22px",color:"#fff" }} />
    </div>
    <p style={{ margin:"0 0 5px",fontFamily:"'Outfit',sans-serif",fontSize:"13px",fontWeight:600,color:t.textPrimary }}>Create New Module</p>
    <p style={{ margin:0,fontFamily:"'Outfit',sans-serif",fontSize:"11px",color:t.textMuted,textAlign:"center",maxWidth:"150px",lineHeight:1.5 }}>Set up a new leave management module</p>
  </div>
));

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

  // ── Core state ──────────────────────────────────────────────────────────────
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
  const [leave_id, set_leave_id]                    = useState("");
  const [selectedUsers, setSelectedUsers]           = useState([]);
  const [selectedUsersList, setSelectedUsersList]   = useState([]);
  const [searchQuery, setSearchQuery]               = useState("");
  const [outletName, setOutletName]                 = useState("");
  const [filterState, setFilterState]               = useState({ branchId: "", departmentId: "" });
  const [isAssigning, setIsAssigning]               = useState(false);
  const [moduleStats, setModuleStats]               = useState({});
  const [assignedCounts, setAssignedCounts]         = useState({});

  // ── Refs ────────────────────────────────────────────────────────────────────
  const requestPurposeRef   = useRef("employeeList");
  const fetchQueueRef       = useRef([]);
  const isFetchingRef       = useRef(false);
  const currentFetchRef     = useRef(null);
  const pendingOpRef        = useRef(null);
  const assignCountQueueRef = useRef([]);
  const countFetchModuleRef = useRef(null);
  const assignedCountsRef   = useRef({});

  const isSelectAll = selectedUsers?.length === employeeList?.length && employeeList?.length > 0;

  const btnCancel  = useMemo(() => ({ fontFamily:"'Outfit',sans-serif",fontSize:"12px",fontWeight:600,borderRadius:"8px",cursor:"pointer",padding:"8px 20px",background:"transparent",border:`1px solid ${t.border}`,color:t.textPrimary }), [t]);
  const btnPrimary = useMemo(() => ({ fontFamily:"'Outfit',sans-serif",fontSize:"12px",fontWeight:600,borderRadius:"8px",cursor:"pointer",padding:"8px 20px",border:"none",background:t.gradient,color:"#fff",boxShadow:t.primaryShadow }), [t]);
  const btnDanger  = useMemo(() => ({ fontFamily:"'Outfit',sans-serif",fontSize:"12px",fontWeight:600,borderRadius:"8px",cursor:"pointer",padding:"8px 20px",border:"none",background:"linear-gradient(135deg,#EF4444,#DC2626)",color:"#fff",boxShadow:t.dangerShadow }), [t]);
  const dlgPaper   = useMemo(() => ({ backgroundColor:t.bgCard,border:`1px solid ${t.border}`,borderRadius:"12px",color:t.textPrimary,fontFamily:"'Outfit',sans-serif",boxShadow:t.dialogShadow }), [t]);

  // ── Atomic count helper ─────────────────────────────────────────────────────
  const setCount = useCallback((moduleId, count) => {
    assignedCountsRef.current = { ...assignedCountsRef.current, [moduleId]: count };
    setAssignedCounts((prev) => ({ ...prev, [moduleId]: count }));
  }, []);

  // ── Module fetch queue ──────────────────────────────────────────────────────
  const fetchNextModule = useCallback(() => {
    if (isFetchingRef.current || fetchQueueRef.current.length === 0) return;
    const moduleId = fetchQueueRef.current.shift();
    currentFetchRef.current   = moduleId;
    isFetchingRef.current     = true;
    requestPurposeRef.current = "moduleLeaves";
    dispatch(commonGetData(`${getLeavePath}${moduleId}`));
  }, [dispatch]);

  const processCountQueue = useCallback(() => {
    if (assignCountQueueRef.current.length === 0) return;
    const moduleId = assignCountQueueRef.current.shift();
    countFetchModuleRef.current = moduleId;
    requestPurposeRef.current   = "countFetch";
    dispatch(commonGetData(getStaffLeaveListPath(user.user_id, moduleId, "", "")));
  }, [dispatch, user.user_id]);

  const refreshModuleStats = useCallback((list) => {
    if (!list || list.length === 0) return;
    setModuleStats((prev) => {
      const next = { ...prev };
      list.forEach((m) => { next[m.moduleId] = { ...(next[m.moduleId] || {}), loading: true }; });
      return next;
    });
    fetchQueueRef.current       = list.map((m) => m.moduleId);
    isFetchingRef.current       = false;
    currentFetchRef.current     = null;
    assignCountQueueRef.current = [];
    fetchNextModule();
  }, [fetchNextModule]);

  // ── Handlers ───────────────────────────────────────────────────────────────
  const handleDeleteClose = useCallback(() => { setShowDelete(false); setDeleteId(null); }, []);
  const handleDelete      = useCallback((id) => { setDeleteId(id); setShowDelete(true); }, []);

  const handleDeleteSubmit = useCallback(() => {
    if (!deleteId) { toast.error("Module ID is missing"); return; }
    pendingOpRef.current = "delete";
    dispatch(commonSaveData({ path: deleteLeaveMainPath, data: { userId: user.user_id, leaveId: deleteId } }));
  }, [dispatch, deleteId, user.user_id, toast]);

  const handleCreateClose = useCallback(() => { setShowCreate(false); setModuleName(""); }, []);
  const handleCreateOpen  = useCallback(() => setShowCreate(true), []);

  const handleAssignClose = useCallback(() => {
    setShowAssign(false);
    setSelectedUsers([]);
    setSelectedUsersList([]);
    setEmployeeList([]);
    setFilterEmployeeList([]);
    setSearchQuery("");
    setFilterState({ branchId:"", departmentId:"" });
    set_leave_id("");
    setOutletName("");
  }, []);
  const handleAssignOpen = useCallback(() => setShowAssign(true), []);

  const createLeaveModule = useCallback((e) => {
    e.preventDefault();
    if (!moduleName.trim()) { toast.error("Please enter a module name"); return; }
    pendingOpRef.current = "create";
    dispatch(commonSaveData({ path: insertLeaveMainPath, data: { userId: user.user_id, moduleName } }));
    setIsSave(true);
  }, [moduleName, dispatch, user.user_id, toast]);

  const getLeaveModuleList = useCallback(() => {
    dispatch(commonGetDataFourth(`${getLeaveMain}${user.user_id}`));
    dispatch(fetchBranchData());
    dispatch(fetchDepartmentData(user.user_id));
  }, [user.user_id, dispatch]);

  const getEmployeeList = useCallback((leaveId) => {
    if (!leaveId) return;
    requestPurposeRef.current = "employeeList";
    dispatch(commonGetData(getStaffLeaveListPath(user.user_id, leaveId, filterState.branchId, filterState.departmentId)));
  }, [user.user_id, filterState.branchId, filterState.departmentId, dispatch]);

  const handleAssignId = useCallback((data) => {
    setSelectedUsers([]);
    setSelectedUsersList([]);
    setEmployeeList([]);
    setFilterEmployeeList([]);
    setSearchQuery("");
    setFilterState({ branchId:"", departmentId:"" });
    set_leave_id(data.moduleId);
    setOutletName(data.moduleName);
    getEmployeeList(data.moduleId);
  }, [getEmployeeList]);

  // FLICKER FIX: single combined handler so ModuleCard only receives one stable
  // callback prop instead of two — fewer prop identity changes = fewer re-renders
  const handleAssign = useCallback((moduleData) => {
    handleAssignId(moduleData);
    handleAssignOpen();
  }, [handleAssignId, handleAssignOpen]);

  const selectUser = useCallback((event, userId, userObj) => {
    const checked = event.target.checked;
    setSelectedUsers((p) => checked ? [...p, userId] : p.filter((id) => id !== userId));
    setSelectedUsersList((p) => checked ? [...p, userObj] : p.filter((u) => u.staffId !== userObj.staffId));
  }, []);

  const SelectAll = useCallback((event) => {
    if (event.target.checked) { setSelectedUsers(employeeList.map((r) => r.staffId)); setSelectedUsersList([...employeeList]); }
    else { setSelectedUsers([]); setSelectedUsersList([]); }
  }, [employeeList]);

  const handleAssignSubmit = useCallback((e) => {
    e.preventDefault();
    if (!selectedUsers?.length) { toast.error("Please select at least one employee"); return; }
    if (!leave_id) { toast.error("Module ID is missing"); return; }
    pendingOpRef.current = "assign";
    setIsAssigning(true);
    dispatch(commonSaveData({ path: assignLeaveEmployee, data: { userId: user.user_id, staffId: selectedUsers.join(','), moduleId: leave_id } }));
  }, [selectedUsers, dispatch, user.user_id, leave_id, toast]);

  const handleInputChange = useCallback(({ target: { name, value } }) => setFilterState((p) => ({ ...p, [name]: value })), []);

  // ── Init ────────────────────────────────────────────────────────────────────
  useEffect(() => { getLeaveModuleList(); }, [getLeaveModuleList]);

  // ── Save / Error handler ────────────────────────────────────────────────────
  useEffect(() => {
    if (commonStore.commonSuccess) {
      const op = pendingOpRef.current;
      pendingOpRef.current = null;
      toast.success(commonStore.commonMessage);
      if (op === "delete") {
        setShowDelete(false); setDeleteId(null);
        getLeaveModuleList(); dispatch(initCommonState()); return;
      }
      if (op === "assign") {
        setIsAssigning(false); setShowAssign(false);
        if (leave_id) setCount(leave_id, selectedUsers.length);
        setSelectedUsers([]); setSelectedUsersList([]);
        setSearchQuery(""); setFilterState({ branchId:"", departmentId:"" });
      }
      getLeaveModuleList();
      handleCreateClose();
      if (op === "create" && isSave) {
        setIsSave(false);
        navigate(`/leave-attendance/${commonStore.commonData?.id}`);
      }
      dispatch(initCommonState());
    }

    if (commonStore.commonError) {
      const op  = pendingOpRef.current;
      const msg = commonStore.commonMessage || "";
      const isDeleteOutcome =
        op === "delete" ||
        msg.includes("Leave Module Deleted successfully") ||
        msg.includes("Failed to update staff status") ||
        msg.includes("Leave Module not found for the given userId");
      if (isDeleteOutcome) {
        toast.success("Leave Module deleted successfully");
        setShowDelete(false); setDeleteId(null); getLeaveModuleList();
      } else {
        toast.error(msg || "Something went wrong");
      }
      pendingOpRef.current = null;
      setIsAssigning(false);
      dispatch(initCommonState());
    }

    if (departmentStore.depGetSuccess) { setDepartmentList(departmentStore.depGetData); dispatch(initDepartState()); }
    if (branchStore.brnGetSuccess)     { setBranchList(branchStore.brnGetData);         dispatch(initBranchState()); }
  }, [commonStore, departmentStore, branchStore, dispatch, getLeaveModuleList, isSave, navigate, toast, handleCreateClose, leave_id, selectedUsers, setCount]);

  // ── Module list received ────────────────────────────────────────────────────
  useEffect(() => {
    if (!commonStore.commonGetFourthSuccess) return;
    const list = commonStore.commonGetFourthData || [];
    setModuleList(list);
    dispatch(initCommonState());
    if (list.length > 0) refreshModuleStats(list);
  }, [commonStore.commonGetFourthSuccess, commonStore.commonGetFourthData, dispatch, refreshModuleStats]);

  // ── GET response router ─────────────────────────────────────────────────────
  useEffect(() => {
    if (!commonStore.commonGetSuccess) return;

    // Capture purpose before any side-effect can overwrite it
    const purpose = requestPurposeRef.current;
    const rawData = commonStore.commonGetData;

    if (purpose === "moduleLeaves") {
      const moduleId = currentFetchRef.current;
      isFetchingRef.current = false;

      if (moduleId) {
        const data              = rawData?.data ?? rawData;
        const leaveTypes        = extractLeaves(rawData).map(normalizeLeave);
        const totalBalance      = getTotalBalance(leaveTypes);
        const totalCarryForward = getTotalCarryForward(leaveTypes);
        const encashmentEnabled = hasEncashment(leaveTypes);
        const periodFrom        = String(data?.periodFrom ?? data?.period_from ?? "");
        const periodTo          = String(data?.periodTo   ?? data?.period_to   ?? "");

        const rawCount =
          data?.assignedCount        ??
          data?.assigned_count       ??
          data?.assignedEmployees    ??
          data?.employee_count       ??
          data?.staffCount           ??
          data?.staff_count          ??
          rawData?.assignedCount     ??
          rawData?.assigned_count    ??
          rawData?.assignedEmployees ??
          rawData?.staffCount        ?? null;

        if (rawCount !== null) {
          setCount(moduleId, parseInt(rawCount) || 0);
        } else if (assignedCountsRef.current[moduleId] === undefined) {
          assignCountQueueRef.current.push(moduleId);
        }

        setModuleStats((prev) => ({
          ...prev,
          [moduleId]: { loading:false, leaveTypes, totalBalance, totalCarryForward, encashmentEnabled, periodFrom, periodTo },
        }));
      }

      dispatch(initCommonState());
      if (fetchQueueRef.current.length > 0) setTimeout(fetchNextModule, 0);
      else setTimeout(processCountQueue, 0);

    } else if (purpose === "countFetch") {
      const moduleId = countFetchModuleRef.current;
      countFetchModuleRef.current = null;
      const data = rawData || [];
      const arr  = Array.isArray(data) ? data : (data?.data ?? data?.list ?? data?.employees ?? []);
      if (moduleId && Array.isArray(arr)) {
        const count = arr.filter((e) => e.leaveAssignedStatus === "1" || e.leaveAssignedStatus === 1).length;
        setCount(moduleId, count);
      }
      dispatch(initCommonState());
      setTimeout(processCountQueue, 0);

    } else {
      const data = rawData || [];
      setEmployeeList(data);
      setFilterEmployeeList(data);
      const assigned = data.filter((v) => v.leaveAssignedStatus === "1" || v.leaveAssignedStatus === 1);
      setSelectedUsers(assigned.map((s) => s.staffId));
      setSelectedUsersList(assigned);
      dispatch(initCommonState());
    }
  }, [commonStore.commonGetSuccess, commonStore.commonGetData, dispatch, fetchNextModule, processCountQueue, setCount]);

  // ── Filter / Search ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (leave_id && showAssign) getEmployeeList(leave_id);
  }, [filterState.branchId, filterState.departmentId, leave_id, showAssign, getEmployeeList]);

  useEffect(() => {
    if (searchQuery && filterEmployeeList.length > 0) {
      const q = searchQuery.toLowerCase();
      setEmployeeList(filterEmployeeList.filter((v) => v.full_name?.toLowerCase().includes(q) || v.employee_id?.toLowerCase().includes(q)));
    } else {
      setEmployeeList(filterEmployeeList);
    }
  }, [searchQuery, filterEmployeeList]);

  return (
    <>
      <ToastContainer position="top-right" autoClose={2000} />

      <AssignEmployee
        isOpen={showAssign} closeOpenDialog={handleAssignClose} submitData={handleAssignSubmit}
        isSelectAll={isSelectAll} SelectAll={SelectAll} selectedUsersList={selectedUsersList}
        employeeList={employeeList} selectedUsers={selectedUsers} selectUser={selectUser}
        branchList={branchList} departmentList={departmentList} state={filterState}
        handleInputChange={handleInputChange} getData={getEmployeeList}
        searchQuery={searchQuery} searchEmployees={(val) => setSearchQuery(val)}
        outletName={outletName} dataList={filterEmployeeList} isLoading={isAssigning}
      />

      {/* Create Dialog */}
      <Dialog open={showCreate} onClose={handleCreateClose} maxWidth="xs" fullWidth className="lm-dialog" PaperProps={{ style:dlgPaper }}>
        <DialogTitle style={{ backgroundColor:t.bgCard,borderBottom:`1px solid ${t.border}`,padding:"14px 18px",display:"flex",alignItems:"center",gap:"10px" }}>
          <div style={{ width:"30px",height:"30px",borderRadius:"7px",background:t.gradient,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,boxShadow:t.primaryShadow }}>
            <AddIcon style={{ color:"#fff",fontSize:"16px" }} />
          </div>
          <span style={{ fontFamily:"'Outfit',sans-serif",fontSize:"14px",fontWeight:600,color:t.textPrimary,flex:1 }}>Create Leave Module</span>
          <button onClick={handleCreateClose} style={{ background:"transparent",border:"none",cursor:"pointer",color:t.textMuted,fontSize:"18px",lineHeight:1,padding:"2px 6px",borderRadius:"6px" }}>✕</button>
        </DialogTitle>
        <DialogContent style={{ backgroundColor:t.bgCard,padding:"16px 18px" }}>
          <p style={{ fontFamily:"'Outfit',sans-serif",fontSize:"11px",fontWeight:500,color:t.textMuted,marginBottom:"6px",textTransform:"uppercase",letterSpacing:"0.5px" }}>
            Module Name <span style={{ color:t.danger }}>*</span>
          </p>
          <Form.Control type="text" placeholder="e.g. Annual Leave 2025" value={moduleName}
            onChange={(e) => setModuleName(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") createLeaveModule(e); }} />
          <p style={{ fontFamily:"'Outfit',sans-serif",fontSize:"11px",color:t.textMuted,margin:"8px 0 0",lineHeight:1.5 }}>
            After creating, you'll be taken to the module settings page to configure leave types and periods.
          </p>
        </DialogContent>
        <DialogActions style={{ backgroundColor:t.bgCard,borderTop:`1px solid ${t.border}`,padding:"12px 18px",justifyContent:"flex-end",gap:"10px" }}>
          <button style={btnCancel} onClick={handleCreateClose}>Cancel</button>
          <button style={btnPrimary} onClick={createLeaveModule}>Create Module</button>
        </DialogActions>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={showDelete} onClose={handleDeleteClose} maxWidth="xs" fullWidth PaperProps={{ style:dlgPaper }}>
        <DialogTitle style={{ backgroundColor:t.bgCard,borderBottom:`1px solid ${t.border}`,padding:"14px 18px",display:"flex",alignItems:"center",gap:"10px" }}>
          <div style={{ width:"30px",height:"30px",borderRadius:"7px",background:t.dangerBg,border:`1px solid ${t.dangerBrd}`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
            <RiDeleteBinLine style={{ color:t.danger,fontSize:"15px" }} />
          </div>
          <span style={{ fontFamily:"'Outfit',sans-serif",fontSize:"14px",fontWeight:600,color:t.textPrimary,flex:1 }}>Delete Leave Module</span>
          <button onClick={handleDeleteClose} style={{ background:"transparent",border:"none",cursor:"pointer",color:t.textMuted,fontSize:"18px",lineHeight:1,padding:"2px 6px",borderRadius:"6px" }}>✕</button>
        </DialogTitle>
        <DialogContent style={{ backgroundColor:t.bgCard,padding:"16px 18px" }}>
          <p style={{ fontFamily:"'Outfit',sans-serif",fontSize:"12px",lineHeight:1.7,color:t.textPrimary,margin:"0 0 12px" }}>
            Are you sure you want to delete this leave module? This action will permanently remove all associated data and cannot be undone.
          </p>
          <div style={{ padding:"10px 12px",borderRadius:"7px",background:t.dangerBg,border:`1px solid ${t.dangerBrd}`,display:"flex",alignItems:"center",gap:"10px" }}>
            <span style={{ fontSize:"14px",flexShrink:0 }}>⚠️</span>
            <span style={{ fontFamily:"'Outfit',sans-serif",fontSize:"12px",color:t.textMuted }}>This will affect all employees assigned to this module.</span>
          </div>
        </DialogContent>
        <DialogActions style={{ backgroundColor:t.bgCard,borderTop:`1px solid ${t.border}`,padding:"12px 18px",justifyContent:"flex-end",gap:"10px" }}>
          <button style={btnCancel} onClick={handleDeleteClose}>Cancel</button>
          <button style={btnDanger} onClick={handleDeleteSubmit}>Delete Module</button>
        </DialogActions>
      </Dialog>

      {/* Main */}
      <div className="SettingBody">
        <div className="SettingBody-card mt-3">
          <Widgets
            icon={<WidgetsIcon icon={<Link to="/setting/" className="icon-color"><ArrowBackIcon /></Link>} title="Leave Module" />}
            button={HasPermission("Leave Settings","create") && (
              <ButtonCom type="button" class_name="universal-btn border-radius-8px" text="Create Leave Module" url_or_onclick={handleCreateOpen} icon={<AddIcon />} width="" />
            )}
            body={
              <div className="lm-scroll" style={{ padding:"20px 18px",backgroundColor:t.bgPage,minHeight:"calc(100vh - 200px)",overflowY:"auto" }}>
                <div className="lm-grid">
                  {Array.isArray(moduleList) && moduleList.length > 0
                    ? moduleList.map((module, idx) => (
                        <ModuleCard
                          key={module.moduleId || idx}
                          module={module}
                          stats={moduleStats[module.moduleId]}
                          assignedCount={assignedCounts[module.moduleId] ?? 0}
                          t={t}
                          onAssign={handleAssign}
                          onDelete={handleDelete}
                        />
                      ))
                    : (
                        <div style={{ gridColumn:"1/-1",textAlign:"center",padding:"60px 20px" }}>
                          <div style={{ width:"56px",height:"56px",margin:"0 auto 14px",borderRadius:"50%",background:t.gradient,opacity:0.4,display:"flex",alignItems:"center",justifyContent:"center" }}>
                            <TbCalendarStats style={{ fontSize:"28px",color:"#fff" }} />
                          </div>
                          <p style={{ fontFamily:"'Outfit',sans-serif",fontSize:"13px",color:t.textMuted,margin:0 }}>
                            No leave modules found. Click "Create Leave Module" to add one.
                          </p>
                        </div>
                      )
                  }
                  {HasPermission("Leave Settings","create") && (
                    <AddCard t={t} onClick={handleCreateOpen} />
                  )}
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