import React, { useState, useRef, useEffect } from "react";

// ── Inline NumberInputField (matches the dark − 60 + min style) ──────────────
const NumberInputField = ({ value, onChange, label, min = 0, max = 999, step = 1, disabled = false, colors }) => {
  const [hoverMinus, setHoverMinus] = useState(false);
  const [hoverPlus,  setHoverPlus]  = useState(false);

  const clamp = (v) => Math.min(max, Math.max(min, v));

  const decrement = () => { if (!disabled) onChange(clamp(Number(value || 0) - step)); };
  const increment = () => { if (!disabled) onChange(clamp(Number(value || 0) + step)); };

  const handleInput = (e) => {
    if (disabled) return;
    const parsed = parseInt(e.target.value, 10);
    onChange(!isNaN(parsed) ? clamp(parsed) : min);
  };

  const canDec = !disabled && Number(value || 0) > min;
  const canInc = !disabled && Number(value || 0) < max;

  const wrapStyle = {
    display: "inline-flex",
    alignItems: "center",
    backgroundColor: colors.inputBg,
    border: `1px solid ${colors.inputBorder}`,
    borderRadius: "8px",
    overflow: "hidden",
    height: "42px",
    userSelect: "none",
    opacity: disabled ? 0.45 : 1,
    flexShrink: 0,
  };

  const btnStyle = (hovered, canAct) => ({
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "38px",
    height: "42px",
    background: hovered && canAct ? (colors.rowBg) : "transparent",
    border: "none",
    color: hovered && canAct ? colors.text : colors.subtext,
    fontSize: "18px",
    fontWeight: "300",
    cursor: canAct ? "pointer" : "not-allowed",
    outline: "none",
    padding: 0,
    transition: "background 0.15s, color 0.15s",
    flexShrink: 0,
  });

  const divider = {
    width: "1px",
    height: "22px",
    backgroundColor: colors.inputBorder,
    flexShrink: 0,
  };

  return (
    <div style={wrapStyle}>
      {/* − */}
      <button
        type="button"
        style={btnStyle(hoverMinus, canDec)}
        onClick={decrement}
        disabled={!canDec}
        onMouseEnter={() => setHoverMinus(true)}
        onMouseLeave={() => setHoverMinus(false)}
      >
        −
      </button>

      <div style={divider} />

      {/* Number */}
      <input
        type="number"
        value={value === "" ? "" : value}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        onChange={handleInput}
        style={{
          width: "46px",
          height: "42px",
          background: "transparent",
          border: "none",
          outline: "none",
          color: colors.text,
          fontSize: "14px",
          fontWeight: "600",
          textAlign: "center",
          padding: 0,
          fontFamily: "inherit",
          MozAppearance: "textfield",
          WebkitAppearance: "none",
        }}
      />

      <div style={divider} />

      {/* + */}
      <button
        type="button"
        style={btnStyle(hoverPlus, canInc)}
        onClick={increment}
        disabled={!canInc}
        onMouseEnter={() => setHoverPlus(true)}
        onMouseLeave={() => setHoverPlus(false)}
      >
        +
      </button>

      {/* Label */}
      {label && (
        <span style={{
          paddingLeft: "6px",
          paddingRight: "12px",
          color: colors.subtext,
          fontSize: "13px",
          fontWeight: "500",
          whiteSpace: "nowrap",
        }}>
          {label}
        </span>
      )}
    </div>
  );
};

