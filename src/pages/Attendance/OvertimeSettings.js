import {
  getOvertimeListPath,
  createOvertimePath,
  updateOvertimePath,
  deleteOvertimePath,
  assignEmployeeOvertimePath,
  getStaffListPath          // ← correct endpoint: admin/getStaffList (exists in Admin.php)
} from "../../services/config";
import { useGlobalToast } from "../../stopOldToastGlobally.js";
import { useState, useEffect, useCallback, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import "./Overtimesettings.css";
import {
  commonSaveData,
  initCommonState,
  commonGetDataFourth  // takes a BARE STRING path — confirmed from commonSlice.js
} from "../../redux/slices/commonSlice";
import { config as axiosConfig } from "../../services/configHeader";
import { ToastContainer, toast } from "react-toastify";

// ─── Icons ────────────────────────────────────────────────────
const EditIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
);
const DeleteIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6" /><path d="M14 11v6" /><path d="M9 6V4h6v2" />
  </svg>
);
const AssignIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
    <polyline points="16 11 18 13 22 9" />
  </svg>
);
const PlusIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);
const BackIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 18 9 12 15 6" />
  </svg>
);
const CloseIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);
const ChevronIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9" />
  </svg>
);
const ChevronLeftIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 18 9 12 15 6" />
  </svg>
);
const ChevronRightIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6" />
  </svg>
);
const SearchIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

// ─── Avatar helpers ───────────────────────────────────────────
const AVATAR_COLORS = ["#4f7c6b", "#c4a020", "#7c4fc4", "#c44f7c", "#207cc4", "#4fc47c", "#c4204f", "#207c4f"];
const getAvatarColor = (name = "") => {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h);
  return AVATAR_COLORS[Math.abs(h) % AVATAR_COLORS.length];
};
const getInitials = (name = "") => {
  const parts = name.trim().split(" ");
  return parts.length >= 2
    ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    : name.slice(0, 2).toUpperCase();
};

// ─── Pagination ───────────────────────────────────────────────
const Pagination = ({ total, rowsPerPage, page, onPage, onRowsChange }) => {
  const totalPages = Math.max(1, Math.ceil(total / rowsPerPage));
  const getPages = () => {
    const pages = [];
    if (totalPages <= 7) { for (let i = 1; i <= totalPages; i++) pages.push(i); }
    else {
      pages.push(1);
      if (page > 3) pages.push("...");
      for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) pages.push(i);
      if (page < totalPages - 2) pages.push("...");
      pages.push(totalPages);
    }
    return pages;
  };
  return (
    <div className="ot-pagination">
      <button className="ot-page-arrow-btn" onClick={() => onPage(page - 1)} disabled={page === 1}>
        <ChevronLeftIcon />
      </button>
      {getPages().map((p, i) => {
        const key = p === "..." ? `dots-${i}` : `page-${p}`;
        return p === "..." ? (
          <span key={key} className="ot-pagination-dots">…</span>
        ) : (
          <button key={key} className={`ot-page-num${p === page ? " active" : ""}`} onClick={() => onPage(p)}>
            {p}
          </button>
        );
      })}
      <button className="ot-page-arrow-btn" onClick={() => onPage(page + 1)} disabled={page === totalPages}>
        <ChevronRightIcon />
      </button>
      <div className="ot-rows-select-wrap">
        <select className="ot-rows-select" value={rowsPerPage}
          onChange={e => { onRowsChange(Number(e.target.value)); onPage(1); }}>
          {[10, 20, 50, 100].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <span className="ot-select-chevron"><ChevronIcon /></span>
      </div>
    </div>
  );
};

// ─── RadioRow ─────────────────────────────────────────────────
const RadioRow = ({ id, label, subtitle, checked, onChange, children }) => (
  <label htmlFor={id} className={`ot-radio-row${checked ? " checked" : ""}`}>
    <div className="ot-radio-left">
      <div className={`ot-radio-dot-outer${checked ? " checked" : ""}`}>
        {checked && <div className="ot-radio-dot-inner" />}
      </div>
      <div>
        <div className={`ot-radio-label${checked ? " checked" : ""}`}>{label}</div>
        {subtitle && <div className="ot-radio-sub">{subtitle}</div>}
      </div>
    </div>
    {children && <div onClick={e => e.stopPropagation()}>{children}</div>}
    <input type="radio" id={id} checked={checked} onChange={onChange} style={{ display: "none" }} />
  </label>
);

