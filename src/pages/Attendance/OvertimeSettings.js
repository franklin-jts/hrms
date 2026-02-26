import { useState } from "react";
import { MdAccessTime } from "react-icons/md";
import { IoChevronDown, IoChevronUp } from "react-icons/io5";
import { IoArrowBack } from "react-icons/io5";
import Switch from "@mui/material/Switch";
import { useNavigate } from "react-router-dom";
import "./Overtimesettings.css";

/* ─── tiny reusable radio row ─────────────────────────────────────────────── */
const RadioRow = ({ id, label, subtitle, checked, onChange, children }) => (
  <label
    htmlFor={id}
    className={`ot-radio-row ${checked ? "ot-radio-row--active" : ""}`}
  >
    <div className="ot-radio-left">
      <div className={`ot-radio-circle ${checked ? "ot-radio-circle--active" : ""}`}>
        {checked && <div className="ot-radio-dot" />}
      </div>
      <div className="ot-radio-text">
        <span className="ot-radio-label">{label}</span>
        {subtitle && <span className="ot-radio-subtitle">{subtitle}</span>}
      </div>
    </div>
    {children && <div className="ot-radio-extra">{children}</div>}
    <input
      type="radio"
      id={id}
      checked={checked}
      onChange={onChange}
      style={{ display: "none" }}
    />
  </label>
);

