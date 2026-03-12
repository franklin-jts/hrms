import "./Style.css";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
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
  updateLeavePath,
  deleteLeavePath,
  getLeavePath,
  getModuleLeaveList,
  insertLeavePath,
} from "../../services/config";
import Widgets from "../../components/Widgets";
import WidgetsIcon from "../../components/Widgets/icon";
import { useGlobalToast } from "../../stopOldToastGlobally";

const UPDATE_LEAVE_MODULE_PATH = "admin/updateLeaveCarryForward";

// ─── InputWithButtons ─────────────────────────────────────────────────────────
const InputWithButtons = ({
  value, onChange, name, placeholder = "0", min = 0, max = 999,
  onIncrease, onDecrease, showUnitDropdown = false, unit = "days",
  onUnitChange, maxLength = 3,
  textColor, borderColor, inputBackground, mutedTextColor, accentColor,
}) => {
  const [inputValue, setInputValue] = useState(value);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => { setInputValue(value); }, [value]);

  const handleInputChange = (e) => {
    let v = e.target.value;
    if (v === "") { setInputValue(""); return; }
    if (!/^\d*$/.test(v)) return;
    if (v.length > maxLength) v = v.slice(0, maxLength);
    setInputValue(v);
  };

  const handleBlur = () => {
    setIsFocused(false);
    const num = Math.max(min, Math.min(max, parseInt(inputValue || "0") || 0));
    const fv = num.toString();
    setInputValue(fv);
    onChange({ target: { name, value: fv } });
  };

  const handleKeyDown = (e) => {
    if (
      ["Backspace","Delete","Tab","Escape","Enter","ArrowLeft","ArrowRight","Home","End"].includes(e.key) ||
      (e.key >= "0" && e.key <= "9")
    ) return;
    e.preventDefault();
  };

  const incr = () => {
    const v = Math.min(parseInt(inputValue || "0") + 1, max).toString();
    setInputValue(v);
    onChange({ target: { name, value: v } });
    if (onIncrease) onIncrease();
  };

  const decr = () => {
    const c = parseInt(inputValue || "0");
    if (c > min) {
      const v = (c - 1).toString();
      setInputValue(v);
      onChange({ target: { name, value: v } });
      if (onDecrease) onDecrease();
    }
  };

  const bdr = `1px solid ${isFocused ? accentColor : borderColor}`;
  const bBase = {
    height: "40px", border: "none", background: "transparent", color: textColor,
    display: "flex", alignItems: "center", justifyContent: "center",
    cursor: "pointer", fontSize: "20px", fontWeight: "bold",
    transition: "all 0.2s ease", flexShrink: 0,
  };

  return (
    <div style={{
      display: "flex", alignItems: "center", background: inputBackground,
      borderRadius: "8px", border: bdr, overflow: "hidden",
      transition: "all 0.2s ease", minWidth: showUnitDropdown ? "240px" : "180px",
    }}>
      <button type="button" onClick={decr}
        style={{ ...bBase, width: "36px", borderRight: bdr, opacity: parseInt(inputValue || "0") <= min ? 0.5 : 1, pointerEvents: parseInt(inputValue || "0") <= min ? "none" : "auto" }}>
        <span>-</span>
      </button>
      <div style={{ position: "relative", flex: 1, height: "40px" }}>
        <input type="text" inputMode="numeric" name={name} value={inputValue}
          onChange={handleInputChange} onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)} onBlur={handleBlur}
          placeholder={placeholder} maxLength={maxLength}
          style={{ width: "100%", height: "100%", padding: "0 8px", textAlign: "center", background: "transparent", color: textColor, border: "none", fontSize: "0.95rem", fontWeight: 600, outline: "none" }} />
      </div>
      <button type="button" onClick={incr}
        style={{ ...bBase, width: "36px", borderLeft: bdr, opacity: parseInt(inputValue || "0") >= max ? 0.5 : 1, pointerEvents: parseInt(inputValue || "0") >= max ? "none" : "auto" }}>
        <span>+</span>
      </button>
      {showUnitDropdown ? (
        <Form.Select value={unit} onChange={onUnitChange}
          style={{ width: "120px", height: "40px", padding: "0 8px", background: "transparent", color: textColor, border: "none", borderLeft: bdr, fontSize: "0.85rem", fontWeight: 500, cursor: "pointer", outline: "none", flexShrink: 0 }}>
          <option value="days">Days</option>
          <option value="percentage">Percentage</option>
        </Form.Select>
      ) : (
        <span style={{ color: mutedTextColor, fontSize: "0.85rem", padding: "0 10px", display: "flex", alignItems: "center", height: "40px", fontWeight: 500, borderLeft: bdr, minWidth: "45px", flexShrink: 0 }}>days</span>
      )}
    </div>
  );
};