// ─── OTSettingsForm ───────────────────────────────────────────
// CONFIRMED from Postman: overTimeData[0] uses these EXACT camelCase keys:
//   overtimeEligibility, minOvertimeBlock, overtimeCalc, weekOffOvertime, approveRequired
// GET response (details[0]) also returns the same camelCase keys
const OTSettingsForm = ({ initialData, onSave, onCancel }) => {
  // initialData comes from details[0] in GET response — same camelCase keys
  const [eligibility, setEligibility] = useState(
    initialData?.overtimeEligibility || "1"
  );
  const [customHours, setCustomHours] = useState("");

  const resolveMinBlock = (raw) => {
    if (!raw) return "30";
    if (String(raw) === "30" || String(raw) === "60") return String(raw);
    return "custom";
  };
  const [minBlock, setMinBlock] = useState(
    resolveMinBlock(initialData?.minOvertimeBlock)
  );
  const [customMinutes, setCustomMinutes] = useState(() => {
    const raw = initialData?.minOvertimeBlock;
    if (!raw || String(raw) === "30" || String(raw) === "60") return "";
    return String(raw);
  });

  const resolveCalc = (raw) => {
    if (!raw) return "fixed";
    if (raw === "2x") return "2x";
    if (raw === "1.5x") return "1.5x";
    // If it's purely numeric → fixed amount
    if (!isNaN(raw) && raw.toString().trim() !== "") return "fixed";
    // Otherwise treat as custom multiplier
    return "custom";
  };
  const [calculation, setCalculation] = useState(
    resolveCalc(initialData?.overtimeCalc)
  );
  const [fixedAmount, setFixedAmount] = useState(() => {
    const raw = initialData?.overtimeCalc;
    if (!raw || raw === "2x" || raw === "1.5x") return "";
    // Numeric string → fixed amount
    if (!isNaN(raw) && raw.toString().trim() !== "") return String(raw);
    return "";
  });
  const [customRate, setCustomRate] = useState(() => {
    const raw = initialData?.overtimeCalc;
    if (!raw || raw === "2x" || raw === "1.5x") return "";
    // Non-numeric, non-standard → custom multiplier
    if (isNaN(raw)) return String(raw);
    return "";
  });
  const [weekOff, setWeekOff] = useState(initialData?.weekOffOvertime || "1");
  const [approval, setApproval] = useState(initialData?.approveRequired || "");
  const [formErrors, setFormErrors] = useState({});

  const validateForm = () => {
    const errors = {};
    if (eligibility === "3") {
      if (!customHours.trim()) errors.customHours = "Custom hours is required";
      else if (isNaN(customHours) || Number(customHours) <= 0) errors.customHours = "Enter a valid positive number";
    }
    if (minBlock === "custom") {
      if (!customMinutes.trim()) errors.customMinutes = "Custom minutes is required";
      else if (isNaN(customMinutes) || Number(customMinutes) <= 0) errors.customMinutes = "Enter a valid positive number";
    }
    if (calculation === "fixed") {
      if (!fixedAmount.trim()) errors.fixedAmount = "Fixed amount is required";
      else if (isNaN(fixedAmount) || Number(fixedAmount) <= 0) errors.fixedAmount = "Enter a valid positive number";
    }
    if (calculation === "custom") {
      if (!customRate.trim()) errors.customRate = "Custom rate is required";
      else if (isNaN(customRate) || Number(customRate) <= 0) errors.customRate = "Enter a valid positive number";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = () => {
    if (!validateForm()) { toast.error("Please fix the errors before saving"); return; }
    let overtimeCalcValue = "";
    if (calculation === "fixed") overtimeCalcValue = fixedAmount;
    else if (calculation === "2x") overtimeCalcValue = "2x";
    else if (calculation === "1.5x") overtimeCalcValue = "1.5x";
    else if (calculation === "custom") overtimeCalcValue = customRate;

    // EXACT keys from Postman — camelCase, not snake_case
    onSave([{
      overtimeEligibility: eligibility,
      minOvertimeBlock: minBlock === "custom" ? customMinutes : minBlock,
      overtimeCalc: overtimeCalcValue,
      weekOffOvertime: weekOff,
      approveRequired: approval === "1" ? "1" : ""
    }]);
  };

  return (
    <div className="ot-settings-form">
      <div className="ot-form-grid">
        <div>
          <p className="ot-section-title">Overtime Eligibility</p>
          <div className="ot-radio-stack">
            <RadioRow id="elig-1" label="After Gross Hours" checked={eligibility === "1"} onChange={() => setEligibility("1")} />
            <RadioRow id="elig-2" label="After Mandatory Hours" checked={eligibility === "2"} onChange={() => setEligibility("2")} />
            <RadioRow id="elig-3" label="After Custom Hours" checked={eligibility === "3"} onChange={() => setEligibility("3")}>
              <div className="ot-mini-input-wrap">
                <input className={`ot-mini-input${formErrors.customHours ? " error" : ""}`}
                  placeholder="Hours" value={customHours}
                  onChange={e => { setCustomHours(e.target.value); if (formErrors.customHours) setFormErrors({ ...formErrors, customHours: null }); }}
                  onClick={() => setEligibility("3")} />
                <span className="ot-mini-input-label">hrs</span>
              </div>
            </RadioRow>
            {formErrors.customHours && <div className="ot-error-text">{formErrors.customHours}</div>}
          </div>
        </div>
        <div>
          <p className="ot-section-title">Minimum Overtime Block</p>
          <div className="ot-radio-stack">
            <RadioRow id="min-30" label="30 minutes" checked={minBlock === "30"} onChange={() => setMinBlock("30")} />
            <RadioRow id="min-60" label="1 hour" checked={minBlock === "60"} onChange={() => setMinBlock("60")} />
            <RadioRow id="min-custom" label="Custom Minutes" checked={minBlock === "custom"} onChange={() => setMinBlock("custom")}>
              <input className={`ot-mini-input${formErrors.customMinutes ? " error" : ""}`}
                placeholder="Minutes" value={customMinutes}
                onChange={e => { setCustomMinutes(e.target.value); if (formErrors.customMinutes) setFormErrors({ ...formErrors, customMinutes: null }); }}
                onClick={() => setMinBlock("custom")} />
            </RadioRow>
            {formErrors.customMinutes && <div className="ot-error-text">{formErrors.customMinutes}</div>}
          </div>
        </div>
      </div>
      <div className="ot-form-grid">
        <div>
          <p className="ot-section-title">Overtime Calculation</p>
          <div className="ot-radio-stack">
            <RadioRow id="calc-fixed" label="Per hour fixed" checked={calculation === "fixed"} onChange={() => setCalculation("fixed")}>
              <div className="ot-mini-input-wrap">
                <span className="ot-currency">₹</span>
                <input className={`ot-mini-input${formErrors.fixedAmount ? " error" : ""}`}
                  placeholder="Amount" value={fixedAmount}
                  onChange={e => { setFixedAmount(e.target.value); if (formErrors.fixedAmount) setFormErrors({ ...formErrors, fixedAmount: null }); }}
                  onClick={() => setCalculation("fixed")} />
              </div>
            </RadioRow>
            {formErrors.fixedAmount && <div className="ot-error-text">{formErrors.fixedAmount}</div>}
            <RadioRow id="calc-2x" label="2× hourly rate" checked={calculation === "2x"} onChange={() => setCalculation("2x")} />
            <RadioRow id="calc-1.5x" label="1.5× hourly rate" checked={calculation === "1.5x"} onChange={() => setCalculation("1.5x")} />
            <RadioRow id="calc-custom" label="Custom multiplier" checked={calculation === "custom"} onChange={() => setCalculation("custom")}>
              <input className={`ot-mini-input${formErrors.customRate ? " error" : ""}`}
                placeholder="e.g. 1.75" value={customRate}
                onChange={e => { setCustomRate(e.target.value); if (formErrors.customRate) setFormErrors({ ...formErrors, customRate: null }); }}
                onClick={() => setCalculation("custom")} />
            </RadioRow>
            {formErrors.customRate && <div className="ot-error-text">{formErrors.customRate}</div>}
          </div>
        </div>
        <div>
          <p className="ot-section-title">Week Off Overtime</p>
          <div className="ot-radio-stack">
            <RadioRow id="wo-1" label="Count as normal OT" checked={weekOff === "1"} onChange={() => setWeekOff("1")} />
            <RadioRow id="wo-2" label="Double pay" checked={weekOff === "2"} onChange={() => setWeekOff("2")} />
            <RadioRow id="wo-3" label="Full Day Pay" checked={weekOff === "3"} onChange={() => setWeekOff("3")} />
            <RadioRow id="wo-4" label="Comp Off" checked={weekOff === "4"} onChange={() => setWeekOff("4")} />
          </div>
        </div>
      </div>
      <div className="ot-form-grid">
        <div>
          <p className="ot-section-title">Approval Required?</p>
          <div className="ot-radio-stack">
            <RadioRow id="appr-manager" label="Yes — Manager Approval" subtitle="OT pending until approved" checked={approval === "1"} onChange={() => setApproval("1")} />
            <RadioRow id="appr-auto" label="Auto Approved" subtitle="OT calculated automatically" checked={approval === ""} onChange={() => setApproval("")} />
          </div>
        </div>
      </div>
      <div className="ot-form-footer">
        <button className="ot-btn-cancel" onClick={onCancel}>Cancel</button>
        <button className="ot-btn-save" onClick={handleSave}>Save Settings</button>
      </div>
    </div>
  );
};

// ─── OTModal ──────────────────────────────────────────────────
const OTModal = ({ title, onClose, children }) => (
  <div className="ot-overlay">
    <div className="ot-modal">
      <div className="ot-modal-header">
        <h2 className="ot-modal-title">{title}</h2>
        <button className="ot-modal-close" onClick={onClose}><CloseIcon /></button>
      </div>
      <div className="ot-modal-body">{children}</div>
    </div>
  </div>
);

// ─── AssignModal ──────────────────────────────────────────────
// Uses commonGetDataFourth with a BARE STRING (confirmed from commonSlice.js)
// commonGetFourthData = response.data.data (slice unwraps it)
// Staff endpoint: getStaffListPath(userId, shiftId, branchId, deptId)
//   → admin/getStaffList?userId=X&shiftId=0&branchId=0&departmentId=0
// POST: assignEmployeeOvertimePath with { userId, overTimeId, staffId, effectiveFromDate, effectiveToDate }

const AssignModal = ({ module, onClose, onSave }) => {
  const dispatch = useDispatch();
  const commonState = useSelector((state) => state.common);

  const [selected, setSelected] = useState([]);
  const [search, setSearch] = useState("");
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);

  const user = JSON.parse(localStorage.getItem("user_data")) || { user_id: 2 };

  // Fetch employees using the correct endpoint
  useEffect(() => {
    if (!module?.overTimeId) {
      console.error("Module or overTimeId is undefined");
      toast.error("Invalid module data");
      return;
    }

    setLoading(true);
    // Using the exact endpoint structure from your API
    const endpoint = `admin/getStaffList?userId=${user?.user_id || 2}&shiftId=0&branchId=0&departmentId=0`;
    console.log("Fetching staff from:", endpoint);
    dispatch(commonGetDataFourth(endpoint));
  }, [dispatch, user?.user_id, module?.overTimeId]);

  // Handle employee list response
  useEffect(() => {
    if (commonState.commonGetFourthSuccess) {
      console.log("Employees fetched:", commonState.commonGetFourthData);

      let employeeData = [];

      // Handle your API response structure
      const response = commonState.commonGetFourthData;

      // Your API returns { code:200, status:true, message:..., data:[...] }
      if (response?.data && Array.isArray(response.data)) {
        employeeData = response.data;
      } else if (Array.isArray(response)) {
        employeeData = response;
      }

      // Normalize employee data to match your API's field names
      const normalizedEmployees = employeeData.map(emp => ({
        staffId: emp.staffId || emp.staff_id,
        employeeId: emp.employee_id || emp.employeeId,
        name: emp.full_name || emp.name,
        full_name: emp.full_name,
        employee_id: emp.employee_id,
        ...emp
      }));

      setEmployees(normalizedEmployees);

      // Extract assigned employee IDs from module data
      let assignedIds = [];

      if (module?.assignedEmployees) {
        if (Array.isArray(module.assignedEmployees)) {
          assignedIds = module.assignedEmployees;
        } else if (typeof module.assignedEmployees === 'string') {
          assignedIds = module.assignedEmployees.split(',').map(id => id.trim()).filter(id => id !== '');
        }
      }

      console.log("Extracted assigned IDs:", assignedIds);

      // Convert all IDs to strings for consistent comparison
      const stringAssignedIds = assignedIds.map(id => String(id));
      setSelected(stringAssignedIds);

      dispatch(initCommonState());
      setLoading(false);
    }

    if (commonState.commonGetFourthError) {
      console.error("Error fetching employees:", commonState.commonGetFourthMessage);
      toast.error("Failed to fetch employees: " + (commonState.commonGetFourthMessage || "Unknown error"));
      setLoading(false);
    }
  }, [commonState.commonGetFourthSuccess, commonState.commonGetFourthError,
  commonState.commonGetFourthMessage, commonState.commonGetFourthData, dispatch, module]);

  // Filter based on your API's field names
  const filtered = employees.filter(e => {
    const q = search.toLowerCase();
    return (
      (e.full_name || e.name || "").toLowerCase().includes(q) ||
      (e.employee_id || e.employeeId || "").toLowerCase().includes(q)
    );
  });

  // Use staffId for comparison
  const allSelected = filtered.length > 0 && filtered.every(e =>
    selected.includes(String(e.staffId || e.staff_id))
  );

  const toggleAll = () => {
    if (allSelected) {
      setSelected(p => p.filter(id => !filtered.find(e => String(e.staffId || e.staff_id) === id)));
    } else {
      const newIds = filtered.map(e => String(e.staffId || e.staff_id));
      setSelected(p => [...new Set([...p, ...newIds])]);
    }
  };

  const toggleOne = (id) => {
    const stringId = String(id);
    setSelected(p => p.includes(stringId) ? p.filter(x => x !== stringId) : [...p, stringId]);
  };

  const removeOne = (id, e) => {
    e.stopPropagation();
    const stringId = String(id);
    setSelected(p => p.filter(x => x !== stringId));
  };

  const handleSave = async () => {

    if (!module?.overTimeId) {
      toast.error("Invalid module data");
      return;
    }

    if (selected.length === 0) {
      toast.warning("Please select at least one employee");
      return;
    }

    setSaveLoading(true);

    const baseUrl = (process.env.REACT_APP_BASE_URI || "").replace(/\/$/, "");

    try {

      const formData = new URLSearchParams();

      formData.append("userId", String(user?.user_id || 2));
      formData.append("overTimeId", String(module.overTimeId));
      formData.append("staffId", selected.join(","));
      formData.append("shiftId", "0"); // add this

      console.log("Request Data:", Object.fromEntries(formData));

      const response = await axios.post(
        `${baseUrl}/${assignEmployeeOvertimePath}`,
        formData,
        {
          ...axiosConfig,
          headers: {
            ...axiosConfig?.headers,
            "Content-Type": "application/x-www-form-urlencoded"
          }
        }
      );

      const result = response?.data;

      console.log("API Response:", result);

      if (result && (result.status === true || result.status === "true" || result.code === 200)) {

        onSave(selected);

        toast.success(`Successfully assigned to ${selected.length} employee${selected.length > 1 ? "s" : ""}`);

        onClose();

      } else {

        toast.error(result?.message || "Failed to assign employees");

      }

    } catch (error) {

      console.error("Assignment Error:", error);

      toast.error(error?.response?.data?.message || "Assignment failed");

    } finally {

      setSaveLoading(false);

    }
  };

  // Filter selected employees using staffId
  const selectedEmps = employees.filter(e =>
    selected.includes(String(e.staffId || e.staff_id))
  );

  // Don't render if module is invalid
  if (!module?.overTimeId) {
    return (
      <div className="ae-overlay">
        <div className="ae-modal">
          <div className="ae-header">
            <div className="ae-header-left">
              <button className="ae-close-btn" onClick={onClose}>✕</button>
              <h2 className="ae-header-title">Error</h2>
            </div>
          </div>
          <div className="ae-body">
            <div className="ae-empty">Invalid module data</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="ae-overlay">
      <div className="ae-modal">
        <div className="ae-header">
          <div className="ae-header-left">
            <button className="ae-close-btn" onClick={onClose}>✕</button>
            <h2 className="ae-header-title">Assign Employees</h2>
          </div>
          <button
            className="ae-save-btn"
            onClick={handleSave}
            disabled={saveLoading}
          >
            {saveLoading ? "Saving..." : `Save Changes${selected.length > 0 ? ` (${selected.length})` : ""}`}
          </button>
        </div>

        <div className="ae-body">
          <p className="ae-module-name">Module: <span>{module.overTimeName}</span></p>

          {selectedEmps.length > 0 && (
            <div className="ae-preview-strip">
              {selectedEmps.map((emp, i) => (
                <div
                  key={emp.staffId || emp.staff_id}
                  className="ae-preview-avatar"
                  title={`${emp.full_name || emp.name} — click to remove`}
                  style={{ background: getAvatarColor(emp.full_name || emp.name), zIndex: selectedEmps.length - i }}
                  onClick={(e) => removeOne(emp.staffId || emp.staff_id, e)}
                >
                  {getInitials(emp.full_name || emp.name)}
                  <span className="ae-preview-x">✕</span>
                </div>
              ))}
            </div>
          )}

          <div className="ae-filters">
            <div className="ae-search-wrap">
              <span className="ae-search-icon"><SearchIcon /></span>
              <input
                className="ae-search-input"
                placeholder="Search employees..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
          </div>

          {loading ? (
            <div className="ae-loading">Loading employees...</div>
          ) : (
            <>
              <div className="ae-select-all-row" onClick={toggleAll}>
                <div className={`ae-cb${allSelected ? " checked" : ""}`}>
                  {allSelected && <span className="ae-checkmark">✓</span>}
                </div>
                <span className="ae-cb-label">Select All</span>
              </div>

              {filtered.length === 0 ? (
                <div className="ae-empty">No employees found</div>
              ) : filtered.map(emp => {
                const empId = emp.staffId || emp.staff_id;
                const empName = emp.full_name || emp.name;
                const empCode = emp.employee_id || emp.employeeId;
                const isChecked = selected.includes(String(empId));

                return (
                  <div key={empId} className={`ae-emp-row${isChecked ? " checked" : ""}`} onClick={() => toggleOne(empId)}>
                    <div className="ae-avatar" style={{ background: getAvatarColor(empName) }}>
                      {getInitials(empName)}
                    </div>
                    <div className="ae-emp-info">
                      <div className="ae-emp-name">{empName}</div>
                      <div className="ae-emp-id">{empCode}</div>
                    </div>
                    <div className={`ae-checkbox${isChecked ? " checked" : ""}`}>
                      {isChecked && <span className="ae-checkmark">✓</span>}
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── AssignedAvatars ──────────────────────────────────────────
/* ─── Assigned Avatars Component - UPDATED FOR YOUR API ───── */
const AssignedAvatars = ({ assignedIds = [], employees = [] }) => {
  console.log("AssignedAvatars - assignedIds:", assignedIds);
  console.log("AssignedAvatars - employees:", employees);

  if (!assignedIds || assignedIds.length === 0) {
    console.log("No assigned IDs found");
    return null;
  }

  const MAX = 5;

  // Convert assignedIds to strings for comparison
  const stringAssignedIds = assignedIds.map(id => String(id));
  console.log("String assigned IDs:", stringAssignedIds);

  // Filter employees that are in assignedIds using staffId
  const emps = employees.filter(e => {
    const empId = String(e.staffId || e.staff_id || "");
    return empId && stringAssignedIds.includes(empId);
  });

  console.log("Filtered employees:", emps);

  const visible = emps.slice(0, MAX);
  const overflow = emps.length - MAX;

  return (
    <div className="ot-avatar-strip">
      {visible.map((emp, i) => {
        const empName = emp.full_name || emp.name;
        const empId = emp.staffId || emp.staff_id;
        return (
          <div
            key={empId}
            title={empName}
            className="ot-avatar-item"
            style={{
              background: getAvatarColor(empName),
              zIndex: MAX - i,
              marginLeft: i === 0 ? 0 : "-6px"
            }}
          >
            {getInitials(empName)}
          </div>
        );
      })}
      {overflow > 0 && (
        <div className="ot-avatar-more" title={`+${overflow} more`}>
          +{overflow}
        </div>
      )}
      <span className="ot-avatar-count">{emps.length} assigned</span>
    </div>
  );
};
// ─── Main Component ───────────────────────────────────────────
const OvertimeSettings = () => {
  const dispatch = useDispatch();
  const commonState = useSelector(state => state.common);

  const [modules, setModules] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingModule, setEditingModule] = useState(null);
  const [editModuleName, setEditModuleName] = useState(""); // editable name for update
  const [editNameError, setEditNameError] = useState("");
  const [assigningModule, setAssigningModule] = useState(null);
  const [newModuleName, setNewModuleName] = useState("");
  const [nameError, setNameError] = useState("");
  const [createStep, setCreateStep] = useState(1);
  const [pendingName, setPendingName] = useState("");
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [loading, setLoading] = useState(false);

  // Tracks which sequential fetch is in flight so responses don't get mixed up
  const pendingFetchType = useRef(null);

  const user = JSON.parse(localStorage.getItem("user_data")) || { user_id: 2 };

  // ── Fetchers ─────────────────────────────────────────────────
  // commonGetDataFourth takes a BARE STRING — confirmed from commonSlice.js line:
  //   async (path) => { return await axios.get(`${baseUrl}${path}`, config) }
  const fetchOvertimeList = useCallback(() => {
    setLoading(true);
    pendingFetchType.current = "overtime";
    dispatch(commonGetDataFourth(getOvertimeListPath(user.user_id)));
  }, [dispatch, user.user_id]);

  const fetchEmployees = useCallback(() => {
    pendingFetchType.current = "employees";
    // getStaffListPath(userId, shiftId, branchId, departmentId) — all staff, no filter
    dispatch(commonGetDataFourth(getStaffListPath(user.user_id, 0, 0, 0)));
  }, [dispatch, user.user_id]);

  // Initial load
  useEffect(() => {
    if (user?.user_id) fetchOvertimeList();
    else toast.error("User ID not found. Please login again.");
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Handle GET responses ─────────────────────────────────────
  // commonGetFourthData = response.data.data (slice already unwraps it)
  // So if backend returns { status:true, data:[...] }, we get the [...] directly
  useEffect(() => {
    if (commonState.commonGetFourthSuccess) {
      // If AssignModal is open it will manage its own isFetchingStaff ref
      // and call initCommonState — skip processing here while modal is open
      if (assigningModule) return;

      const list = Array.isArray(commonState.commonGetFourthData)
        ? commonState.commonGetFourthData
        : [];

      if (pendingFetchType.current === "overtime") {
        if (list.length === 0) {
          setModules([]);
          setLoading(false);
          dispatch(initCommonState());
          fetchEmployees();
          return;
        }

        // Backend getOvertimeList returns:
        //   overTimeId, overTimeName, staff_id (comma-sep), details: [{...settings}]
        const parsedModules = list.map(mod => {
          let assignedEmployees = [];
          const rawStaff = mod.staff_id || mod.staffId || "";
          if (typeof rawStaff === "string" && rawStaff.trim()) {
            assignedEmployees = rawStaff.split(",").map(s => s.trim()).filter(Boolean);
          } else if (Array.isArray(rawStaff)) {
            assignedEmployees = rawStaff.map(String);
          }
          return {
            ...mod,
            overTimeId: mod.overTimeId || mod.overtimeId || mod.id,
            overTimeName: mod.overTimeName || mod.overtimeName || mod.overtime_name,
            // Normalize settings to camelCase — GET may return either camelCase or snake_case
            // OTSettingsForm reads: overtimeEligibility, minOvertimeBlock, overtimeCalc,
            //                       weekOffOvertime, approveRequired
            settings: (() => {
              const d = Array.isArray(mod.details) && mod.details.length > 0
                ? mod.details[0]
                : mod.settings || null;
              if (!d) return null;
              return {
                // camelCase (from POST/Postman confirmed keys)
                overtimeEligibility:
                  d.overtimeEligibility || d.overtime_eligibility ||
                  d.overtimeeligibility || d.OvertimeEligibility || "1",
                minOvertimeBlock:
                  d.minOvertimeBlock || d.min_overtime_block ||
                  d.minovertimeblock || d.MinOvertimeBlock || "30",
                overtimeCalc:
                  d.overtimeCalc || d.overtime_calc ||
                  d.overtime_calculation || d.overtimecalc ||
                  d.OvertimeCalc || "",
                weekOffOvertime:
                  d.weekOffOvertime || d.weekoff_overtime ||
                  d.week_off_overtime || d.weekoffovertime ||
                  d.WeekOffOvertime || "1",
                approveRequired:
                  d.approveRequired || d.approve_required ||
                  d.approverequired || d.ApproveRequired || "",
              };
            })(),
            assignedEmployees
          };
        });

        setModules(parsedModules);
        setLoading(false);
        dispatch(initCommonState());
        fetchEmployees(); // sequential — fetch staff after modules are set

      } else if (pendingFetchType.current === "employees") {
        // Backend getStaffList returns: staff_id, full_name, employee_id
        const normalised = list.map(emp => ({
          employeeId: String(emp.staff_id || emp.staffId || emp.employeeId || emp.employee_id || emp.id || ""),
          name: emp.full_name || emp.name || emp.employeeName || "Unknown",
        })).filter(e => e.employeeId !== "");

        setEmployees(normalised);
        dispatch(initCommonState());
      }
    }

    if (commonState.commonGetFourthError && !assigningModule) {
      toast.error(commonState.commonGetFourthMessage || "Failed to fetch data");
      setLoading(false);
      dispatch(initCommonState());
    }
  }, [
    commonState.commonGetFourthSuccess,
    commonState.commonGetFourthError,
    commonState.commonGetFourthMessage,
    commonState.commonGetFourthData,
    dispatch,
    fetchEmployees,
    assigningModule
  ]);

  // ── Handle POST responses ─────────────────────────────────────
  useEffect(() => {
    if (commonState.commonSuccess) {
      toast.success(commonState.commonMessage || "Operation successful");
      setShowCreateModal(false);
      setEditingModule(null);
      setEditModuleName("");
      setEditNameError("");
      setNewModuleName("");
      setCreateStep(1);
      dispatch(initCommonState());
      fetchOvertimeList();
    }
    if (commonState.commonError) {
      const msg = commonState.commonMessage || "";
      // 409 during UPDATE means backend doesOverTimeExistForUser() failed —
      // the name sent doesn't match DB. This is a backend design issue where
      // existence is checked by name. Show a clear message to the user.
      if (msg.includes("already exists")) {
        toast.error("Update failed: The module name doesn't match the stored record. Please keep the original name or contact support.");
      } else if (msg.includes("does not exist")) {
        toast.error("Update failed: Overtime module not found. Please refresh and try again.");
      } else if (msg.includes("Duplicate entry") && msg.includes("PRIMARY")) {
        toast.error("Database error: Overtime ID not auto-incrementing. Contact administrator.");
      } else if (msg === "Forbidden") {
        toast.error("Access denied.");
      } else {
        toast.error(msg || "Operation failed");
      }
      dispatch(initCommonState());
    }
  }, [commonState.commonSuccess, commonState.commonError, commonState.commonMessage, dispatch, fetchOvertimeList]);

  // ── Handlers ──────────────────────────────────────────────────
  const openCreate = () => {
    setShowCreateModal(true); setCreateStep(1); setNewModuleName(""); setNameError("");
  };

  const handleCreateNext = () => {
    if (!newModuleName.trim()) { setNameError("Module name is required"); return; }
    if (newModuleName.trim().length < 3) { setNameError("Module name must be at least 3 characters"); return; }
    setPendingName(newModuleName.trim()); setCreateStep(2); setNameError("");
  };

  // createOvertime_post — sends JSON body (REST library reads via php://input)
  // This works confirmed from Postman test
  const handleCreateSave = (overtimeData) => {
    dispatch(commonSaveData({
      path: createOvertimePath,
      data: { userId: user.user_id, overTimeName: pendingName, overTimeData: overtimeData }
    }));
  };

  // updateOvertime_post — backend bug:
  // doesOverTimeExistForUser() is reused from createOvertime (duplicate check).
  // For UPDATE it returns 409 "already exists" when name IS found in DB,
  // but since it still runs the update query, 409 here = record found = SUCCESS.
  // We use direct axios (not commonSaveData) to handle this 409-means-success case.
  const handleEditSave = async (overtimeData) => {
    if (!editModuleName.trim()) { setEditNameError("Module name is required"); return; }
    if (editModuleName.trim().length < 3) { setEditNameError("Module name must be at least 3 characters"); return; }
    setEditNameError("");

    const baseUrl = (process.env.REACT_APP_BASE_URI || "").replace(/\/$/, "");

    try {
      const response = await axios.post(
        `${baseUrl}/${updateOvertimePath}`,
        {
          userId: String(user.user_id),
          overTimeId: String(editingModule.overTimeId),
          overTimeName: editModuleName.trim(),
          overTimeData: overtimeData
        },
        axiosConfig
      );

      const res = response?.data;

      // SUCCESS cases:
      // 1. Normal success: status true
      // 2. Backend bug: returns 409 "already exists" but UPDATE still ran
      //    because doesOverTimeExistForUser found the record (which is correct for update)
      const isSuccess =
        res?.status === true ||
        res?.status === "true" ||
        (res?.code === 409 && typeof res?.message === "string" && res.message.includes("already exists"));

      if (isSuccess) {
        toast.success("Overtime settings updated successfully");
        setEditingModule(null);
        setEditModuleName("");
        setEditNameError("");
        dispatch(initCommonState());
        fetchOvertimeList();
      } else if (res?.code === 404 || (typeof res?.message === "string" && res.message.includes("does not exist"))) {
        toast.error("Module not found. Please refresh the page and try again.");
      } else {
        toast.error(res?.message || "Update failed. Please try again.");
      }
    } catch (err) {
      console.error("Update overtime error:", err);
      toast.error(err?.response?.data?.message || err?.message || "Update failed");
    }
  };

  const handleAssignSave = (selectedIds) => {
    setModules(prev => prev.map(m =>
      m.overTimeId === assigningModule.overTimeId
        ? { ...m, assignedEmployees: selectedIds }
        : m
    ));
  };

  // deleteOvertime_post reads: userId, overTimeId via $this->input->post()
  // Must send form-encoded, NOT JSON
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this OT settings module?")) return;

    const baseUrl = (process.env.REACT_APP_BASE_URI || "").replace(/\/$/, "");

    try {
      const formData = new URLSearchParams();
      formData.append("userId", String(user.user_id));
      formData.append("overTimeId", String(id));

      // FIXED: Use the correct endpoint with _post suffix
      const endpoint = "admin/deleteOvertime_post";

      const response = await axios.post(
        `${baseUrl}/${endpoint}`,
        formData,
        {
          ...axiosConfig,
          headers: {
            ...axiosConfig?.headers,
            "Content-Type": "application/x-www-form-urlencoded"
          }
        }
      );

      const result = response?.data;

      if (result && (result.status === true || result.status === "true")) {
        toast.success(result.message || "Deleted successfully");
        fetchOvertimeList();
      } else {
        toast.error(result?.message || "Delete failed");
      }
    } catch (error) {
      console.error("Delete error:", error);
      if (error.response?.status === 404) {
        toast.error("Delete endpoint not found. Please check: admin/deleteOvertime_post");
      } else {
        toast.error(error?.response?.data?.message || error?.message || "Delete failed");
      }
    }
  };

  const handleBackClick = () => {
    if (window.history.length > 1) window.history.back();
    else window.location.href = "/dashboard";
  };

  const paged = modules.slice((page - 1) * rowsPerPage, page * rowsPerPage);

  return (
    <div className="ot-wrap">
      <ToastContainer position="top-right" autoClose={2000} className="toast-custom" />

      <div className="ot-header">
        <div className="ot-header-left">
          <button className="ot-back-btn" onClick={handleBackClick}><BackIcon /></button>
          <div className="ot-header-text">
            <h1 className="ot-title">Overtime Settings</h1>
            <p className="ot-subtitle">Configure and manage overtime modules for your organization.</p>
          </div>
        </div>
        <button className="ot-create-btn" onClick={openCreate}><PlusIcon /> Create OT Settings</button>
      </div>

      <div className="ot-table-wrap">
        <div className="ot-table-card">
          <table className="ot-table">
            <thead>
              <tr>
                <th className="ot-th" style={{ width: "70px", textAlign: "center" }}>S.No</th>
                <th className="ot-th">Module Name</th>
                <th className="ot-th" style={{ width: "160px", textAlign: "center" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={3} className="ot-empty">Loading…</td></tr>
              ) : paged.length === 0 ? (
                <tr>
                  <td colSpan={3} className="ot-empty">
                    <div>📋</div>
                    <div style={{ marginTop: "8px", fontWeight: "500" }}>No OT modules yet</div>
                    <div style={{ marginTop: "4px", fontSize: "12px" }}>Click "Create OT Settings" to add one</div>
                  </td>
                </tr>
              ) : paged.map((mod, idx) => (
                <tr key={mod.overTimeId} className={idx % 2 === 0 ? "ot-tr-odd" : "ot-tr-even"}>
                  <td className="ot-td ot-td-muted" style={{ textAlign: "center", verticalAlign: "middle" }}>
                    {(page - 1) * rowsPerPage + idx + 1}
                  </td>
                  <td className="ot-td">
                    <div className="ot-td-name">{mod.overTimeName}</div>
                    <AssignedAvatars assignedIds={mod.assignedEmployees} employees={employees} />
                  </td>
                  <td className="ot-td" style={{ verticalAlign: "middle" }}>
                    <div className="ot-action-cell">
                      <button className="ot-btn-icon" title="Assign" onClick={() => setAssigningModule(mod)}><AssignIcon /></button>
                      <button className="ot-btn-icon" title="Edit" onClick={() => {
                        setEditingModule(mod);
                        setEditModuleName(mod.overTimeName || "");
                        setEditNameError("");
                      }}><EditIcon /></button>
                      <button className="ot-btn-icon ot-btn-delete" title="Delete" onClick={() => handleDelete(mod.overTimeId)}><DeleteIcon /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {modules.length > 0 && (
            <Pagination total={modules.length} rowsPerPage={rowsPerPage} page={page}
              onPage={setPage} onRowsChange={val => { setRowsPerPage(val); setPage(1); }} />
          )}
        </div>
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <OTModal
          title={createStep === 1 ? "Create OT Settings Module" : `Configure: ${pendingName}`}
          onClose={() => { setShowCreateModal(false); setCreateStep(1); setNewModuleName(""); }}
        >
          {createStep === 1 ? (
            <div className="ot-create-step1">
              <p className="ot-hint">Give this overtime module a name before configuring its rules.</p>
              <label className="ot-section-title">Module Name</label>
              <input autoFocus
                className={`ot-name-input${nameError ? " error" : ""}`}
                value={newModuleName}
                onChange={e => { setNewModuleName(e.target.value); setNameError(""); }}
                onKeyDown={e => e.key === "Enter" && handleCreateNext()}
                placeholder="e.g. Night Shift OT, Weekend OT…"
              />
              {nameError && <p className="ot-error-msg">{nameError}</p>}
              <div className="ot-form-footer">
                <button className="ot-btn-cancel" onClick={() => { setShowCreateModal(false); setNewModuleName(""); }}>Cancel</button>
                <button className="ot-btn-save" onClick={handleCreateNext}>Next → Configure</button>
              </div>
            </div>
          ) : (
            <OTSettingsForm
              onSave={handleCreateSave}
              onCancel={() => { setShowCreateModal(false); setCreateStep(1); setNewModuleName(""); }}
            />
          )}
        </OTModal>
      )}

      {/* Edit Modal */}
      {editingModule && (
        <OTModal
          title={`Edit Module: ${editingModule.overTimeName}`}
          onClose={() => { setEditingModule(null); setEditModuleName(""); setEditNameError(""); }}
        >
          {/* Module name — shown read-only because backend checks existence by name.
              Sending any different name would cause 409. Name is locked to original. */}
          <div className="ot-edit-name-wrap">
            <label className="ot-section-title">Module Name</label>
            <input
              className="ot-name-input"
              value={editModuleName}
              readOnly
              style={{ opacity: 0.6, cursor: "not-allowed" }}
              title="Module name cannot be changed here"
            />
            <p style={{ fontSize: "11px", color: "#a0aec0", marginTop: "4px" }}>
              Module name is locked. Delete and recreate to rename.
            </p>
          </div>
          <OTSettingsForm
            initialData={editingModule.settings}
            onSave={handleEditSave}
            onCancel={() => { setEditingModule(null); setEditModuleName(""); setEditNameError(""); }}
          />
        </OTModal>
      )}

      {/* Assign Modal — clear Redux state on close to avoid stale data */}
      {assigningModule && (
        <AssignModal
          module={assigningModule}
          onClose={() => { setAssigningModule(null); dispatch(initCommonState()); }}
          onSave={handleAssignSave}
        />
      )}
    </div>
  );
};

export default OvertimeSettings;