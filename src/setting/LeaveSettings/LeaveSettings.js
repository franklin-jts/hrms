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
  getModuleLeaveList,   // ← ADDED
} from "../../services/config";
import Widgets from "../../components/Widgets";
import WidgetsIcon from "../../components/Widgets/icon";
import { useGlobalToast } from "../../stopOldToastGlobally";

const UPDATE_LEAVE_MODULE_PATH =  "admin/updateLeaveCarryForward";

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

  const [carryforwardUnit, setCarryforwardUnit] = useState("days");
  const [encashmentUnit, setEncashmentUnit]     = useState("days");

  const updatePath  = updateLeavePath;
  const deletePath  = deleteLeavePath;
  const getPath     = `${getLeavePath}${params.id}`;
  const getListPath = `${getModuleLeaveList}${params.id}`;  // ← ADDED

  const [open,      setOpen]      = useState(false);
  const [validated, setValidated] = useState(false);
  const [leaveList, setLeaveList] = useState([]);

  // ── Individual rule toggles ──────────────────────────────────────────────
  const [carryforwardChecked,    setCarryforwardChecked]    = useState(false);
  const [encashmentChecked,      setEncashmentChecked]      = useState(false);
  const [allCarryforwardChecked, setAllCarryforwardChecked] = useState(false);
  const [allEncashmentChecked,   setAllEncashmentChecked]   = useState(false);

  // ── Combined rule toggle ─────────────────────────────────────────────────
  const [combinedRulesChecked, setCombinedRulesChecked] = useState(false);
  const [combinedRules, setCombinedRules] = useState({
    carryforwardValue: "0",
    carryforwardUnit:  "days",
    encashmentValue:   "0",
    encashmentUnit:    "days",
  });

  // ── Mutual exclusion derived flags ───────────────────────────────────────
  const individualRulesActive = carryforwardChecked || encashmentChecked;
  const combinedRulesActive   = combinedRulesChecked;

  const [saveAction, setSaveAction] = useState("none");

  // ── carryforward state ───────────────────────────────────────────────────
  const [carryforward, setCarryforward] = useState({
    userId:                    user?.user_id || "",
    leaveId:                   "",
    leaveName:                 "",
    periodFrom:                "",
    periodTo:                  "",
    leaveCarryforward:         "0",
    allLeaveCarryForward:      "0",
    allowMaxLeaveCarryForward: "0",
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

  const [count,              setCount]              = useState(0);
  const [show,               setShow]               = useState(false);
  const [isEdit,             setIsEdit]             = useState(false);
  const [delId,              setDelId]              = useState(null);
  const [carryforwardSubmit, setCarryforwardSubmit] = useState(false);
  const [editingLeaveId,     setEditingLeaveId]     = useState(null);
  const [editingLeaveName,   setEditingLeaveName]   = useState("");

  // ── NEW: track which GET request is in flight ────────────────────────────
  const [getRequestType, setGetRequestType] = useState("settings"); // "settings" | "list"

  // ── Toggle handlers ──────────────────────────────────────────────────────
  const handleToggleCarryforward = (event) => {
    const isChecked = event.target.checked;
    if (isChecked && combinedRulesChecked) setCombinedRulesChecked(false);
    setCarryforwardChecked(isChecked);
    setCarryforward((prev) => ({
      ...prev,
      leaveCarryforward: isChecked ? "0" : "1",
      allLeaveCarryForward: isChecked ? prev.allLeaveCarryForward : "0",
    }));
    if (!isChecked) setAllCarryforwardChecked(false);
    setCount(1);
  };

  const handleToggleAllCarryforward = (event) => {
    const isChecked = event.target.checked;
    setAllCarryforwardChecked(isChecked);
    setCarryforward((prev) => ({
      ...prev,
      allLeaveCarryForward: isChecked ? "0" : "1",
    }));
    setCount(1);
  };

  const handleToggleEncashment = (event) => {
    const isChecked = event.target.checked;
    if (isChecked && combinedRulesChecked) setCombinedRulesChecked(false);
    setEncashmentChecked(isChecked);
    setCarryforward((prev) => ({
      ...prev,
      leaveEncashment: isChecked ? "2" : "0",
      allLeaveEncashment: isChecked ? prev.allLeaveEncashment : "0",
    }));
    if (!isChecked) setAllEncashmentChecked(false);
    setCount(1);
  };

  const handleToggleAllEncashment = (event) => {
    const isChecked = event.target.checked;
    setAllEncashmentChecked(isChecked);
    setCarryforward((prev) => ({
      ...prev,
      allLeaveEncashment: isChecked ? "1" : "0",
    }));
    setCount(1);
  };

  const handleToggleCombinedRules = (event) => {
    const isChecked = event.target.checked;
    if (isChecked) {
      setCarryforwardChecked(false);
      setEncashmentChecked(false);
      setAllCarryforwardChecked(false);
      setAllEncashmentChecked(false);
      setCarryforward((prev) => ({
        ...prev,
        leaveCarryforward:    "1",
        allLeaveCarryForward: "1",
        leaveEncashment:      "0",
        allLeaveEncashment:   "0",
      }));
    }
    setCombinedRulesChecked(isChecked);
    setCount(1);
  };

  const handleCombinedRulesChange = (field, value) => {
    setCombinedRules((prev) => ({ ...prev, [field]: value }));
    setCount(1);
  };

  const handleCombinedIncrease = (field) => {
    setCombinedRules((prev) => ({ ...prev, [field]: (parseInt(prev[field] || 0) + 1).toString() }));
    setCount(1);
  };

  const handleCombinedDecrease = (field) => {
    const cur = parseInt(combinedRules[field] || 0);
    if (cur > 0) {
      setCombinedRules((prev) => ({ ...prev, [field]: (cur - 1).toString() }));
      setCount(1);
    }
  };

  const handleLeaveChanges = (event) => {
    const { name, value } = event.target;
    setCarryforward((prev) => ({ ...prev, [name]: value }));
    setCount(1);
  };

  const handlePeriodChange = (event) => {
    const { name, value } = event.target;
    setCarryforward((prev) => ({ ...prev, [name]: value }));
    setCount(1);
  };

  const handleIncrease = (fieldName, currentValue = "0") => {
    setCarryforward((prev) => ({ ...prev, [fieldName]: (parseInt(currentValue || 0) + 1).toString() }));
    setCount(1);
  };

  const handleDecrease = (fieldName, currentValue = "0") => {
    const numValue = parseInt(currentValue || 0);
    if (numValue > 0) {
      setCarryforward((prev) => ({ ...prev, [fieldName]: (numValue - 1).toString() }));
      setCount(1);
    }
  };

  const handleListIncrease = (index) => {
    const newArr = [...leaveList];
    newArr[index] = { ...newArr[index], leaveBalance: (parseInt(newArr[index].leaveBalance || 0) + 1).toString() };
    setLeaveList(newArr);
    setCount(1);
  };

  const handleListDecrease = (index) => {
    const cur = parseInt(leaveList[index].leaveBalance || 0);
    if (cur > 0) {
      const newArr = [...leaveList];
      newArr[index] = { ...newArr[index], leaveBalance: (cur - 1).toString() };
      setLeaveList(newArr);
      setCount(1);
    }
  };

  // ── GET: initial full settings load ─────────────────────────────────────
  const getLeaveList = useCallback(() => {
    setGetRequestType("settings");
    dispatch(commonGetData(getPath));
  }, [getPath, dispatch]);

  // ── GET: refresh leave list only (after save/delete) ────────────────────
  const getModuleLeaveListData = useCallback(() => {
    setGetRequestType("list");
    dispatch(commonGetData(getListPath));
  }, [getListPath, dispatch]);

  useEffect(() => {
    getLeaveList();
  }, [getLeaveList]);

  // ── Helper: pick first defined (non-null, non-undefined) value ───────────
  // Using this instead of || so that "0" and 0 are preserved correctly
  const pick = (...vals) => {
    for (const v of vals) {
      if (v !== undefined && v !== null && v !== "") return String(v);
    }
    return null; // signals "truly absent"
  };

  // ── Helper: normalize a raw leave object ─────────────────────────────────
  const normalizeLeave = (l) => {
    // Log each raw object so we can see exactly what the API returns
    console.log("🔎 Raw leave from API:", JSON.stringify(l));

    return {
      // IDs & name — empty string default is fine
      leaveId:   pick(l.leaveId,   l.leave_id)   ?? "",
      leaveName: pick(l.leaveName, l.leave_name) ?? "",

      // ── leaveBalance: check EVERY possible key the backend might send ──
      // pick() preserves "0" unlike ||
      leaveBalance: pick(
        l.leaveBalance,       // camelCase
        l.leave_balance,      // snake_case
        l.LeaveBalance,       // PascalCase
        l.balance,            // short form
        l.leave_count,        // alternate name
        l.leaveCount,
        l.noOfLeaves,
        l.no_of_leaves,
      ) ?? "0",

      // Carryforward flags
      leave_carryforward:           pick(l.leave_carryforward,           l.leaveCarryforward)         ?? "0",
      all_leave_carryforward:       pick(l.all_leave_carryforward,       l.allLeaveCarryForward)      ?? "0",
      allow_max_leave_carryforward: pick(l.allow_max_leave_carryforward, l.allowMaxLeaveCarryForward) ?? "0",

      // Encashment flags
      leave_encashment:           pick(l.leave_encashment,           l.leaveEncashment)         ?? "0",
      all_leave_encashment:       pick(l.all_leave_encashment,       l.allLeaveEncashment)      ?? "0",
      allow_max_leave_encashment: pick(l.allow_max_leave_encashment, l.allowMaxLeaveEncashment) ?? "0",
    };
  };

  // ── Single useEffect for handling API GET response ───────────────────────
  useEffect(() => {
    if (state.commonGetSuccess) {
      const rawData = state.commonGetData;

      // ── Branch A: response from getModuleLeaveList (list refresh) ─────────
      // Handles both plain array and { leaves: [...] } shaped responses
      if (getRequestType === "list") {
        console.log("=== getModuleLeaveList Response ===", JSON.stringify(rawData, null, 2));

        let rawLeaves = [];
        if (Array.isArray(rawData)) {
          rawLeaves = rawData;
        } else if (rawData?.leaves && Array.isArray(rawData.leaves)) {
          rawLeaves = rawData.leaves;
        } else if (rawData?.data && Array.isArray(rawData.data)) {
          rawLeaves = rawData.data;
        }

        const leaves = rawLeaves.map(normalizeLeave);
        console.log("=== Refreshed Leave List ===", leaves);
        setLeaveList(leaves);
        dispatch(initState());
        return; // ← stop here, don't process as full settings response
      }

      // ── Branch B: response from getLeavePath (initial full settings load) ─
      console.log("=== API GET Settings Response ===", JSON.stringify(rawData, null, 2));

      const periodFromValue = rawData?.periodFrom || rawData?.period_from || "";
      const periodToValue   = rawData?.periodTo   || rawData?.period_to   || "";

      const rawLeaves = rawData?.leaves || [];
      const leaves    = rawLeaves.map(normalizeLeave);

      console.log("=== Normalized Leaves ===", leaves);

      const targetLeave =
        leaves.find((v) => v.leaveName === "Casual Leave" && v.leaveId) ||
        leaves.find((v) => v.leaveId && v.leaveId !== "")               ||
        leaves[0] || null;

      console.log("=== Target Leave ===", targetLeave);

      if (targetLeave) {
        const isCarryforwardEnabled    = targetLeave.leave_carryforward     === "0";
        const isAllCarryforwardEnabled = targetLeave.all_leave_carryforward === "0";
        const isEncashmentEnabled      = targetLeave.leave_encashment       === "2";
        const isAllEncashmentEnabled   = targetLeave.all_leave_encashment   === "1";

        setCarryforward({
          userId:                    user?.user_id || "",
          leaveId:                   targetLeave.leaveId,
          leaveName:                 targetLeave.leaveName,
          periodFrom:                periodFromValue,
          periodTo:                  periodToValue,
          leaveCarryforward:         targetLeave.leave_carryforward           || "1",
          allLeaveCarryForward:      targetLeave.all_leave_carryforward       || "1",
          allowMaxLeaveCarryForward: targetLeave.allow_max_leave_carryforward || "0",
          leaveEncashment:           targetLeave.leave_encashment             || "0",
          allLeaveEncashment:        targetLeave.all_leave_encashment         || "0",
          allowMaxLeaveEncashment:   targetLeave.allow_max_leave_encashment   || "0",
        });

        setCarryforwardChecked(isCarryforwardEnabled);
        setAllCarryforwardChecked(isAllCarryforwardEnabled);
        setEncashmentChecked(isEncashmentEnabled);
        setAllEncashmentChecked(isAllEncashmentEnabled);
      } else {
        setCarryforward((prev) => ({
          ...prev,
          periodFrom:                periodFromValue,
          periodTo:                  periodToValue,
          leaveCarryforward:         "1",
          allLeaveCarryForward:      "1",
          allowMaxLeaveCarryForward: "0",
          leaveEncashment:           "0",
          allLeaveEncashment:        "0",
          allowMaxLeaveEncashment:   "0",
        }));
        setCarryforwardChecked(false);
        setAllCarryforwardChecked(false);
        setEncashmentChecked(false);
        setAllEncashmentChecked(false);
      }

      setLeaveData((prev) => ({
        ...prev,
        leavePeriod: rawData?.leavePeriod || rawData?.leave_period || "1",
      }));

      setLeaveList(leaves);

      const combinedEnabled = rawData?.combinedRulesEnabled;
      if (combinedEnabled !== undefined && combinedEnabled !== null) {
        setCombinedRulesChecked(combinedEnabled === "1" || combinedEnabled === 1 || combinedEnabled === true);
        setCombinedRules({
          carryforwardValue: rawData?.combinedCarryforwardValue || "0",
          carryforwardUnit:  rawData?.combinedCarryforwardUnit  || "days",
          encashmentValue:   rawData?.combinedEncashmentValue   || "0",
          encashmentUnit:    rawData?.combinedEncashmentUnit    || "days",
        });
      } else {
        setCombinedRulesChecked(false);
        setCombinedRules({
          carryforwardValue: "0",
          carryforwardUnit:  "days",
          encashmentValue:   "0",
          encashmentUnit:    "days",
        });
      }

      dispatch(initState());
    }
  }, [state.commonGetSuccess, getRequestType, user?.user_id, dispatch]);

  // ── Success handler ──────────────────────────────────────────────────────
  useEffect(() => {
    if (state.commonSuccess) {
      Toast.success(state.commonMessage || "Saved successfully");
      dispatch(initState());
      if (saveAction === "carryforward") {
        getModuleLeaveListData();   // ← uses GET to fetch fresh list
        setCarryforwardSubmit(false);
      } else if (saveAction === "leaveModule") {
        handleClose();
        getModuleLeaveListData();   // ← uses GET to fetch fresh list
        setCount(0);
      } else if (saveAction === "delete") {
        getModuleLeaveListData();   // ← uses GET to fetch fresh list
      }
      setSaveAction("none");
    }
  }, [state.commonSuccess, dispatch, Toast, saveAction, getModuleLeaveListData]);

  // ── Error handler ────────────────────────────────────────────────────────
  useEffect(() => {
    if (state.commonError) {
      Toast.error(state.commonMessage || "Operation failed");
      dispatch(initCommonState());
      setSaveAction("none");
      setCarryforwardSubmit(false);
    }
  }, [state.commonError, dispatch, Toast]);

  // ── CRUD: Add / Edit leave type ──────────────────────────────────────────
  const handleClickOpen = () => {
    setIsEdit(false);
    setLeaveData({
      userId:       user?.user_id || "",
      leaveId:      "",
      leaveName:    "",
      leaveBalance: "",
      leavePeriod:  leaveData.leavePeriod,
      periodFrom:   "",
      periodTo:     "",
    });
    setOpen(true);
  };

  const handleClose = () => {
    setLeaveData({
      userId:       user?.user_id || "",
      leaveId:      "",
      leaveName:    "",
      leaveBalance: "",
      leavePeriod:  leaveData.leavePeriod,
      periodFrom:   "",
      periodTo:     "",
    });
    setValidated(false);
    setOpen(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setLeaveData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const form = e.currentTarget;
    if (form.checkValidity() === false) { setValidated(true); return; }

    const newLeave     = { leaveId: "", leaveName: leaveData.leaveName.trim(), leaveBalance: leaveData.leaveBalance.toString() };
    const newLeaveList = [...leaveList, newLeave];

    const leaveModuleData = newLeaveList.map((leave) => ({
      leaveId:      leave.leaveId || "",
      leaveName:    leave.leaveName,
      leaveBalance: leave.leaveBalance || "0",
    }));

    const payload = {
      moduleId:    params.id,
      userId:      user?.user_id || "",
      leavePeriod: leaveData.leavePeriod || "1",
      periodFrom:  carryforward.periodFrom || "",
      periodTo:    carryforward.periodTo   || "",
      leaveModule: leaveModuleData,

      leaveCarryforward:         carryforwardChecked    ? "1" : "0",
      allLeaveCarryForward:      allCarryforwardChecked ? "1" : "0",
      allowMaxLeaveCarryForward: carryforward.allowMaxLeaveCarryForward || "0",

      leaveEncashment:         encashmentChecked    ? "2" : "0",
      allLeaveEncashment:      allEncashmentChecked ? "1" : "0",
      allowMaxLeaveEncashment: carryforward.allowMaxLeaveEncashment || "0",

      combinedRulesEnabled:      combinedRulesChecked ? "1" : "0",
      combinedCarryforwardValue: combinedRules.carryforwardValue || "0",
      combinedCarryforwardUnit:  combinedRules.carryforwardUnit  || "days",
      combinedEncashmentValue:   combinedRules.encashmentValue   || "0",
      combinedEncashmentUnit:    combinedRules.encashmentUnit    || "days",
    };

    console.log("✅ Add Leave payload →", JSON.stringify(payload, null, 2));
    setSaveAction("leaveModule");
    dispatch(commonSaveData({ path: UPDATE_LEAVE_MODULE_PATH, data: payload }));
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const form = e.currentTarget;
    if (form.checkValidity() === false) { setValidated(true); return; }
    if (!params.id)                     { Toast.error("Module ID is required"); return; }
    if (!leaveData.leaveName || !leaveData.leaveBalance) { Toast.error("Leave name and balance are required"); return; }

    const updatedLeaveList = leaveList.map((leave) =>
      leave.leaveId === leaveData.leaveId
        ? { ...leave, leaveName: leaveData.leaveName.trim(), leaveBalance: leaveData.leaveBalance.toString() }
        : leave
    );

    const leaveModuleData = updatedLeaveList.map((leave) => {
      const obj = { leaveName: leave.leaveName, leaveBalance: leave.leaveBalance || "0" };
      if (leave.leaveId && leave.leaveId !== "") obj.leaveId = leave.leaveId;
      return obj;
    });

    const payload = {
      moduleId:    params.id,
      userId:      user?.user_id || "",
      leavePeriod: leaveData.leavePeriod || "1",
      periodFrom:  carryforward.periodFrom || "",
      periodTo:    carryforward.periodTo   || "",
      leaveModule: leaveModuleData,

      leaveCarryforward:         carryforwardChecked    ? "1" : "0",
      allLeaveCarryForward:      allCarryforwardChecked ? "1" : "0",
      allowMaxLeaveCarryForward: carryforward.allowMaxLeaveCarryForward || "0",

      leaveEncashment:         encashmentChecked    ? "2" : "0",
      allLeaveEncashment:      allEncashmentChecked ? "1" : "0",
      allowMaxLeaveEncashment: carryforward.allowMaxLeaveEncashment || "0",

      combinedRulesEnabled:      combinedRulesChecked ? "1" : "0",
      combinedCarryforwardValue: combinedRules.carryforwardValue || "0",
      combinedCarryforwardUnit:  combinedRules.carryforwardUnit  || "days",
      combinedEncashmentValue:   combinedRules.encashmentValue   || "0",
      combinedEncashmentUnit:    combinedRules.encashmentUnit    || "days",
    };

    console.log("✅ Edit Leave payload →", JSON.stringify(payload, null, 2));
    setSaveAction("leaveModule");
    dispatch(commonSaveData({ path: UPDATE_LEAVE_MODULE_PATH, data: payload }));
  };

  const handleUpdate = () => {
    if (!carryforward.periodFrom || !carryforward.periodTo) {
      Toast.error("Please select Period From and Period To");
      return;
    }
    if (saveAction !== "none") return;

    if (leaveList.length === 0) {
      Toast.error("Please add at least one leave type first before saving settings");
      return;
    }

    const resolvedLeaveId   = carryforward.leaveId   || leaveList[0]?.leaveId   || "";
    const resolvedLeaveName = carryforward.leaveName  || leaveList[0]?.leaveName || "";

    if (!resolvedLeaveId) {
      Toast.error("Please add at least one leave type first before saving settings");
      return;
    }

    // ── Include ALL leave cards with their current balances so edits are persisted
    const leaveModuleData = leaveList.map((leave) => {
      const obj = {
        leaveName:    leave.leaveName,
        leaveBalance: String(leave.leaveBalance ?? "0"),
      };
      if (leave.leaveId && leave.leaveId !== "") obj.leaveId = leave.leaveId;
      return obj;
    });

    const payload = {
      moduleId:    params.id,
      userId:      String(user?.user_id || "0"),
      leaveId:     String(resolvedLeaveId),
      leaveName:   String(resolvedLeaveName),
      leavePeriod: leaveData.leavePeriod || "1",
      periodFrom:  String(carryforward.periodFrom || ""),
      periodTo:    String(carryforward.periodTo   || ""),

      // All leave cards with updated balances — this is what persists balance edits
      leaveModule: leaveModuleData,

      leaveCarryforward:         carryforwardChecked    ? "0" : "1",
      allLeaveCarryForward:      allCarryforwardChecked ? "0" : "1",
      allowMaxLeaveCarryForward: String(carryforward.allowMaxLeaveCarryForward || "0"),

      leaveEncashment:         encashmentChecked    ? "2" : "0",
      allLeaveEncashment:      allEncashmentChecked ? "1" : "0",
      allowMaxLeaveEncashment: String(carryforward.allowMaxLeaveEncashment || "0"),

      combinedRulesEnabled:      combinedRulesChecked ? "1" : "0",
      combinedCarryforwardValue: String(combinedRules.carryforwardValue || "0"),
      combinedCarryforwardUnit:  combinedRules.carryforwardUnit || "days",
      combinedEncashmentValue:   String(combinedRules.encashmentValue  || "0"),
      combinedEncashmentUnit:    combinedRules.encashmentUnit   || "days",
    };

    console.log("✅ Save Settings payload →", JSON.stringify(payload, null, 2));
    setSaveAction("carryforward");
    dispatch(commonSaveData({ path: updatePath, data: payload }));
  };

  const handleDelete = (id) => { setDelId(id); setShow(true); };
  const handleModalClose = () => setShow(false);

  const handleDeleteSubmit = () => {
    setSaveAction("delete");
    dispatch(commonSaveData({ path: deletePath, data: { userId: user?.user_id, leaveId: delId } }));
    setShow(false);
  };

  const handleEdit = (row) => {
    setIsEdit(true);
    setLeaveData({
      userId:       user?.user_id,
      leaveId:      row.leaveId,
      leaveName:    row.leaveName,
      leaveBalance: row.leaveBalance,
      leavePeriod:  leaveData.leavePeriod || row.leavePeriod || "1",
      periodFrom:   "",
      periodTo:     "",
    });
    setOpen(true);
  };

  const handelArrayChange = (e, index) => {
    const { name, value } = e.target;
    const newArr = [...leaveList];
    newArr[index] = { ...newArr[index], [name]: value };
    setLeaveList(newArr);
    setCount(1);
  };

  const preSubmit = () => { const e = document.querySelector("#newLeaveId"); if (e) e.click(); };

  const handleLeaveNameClick  = (row) => { setEditingLeaveId(row.leaveId); setEditingLeaveName(row.leaveName); };
  const handleLeaveNameChange = (e)    => setEditingLeaveName(e.target.value);

  const handleLeaveNameBlur = (index) => {
    if (editingLeaveName.trim()) {
      const arr = [...leaveList];
      arr[index] = { ...arr[index], leaveName: editingLeaveName.trim() };
      setLeaveList(arr);
      setCount(1);
    }
    setEditingLeaveId(null);
    setEditingLeaveName("");
  };

  const handleLeaveNameKeyPress = (e, index) => { if (e.key === "Enter") { e.preventDefault(); handleLeaveNameBlur(index); } };

  // ── Theme ────────────────────────────────────────────────────────────────
  const backgroundColor    = isDark ? "#0a0514"  : "#f5f7fa";
  const cardBackground     = isDark ? "#1a1429"  : "#ffffff";
  const textColor          = isDark ? "#ffffff"  : "#1a202c";
  const lightTextColor     = isDark ? "#e0e0ff"  : "#2d3748";
  const borderColor        = isDark ? "#2a2342"  : "#e2e8f0";
  const inputBackground    = isDark ? "#211C35"  : "#E7E7E7";
  const headerBackground   = isDark ? "#1a1429"  : "#ffffff";
  const mutedTextColor     = isDark ? "#9ca3af"  : "#718096";
  const sectionBorderColor = isDark ? "#2a2342"  : "#e2e8f0";
  const innerBackground    = isDark ? "#0f0b1a"  : "#f7fafc";
  const switchBorderColor  = isDark ? "#3d3358"  : "#cbd5e0";
  const selectBackground   = isDark ? "#0f0b1a"  : "#ffffff";
  const accentColor        = isDark ? "#8b5cf6"  : "#7c3aed";
  const addCardBackground  = isDark ? "rgba(139,92,246,0.1)"  : "rgba(124,58,237,0.05)";
  const addCardBorder      = isDark ? "rgba(139,92,246,0.3)"  : "rgba(124,58,237,0.2)";
  const disabledBorder     = isDark ? "rgba(139,92,246,0.25)" : "rgba(124,58,237,0.2)";

  // ── InputWithButtons component ───────────────────────────────────────────
  const InputWithButtons = ({
    value, onChange, name, placeholder = "0", min = 0, max = 999,
    onIncrease, onDecrease, showUnitDropdown = false, unit = "days", onUnitChange, maxLength = 3,
  }) => {
    const [inputValue, setInputValue] = useState(value);
    const [isFocused,  setIsFocused]  = useState(false);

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
      const fv  = num.toString();
      setInputValue(fv);
      onChange({ target: { name, value: fv } });
    };

    const handleKeyDown = (e) => {
      if (["Backspace","Delete","Tab","Escape","Enter","ArrowLeft","ArrowRight","Home","End"].includes(e.key) ||
          (e.key >= "0" && e.key <= "9")) return;
      e.preventDefault();
    };

    const incr = () => { const v = Math.min(parseInt(inputValue || "0") + 1, max).toString(); setInputValue(v); onChange({ target: { name, value: v } }); if (onIncrease) onIncrease(); };
    const decr = () => { const c = parseInt(inputValue || "0"); if (c > min) { const v = (c - 1).toString(); setInputValue(v); onChange({ target: { name, value: v } }); if (onDecrease) onDecrease(); } };

    const bBase = { height: "40px", border: "none", background: "transparent", color: textColor, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontSize: "20px", fontWeight: "bold", transition: "all 0.2s ease", flexShrink: 0 };
    const bdr   = `1px solid ${isFocused ? accentColor : borderColor}`;

    return (
      <div style={{ display: "flex", alignItems: "center", background: inputBackground, borderRadius: "8px", border: bdr, overflow: "hidden", transition: "all 0.2s ease", minWidth: showUnitDropdown ? "240px" : "180px" }}>
        <button type="button" onClick={decr} style={{ ...bBase, width: "36px", borderRight: bdr, opacity: parseInt(inputValue || "0") <= min ? 0.5 : 1, pointerEvents: parseInt(inputValue || "0") <= min ? "none" : "auto" }}><span>-</span></button>
        <div style={{ position: "relative", flex: 1, height: "40px" }}>
          <input type="text" inputMode="numeric" name={name} value={inputValue} onChange={handleInputChange} onKeyDown={handleKeyDown} onFocus={() => setIsFocused(true)} onBlur={handleBlur} placeholder={placeholder} maxLength={maxLength}
            style={{ width: "100%", height: "100%", padding: "0 8px", textAlign: "center", background: "transparent", color: textColor, border: "none", fontSize: "0.95rem", fontWeight: 600, outline: "none" }}
          />
        </div>
        <button type="button" onClick={incr} style={{ ...bBase, width: "36px", borderLeft: bdr, opacity: parseInt(inputValue || "0") >= max ? 0.5 : 1, pointerEvents: parseInt(inputValue || "0") >= max ? "none" : "auto" }}><span>+</span></button>
        {showUnitDropdown ? (
          <Form.Select value={unit} onChange={onUnitChange} style={{ width: "120px", height: "40px", padding: "0 8px", background: "transparent", color: textColor, border: "none", borderLeft: bdr, fontSize: "0.85rem", fontWeight: 500, cursor: "pointer", outline: "none", flexShrink: 0 }}>
            <option value="days">Days</option>
            <option value="percentage">Percentage</option>
          </Form.Select>
        ) : (
          <span style={{ color: mutedTextColor, fontSize: "0.85rem", padding: "0 10px", display: "flex", alignItems: "center", height: "40px", fontWeight: 500, borderLeft: bdr, minWidth: "45px", flexShrink: 0 }}>days</span>
        )}
      </div>
    );
  };

  // ── CombinedInputWithDropdown component ──────────────────────────────────
  const CombinedInputWithDropdown = ({
    value, unit, onValueChange, onUnitChange, onIncrease, onDecrease, label, hasError = false, maxLength = 3,
  }) => {
    const [inputValue, setInputValue] = useState(value);
    const [isFocused,  setIsFocused]  = useState(false);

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
      const fv = Math.min(parseInt(inputValue || "0") || 0, 999).toString();
      setInputValue(fv);
      onValueChange(fv);
    };

    const handleKeyDown = (e) => {
      if (["Backspace","Delete","Tab","Escape","Enter","ArrowLeft","ArrowRight","Home","End"].includes(e.key) ||
          (e.key >= "0" && e.key <= "9")) return;
      e.preventDefault();
    };

    const incr = () => { const c = parseInt(inputValue || "0"); if (c < 999) { const v = (c + 1).toString(); setInputValue(v); onValueChange(v); if (onIncrease) onIncrease(); } };
    const decr = () => { const c = parseInt(inputValue || "0"); if (c > 0)   { const v = (c - 1).toString(); setInputValue(v); onValueChange(v); if (onDecrease) onDecrease(); } };

    const ab    = hasError ? "#ef4444" : isFocused ? accentColor : borderColor;
    const bBase = { height: "40px", border: "none", background: "transparent", color: textColor, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontSize: "20px", fontWeight: "bold", transition: "all 0.2s ease", flexShrink: 0 };

    return (
      <div style={{ flex: 1, maxWidth: "280px" }}>
        <label style={{ color: mutedTextColor, fontSize: "0.85rem", fontWeight: 500, display: "block", marginBottom: "8px" }}>
          {label} <span style={{ color: "#ef4444" }}>*</span>
        </label>
        <div style={{ display: "flex", alignItems: "center", background: inputBackground, borderRadius: "8px", border: `1px solid ${ab}`, overflow: "hidden", transition: "all 0.2s ease", width: "fit-content" }}>
          <button type="button" onClick={decr} style={{ ...bBase, width: "32px", borderRight: `1px solid ${ab}`, opacity: parseInt(inputValue || "0") <= 0 ? 0.5 : 1, pointerEvents: parseInt(inputValue || "0") <= 0 ? "none" : "auto" }}><span>-</span></button>
          <div style={{ position: "relative", width: "50px", height: "40px" }}>
            <input type="text" inputMode="numeric" value={inputValue} onChange={handleInputChange} onKeyDown={handleKeyDown} onFocus={() => setIsFocused(true)} onBlur={handleBlur} maxLength={maxLength}
              style={{ width: "100%", height: "100%", padding: "0 4px", textAlign: "center", background: "transparent", color: textColor, border: "none", fontSize: "0.95rem", fontWeight: 600, outline: "none" }}
            />
          </div>
          <button type="button" onClick={incr} style={{ ...bBase, width: "32px", borderLeft: `1px solid ${ab}`, opacity: parseInt(inputValue || "0") >= 999 ? 0.5 : 1, pointerEvents: parseInt(inputValue || "0") >= 999 ? "none" : "auto" }}><span>+</span></button>
          <Form.Select value={unit} onChange={(e) => onUnitChange(e.target.value)} style={{ width: "110px", height: "40px", padding: "0 8px", background: "transparent", color: textColor, border: "none", borderLeft: `1px solid ${ab}`, fontSize: "0.85rem", fontWeight: 500, cursor: "pointer", outline: "none", flexShrink: 0 }}>
            <option value="days">Days</option>
            <option value="percentage">Percentage</option>
          </Form.Select>
        </div>
        {hasError && <div style={{ color: "#ef4444", fontSize: "0.75rem", marginTop: "4px", fontWeight: 500 }}>This field is required</div>}
      </div>
    );
  };

  const getLeavePeriodText = () => (leaveData.leavePeriod === "1" ? "year" : "month");

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <Widgets
      icon={<WidgetsIcon icon={<Link to="/leave-module" className="icon-color"><ArrowBackIcon /></Link>} title="Leave Settings" />}
      body={
        <div style={{ padding: "24px", maxWidth: "1400px", margin: "0 auto", backgroundColor: backgroundColor, minHeight: "100vh" }}>

          {/* ── Header ── */}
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

          {/* ── Leave Types & Balances ── */}
          <div style={{ marginBottom: "40px" }}>
            <h3 style={{ color: textColor, marginBottom: "24px", fontWeight: 700, fontSize: "1.5rem" }}>Leave Types & Balances</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "20px" }}>
              {leaveList.map((row, idx) => (
                <div key={row.leaveId || idx} style={{ background: cardBackground, borderRadius: "14px", padding: "18px", border: `1px solid ${borderColor}`, position: "relative" }}>
                  <div onClick={() => handleDelete(row.leaveId)} style={{ position: "absolute", top: "12px", right: "12px", width: "32px", height: "32px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", background: isDark ? "rgba(239,68,68,0.1)" : "rgba(239,68,68,0.05)", zIndex: 10 }}>
                    <MdDelete style={{ color: "#ef4444", fontSize: "18px" }} />
                  </div>

                  {editingLeaveId === row.leaveId ? (
                    <input type="text" value={editingLeaveName} onChange={handleLeaveNameChange} onBlur={() => handleLeaveNameBlur(idx)} onKeyPress={(e) => handleLeaveNameKeyPress(e, idx)} autoFocus
                      style={{ margin: 0, marginBottom: "6px", color: lightTextColor, fontWeight: 700, fontSize: "1.1rem", background: "transparent", border: `2px solid ${accentColor}`, borderRadius: "6px", padding: "3px 6px", outline: "none", width: "calc(100% - 45px)", display: "block" }}
                    />
                  ) : (
                    <h5 onClick={() => handleLeaveNameClick(row)} style={{ margin: 0, marginBottom: "6px", color: lightTextColor, fontWeight: 700, fontSize: "1.1rem", cursor: "pointer", display: "inline-block", padding: "3px 6px", borderRadius: "6px" }}>
                      {row.leaveName}
                    </h5>
                  )}

                  <div style={{ display: "flex", alignItems: "baseline", gap: "6px", marginBottom: "18px" }}>
                    <span style={{ fontSize: "2.5rem", fontWeight: 800, color: accentColor, lineHeight: 1 }}>{row.leaveBalance || "0"}</span>
                    <span style={{ fontSize: "0.95rem", color: mutedTextColor, fontWeight: 500 }}>leaves / {getLeavePeriodText()}</span>
                  </div>

                  <div style={{ borderTop: `1px solid ${borderColor}`, paddingTop: "12px" }}>
                    <span style={{ color: mutedTextColor, fontSize: "0.8rem", fontWeight: 500, display: "block", marginBottom: "6px" }}>No.of Balance</span>
                    <InputWithButtons value={row.leaveBalance || "0"} onChange={(e) => handelArrayChange(e, idx)} name="leaveBalance" min="0" onIncrease={() => handleListIncrease(idx)} onDecrease={() => handleListDecrease(idx)} />
                  </div>
                </div>
              ))}

              <div onClick={handleClickOpen} style={{ background: addCardBackground, borderRadius: "14px", padding: "18px", border: `2px dashed ${addCardBorder}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "220px", cursor: "pointer" }}>
                <div style={{ width: "60px", height: "60px", borderRadius: "50%", background: isDark ? "rgba(139,92,246,0.2)" : "rgba(124,58,237,0.1)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "12px" }}>
                  <AddIcon style={{ fontSize: "32px", color: accentColor }} />
                </div>
                <h5 style={{ color: accentColor, fontWeight: 700, fontSize: "1.1rem", marginBottom: "6px" }}>Add Leave Type</h5>
                <p style={{ color: mutedTextColor, fontSize: "0.85rem", textAlign: "center", margin: 0 }}>Click to create a new leave category</p>
              </div>
            </div>
          </div>

          {/* ── Advanced Leave Rules ── */}
          <div style={{ background: cardBackground, borderRadius: "16px", padding: "28px", border: `1px solid ${sectionBorderColor}`, marginBottom: "40px" }}>
            <h3 style={{ color: textColor, marginBottom: "28px", fontWeight: 700, fontSize: "1.5rem" }}>Advanced Leave Rules</h3>

            {/* ── Carryforward Row ── */}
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
                <div style={{ background: innerBackground, padding: "24px", borderRadius: "12px", border: `1px solid ${switchBorderColor}`, marginLeft: "20px", marginTop: "0" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", padding: "12px 16px", background: cardBackground, borderRadius: "10px" }}>
                    <span style={{ color: lightTextColor, fontWeight: 500 }}>Carry forward all unused leaves</span>
                    <Switch checked={allCarryforwardChecked} onChange={handleToggleAllCarryforward} size="small" sx={{ "& .MuiSwitch-switchBase.Mui-checked": { color: accentColor } }} />
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px", color: lightTextColor, padding: "12px 16px", background: cardBackground, borderRadius: "10px" }}>
                    <span style={{ fontWeight: 500 }}>Maximum carry-forward limit:</span>
                    <InputWithButtons
                      value={carryforward.allowMaxLeaveCarryForward || "0"} onChange={handleLeaveChanges} name="allowMaxLeaveCarryForward" placeholder="0" min="0"
                      onIncrease={() => handleIncrease("allowMaxLeaveCarryForward", carryforward.allowMaxLeaveCarryForward)}
                      onDecrease={() => handleDecrease("allowMaxLeaveCarryForward", carryforward.allowMaxLeaveCarryForward)}
                      showUnitDropdown={true} unit={carryforwardUnit} onUnitChange={(e) => setCarryforwardUnit(e.target.value)}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* ── Encashment Row ── */}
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
                <div style={{ background: innerBackground, padding: "24px", borderRadius: "12px", border: `1px solid ${switchBorderColor}`, marginLeft: "20px", marginTop: "0" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", padding: "12px 16px", background: cardBackground, borderRadius: "10px" }}>
                    <span style={{ color: lightTextColor, fontWeight: 500 }}>Encash all unused paid leaves</span>
                    <Switch checked={allEncashmentChecked} onChange={handleToggleAllEncashment} size="small" sx={{ "& .MuiSwitch-switchBase.Mui-checked": { color: accentColor } }} />
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px", color: lightTextColor, padding: "12px 16px", background: cardBackground, borderRadius: "10px" }}>
                    <span style={{ fontWeight: 500 }}>Maximum encashment limit:</span>
                    <InputWithButtons
                      value={carryforward.allowMaxLeaveEncashment || "0"} onChange={handleLeaveChanges} name="allowMaxLeaveEncashment" placeholder="0" min="0"
                      onIncrease={() => handleIncrease("allowMaxLeaveEncashment", carryforward.allowMaxLeaveEncashment)}
                      onDecrease={() => handleDecrease("allowMaxLeaveEncashment", carryforward.allowMaxLeaveEncashment)}
                      showUnitDropdown={true} unit={encashmentUnit} onUnitChange={(e) => setEncashmentUnit(e.target.value)}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* ── OR Divider ── */}
            <div style={{ display: "flex", alignItems: "center", margin: "32px 0" }}>
              <div style={{ flex: 1, height: "1px", background: borderColor }} />
              <div style={{ margin: "0 20px", padding: "8px 20px", background: isDark ? "#2a2342" : "#f0f4f8", borderRadius: "20px", border: `1px solid ${borderColor}` }}>
                <span style={{ color: mutedTextColor, fontWeight: 600, fontSize: "0.9rem" }}>OR</span>
              </div>
              <div style={{ flex: 1, height: "1px", background: borderColor }} />
            </div>

            {/* ── Combined Rules ── */}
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
                    <CombinedInputWithDropdown
                      label="Leave Carryforward"
                      value={combinedRules.carryforwardValue} unit={combinedRules.carryforwardUnit}
                      onValueChange={(v) => handleCombinedRulesChange("carryforwardValue", v)}
                      onUnitChange={(u)  => handleCombinedRulesChange("carryforwardUnit",  u)}
                      onIncrease={() => handleCombinedIncrease("carryforwardValue")}
                      onDecrease={() => handleCombinedDecrease("carryforwardValue")}
                    />
                    <CombinedInputWithDropdown
                      label="Leave Encashment"
                      value={combinedRules.encashmentValue} unit={combinedRules.encashmentUnit}
                      onValueChange={(v) => handleCombinedRulesChange("encashmentValue", v)}
                      onUnitChange={(u)  => handleCombinedRulesChange("encashmentUnit",  u)}
                      onIncrease={() => handleCombinedIncrease("encashmentValue")}
                      onDecrease={() => handleCombinedDecrease("encashmentValue")}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ── Delete Modal ── */}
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

          {/* ── Add / Edit Modal ── */}
          <Dialog fullWidth maxWidth="sm" open={open} onClose={handleClose}>
            <DialogTitle style={{ backgroundColor: cardBackground, color: textColor, borderBottom: `1px solid ${borderColor}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ color: textColor, fontWeight: 700 }}>{isEdit ? "Edit Leave Type" : "Add New Leave Type"}</span>
                <button className="universal-btn" onClick={preSubmit}>{isEdit ? "Update Leave" : "Add Leave"}</button>
              </div>
            </DialogTitle>
            <div style={{ overflow: "auto", backgroundColor: cardBackground }}>
              <Form noValidate validated={validated} onSubmit={isEdit ? handleEditSubmit : handleSubmit}>
                <DialogContent style={{ backgroundColor: cardBackground, padding: "24px" }}>
                  <Row>
                    <Col sm="12">
                      <Form.Group className="mb-3">
                        <Form.Label style={{ color: textColor, fontWeight: 600 }}>Leave Name <span style={{ color: "#ef4444" }}> *</span></Form.Label>
                        <Form.Control type="text" name="leaveName" value={leaveData.leaveName} placeholder="Enter Leave Name" onChange={handleChange} required
                          style={{ backgroundColor: inputBackground, color: textColor, padding: "12px 16px", borderRadius: "10px", border: `2px solid ${borderColor}`, outline: "none" }} />
                        <Form.Control.Feedback type="invalid">Please provide valid leave name.</Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                    <Col sm="12">
                      <Form.Group className="mb-3">
                        <Form.Label style={{ color: textColor, fontWeight: 600 }}>Leave Balance <span style={{ color: "#ef4444" }}> *</span></Form.Label>
                        <Form.Control type="number" name="leaveBalance" value={leaveData.leaveBalance} placeholder="Enter Balance" onChange={handleChange} required
                          style={{ backgroundColor: inputBackground, color: textColor, padding: "12px 16px", borderRadius: "10px", border: `2px solid ${borderColor}`, outline: "none" }} />
                        <Form.Control.Feedback type="invalid">Please provide valid value.</Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                  </Row>
                </DialogContent>
                <DialogActions style={{ backgroundColor: cardBackground, padding: "16px 24px" }}>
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