// ─── CombinedInputWithDropdown ────────────────────────────────────────────────
// FIX: Removed onIncrease/onDecrease props entirely — the component manages
// its own counter internally and only calls onValueChange once per click.
// Previously both the internal setState AND the parent's onIncrease/onDecrease
// were each updating the value, causing it to jump (e.g. 2→4→6→8).
const CombinedInputWithDropdown = ({
  value, unit, onValueChange, onUnitChange,
  label, hasError = false, maxLength = 3,
  textColor, borderColor, inputBackground, mutedTextColor, accentColor,
}) => {
  const [inputValue, setInputValue] = useState(String(value ?? "0"));
  const [isFocused, setIsFocused] = useState(false);

  // Sync when parent value changes (e.g. on load / reset)
  useEffect(() => { setInputValue(String(value ?? "0")); }, [value]);

  const handleInputChange = (e) => {
    let v = e.target.value;
    if (v === "") { setInputValue(""); return; }
    if (!/^\d*$/.test(v)) return;
    if (v.length > maxLength) v = v.slice(0, maxLength);
    setInputValue(v);
  };

  const handleBlur = () => {
    setIsFocused(false);
    const fv = Math.min(parseInt(inputValue || "0") || 0, 999).toString();
    setInputValue(fv);
    onValueChange(fv);
  };

  const handleKeyDown = (e) => {
    if (
      ["Backspace","Delete","Tab","Escape","Enter","ArrowLeft","ArrowRight","Home","End"].includes(e.key) ||
      (e.key >= "0" && e.key <= "9")
    ) return;
    e.preventDefault();
  };

  // incr/decr: update local display AND notify parent in one place only
  const incr = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const next = Math.min(parseInt(inputValue || "0") + 1, 999);
    const v = next.toString();
    setInputValue(v);
    onValueChange(v);
  };

  const decr = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const cur = parseInt(inputValue || "0");
    if (cur > 0) {
      const v = (cur - 1).toString();
      setInputValue(v);
      onValueChange(v);
    }
  };

  const ab = hasError ? "#ef4444" : isFocused ? accentColor : borderColor;
  const bBase = {
    height: "40px", border: "none", background: "transparent", color: textColor,
    display: "flex", alignItems: "center", justifyContent: "center",
    cursor: "pointer", fontSize: "20px", fontWeight: "bold",
    transition: "all 0.2s ease", flexShrink: 0,
  };

  return (
    <div style={{ flex: 1, maxWidth: "280px" }}>
      <label style={{ color: mutedTextColor, fontSize: "0.85rem", fontWeight: 500, display: "block", marginBottom: "8px" }}>
        {label} <span style={{ color: "#ef4444" }}>*</span>
      </label>
      <div style={{
        display: "flex", alignItems: "center", background: inputBackground,
        borderRadius: "8px", border: `1px solid ${ab}`, overflow: "hidden",
        transition: "all 0.2s ease", width: "fit-content",
      }}>
        <button type="button" onClick={decr}
          style={{ ...bBase, width: "32px", borderRight: `1px solid ${ab}`, opacity: parseInt(inputValue || "0") <= 0 ? 0.5 : 1, pointerEvents: parseInt(inputValue || "0") <= 0 ? "none" : "auto" }}>
          <span>-</span>
        </button>
        <div style={{ position: "relative", width: "50px", height: "40px" }}>
          <input type="text" inputMode="numeric" value={inputValue}
            onChange={handleInputChange} onKeyDown={handleKeyDown}
            onFocus={() => setIsFocused(true)} onBlur={handleBlur} maxLength={maxLength}
            style={{ width: "100%", height: "100%", padding: "0 4px", textAlign: "center", background: "transparent", color: textColor, border: "none", fontSize: "0.95rem", fontWeight: 600, outline: "none" }} />
        </div>
        <button type="button" onClick={incr}
          style={{ ...bBase, width: "32px", borderLeft: `1px solid ${ab}`, opacity: parseInt(inputValue || "0") >= 999 ? 0.5 : 1, pointerEvents: parseInt(inputValue || "0") >= 999 ? "none" : "auto" }}>
          <span>+</span>
        </button>
        <Form.Select value={unit} onChange={(e) => onUnitChange(e.target.value)}
          style={{ width: "110px", height: "40px", padding: "0 8px", background: "transparent", color: textColor, border: "none", borderLeft: `1px solid ${ab}`, fontSize: "0.85rem", fontWeight: 500, cursor: "pointer", outline: "none", flexShrink: 0 }}>
          <option value="days">Days</option>
          <option value="percentage">Percentage</option>
        </Form.Select>
      </div>
      {hasError && <div style={{ color: "#ef4444", fontSize: "0.75rem", marginTop: "4px", fontWeight: 500 }}>This field is required</div>}
    </div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
const LeaveSettings = () => {
  const params = useParams();
  const dispatch = useDispatch();
  const state = useSelector((s) => s.common);
  const Toast = useGlobalToast();

  const themeStore = useSelector((s) => s.theme);
  const isDark = themeStore?.theme === "dark" || !themeStore?.theme;

  const user = localStorage.getItem("user_data")
    ? JSON.parse(localStorage.getItem("user_data"))
    : null;

  const [carryforwardUnit, setCarryforwardUnit] = useState("days");
  const [encashmentUnit, setEncashmentUnit]     = useState("days");

  const updatePath  = updateLeavePath;
  const deletePath  = deleteLeavePath;
  const getPath     = `${getLeavePath}${params.id}`;
  const getListPath = `${getModuleLeaveList}${params.id}`;

  const [open, setOpen]           = useState(false);
  const [validated, setValidated] = useState(false);
  const [leaveList, setLeaveList] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [saveAction, setSaveAction] = useState("none");
  const getRequestTypeRef           = useRef("settings");

  const combinedCheckedRef = useRef(false);
  const combinedRulesRef   = useRef({
    carryforwardValue: "0", carryforwardUnit: "days",
    encashmentValue:   "0", encashmentUnit:   "days",
  });

  const [carryforwardChecked,    setCarryforwardChecked]    = useState(false);
  const [encashmentChecked,      setEncashmentChecked]      = useState(false);
  const [allCarryforwardChecked, setAllCarryforwardChecked] = useState(false);
  const [allEncashmentChecked,   setAllEncashmentChecked]   = useState(false);
  const [combinedRulesChecked,   setCombinedRulesChecked]   = useState(false);

  const individualRulesActive = carryforwardChecked || encashmentChecked;
  const combinedRulesActive   = combinedRulesChecked;

  const syncSetCombinedRulesChecked = (val) => {
    combinedCheckedRef.current = val;
    setCombinedRulesChecked(val);
  };

  // FIX: syncSetCombinedRules now only stores the EXACT value passed — no
  // functional updater accumulation that could cause double-counting.
  const syncSetCombinedRules = (updater) => {
    setCombinedRules((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      combinedRulesRef.current = next;
      return next;
    });
  };

  const [combinedRules, setCombinedRules] = useState({
    carryforwardValue: "0",
    carryforwardUnit:  "days",
    encashmentValue:   "0",
    encashmentUnit:    "days",
  });

  const [carryforward, setCarryforward] = useState({
    userId:                    user?.user_id || "",
    leaveId:                   "",
    leaveName:                 "",
    periodFrom:                "",
    periodTo:                  "",
    leaveCarryforward:         "1",
    allLeaveCarryForward:      "0",
    allowMaxLeaveCarryForward: "",
    leaveEncashment:           "0",
    allLeaveEncashment:        "0",
    allowMaxLeaveEncashment:   "0",
  });

  const [leaveData, setLeaveData] = useState({
    userId:       user?.user_id || "",
    leaveId:      "",
    leaveName:    "",
    leaveBalance: "",
    leavePeriod:  "1",
    periodFrom:   "",
    periodTo:     "",
  });

  const [show, setShow]                   = useState(false);
  const [isEdit, setIsEdit]               = useState(false);
  const [delId, setDelId]                 = useState(null);
  const [carryforwardSubmit, setCarryforwardSubmit] = useState(false);
  const [editingLeaveId,   setEditingLeaveId]   = useState(null);
  const [editingLeaveName, setEditingLeaveName] = useState("");

  // ── Toggle handlers ──────────────────────────────────────────────────────────
  const resetCombined = () => {
    const empty = { carryforwardValue: "0", carryforwardUnit: "days", encashmentValue: "0", encashmentUnit: "days" };
    combinedRulesRef.current = empty;
    setCombinedRules(empty);
  };

  const handleToggleCarryforward = (e) => {
    const on = e.target.checked;
    if (on && combinedRulesChecked) { syncSetCombinedRulesChecked(false); resetCombined(); }
    setCarryforwardChecked(on);
    setCarryforward((p) => ({ ...p, leaveCarryforward: "1", allLeaveCarryForward: on ? p.allLeaveCarryForward : "0" }));
    if (!on) setAllCarryforwardChecked(false);
  };

  const handleToggleAllCarryforward = (e) => {
    const on = e.target.checked;
    setAllCarryforwardChecked(on);
    setCarryforward((p) => ({ ...p, allLeaveCarryForward: on ? "1" : "0" }));
  };

  const handleToggleEncashment = (e) => {
    const on = e.target.checked;
    if (on && combinedRulesChecked) { syncSetCombinedRulesChecked(false); resetCombined(); }
    setEncashmentChecked(on);
    setCarryforward((p) => ({ ...p, leaveEncashment: on ? "1" : "0", allLeaveEncashment: on ? p.allLeaveEncashment : "0" }));
    if (!on) setAllEncashmentChecked(false);
  };

  const handleToggleAllEncashment = (e) => {
    const on = e.target.checked;
    setAllEncashmentChecked(on);
    setCarryforward((p) => ({ ...p, allLeaveEncashment: on ? "1" : "0" }));
  };

  const handleToggleCombinedRules = (e) => {
    const on = e.target.checked;
    if (on) {
      setCarryforwardChecked(false);
      setEncashmentChecked(false);
      setAllCarryforwardChecked(false);
      setAllEncashmentChecked(false);
      setCarryforward((p) => ({ ...p, allLeaveCarryForward: "0", allLeaveEncashment: "0" }));
    } else {
      resetCombined();
    }
    syncSetCombinedRulesChecked(on);
  };

  // ── Combined rules value change ──────────────────────────────────────────────
  // FIX: handleCombinedRulesChange is now ONLY called from onValueChange/onUnitChange.
  // The CombinedInputWithDropdown no longer receives onIncrease/onDecrease,
  // so there is no double-update path.
  const handleCombinedRulesChange = (field, value) => {
    syncSetCombinedRules((p) => ({ ...p, [field]: String(value) }));
  };

  const handleLeaveChanges = (e) => {
    const { name, value } = e.target;
    setCarryforward((p) => ({ ...p, [name]: value }));
  };

  const handlePeriodChange = (e) => {
    const { name, value } = e.target;
    setCarryforward((p) => ({ ...p, [name]: value }));
  };

  const handleIncrease = (fieldName, currentValue = "0") =>
    setCarryforward((p) => ({ ...p, [fieldName]: (parseInt(currentValue || 0) + 1).toString() }));

  const handleDecrease = (fieldName, currentValue = "0") => {
    const n = parseInt(currentValue || 0);
    if (n > 0) setCarryforward((p) => ({ ...p, [fieldName]: (n - 1).toString() }));
  };

  const handleListIncrease = (index) => {
    const arr = [...leaveList];
    arr[index] = { ...arr[index], leaveBalance: (parseInt(arr[index].leaveBalance || 0) + 1).toString() };
    setLeaveList(arr);
  };

  const handleListDecrease = (index) => {
    const cur = parseInt(leaveList[index].leaveBalance || 0);
    if (cur > 0) {
      const arr = [...leaveList];
      arr[index] = { ...arr[index], leaveBalance: (cur - 1).toString() };
      setLeaveList(arr);
    }
  };

  // ── GET helpers ──────────────────────────────────────────────────────────────
  const getLeaveList = useCallback(() => {
    setIsLoading(true);
    getRequestTypeRef.current = "settings";
    dispatch(commonGetData(getPath));
  }, [getPath, dispatch]);

  const getModuleLeaveListData = useCallback(() => {
    setIsLoading(true);
    getRequestTypeRef.current = "list";
    dispatch(commonGetData(getListPath));
  }, [getListPath, dispatch]);

  useEffect(() => { getLeaveList(); }, [getLeaveList]);

  const normalizeLeave = (l) => ({
    leaveId:                      String(l.leaveId ?? l.leave_id ?? ""),
    leaveName:                    String(l.leaveName ?? l.leave_name ?? ""),
    leaveBalance:                 String(l.leaveBalance ?? l.leave_balance ?? "0"),
    leave_carryforward:           String(l.leave_carryforward ?? "0"),
    all_leave_carryforward:       String(l.all_leave_carryforward ?? "0"),
    allow_max_leave_carryforward: String(l.allow_max_leave_carryforward ?? "0"),
    leave_encashment:             String(l.leave_encashment ?? "0"),
    all_leave_encashment:         String(l.all_leave_encashment ?? "0"),
    allow_max_leave_encashment:   String(l.allow_max_leave_encashment ?? "0"),
  });

  // ── GET response effect ──────────────────────────────────────────────────────
  useEffect(() => {
    if (!state.commonGetSuccess) return;
    const rawData = state.commonGetData;
    setIsLoading(false);

    if (getRequestTypeRef.current === "list") {
      const listData = rawData?.data || rawData;
      let rawLeaves  = [];
      if      (Array.isArray(listData))                                  rawLeaves = listData;
      else if (listData?.leaves      && Array.isArray(listData.leaves))  rawLeaves = listData.leaves;
      else if (listData?.leaveModule && Array.isArray(listData.leaveModule)) rawLeaves = listData.leaveModule;
      else if (listData?.leaveList   && Array.isArray(listData.leaveList))   rawLeaves = listData.leaveList;
      else if (Array.isArray(rawData))                                   rawLeaves = rawData;
      else if (rawData?.leaves       && Array.isArray(rawData.leaves))   rawLeaves = rawData.leaves;
      console.log("=== GET Branch A (list) rawLeaves ===", rawLeaves.length, rawLeaves);
      if (rawLeaves.length > 0) setLeaveList(rawLeaves.map(normalizeLeave));
      dispatch(initState());
      return;
    }

    const data            = rawData?.data || rawData;
    const periodFromValue = String(data?.periodFrom ?? data?.period_from ?? "");
    const periodToValue   = String(data?.periodTo   ?? data?.period_to   ?? "");

    // Try every possible location the backend might put the leaves array
    let rawLeaves = [];
    if      (Array.isArray(data?.leaves))      rawLeaves = data.leaves;
    else if (Array.isArray(data?.leaveModule)) rawLeaves = data.leaveModule;
    else if (Array.isArray(data?.leaveList))   rawLeaves = data.leaveList;
    else if (Array.isArray(data))              rawLeaves = data;
    else if (Array.isArray(rawData?.leaves))   rawLeaves = rawData.leaves;
    else if (Array.isArray(rawData))           rawLeaves = rawData;

    console.log("=== GET Branch B rawLeaves ===", rawLeaves.length, rawLeaves);
    const leaves = rawLeaves.map(normalizeLeave);

    const combinedEnabled   = data?.isCombinedRulesAllow;
    const combinedCfwdValue = (data?.craLeaveCarryforward && data.craLeaveCarryforward !== "") ? String(data.craLeaveCarryforward) : "0";
    const combinedEncsValue = (data?.craleaveEncashment   && data.craleaveEncashment   !== "") ? String(data.craleaveEncashment)   : "0";
    const combinedCfwdUnit  = data?.combinedCarryforwardUnit || "days";
    const combinedEncsUnit  = data?.combinedEncashmentUnit   || "days";
    const isCombinedOn      = combinedEnabled === "1" || combinedEnabled === 1 || combinedEnabled === true;

    const targetLeave =
      leaves.find((v) => v.leaveId && v.leaveId !== "" && (v.leave_carryforward === "1" || v.leave_encashment === "1")) ||
      leaves.find((v) => v.leaveId && v.leaveId !== "") ||
      leaves[0] || null;

    if (targetLeave) {
      setCarryforward({
        userId:                    user?.user_id || "",
        leaveId:                   targetLeave.leaveId,
        leaveName:                 targetLeave.leaveName,
        periodFrom:                periodFromValue,
        periodTo:                  periodToValue,
        leaveCarryforward:         "1",
        allLeaveCarryForward:      targetLeave.all_leave_carryforward || "0",
        allowMaxLeaveCarryForward: (targetLeave.allow_max_leave_carryforward && targetLeave.allow_max_leave_carryforward !== "0")
                                     ? targetLeave.allow_max_leave_carryforward : "0",
        leaveEncashment:           targetLeave.leave_encashment || "0",
        allLeaveEncashment:        targetLeave.all_leave_encashment || "0",
        allowMaxLeaveEncashment:   targetLeave.allow_max_leave_encashment || "0",
      });
      setCarryforwardChecked(!isCombinedOn && targetLeave.leave_carryforward === "1");
      setAllCarryforwardChecked(!isCombinedOn && targetLeave.all_leave_carryforward === "1");
      setEncashmentChecked(!isCombinedOn && (targetLeave.leave_encashment === "1" || targetLeave.leave_encashment === "2"));
      setAllEncashmentChecked(!isCombinedOn && targetLeave.all_leave_encashment === "1");
      if (data?.carryforwardUnit) setCarryforwardUnit(data.carryforwardUnit);
      if (data?.encashmentUnit)   setEncashmentUnit(data.encashmentUnit);
    } else {
      setCarryforward((p) => ({ ...p, periodFrom: periodFromValue, periodTo: periodToValue, leaveCarryforward: "1", allLeaveCarryForward: "0", allowMaxLeaveCarryForward: "0", leaveEncashment: "0", allLeaveEncashment: "0", allowMaxLeaveEncashment: "0" }));
      setCarryforwardChecked(false);
      setAllCarryforwardChecked(false);
      setEncashmentChecked(false);
      setAllEncashmentChecked(false);
    }

    setLeaveData((p) => ({ ...p, leavePeriod: String(data?.leavePeriod ?? data?.leave_period ?? "1") }));
    setLeaveList(leaves);
    syncSetCombinedRulesChecked(isCombinedOn);

    if (isCombinedOn) {
      const restored = { carryforwardValue: combinedCfwdValue, carryforwardUnit: combinedCfwdUnit, encashmentValue: combinedEncsValue, encashmentUnit: combinedEncsUnit };
      combinedRulesRef.current = restored;
      setCombinedRules(restored);
    } else {
      resetCombined();
    }

    dispatch(initState());
  }, [state.commonGetSuccess, state.commonGetData, user?.user_id, dispatch]);

  // ── Success handler ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (!state.commonSuccess) return;
    Toast.success(state.commonMessage || "Saved successfully");

    // Capture the action before clearing state
    const action = saveAction;
    setSaveAction("none");

    // Try to parse the updated leave list directly from the save response
    // so we don't depend on a second GET round-trip for UI update
    const resData = state.commonData || state.commonSaveData;
    const resLeaves = resData?.data?.leaves || resData?.leaves || null;

    dispatch(initState());

    if (action === "carryforward") {
      setCarryforwardSubmit(false);
      getLeaveList();
    } else if (action === "leaveModule") {
      // Close modal first
      setLeaveData((prev) => ({ userId: user?.user_id || "", leaveId: "", leaveName: "", leaveBalance: "", leavePeriod: prev.leavePeriod, periodFrom: "", periodTo: "" }));
      setValidated(false);
      setOpen(false);

      if (resLeaves && Array.isArray(resLeaves) && resLeaves.length > 0) {
        // Use response data directly — no extra GET needed
        setLeaveList(resLeaves.map(normalizeLeave));
      }
      // Always re-fetch to stay in sync with server
      getLeaveList();
    } else if (action === "delete") {
      getLeaveList();
    }
  }, [state.commonSuccess, state.commonMessage, state.commonData, dispatch, Toast, saveAction, getLeaveList, user?.user_id]);

  // ── Error handler ────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!state.commonError) return;
    // Log full error detail so we can diagnose 422 / 400 field validation errors
    console.error("━━━━ API ERROR ━━━━", {
      saveAction,
      message:   state.commonMessage,
      errorData: state.commonError,
      fullState: state,
    });
    Toast.error(state.commonMessage || "Operation failed");
    dispatch(initCommonState());
    setSaveAction("none");
    setCarryforwardSubmit(false);
    setIsLoading(false);
  }, [state.commonError, state.commonMessage, dispatch, Toast, saveAction]);

  // ── Payload builders ─────────────────────────────────────────────────────────
  const buildLeaveModulePayload = (leaveModuleData) => {
    const existingLeave     = leaveList.find((l) => l.leaveId && l.leaveId !== "");
    const existingLeaveId   = carryforward.leaveId || existingLeave?.leaveId || "";
    const resolvedLeaveName = carryforward.leaveName || existingLeave?.leaveName || "";
    const isCombinedOn      = combinedCheckedRef.current;
    const snapRules         = combinedRulesRef.current;
    const payload = {
      moduleId:    String(params.id),
      userId:      String(user?.user_id || "0"),
      leaveName:   resolvedLeaveName,
      leavePeriod: String(leaveData.leavePeriod || "1"),
      periodFrom:  String(carryforward.periodFrom || ""),
      periodTo:    String(carryforward.periodTo   || ""),
      leaveCarryforward:         "1",
      allLeaveCarryForward:      (!isCombinedOn && allCarryforwardChecked) ? "1" : "0",
      allowMaxLeaveCarryForward: (!isCombinedOn && carryforward.allowMaxLeaveCarryForward) ? String(carryforward.allowMaxLeaveCarryForward) : "0",
      leaveEncashment:           (!isCombinedOn && encashmentChecked) ? "1" : "0",
      allLeaveEncashment:        (!isCombinedOn && allEncashmentChecked) ? "1" : "0",
      allowMaxLeaveEncashment:   (!isCombinedOn && carryforward.allowMaxLeaveEncashment) ? String(carryforward.allowMaxLeaveEncashment) : "0",
      isCombinedRulesAllow: isCombinedOn ? "1" : "0",
      craLeaveCarryforward: isCombinedOn ? String(snapRules.carryforwardValue) : "0",
      craleaveEncashment:   isCombinedOn ? String(snapRules.encashmentValue)   : "0",
      leaveModule: leaveModuleData,
    };
    if (existingLeaveId && existingLeaveId !== "") payload.leaveId = String(existingLeaveId);
    return payload;
  };

  const buildPayload = (leaveModuleData) => {
    const resolvedLeaveId   = (carryforward.leaveId && carryforward.leaveId !== "") ? carryforward.leaveId : (leaveList.find((l) => l.leaveId && l.leaveId !== "")?.leaveId || "");
    // leaveName: use first item in the NEW leaveModuleData so it always reflects current list
    const resolvedLeaveName = carryforward.leaveName || leaveList[0]?.leaveName || (leaveModuleData[0]?.leaveName ?? "");
    const isCombinedOn      = combinedCheckedRef.current;
    const snapRules         = combinedRulesRef.current;

    const payload = {
      moduleId:    String(params.id),
      userId:      String(user?.user_id || "0"),
      leaveName:   String(resolvedLeaveName),
      leavePeriod: leaveData.leavePeriod || "1",
      periodFrom:  String(carryforward.periodFrom || ""),
      periodTo:    String(carryforward.periodTo   || ""),
      leaveCarryforward:         "1",
      allLeaveCarryForward:      (!isCombinedOn && allCarryforwardChecked) ? "1" : "0",
      allowMaxLeaveCarryForward: (!isCombinedOn && carryforward.allowMaxLeaveCarryForward) ? String(carryforward.allowMaxLeaveCarryForward) : "0",
      leaveEncashment:           (!isCombinedOn && encashmentChecked) ? "1" : "0",
      allLeaveEncashment:        (!isCombinedOn && allEncashmentChecked) ? "1" : "0",
      allowMaxLeaveEncashment:   (!isCombinedOn && carryforward.allowMaxLeaveEncashment) ? String(carryforward.allowMaxLeaveEncashment) : "0",
      // Always send the actual stored combined values — never send empty string
      // Backend compares these fields; empty string when values are saved causes "no changes"
      isCombinedRulesAllow: isCombinedOn ? "1" : "0",
      craLeaveCarryforward: String(snapRules.carryforwardValue || "0"),
      craleaveEncashment:   String(snapRules.encashmentValue   || "0"),
      leaveModule: leaveModuleData,
    };
    if (resolvedLeaveId && resolvedLeaveId !== "") payload.leaveId = String(resolvedLeaveId);
    return payload;
  };

  // ── CRUD handlers ────────────────────────────────────────────────────────────
  const handleClickOpen = () => {
    setIsEdit(false);
    setValidated(false);
    setLeaveData({ userId: user?.user_id || "", leaveId: "", leaveName: "", leaveBalance: "", leavePeriod: leaveData.leavePeriod, periodFrom: "", periodTo: "" });
    setOpen(true);
  };

  const handleClose = useCallback(() => {
    setLeaveData((prev) => ({ userId: user?.user_id || "", leaveId: "", leaveName: "", leaveBalance: "", leavePeriod: prev.leavePeriod, periodFrom: "", periodTo: "" }));
    setValidated(false);
    setOpen(false);
  }, [user?.user_id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setLeaveData((prev) => ({ ...prev, [name]: value }));
  };

  // ── Add Leave — uses insertLeavePath (admin/insertLeaveModule) ──────────────
const doAddLeave = () => {
  const leaveName    = leaveData.leaveName?.trim() || "";
  const leaveBalance = leaveData.leaveBalance?.toString().trim() || "";

  if (!leaveName) {
    setValidated(true);
    Toast.error("Leave name is required.");
    return;
  }
  if (!leaveBalance) {
    setValidated(true);
    Toast.error("Leave balance is required.");
    return;
  }

  // Build the full leaveModule array (existing + new entry)
  const existingModule = leaveList.map((l) => ({
    ...(l.leaveId && l.leaveId !== "" ? { leaveId: String(l.leaveId) } : {}),
    leaveName:    l.leaveName,
    leaveBalance: String(l.leaveBalance || "0"),
  }));

  const newLeaveModule = [
    ...existingModule,
    { leaveName, leaveBalance: String(leaveBalance) },
  ];

  const isCombinedOn = combinedCheckedRef.current;
  const snapRules    = combinedRulesRef.current;

  const payload = {
    moduleId:    String(params.id),
    userId:      String(user?.user_id || "0"),
    leaveName:   leaveName,
    leaveBalance: String(leaveBalance),
    leavePeriod: String(leaveData.leavePeriod || "1"),   // ← was missing
    periodFrom:  String(carryforward.periodFrom || ""),   // ← was missing
    periodTo:    String(carryforward.periodTo   || ""),   // ← was missing
    leaveCarryforward:         "1",
    allLeaveCarryForward:      (!isCombinedOn && allCarryforwardChecked) ? "1" : "0",
    allowMaxLeaveCarryForward: (!isCombinedOn && carryforward.allowMaxLeaveCarryForward)
                                 ? String(carryforward.allowMaxLeaveCarryForward) : "0",
    leaveEncashment:           (!isCombinedOn && encashmentChecked) ? "1" : "0",
    allLeaveEncashment:        (!isCombinedOn && allEncashmentChecked) ? "1" : "0",
    allowMaxLeaveEncashment:   (!isCombinedOn && carryforward.allowMaxLeaveEncashment)
                                 ? String(carryforward.allowMaxLeaveEncashment) : "0",
    isCombinedRulesAllow: isCombinedOn ? "1" : "0",
    craLeaveCarryforward: String(snapRules.carryforwardValue || "0"),
    craleaveEncashment:   String(snapRules.encashmentValue   || "0"),
    leaveModule: newLeaveModule,
  };

  console.log("✅ ADD LEAVE payload →", JSON.stringify(payload, null, 2));
  setSaveAction("leaveModule");
  dispatch(commonSaveData({ path: insertLeavePath, data: payload }));
};

  // preSubmit: called by the "Add Leave" / "Update Leave" button in dialog header
  const preSubmit = () => {
    if (isEdit) {
      // For edit, click the hidden submit button so handleEditSubmit fires with the form event
      const el = document.querySelector("#newLeaveId");
      if (el) el.click();
    } else {
      // For add, bypass form submission and read DOM directly
      doAddLeave();
    }
  };

  // handleSubmit: only used as the form's onSubmit (fallback / edit path)
  const handleSubmit = (e) => {
    e.preventDefault();
    e.stopPropagation();
    // For add mode the button calls doAddLeave directly, but if the form
    // somehow submits (e.g. Enter key) handle it here too.
    if (!isEdit) {
      doAddLeave();
    }
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.currentTarget.checkValidity() === false) { setValidated(true); return; }
    if (!params.id) { Toast.error("Module ID is required"); return; }
    if (!leaveData.leaveName || !leaveData.leaveBalance) { Toast.error("Leave name and balance are required"); return; }

    const updatedList = leaveList.map((l) =>
      l.leaveId === leaveData.leaveId
        ? { ...l, leaveName: leaveData.leaveName.trim(), leaveBalance: leaveData.leaveBalance.toString() }
        : l
    );

    const leaveModuleData = updatedList.map((l) => ({
      ...(l.leaveId && l.leaveId !== "" ? { leaveId: String(l.leaveId) } : {}),
      leaveName:    l.leaveName,
      leaveBalance: String(l.leaveBalance || "0"),
    }));

    const payload = buildLeaveModulePayload(leaveModuleData);
    console.log("✅ Edit Leave payload →", JSON.stringify(payload, null, 2));
    setSaveAction("leaveModule");
    dispatch(commonSaveData({ path: UPDATE_LEAVE_MODULE_PATH, data: payload }));
  };

  const handleUpdate = () => {
    if (saveAction !== "none") return;
    if (leaveList.length === 0) { Toast.error("Please add at least one leave type first"); return; }
    const resolvedLeaveId = carryforward.leaveId || leaveList[0]?.leaveId || "";
    if (!resolvedLeaveId) { Toast.error("Please add at least one leave type first"); return; }

    const leaveModuleData = leaveList.map((l) => ({
      ...(l.leaveId && l.leaveId !== "" ? { leaveId: String(l.leaveId) } : {}),
      leaveName:    l.leaveName,
      leaveBalance: String(l.leaveBalance ?? "0"),
    }));

    const payload = buildPayload(leaveModuleData);
    console.log("✅ Save Settings payload →", JSON.stringify(payload, null, 2));
    setSaveAction("carryforward");
    dispatch(commonSaveData({ path: updatePath, data: payload }));
  };

  const handleDelete       = (id) => { setDelId(id); setShow(true); };
  const handleModalClose   = ()   => setShow(false);
  const handleDeleteSubmit = ()   => {
    setSaveAction("delete");
    dispatch(commonSaveData({ path: deletePath, data: { userId: String(user?.user_id || ""), leaveId: String(delId || "") } }));
    setShow(false);
  };

  const handleEdit = (row) => {
    setIsEdit(true);
    setValidated(false);
    setLeaveData({ userId: user?.user_id, leaveId: row.leaveId, leaveName: row.leaveName, leaveBalance: row.leaveBalance, leavePeriod: leaveData.leavePeriod || row.leavePeriod || "1", periodFrom: "", periodTo: "" });
    setOpen(true);
  };

  const handelArrayChange = (e, index) => {
    const { name, value } = e.target;
    const arr = [...leaveList];
    arr[index] = { ...arr[index], [name]: value };
    setLeaveList(arr);
  };

  const handleLeaveNameClick    = (row) => { setEditingLeaveId(row.leaveId); setEditingLeaveName(row.leaveName); };
  const handleLeaveNameChange   = (e)   => setEditingLeaveName(e.target.value);
  const handleLeaveNameKeyPress = (e, idx) => { if (e.key === "Enter") { e.preventDefault(); handleLeaveNameBlur(idx); } };
  const handleLeaveNameBlur     = (index) => {
    if (editingLeaveName.trim()) {
      const arr = [...leaveList];
      arr[index] = { ...arr[index], leaveName: editingLeaveName.trim() };
      setLeaveList(arr);
    }
    setEditingLeaveId(null);
    setEditingLeaveName("");
  };

  // ── Theme ────────────────────────────────────────────────────────────────────
  const backgroundColor    = isDark ? "#0a0514"                  : "#f5f7fa";
  const cardBackground     = isDark ? "#1a1429"                  : "#ffffff";
  const textColor          = isDark ? "#ffffff"                  : "#1a202c";
  const lightTextColor     = isDark ? "#e0e0ff"                  : "#2d3748";
  const borderColor        = isDark ? "#2a2342"                  : "#e2e8f0";
  const inputBackground    = isDark ? "#211C35"                  : "#E7E7E7";
  const headerBackground   = isDark ? "#1a1429"                  : "#ffffff";
  const mutedTextColor     = isDark ? "#9ca3af"                  : "#718096";
  const sectionBorderColor = isDark ? "#2a2342"                  : "#e2e8f0";
  const innerBackground    = isDark ? "#0f0b1a"                  : "#f7fafc";
  const switchBorderColor  = isDark ? "#3d3358"                  : "#cbd5e0";
  const selectBackground   = isDark ? "#0f0b1a"                  : "#ffffff";
  const accentColor        = isDark ? "#8b5cf6"                  : "#7c3aed";
  const addCardBackground  = isDark ? "rgba(139,92,246,0.1)"    : "rgba(124,58,237,0.05)";
  const addCardBorder      = isDark ? "rgba(139,92,246,0.3)"    : "rgba(124,58,237,0.2)";
  const disabledBorder     = isDark ? "rgba(139,92,246,0.25)"   : "rgba(124,58,237,0.2)";

  const tp = { textColor, borderColor, inputBackground, mutedTextColor, accentColor };
  const getLeavePeriodText = () => (leaveData.leavePeriod === "1" ? "year" : "month");

  if (isLoading && leaveList.length === 0) {
    return (
      <Widgets
        icon={<WidgetsIcon icon={<Link to="/leave-module" className="icon-color"><ArrowBackIcon /></Link>} title="Leave Settings" />}
        body={
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "400px" }}>
            <Spinner animation="border" variant="primary" />
            <span style={{ marginLeft: "10px", color: textColor }}>Loading settings...</span>
          </div>
        }
      />
    );
  }

  return (
    <Widgets
      icon={<WidgetsIcon icon={<Link to="/leave-module" className="icon-color"><ArrowBackIcon /></Link>} title="Leave Settings" />}
      body={
        <div style={{ padding: "24px", maxWidth: "1400px", margin: "0 auto", backgroundColor: backgroundColor, minHeight: "100vh" }}>

          {/* ── Header / Period selector ─────────────────────────────────────── */}
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "16px", padding: "20px 24px", background: headerBackground, borderRadius: "16px", marginBottom: "32px", border: `1px solid ${borderColor}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px", color: textColor }}>
              <span style={{ fontWeight: 500 }}>Period From</span>
              <Form.Select value={carryforward.periodFrom} name="periodFrom" onChange={handlePeriodChange}
                style={{ width: "150px", padding: "10px 14px", border: `1px solid ${borderColor}`, borderRadius: "10px", backgroundColor: selectBackground, color: textColor, fontWeight: 500, cursor: "pointer" }}>
                <option value="">Select start</option>
                {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                  <option key={m} value={m}>{new Date(2000, m - 1).toLocaleString("default", { month: "long" })}</option>
                ))}
              </Form.Select>
              <span style={{ fontWeight: 500 }}>To</span>
              <Form.Select value={carryforward.periodTo} name="periodTo" onChange={handlePeriodChange}
                style={{ width: "150px", padding: "10px 14px", border: `1px solid ${borderColor}`, borderRadius: "10px", backgroundColor: selectBackground, color: textColor, fontWeight: 500, cursor: "pointer" }}>
                <option value="">Select end</option>
                {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                  <option key={m} value={m}>{new Date(2000, m - 1).toLocaleString("default", { month: "long" })}</option>
                ))}
              </Form.Select>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span style={{ color: textColor, fontWeight: 500 }}>Leave Period</span>
              <Form.Select value={leaveData.leavePeriod} name="leavePeriod" onChange={handleChange}
                style={{ width: "130px", padding: "10px 14px", border: `1px solid ${borderColor}`, borderRadius: "10px", backgroundColor: selectBackground, color: textColor, fontWeight: 500, cursor: "pointer" }}>
                <option value="1">Yearly</option>
                <option value="2">Monthly</option>
              </Form.Select>
            </div>
            <div style={{ marginLeft: "auto" }}>
              <ButtonCom type="button" class_name="universal-btn" text="Save Settings" url_or_onclick={handleUpdate} icon={<PiPencilSimpleLineBold />} />
            </div>
          </div>

          {/* ── Leave Types & Balances ───────────────────────────────────────── */}
          <div style={{ marginBottom: "40px" }}>
            <h3 style={{ color: textColor, marginBottom: "24px", fontWeight: 700, fontSize: "1.5rem" }}>Leave Types & Balances</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "20px" }}>
              {leaveList.map((row, idx) => (
                <div key={row.leaveId || idx} style={{ background: cardBackground, borderRadius: "14px", padding: "18px", border: `1px solid ${borderColor}`, position: "relative" }}>
                  <div onClick={() => handleDelete(row.leaveId)}
                    style={{ position: "absolute", top: "12px", right: "12px", width: "32px", height: "32px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", background: isDark ? "rgba(239,68,68,0.1)" : "rgba(239,68,68,0.05)", zIndex: 10 }}>
                    <MdDelete style={{ color: "#ef4444", fontSize: "18px" }} />
                  </div>
                  {editingLeaveId === row.leaveId ? (
                    <input type="text" value={editingLeaveName} onChange={handleLeaveNameChange}
                      onBlur={() => handleLeaveNameBlur(idx)} onKeyPress={(e) => handleLeaveNameKeyPress(e, idx)} autoFocus
                      style={{ margin: 0, marginBottom: "6px", color: lightTextColor, fontWeight: 700, fontSize: "1.1rem", background: "transparent", border: `2px solid ${accentColor}`, borderRadius: "6px", padding: "3px 6px", outline: "none", width: "calc(100% - 45px)", display: "block" }} />
                  ) : (
                    <h5 onClick={() => handleLeaveNameClick(row)}
                      style={{ margin: 0, marginBottom: "6px", color: lightTextColor, fontWeight: 700, fontSize: "1.1rem", cursor: "pointer", display: "inline-block", padding: "3px 6px", borderRadius: "6px" }}>
                      {row.leaveName}
                    </h5>
                  )}
                  <div style={{ display: "flex", alignItems: "baseline", gap: "6px", marginBottom: "18px" }}>
                    <span style={{ fontSize: "2.5rem", fontWeight: 800, color: accentColor, lineHeight: 1 }}>{row.leaveBalance || "0"}</span>
                    <span style={{ fontSize: "0.95rem", color: mutedTextColor, fontWeight: 500 }}>leaves / {getLeavePeriodText()}</span>
                  </div>
                  <div style={{ borderTop: `1px solid ${borderColor}`, paddingTop: "12px" }}>
                    <span style={{ color: mutedTextColor, fontSize: "0.8rem", fontWeight: 500, display: "block", marginBottom: "6px" }}>No. of Balance</span>
                    <InputWithButtons {...tp} value={row.leaveBalance || "0"} onChange={(e) => handelArrayChange(e, idx)} name="leaveBalance" min="0"
                      onIncrease={() => handleListIncrease(idx)} onDecrease={() => handleListDecrease(idx)} />
                  </div>
                </div>
              ))}

              {/* Add card */}
              <div onClick={handleClickOpen}
                style={{ background: addCardBackground, borderRadius: "14px", padding: "18px", border: `2px dashed ${addCardBorder}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "220px", cursor: "pointer" }}>
                <div style={{ width: "60px", height: "60px", borderRadius: "50%", background: isDark ? "rgba(139,92,246,0.2)" : "rgba(124,58,237,0.1)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "12px" }}>
                  <AddIcon style={{ fontSize: "32px", color: accentColor }} />
                </div>
                <h5 style={{ color: accentColor, fontWeight: 700, fontSize: "1.1rem", marginBottom: "6px" }}>Add Leave Type</h5>
                <p style={{ color: mutedTextColor, fontSize: "0.85rem", textAlign: "center", margin: 0 }}>Click to create a new leave category</p>
              </div>
            </div>
          </div>

          {/* ── Advanced Leave Rules ─────────────────────────────────────────── */}
          <div style={{ background: cardBackground, borderRadius: "16px", padding: "28px", border: `1px solid ${sectionBorderColor}`, marginBottom: "40px" }}>
            <h3 style={{ color: textColor, marginBottom: "28px", fontWeight: 700, fontSize: "1.5rem" }}>Advanced Leave Rules</h3>

            {/* Carryforward toggle */}
            <div style={{ marginBottom: "24px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 20px", background: innerBackground, borderRadius: "12px", border: `1px solid ${combinedRulesActive ? disabledBorder : borderColor}`, opacity: combinedRulesActive ? 0.45 : 1, pointerEvents: combinedRulesActive ? "none" : "auto", marginBottom: carryforwardChecked && !combinedRulesActive ? "12px" : "0" }}>
                <div>
                  <span style={{ fontSize: "1.15rem", color: textColor, fontWeight: 600, display: "block", marginBottom: "4px" }}>Allow Leave Carryforward</span>
                  <span style={{ fontSize: "0.85rem", color: combinedRulesActive ? "#f97316" : mutedTextColor }}>
                    {combinedRulesActive ? "⚠ Disabled — Turn off Combined Policy to use this" : "Enable employees to carry forward unused leaves"}
                  </span>
                </div>
                <Switch checked={carryforwardChecked} onChange={handleToggleCarryforward} disabled={combinedRulesActive} sx={{ "& .MuiSwitch-switchBase.Mui-checked": { color: accentColor } }} />
              </div>
              {carryforwardChecked && !combinedRulesActive && (
                <div style={{ background: innerBackground, padding: "24px", borderRadius: "12px", border: `1px solid ${switchBorderColor}`, marginLeft: "20px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", padding: "12px 16px", background: cardBackground, borderRadius: "10px" }}>
                    <span style={{ color: lightTextColor, fontWeight: 500 }}>Carry forward all unused leaves</span>
                    <Switch checked={allCarryforwardChecked} onChange={handleToggleAllCarryforward} size="small" sx={{ "& .MuiSwitch-switchBase.Mui-checked": { color: accentColor } }} />
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px", color: lightTextColor, padding: "12px 16px", background: cardBackground, borderRadius: "10px" }}>
                    <span style={{ fontWeight: 500 }}>Maximum carry-forward limit:</span>
                    <InputWithButtons {...tp} value={carryforward.allowMaxLeaveCarryForward || "0"} onChange={handleLeaveChanges} name="allowMaxLeaveCarryForward" placeholder="0" min="0"
                      onIncrease={() => handleIncrease("allowMaxLeaveCarryForward", carryforward.allowMaxLeaveCarryForward)}
                      onDecrease={() => handleDecrease("allowMaxLeaveCarryForward", carryforward.allowMaxLeaveCarryForward)}
                      showUnitDropdown={true} unit={carryforwardUnit} onUnitChange={(e) => setCarryforwardUnit(e.target.value)} />
                  </div>
                </div>
              )}
            </div>

            {/* Encashment toggle */}
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 20px", background: innerBackground, borderRadius: "12px", border: `1px solid ${combinedRulesActive ? disabledBorder : borderColor}`, opacity: combinedRulesActive ? 0.45 : 1, pointerEvents: combinedRulesActive ? "none" : "auto", marginBottom: encashmentChecked && !combinedRulesActive ? "12px" : "0" }}>
                <div>
                  <span style={{ fontSize: "1.15rem", color: textColor, fontWeight: 600, display: "block", marginBottom: "4px" }}>Allow Leave Encashment</span>
                  <span style={{ fontSize: "0.85rem", color: combinedRulesActive ? "#f97316" : mutedTextColor }}>
                    {combinedRulesActive ? "⚠ Disabled — Turn off Combined Policy to use this" : "Enable employees to encash unused paid leaves"}
                  </span>
                </div>
                <Switch checked={encashmentChecked} onChange={handleToggleEncashment} disabled={combinedRulesActive} sx={{ "& .MuiSwitch-switchBase.Mui-checked": { color: accentColor } }} />
              </div>
              {encashmentChecked && !combinedRulesActive && (
                <div style={{ background: innerBackground, padding: "24px", borderRadius: "12px", border: `1px solid ${switchBorderColor}`, marginLeft: "20px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", padding: "12px 16px", background: cardBackground, borderRadius: "10px" }}>
                    <span style={{ color: lightTextColor, fontWeight: 500 }}>Encash all unused paid leaves</span>
                    <Switch checked={allEncashmentChecked} onChange={handleToggleAllEncashment} size="small" sx={{ "& .MuiSwitch-switchBase.Mui-checked": { color: accentColor } }} />
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px", color: lightTextColor, padding: "12px 16px", background: cardBackground, borderRadius: "10px" }}>
                    <span style={{ fontWeight: 500 }}>Maximum encashment limit:</span>
                    <InputWithButtons {...tp} value={carryforward.allowMaxLeaveEncashment || "0"} onChange={handleLeaveChanges} name="allowMaxLeaveEncashment" placeholder="0" min="0"
                      onIncrease={() => handleIncrease("allowMaxLeaveEncashment", carryforward.allowMaxLeaveEncashment)}
                      onDecrease={() => handleDecrease("allowMaxLeaveEncashment", carryforward.allowMaxLeaveEncashment)}
                      showUnitDropdown={true} unit={encashmentUnit} onUnitChange={(e) => setEncashmentUnit(e.target.value)} />
                  </div>
                </div>
              )}
            </div>

            {/* OR divider */}
            <div style={{ display: "flex", alignItems: "center", margin: "32px 0" }}>
              <div style={{ flex: 1, height: "1px", background: borderColor }} />
              <div style={{ margin: "0 20px", padding: "8px 20px", background: isDark ? "#2a2342" : "#f0f4f8", borderRadius: "20px", border: `1px solid ${borderColor}` }}>
                <span style={{ color: mutedTextColor, fontWeight: 600, fontSize: "0.9rem" }}>OR</span>
              </div>
              <div style={{ flex: 1, height: "1px", background: borderColor }} />
            </div>

            {/* Combined Rules */}
            <div>
              <h4 style={{ color: textColor, marginBottom: "20px", fontWeight: 600, fontSize: "1.1rem" }}>Combined Rules</h4>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 20px", background: innerBackground, borderRadius: "12px", border: `1px solid ${individualRulesActive ? disabledBorder : borderColor}`, opacity: individualRulesActive ? 0.45 : 1, pointerEvents: individualRulesActive ? "none" : "auto", marginBottom: combinedRulesChecked && !individualRulesActive ? "12px" : "0" }}>
                <div>
                  <span style={{ fontSize: "1.15rem", color: textColor, fontWeight: 600, display: "block", marginBottom: "4px" }}>Combined Policy</span>
                  <span style={{ fontSize: "0.85rem", color: individualRulesActive ? "#f97316" : mutedTextColor }}>
                    {individualRulesActive ? "⚠ Disabled — Turn off individual rules above to use this" : "Design a combined policy for leave carryforward and encashment"}
                  </span>
                </div>
                <Switch checked={combinedRulesChecked} onChange={handleToggleCombinedRules} disabled={individualRulesActive} sx={{ "& .MuiSwitch-switchBase.Mui-checked": { color: accentColor } }} />
              </div>

              {combinedRulesChecked && !individualRulesActive && (
                <div style={{ background: innerBackground, padding: "24px", borderRadius: "12px", border: `1px solid ${switchBorderColor}`, marginLeft: "20px" }}>
                  <div style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>
                    {/*
                      FIX: onIncrease / onDecrease props are NOT passed here.
                      CombinedInputWithDropdown handles +/- internally and calls
                      onValueChange once — no double-update, no 2/4/6/8 jumping.
                    */}
                    <CombinedInputWithDropdown {...tp}
                      label="Leave Carryforward"
                      value={combinedRules.carryforwardValue}
                      unit={combinedRules.carryforwardUnit}
                      onValueChange={(v) => handleCombinedRulesChange("carryforwardValue", v)}
                      onUnitChange={(u)  => handleCombinedRulesChange("carryforwardUnit",  u)} />
                    <CombinedInputWithDropdown {...tp}
                      label="Leave Encashment"
                      value={combinedRules.encashmentValue}
                      unit={combinedRules.encashmentUnit}
                      onValueChange={(v) => handleCombinedRulesChange("encashmentValue", v)}
                      onUnitChange={(u)  => handleCombinedRulesChange("encashmentUnit",  u)} />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ── Delete Confirmation Modal ─────────────────────────────────────── */}
          <Modal show={show} onHide={handleModalClose} backdrop="static" centered>
            <Modal.Header closeButton style={{ backgroundColor: cardBackground, borderBottom: `1px solid ${borderColor}`, color: textColor }}>
              <Modal.Title style={{ fontWeight: 700 }}>Delete Leave Type</Modal.Title>
            </Modal.Header>
            <Modal.Body style={{ backgroundColor: cardBackground, color: textColor, padding: "24px" }}>
              Are you sure you want to delete this leave type? This action cannot be undone.
            </Modal.Body>
            <Modal.Footer style={{ backgroundColor: cardBackground, borderTop: `1px solid ${borderColor}` }}>
              <Button style={{ backgroundColor: isDark ? "#2a2342" : "#e2e8f0", color: isDark ? "#fff" : "#1a202c", marginRight: "8px", padding: "10px 20px", borderRadius: "10px", border: "none", fontWeight: 600 }} onClick={handleModalClose}>Cancel</Button>
              <Button style={{ backgroundColor: "#ef4444", color: "#fff", padding: "10px 20px", borderRadius: "10px", border: "none", fontWeight: 600 }} onClick={handleDeleteSubmit}>Delete</Button>
            </Modal.Footer>
          </Modal>

          {/* ── Add / Edit Leave Modal ───────────────────────────────────────── */}
          <Dialog fullWidth maxWidth="sm" open={open} onClose={handleClose}>
            <DialogTitle style={{ backgroundColor: cardBackground, color: textColor, borderBottom: `1px solid ${borderColor}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ color: textColor, fontWeight: 700 }}>{isEdit ? "Edit Leave Type" : "Add New Leave Type"}</span>
                <button className="universal-btn" type="button" onClick={preSubmit}>
                  {isEdit ? "Update Leave" : "Add Leave"}
                </button>
              </div>
            </DialogTitle>
            <div style={{ overflow: "auto", backgroundColor: cardBackground }}>
              <Form noValidate validated={validated} onSubmit={isEdit ? handleEditSubmit : handleSubmit}>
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
                          value={leaveData.leaveName || ""}
                          placeholder="Enter Leave Name"
                          onChange={handleChange}
                          required
                          style={{ backgroundColor: inputBackground, color: textColor, padding: "12px 16px", borderRadius: "10px", border: `2px solid ${borderColor}`, outline: "none" }}
                        />
                        <Form.Control.Feedback type="invalid">Please provide valid leave name.</Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                    <Col sm="12">
                      <Form.Group className="mb-3">
                        <Form.Label style={{ color: textColor, fontWeight: 600 }}>
                          Leave Balance <span style={{ color: "#ef4444" }}> *</span>
                        </Form.Label>
                        <Form.Control
                          type="number"
                          name="leaveBalance"
                          value={leaveData.leaveBalance || ""}
                          placeholder="Enter Balance"
                          onChange={handleChange}
                          required
                          style={{ backgroundColor: inputBackground, color: textColor, padding: "12px 16px", borderRadius: "10px", border: `2px solid ${borderColor}`, outline: "none" }}
                        />
                        <Form.Control.Feedback type="invalid">Please provide valid value.</Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                  </Row>
                </DialogContent>
                <DialogActions style={{ backgroundColor: cardBackground, padding: "16px 24px" }}>
                  {/* Hidden submit button — only used for edit mode via preSubmit */}
                  <Button variant="contained" color="info" type="submit" style={{ display: "none" }} id="newLeaveId">
                    Save &nbsp;{state.commonLoading && <Spinner animation="border" variant="light" size="sm" />}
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