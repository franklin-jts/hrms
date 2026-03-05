import { useState } from "react";
import Switch from "@mui/material/Switch";
import "./Overtimesettings.css";

/* ─── tiny reusable radio row ─────────────────────────────────────────────── */
const RadioRow = ({ id, label, subtitle, checked, onChange, children }) => {
  const theme = localStorage.getItem("theme");
  return (
    <label
      htmlFor={id}
      className={`ot-radio-row ${checked ? "ot-radio-row--active" : ""}`}
      style={{
        backgroundColor: checked
          ? theme === "light" ? "#ede9ff" : "#2d1f5e"
          : theme === "light" ? "#f5f5f5" : "#1a1a2e",
        border: checked
          ? "1.5px solid #8660F8"
          : theme === "light" ? "1.5px solid #ddd" : "1.5px solid #333",
        color: theme === "light" ? "#333" : checked ? "#fff" : "#aaa",
      }}
    >
      <div className="ot-radio-left">
        <div
          className={`ot-radio-circle ${checked ? "ot-radio-circle--active" : ""}`}
          style={{
            border: checked ? "2px solid #8660F8" : theme === "light" ? "2px solid #bbb" : "2px solid #555",
            backgroundColor: checked ? "#8660F8" : "transparent",
          }}
        >
          {checked && <div className="ot-radio-dot" />}
        </div>
        <div className="ot-radio-text">
          <span className="ot-radio-label" style={{ color: theme === "light" ? "#333" : checked ? "#fff" : "#888" }}>
            {label}
          </span>
          {subtitle && (
            <span className="ot-radio-subtitle" style={{ color: theme === "light" ? "#777" : "#888" }}>
              {subtitle}
            </span>
          )}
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
};

/* ─── main component ───────────────────────────────────────────────────────── */
const OvertimeSettings = () => {
  const theme = localStorage.getItem("theme");

  const [enabled, setEnabled] = useState(false);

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

  const inputStyle = {
    backgroundColor: theme === "light" ? "#fff" : "#0f0f1e",
    border: theme === "light" ? "1px solid #ccc" : "1px solid #444",
    color: theme === "light" ? "#333" : "#fff",
    borderRadius: "6px",
    padding: "4px 8px",
    fontSize: "13px",
    outline: "none",
    width: "90px",
  };

  const sectionTitleStyle = {
    color: theme === "light" ? "#555" : "#aaa",
    fontSize: "11px",
    fontWeight: "700",
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    marginBottom: "10px",
  };

  return (
    <div style={{ padding: "10px 0" }}>

      {/* ── Enable OT Row ── */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "12px 16px",
          borderRadius: "10px",
          marginBottom: "20px",
          border: theme === "light" ? "1px solid #ddd" : "1px solid #333",
          backgroundColor: theme === "light" ? "#f9f9f9" : "#1a1a2e",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div
            style={{
              width: 18, height: 18, borderRadius: "50%",
              border: enabled ? "2px solid #8660F8" : theme === "light" ? "2px solid #bbb" : "2px solid #555",
              backgroundColor: enabled ? "#8660F8" : "transparent",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}
          >
            {enabled && <div style={{ width: 7, height: 7, borderRadius: "50%", backgroundColor: "#fff" }} />}
          </div>
          <span style={{ fontWeight: "600", color: theme === "light" ? "#333" : "#fff", fontSize: "15px" }}>
            Enable Overtime
          </span>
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
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>

          {/* Row 1 */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
            {/* Overtime Eligibility */}
            <div>
              <h4 style={sectionTitleStyle}>Overtime Eligibility</h4>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <RadioRow id="elig-gross" label="After Gross Hours" checked={eligibility === "gross"} onChange={() => setEligibility("gross")} />
                <RadioRow id="elig-mandatory" label="After Mandatory Hours" checked={eligibility === "mandatory"} onChange={() => setEligibility("mandatory")} />
                <RadioRow id="elig-custom" label="After:" checked={eligibility === "custom"} onChange={() => setEligibility("custom")}>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <input style={inputStyle} placeholder="Hours" value={customHours}
                      onChange={(e) => setCustomHours(e.target.value)}
                      onClick={(e) => { e.preventDefault(); setEligibility("custom"); }} />
                    <span style={{ color: theme === "light" ? "#555" : "#aaa", fontSize: "13px" }}>hours</span>
                  </div>
                </RadioRow>
              </div>
            </div>

            {/* Minimum OT Block */}
            <div>
              <h4 style={sectionTitleStyle}>Minimum Overtime Block</h4>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <RadioRow id="min-30" label="30 minutes" checked={minBlock === "30min"} onChange={() => setMinBlock("30min")} />
                <RadioRow id="min-1h" label="1 hour" checked={minBlock === "1hour"} onChange={() => setMinBlock("1hour")} />
                <RadioRow id="min-custom" label="Custom:" checked={minBlock === "custom"} onChange={() => setMinBlock("custom")}>
                  <input style={inputStyle} placeholder="Minutes" value={customMinutes}
                    onChange={(e) => setCustomMinutes(e.target.value)}
                    onClick={(e) => { e.preventDefault(); setMinBlock("custom"); }} />
                </RadioRow>
              </div>
            </div>
          </div>

          {/* Row 2 */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
            {/* Overtime Calculation - Left */}
            <div>
              <h4 style={sectionTitleStyle}>Overtime Calculation</h4>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <RadioRow id="calc-fixed" label="Per hour fixed:" checked={calculation === "fixed"} onChange={() => setCalculation("fixed")}>
                  <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                    <span style={{ color: theme === "light" ? "#555" : "#aaa", fontSize: "14px" }}>₹</span>
                    <input style={inputStyle} placeholder="Amount" value={fixedAmount}
                      onChange={(e) => setFixedAmount(e.target.value)}
                      onClick={(e) => { e.preventDefault(); setCalculation("fixed"); }} />
                  </div>
                </RadioRow>
                <RadioRow id="calc-2x" label="2x hourly rate" checked={calculation === "2x"} onChange={() => setCalculation("2x")} />
              </div>
            </div>

            {/* Overtime Calculation - Right */}
            <div>
              <h4 style={{ ...sectionTitleStyle, visibility: "hidden" }}>.</h4>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <RadioRow id="calc-1.5x" label="1.5x hourly rate" checked={calculation === "1.5x"} onChange={() => setCalculation("1.5x")} />
                <RadioRow id="calc-custom" label="Custom multiplier:" checked={calculation === "custom"} onChange={() => setCalculation("custom")}>
                  <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                    <input style={inputStyle} placeholder="e.g. 1.75" value={customRate}
                      onChange={(e) => setCustomRate(e.target.value)}
                      onClick={(e) => { e.preventDefault(); setCalculation("custom"); }} />
                    {customRate && (
                      <button onClick={(e) => { e.preventDefault(); setCustomRate(""); }}
                        style={{ background: "none", border: "none", color: "#aaa", cursor: "pointer", fontSize: "16px" }}>×</button>
                    )}
                  </div>
                </RadioRow>
              </div>
            </div>
          </div>

          {/* Row 3 */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
            {/* Week Off OT */}
            <div>
              <h4 style={sectionTitleStyle}>Week Off Overtime</h4>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <RadioRow id="wo-normal"  label="Count as normal OT" checked={weekOff === "normal"}  onChange={() => setWeekOff("normal")} />
                <RadioRow id="wo-double"  label="Double pay"          checked={weekOff === "double"}  onChange={() => setWeekOff("double")} />
                <RadioRow id="wo-fullday" label="Full Day Pay"        checked={weekOff === "fullday"} onChange={() => setWeekOff("fullday")} />
                <RadioRow id="wo-compoff" label="Comp Off"            checked={weekOff === "compoff"} onChange={() => setWeekOff("compoff")} />
              </div>
            </div>

            {/* Approval */}
            <div>
              <h4 style={sectionTitleStyle}>Approval Required?</h4>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <RadioRow
                  id="appr-manager"
                  label="Yes (Manager approval)"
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

        </div>
      )}
    </div>
  );
};

export default OvertimeSettings;