// ── Main Component ────────────────────────────────────────────────────────────
const WorkingHoursRules = ({ theme = "dark", shiftType = "fixed" }) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const isDark = theme === "dark";

  const [rules, setRules] = useState({
    mandatoryHours: 8,
    mandatoryMinutes: 0,
    presentCriteria: "gross",
    halfDayEnabled: true,
    halfDayLessThan: 4,
    halfDayBetweenFrom: 4,
    halfDayBetweenTo: 6,
    fullDayMinHours: 8,
    absentWorkedLessThan: true,
    absentLessThan: 2,
    absentNoClockIn: true,
    absentClockInNoOut: true,
    absentClockInNoOutHours: 2,
  });

  const set = (key, val) => setRules((prev) => ({ ...prev, [key]: val }));

  const colors = {
    cardBg:          isDark ? "#13132b" : "#ffffff",
    sectionBg:       isDark ? "#1a1a35" : "#f0ecf8",
    rowBg:           isDark ? "#1c1c34" : "#f5f2fc",
    rowActive:       isDark ? "rgba(108,92,231,0.18)" : "rgba(108,92,231,0.08)",
    rowActiveBorder: "#6c5ce7",
    border:          isDark ? "rgba(108,92,231,0.18)" : "rgba(108,92,231,0.18)",
    text:            isDark ? "#e8e4ff" : "#1a0f2e",
    subtext:         isDark ? "rgba(200,190,255,0.55)" : "rgba(74,42,130,0.6)",
    accent:          "#6c5ce7",
    accentLight:     isDark ? "rgba(108,92,231,0.25)" : "rgba(108,92,231,0.12)",
    inputBg:         isDark ? "#111128" : "#ffffff",
    inputBorder:     isDark ? "rgba(108,92,231,0.25)" : "rgba(108,92,231,0.2)",
  };

  const sectionLabelStyle = {
    color: colors.text,
    fontSize: "14px",
    fontWeight: "700",
    marginBottom: "12px",
    display: "block",
    letterSpacing: "0.01em",
  };

  // ── Sub-components ──────────────────────────────────────────────────────────
  const RadioRow = ({ value, label, checked, onChange }) => (
    <div
      onClick={() => onChange(value)}
      style={{
        display: "flex", alignItems: "center", gap: "12px",
        padding: "13px 16px", borderRadius: "8px",
        border: `1px solid ${checked ? colors.rowActiveBorder : colors.border}`,
        backgroundColor: checked ? colors.rowActive : colors.rowBg,
        cursor: "pointer", marginBottom: "8px", transition: "all 0.2s",
      }}
    >
      <div style={{
        width: "18px", height: "18px", borderRadius: "50%",
        border: `2px solid ${checked ? colors.accent : colors.inputBorder}`,
        backgroundColor: checked ? colors.accent : "transparent",
        display: "flex", alignItems: "center", justifyContent: "center",
        flexShrink: 0, transition: "all 0.2s",
      }}>
        {checked && <div style={{ width: "6px", height: "6px", borderRadius: "50%", backgroundColor: "#fff" }} />}
      </div>
      <span style={{ color: colors.text, fontSize: "13px", fontWeight: checked ? "600" : "400" }}>{label}</span>
    </div>
  );

  const Checkbox = ({ checked, onChange }) => (
    <div
      onClick={onChange}
      style={{
        width: "18px", height: "18px", borderRadius: "4px",
        border: `2px solid ${checked ? colors.accent : colors.inputBorder}`,
        backgroundColor: checked ? colors.accent : "transparent",
        display: "flex", alignItems: "center", justifyContent: "center",
        cursor: "pointer", flexShrink: 0, transition: "all 0.2s",
      }}
    >
      {checked && (
        <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
          <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </div>
  );

  const Toggle = ({ checked, onChange }) => (
    <div
      onClick={onChange}
      style={{
        width: "44px", height: "24px", borderRadius: "12px",
        backgroundColor: checked ? colors.accent : colors.border,
        cursor: "pointer", position: "relative", transition: "background 0.2s",
        flexShrink: 0,
      }}
    >
      <div style={{
        position: "absolute", top: "3px",
        left: checked ? "23px" : "3px",
        width: "18px", height: "18px", borderRadius: "50%",
        backgroundColor: "#fff", transition: "left 0.2s",
        boxShadow: "0 1px 4px rgba(0,0,0,0.3)",
      }} />
    </div>
  );

  // Reusable box for criteria rows
  const CriteriaBox = ({ label, children }) => (
    <div style={{
      borderRadius: "8px",
      border: `1px solid ${colors.border}`,
      backgroundColor: colors.rowBg,
      padding: "16px",
      marginBottom: "8px",
    }}>
      <div style={{ color: colors.subtext, fontSize: "12px", marginBottom: "10px" }}>{label}</div>
      {children}
    </div>
  );

  // Reusable absent checkbox row with optional hours input
  const AbsentRow = ({ label, checkedKey, hoursKey, maxHours = 23 }) => (
    <div
      style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "12px 16px", borderRadius: "8px",
        border: `1px solid ${rules[checkedKey] ? colors.rowActiveBorder : colors.border}`,
        backgroundColor: rules[checkedKey] ? colors.rowActive : colors.rowBg,
        marginBottom: "8px", cursor: "pointer", transition: "all 0.2s",
      }}
      onClick={() => set(checkedKey, !rules[checkedKey])}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <Checkbox checked={rules[checkedKey]} onChange={() => set(checkedKey, !rules[checkedKey])} />
        <span style={{ color: colors.text, fontSize: "13px" }}>{label}</span>
      </div>
      {hoursKey && rules[checkedKey] && (
        <div onClick={(e) => e.stopPropagation()}>
          <NumberInputField
            value={rules[hoursKey]}
            onChange={(v) => set(hoursKey, v)}
            label="hrs"
            min={0}
            max={maxHours}
            colors={colors}
          />
        </div>
      )}
    </div>
  );

  return (
    <div style={{
      backgroundColor: colors.cardBg,
      borderRadius: "12px",
      overflow: "hidden",
      border: `1px solid ${colors.border}`,
      fontFamily: "'Segoe UI', system-ui, sans-serif",
    }}>
      {/* ── Header ── */}
      <div
        onClick={() => setIsExpanded(!isExpanded)}
        style={{
          padding: "18px 24px",
          backgroundColor: colors.sectionBg,
          cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          borderBottom: isExpanded ? `1px solid ${colors.border}` : "none",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <div style={{
            width: "36px", height: "36px", borderRadius: "10px",
            backgroundColor: colors.accent,
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px",
          }}>
            🗂️
          </div>
          <div>
            <div style={{ fontSize: "16px", fontWeight: "700", color: colors.text }}>Working Hours Rules</div>
            <div style={{ fontSize: "12px", color: colors.subtext, marginTop: "2px" }}>Define attendance marking criteria</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <div style={{
            width: "28px", height: "28px", borderRadius: "6px",
            border: `1px solid ${colors.border}`,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <rect x="1" y="1" width="4" height="4" rx="1" fill={colors.subtext} />
              <rect x="7" y="1" width="4" height="4" rx="1" fill={colors.subtext} />
              <rect x="1" y="7" width="4" height="4" rx="1" fill={colors.subtext} />
              <rect x="7" y="7" width="4" height="4" rx="1" fill={colors.subtext} />
            </svg>
          </div>
          <div style={{
            width: "28px", height: "28px", borderRadius: "6px",
            border: `1px solid ${colors.border}`,
            display: "flex", alignItems: "center", justifyContent: "center",
            color: colors.subtext, fontSize: "14px",
            transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)",
            transition: "transform 0.2s",
          }}>
            ∨
          </div>
        </div>
      </div>

      {/* ── Body ── */}
      {isExpanded && (
        <div style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "28px" }}>

          {/* 1. Mandatory Working Hours */}
          <div>
            <span style={sectionLabelStyle}>Mandatory Working Hours</span>
            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
              <NumberInputField
                value={rules.mandatoryHours}
                onChange={(v) => set("mandatoryHours", v)}
                label="hrs"
                min={0} max={23}
                colors={colors}
              />
              <NumberInputField
                value={rules.mandatoryMinutes}
                onChange={(v) => set("mandatoryMinutes", v)}
                label="min"
                min={0} max={59}
                colors={colors}
              />
            </div>
            <div style={{ color: colors.subtext, fontSize: "12px", marginTop: "8px" }}>
              Minimum hours required to mark Present
            </div>
          </div>

          {/* 2. Present Criteria */}
          <div>
            <span style={sectionLabelStyle}>Present Criteria</span>
            {[
              { value: "gross",     label: "Based on Gross Hours"     },
              { value: "mandatory", label: "Based on Mandatory Hours" },
            ].map((opt) => (
              <RadioRow
                key={opt.value}
                value={opt.value}
                label={opt.label}
                checked={rules.presentCriteria === opt.value}
                onChange={(val) => set("presentCriteria", val)}
              />
            ))}
          </div>

          {/* 3. Half Day Criteria */}
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
              <span style={{ ...sectionLabelStyle, marginBottom: 0 }}>Half Day Criteria</span>
              <Toggle
                checked={rules.halfDayEnabled}
                onChange={() => set("halfDayEnabled", !rules.halfDayEnabled)}
              />
            </div>

            {/* If worked less than */}
            <CriteriaBox label="If worked less than">
              <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
                <NumberInputField
                  value={rules.halfDayLessThan}
                  onChange={(v) => set("halfDayLessThan", v)}
                  label="hrs"
                  min={0} max={23}
                  colors={colors}
                />
                <span style={{ color: colors.subtext, fontSize: "13px", whiteSpace: "nowrap" }}>→ Mark Half Day</span>
              </div>
            </CriteriaBox>

            {/* If worked between */}
            <CriteriaBox label="If worked between">
              <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                <NumberInputField
                  value={rules.halfDayBetweenFrom}
                  onChange={(v) => set("halfDayBetweenFrom", v)}
                  label="hrs"
                  min={0} max={23}
                  colors={colors}
                />
                <span style={{ color: colors.subtext, fontSize: "13px" }}>and</span>
                <NumberInputField
                  value={rules.halfDayBetweenTo}
                  onChange={(v) => set("halfDayBetweenTo", v)}
                  label="hrs"
                  min={0} max={23}
                  colors={colors}
                />
                <span style={{ color: colors.subtext, fontSize: "13px", whiteSpace: "nowrap" }}>→ Half Day</span>
              </div>
            </CriteriaBox>

            {/* Full Day Min Hours */}
            <CriteriaBox label="Full Day Minimum Hours">
              <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
                <NumberInputField
                  value={rules.fullDayMinHours}
                  onChange={(v) => set("fullDayMinHours", v)}
                  label="hrs"
                  min={0} max={23}
                  colors={colors}
                />
                <span style={{ color: colors.subtext, fontSize: "13px", whiteSpace: "nowrap" }}>→ Mark Full Day</span>
              </div>
            </CriteriaBox>
          </div>

          {/* 4. Absent Criteria */}
          <div>
            <span style={sectionLabelStyle}>Absent Criteria</span>

            <AbsentRow
              label="Mark Absent if worked less than"
              checkedKey="absentWorkedLessThan"
              hoursKey="absentLessThan"
            />
           
          </div>

        </div>
      )}
    </div>
  );
};

export default WorkingHoursRules;