/* ─── main component ───────────────────────────────────────────────────────── */
const OvertimeSettings = ({ onClose }) => {
  const navigate = useNavigate();
  const [enabled, setEnabled] = useState(true);
  const [collapsed, setCollapsed] = useState(false);

  // Overtime Eligibility
  const [eligibility, setEligibility] = useState("gross");
  const [customHours, setCustomHours] = useState("");

  // Minimum OT Block
  const [minBlock, setMinBlock] = useState("30min");
  const [customMinutes, setCustomMinutes] = useState("");

  // Overtime Calculation
  const [calculation, setCalculation] = useState("fixed");
  const [fixedAmount, setFixedAmount] = useState("");
  const [customRate, setCustomRate] = useState("");

  // Week Off OT
  const [weekOff, setWeekOff] = useState("normal");

  // Approval
  const [approval, setApproval] = useState("manager");

  const handleBack = () => {
    if (onClose) {
      onClose();
    } else {
      navigate(-1);
    }
  };

  if (collapsed) {
    return (
      <div className="ot-card ot-card--collapsed" onClick={() => setCollapsed(false)}>
        <div className="ot-header">
          <div className="ot-header-left">
            {/* Back Button */}
            <button className="ot-back-btn" onClick={(e) => { e.stopPropagation(); handleBack(); }}>
              <IoArrowBack />
            </button>
            <div className="ot-icon-wrap"><MdAccessTime /></div>
            <div>
              <h2 className="ot-title">Overtime Settings</h2>
              <p className="ot-subtitle">Configure overtime calculation and approval</p>
            </div>
          </div>
          <IoChevronDown className="ot-collapse-icon" />
        </div>
      </div>
    );
  }

  return (
    <div className="ot-card">

      {/* ── Header ── */}
      <div className="ot-header">
        <div className="ot-header-left">

          {/* ── Back Button ── */}
          <button className="ot-back-btn" onClick={handleBack}>
            <IoArrowBack />
          </button>

          <div className="ot-icon-wrap"><MdAccessTime /></div>
          <div>
            <h2 className="ot-title">Overtime Settings</h2>
            <p className="ot-subtitle">Configure overtime calculation and approval</p>
          </div>
        </div>
        <button className="ot-collapse-btn" onClick={() => setCollapsed(true)}>
          <IoChevronUp />
        </button>
      </div>

      {/* ── Enable OT ── */}
      <div className="ot-enable-row">
        <div className="ot-enable-left">
          <div
            className={`ot-radio-circle ${enabled ? "ot-radio-circle--active" : ""}`}
            style={{ width: 18, height: 18 }}
          >
            {enabled && <div className="ot-radio-dot" />}
          </div>
          <span className="ot-enable-label">Enable Overtime</span>
        </div>
        <Switch
          checked={enabled}
          onChange={() => setEnabled(!enabled)}
          sx={{
            "& .MuiSwitch-switchBase.Mui-checked": { color: "#8660F8" },
            "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { backgroundColor: "#8660F8" },
          }}
        />
      </div>

      {/* ── Body ── */}
      {enabled && (
        <div className="ot-body">

          {/* Row 1 */}
          <div className="ot-grid">
            {/* Overtime Eligibility */}
            <div className="ot-section">
              <h4 className="ot-section-title">Overtime Eligibility</h4>
              <div className="ot-options">
                <RadioRow
                  id="elig-gross"
                  label="After Gross Hours"
                  checked={eligibility === "gross"}
                  onChange={() => setEligibility("gross")}
                />
                <RadioRow
                  id="elig-mandatory"
                  label="After Mandatory Hours"
                  checked={eligibility === "mandatory"}
                  onChange={() => setEligibility("mandatory")}
                />
                <RadioRow
                  id="elig-custom"
                  label="After:"
                  checked={eligibility === "custom"}
                  onChange={() => setEligibility("custom")}
                >
                  <div className="ot-inline-input-wrap">
                    <input
                      className="ot-inline-input"
                      placeholder="Hours"
                      value={customHours}
                      onChange={(e) => setCustomHours(e.target.value)}
                      onClick={(e) => { e.preventDefault(); setEligibility("custom"); }}
                    />
                    <span className="ot-unit">hours</span>
                  </div>
                </RadioRow>
              </div>
            </div>

            {/* Minimum OT Block */}
            <div className="ot-section">
              <h4 className="ot-section-title">Minimum Overtime Block</h4>
              <div className="ot-options">
                <RadioRow
                  id="min-30"
                  label="30 minutes"
                  checked={minBlock === "30min"}
                  onChange={() => setMinBlock("30min")}
                />
                <RadioRow
                  id="min-1h"
                  label="1 hour"
                  checked={minBlock === "1hour"}
                  onChange={() => setMinBlock("1hour")}
                />
                <RadioRow
                  id="min-custom"
                  label="Custom:"
                  checked={minBlock === "custom"}
                  onChange={() => setMinBlock("custom")}
                >
                  <input
                    className="ot-inline-input ot-inline-input--wide"
                    placeholder="Minutes"
                    value={customMinutes}
                    onChange={(e) => setCustomMinutes(e.target.value)}
                    onClick={(e) => { e.preventDefault(); setMinBlock("custom"); }}
                  />
                </RadioRow>
              </div>
            </div>
          </div>

          {/* Row 2 */}
          <div className="ot-grid">
            {/* Overtime Calculation */}
            <div className="ot-section">
              <h4 className="ot-section-title">Overtime Calculation</h4>
              <div className="ot-options">
                <RadioRow
                  id="calc-fixed"
                  label="Per hour fixed:"
                  checked={calculation === "fixed"}
                  onChange={() => setCalculation("fixed")}
                >
                  <div className="ot-inline-input-wrap">
                    <span className="ot-currency">₹</span>
                    <input
                      className="ot-inline-input ot-inline-input--wide"
                      placeholder="Amount"
                      value={fixedAmount}
                      onChange={(e) => setFixedAmount(e.target.value)}
                      onClick={(e) => { e.preventDefault(); setCalculation("fixed"); }}
                    />
                  </div>
                </RadioRow>
                <RadioRow
                  id="calc-2x"
                  label="2x hourly rate"
                  checked={calculation === "2x"}
                  onChange={() => setCalculation("2x")}
                />
              </div>
            </div>

            {/* Right: 1.5x + Custom */}
            <div className="ot-section">
              <h4 className="ot-section-title">&nbsp;</h4>
              <div className="ot-options">
                <RadioRow
                  id="calc-1.5x"
                  label="1.5x hourly rate"
                  checked={calculation === "1.5x"}
                  onChange={() => setCalculation("1.5x")}
                />
                <RadioRow
                  id="calc-custom"
                  label="Custom:"
                  checked={calculation === "custom"}
                  onChange={() => setCalculation("custom")}
                >
                  <div className="ot-inline-input-wrap">
                    <input
                      className="ot-inline-input ot-inline-input--wide"
                      placeholder="e.g., 1.75"
                      value={customRate}
                      onChange={(e) => setCustomRate(e.target.value)}
                      onClick={(e) => { e.preventDefault(); setCalculation("custom"); }}
                    />
                    {customRate && (
                      <button
                        className="ot-clear-x"
                        onClick={(e) => { e.preventDefault(); setCustomRate(""); }}
                      >×</button>
                    )}
                  </div>
                </RadioRow>
              </div>
            </div>
          </div>

          {/* Row 3 */}
          <div className="ot-grid">
            {/* Week Off OT */}
            <div className="ot-section">
              <h4 className="ot-section-title">Week Off Overtime</h4>
              <div className="ot-options">
                <RadioRow id="wo-normal"  label="Count as normal OT" checked={weekOff === "normal"}  onChange={() => setWeekOff("normal")} />
                <RadioRow id="wo-double"  label="Double pay"          checked={weekOff === "double"}  onChange={() => setWeekOff("double")} />
                <RadioRow id="wo-fullday" label="Full Day Pay"        checked={weekOff === "fullday"} onChange={() => setWeekOff("fullday")} />
                <RadioRow id="wo-compoff" label="Comp Off"            checked={weekOff === "compoff"} onChange={() => setWeekOff("compoff")} />
              </div>
            </div>

            {/* Approval Required */}
            <div className="ot-section">
              <h4 className="ot-section-title">Approval Required?</h4>
              <div className="ot-options">
                <RadioRow
                  id="appr-manager"
                  label="Yes (Manager approval workflow)"
                  subtitle="OT will be pending until approved"
                  checked={approval === "manager"}
                  onChange={() => setApproval("manager")}
                />
                <RadioRow
                  id="appr-auto"
                  label="Auto Approved"
                  subtitle="OT calculated automatically"
                  checked={approval === "auto"}
                  onChange={() => setApproval("auto")}
                />
              </div>
            </div>
          </div>

          {/* ── Footer ── */}
          <div className="ot-footer">
            <button className="ot-btn-cancel" onClick={handleBack}>Cancel</button>
            <button className="ot-btn-save">Save Settings</button>
          </div>

        </div>
      )}
    </div>
  );
};

export default OvertimeSettings;