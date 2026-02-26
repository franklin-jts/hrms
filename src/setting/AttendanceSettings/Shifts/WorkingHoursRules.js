import React, { useState } from "react";

const WorkingHoursRules = ({ theme = "dark", shiftType = "fixed" }) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const isDark = theme === "dark";

  const [rules, setRules] = useState({
    mandatoryHours: "",
    mandatoryMinutes: "",
    presentCriteria: "gross",
    halfDayEnabled: true,
    halfDayLessThan: "",
    halfDayBetweenFrom: "",
    halfDayBetweenTo: "",
    fullDayMinHours: "",
    absentWorkedLessThan: true,
    absentLessThan: "",
    absentNoClockIn: true,
    absentClockInNoOut: true,
    absentClockInNoOutHours: "",
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setRules((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const colors = {
    pageBg: isDark ? "#0e0e1c" : "#f4f0f8",
    cardBg: isDark ? "#13132b" : "#ffffff",
    sectionBg: isDark ? "#1a1a35" : "#f0ecf8",
    rowBg: isDark ? "#1c1c34" : "#f5f2fc",
    rowActive: isDark ? "rgba(108, 92, 231, 0.18)" : "rgba(108, 92, 231, 0.08)",
    rowActiveBorder: "#6c5ce7",
    border: isDark ? "rgba(108, 92, 231, 0.18)" : "rgba(108, 92, 231, 0.18)",
    text: isDark ? "#e8e4ff" : "#1a0f2e",
    subtext: isDark ? "rgba(200, 190, 255, 0.55)" : "rgba(74, 42, 130, 0.6)",
    accent: "#6c5ce7",
    accentLight: isDark ? "rgba(108, 92, 231, 0.25)" : "rgba(108, 92, 231, 0.12)",
    inputBg: isDark ? "#111128" : "#ffffff",
    inputBorder: isDark ? "rgba(108, 92, 231, 0.25)" : "rgba(108, 92, 231, 0.2)",
    logicBg: isDark ? "rgba(108, 92, 231, 0.15)" : "rgba(108, 92, 231, 0.08)",
    logicBorder: isDark ? "rgba(108, 92, 231, 0.4)" : "rgba(108, 92, 231, 0.3)",
  };

  const inputStyle = {
    backgroundColor: colors.inputBg,
    color: colors.text,
    border: `1px solid ${colors.inputBorder}`,
    borderRadius: "8px",
    padding: "10px 14px",
    fontSize: "13px",
    outline: "none",
    width: "100%",
    height: "42px",
    boxSizing: "border-box",
    fontFamily: "inherit",
  };

  const sectionLabelStyle = {
    color: colors.text,
    fontSize: "14px",
    fontWeight: "700",
    marginBottom: "12px",
    display: "block",
    letterSpacing: "0.01em",
  };

  // Custom Radio Button Row
  const RadioRow = ({ id, label, name, value, checked, onChange }) => (
    <div
      onClick={() => onChange(value)}
      style={{
        display: "flex",
        alignItems: "center",
        gap: "12px",
        padding: "13px 16px",
        borderRadius: "8px",
        border: `1px solid ${checked ? colors.rowActiveBorder : colors.border}`,
        backgroundColor: checked ? colors.rowActive : colors.rowBg,
        cursor: "pointer",
        marginBottom: "8px",
        transition: "all 0.2s",
      }}
    >
      {/* Radio circle */}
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

  // Custom Checkbox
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

  // Toggle Switch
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
        backgroundColor: "#fff",
        transition: "left 0.2s",
        boxShadow: "0 1px 4px rgba(0,0,0,0.3)",
      }} />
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
      {/* Header */}
      <div
        onClick={() => setIsExpanded(!isExpanded)}
        style={{
          padding: "18px 24px",
          backgroundColor: colors.sectionBg,
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: isExpanded ? `1px solid ${colors.border}` : "none",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <div style={{
            width: "36px", height: "36px", borderRadius: "10px",
            backgroundColor: colors.accent,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "18px",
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

      {isExpanded && (
        <div style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "28px" }}>

          {/* Mandatory Working Hours */}
          <div>
            <span style={sectionLabelStyle}>Mandatory Working Hours</span>
            <div style={{ display: "flex", gap: "12px" }}>
              <input
                type="number"
                name="mandatoryHours"
                value={rules.mandatoryHours}
                onChange={handleChange}
                placeholder="Hours"
                style={{ ...inputStyle }}
              />
              <input
                type="number"
                name="mandatoryMinutes"
                value={rules.mandatoryMinutes}
                onChange={handleChange}
                placeholder="Minutes"
                style={{ ...inputStyle }}
              />
            </div>
            <div style={{ color: colors.subtext, fontSize: "12px", marginTop: "6px" }}>
              Minimum hours required to mark Present
            </div>
          </div>

          {/* Present Criteria */}
          <div>
            <span style={sectionLabelStyle}>Present Criteria</span>
            {[
              { value: "gross", label: "Based on Gross Hours" },
              { value: "mandatory", label: "Based on Mandatory Hours" },
              { value: "range", label: "Based on Clock In & Clock Out timing range" },
            ].map((opt) => (
              <RadioRow
                key={opt.value}
                value={opt.value}
                label={opt.label}
                checked={rules.presentCriteria === opt.value}
                onChange={(val) => setRules((prev) => ({ ...prev, presentCriteria: val }))}
              />
            ))}
          </div>

          {/* Half Day Criteria */}
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
              <span style={{ ...sectionLabelStyle, marginBottom: 0 }}>Half Day Criteria</span>
              <Toggle
                checked={rules.halfDayEnabled}
                onChange={() => setRules((prev) => ({ ...prev, halfDayEnabled: !prev.halfDayEnabled }))}
              />
            </div>

            {/* If worked less than */}
            <div style={{
              borderRadius: "8px",
              border: `1px solid ${colors.border}`,
              backgroundColor: colors.rowBg,
              padding: "16px",
              marginBottom: "8px",
            }}>
              <div style={{ color: colors.subtext, fontSize: "12px", marginBottom: "8px" }}>If worked less than</div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <input
                  type="number"
                  name="halfDayLessThan"
                  value={rules.halfDayLessThan}
                  onChange={handleChange}
                  placeholder="Hours"
                  style={{ ...inputStyle, flex: 1 }}
                />
                <span style={{ color: colors.subtext, fontSize: "13px", whiteSpace: "nowrap" }}>hours → Mark Half Day</span>
              </div>
            </div>

            {/* If worked between */}
            <div style={{
              borderRadius: "8px",
              border: `1px solid ${colors.border}`,
              backgroundColor: colors.rowBg,
              padding: "16px",
              marginBottom: "8px",
            }}>
              <div style={{ color: colors.subtext, fontSize: "12px", marginBottom: "8px" }}>If worked between</div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <input
                  type="number"
                  name="halfDayBetweenFrom"
                  value={rules.halfDayBetweenFrom}
                  onChange={handleChange}
                  placeholder="From"
                  style={{ ...inputStyle, flex: 1 }}
                />
                <span style={{ color: colors.subtext, fontSize: "13px" }}>and</span>
                <input
                  type="number"
                  name="halfDayBetweenTo"
                  value={rules.halfDayBetweenTo}
                  onChange={handleChange}
                  placeholder="To"
                  style={{ ...inputStyle, flex: 1 }}
                />
                <span style={{ color: colors.subtext, fontSize: "13px", whiteSpace: "nowrap" }}>→ Half Day</span>
              </div>
            </div>

            {/* Minimum hours for Full Day */}
            <div style={{
              borderRadius: "8px",
              border: `1px solid ${colors.border}`,
              backgroundColor: colors.rowBg,
              padding: "16px",
            }}>
              <div style={{ color: colors.subtext, fontSize: "12px", marginBottom: "8px" }}>Minimum hours for Full Day</div>
              <input
                type="number"
                name="fullDayMinHours"
                value={rules.fullDayMinHours}
                onChange={handleChange}
                placeholder="Hours"
                style={{ ...inputStyle }}
              />
            </div>
          </div>

          {/* Absent Criteria */}
          <div>
            <span style={sectionLabelStyle}>Absent Criteria</span>

            {/* If worked less than */}
            <div style={{
              borderRadius: "8px",
              border: `1px solid ${rules.absentWorkedLessThan ? colors.rowActiveBorder : colors.border}`,
              backgroundColor: rules.absentWorkedLessThan ? colors.rowActive : colors.rowBg,
              padding: "14px 16px",
              marginBottom: "8px",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: rules.absentWorkedLessThan ? "10px" : 0 }}>
                <Checkbox
                  checked={rules.absentWorkedLessThan}
                  onChange={() => setRules((prev) => ({ ...prev, absentWorkedLessThan: !prev.absentWorkedLessThan }))}
                />
                <span style={{ color: colors.text, fontSize: "13px", fontWeight: "500" }}>If worked less than</span>
              </div>
              {rules.absentWorkedLessThan && (
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "8px" }}>
                  <input
                    type="number"
                    name="absentLessThan"
                    value={rules.absentLessThan}
                    onChange={handleChange}
                    placeholder="Hours"
                    style={{ ...inputStyle, flex: 1 }}
                  />
                  <span style={{ color: colors.subtext, fontSize: "13px", whiteSpace: "nowrap" }}>hours → Mark Absent</span>
                </div>
              )}
            </div>

            {/* If no clock in */}
            <div style={{
              borderRadius: "8px",
              border: `1px solid ${rules.absentNoClockIn ? colors.rowActiveBorder : colors.border}`,
              backgroundColor: rules.absentNoClockIn ? colors.rowActive : colors.rowBg,
              padding: "14px 16px",
              marginBottom: "8px",
              display: "flex",
              alignItems: "center",
              gap: "10px",
              cursor: "pointer",
            }}
              onClick={() => setRules((prev) => ({ ...prev, absentNoClockIn: !prev.absentNoClockIn }))}
            >
              <Checkbox
                checked={rules.absentNoClockIn}
                onChange={() => setRules((prev) => ({ ...prev, absentNoClockIn: !prev.absentNoClockIn }))}
              />
              <span style={{ color: colors.text, fontSize: "13px", fontWeight: "500" }}>If no clock in → Mark Absent</span>
            </div>

            {/* If only clock in without clock out */}
            <div style={{
              borderRadius: "8px",
              border: `1px solid ${rules.absentClockInNoOut ? colors.rowActiveBorder : colors.border}`,
              backgroundColor: rules.absentClockInNoOut ? colors.rowActive : colors.rowBg,
              padding: "14px 16px",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: rules.absentClockInNoOut ? "10px" : 0 }}>
                <Checkbox
                  checked={rules.absentClockInNoOut}
                  onChange={() => setRules((prev) => ({ ...prev, absentClockInNoOut: !prev.absentClockInNoOut }))}
                />
                <span style={{ color: colors.text, fontSize: "13px", fontWeight: "500" }}>If only clock in without clock out after</span>
              </div>
              {rules.absentClockInNoOut && (
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "8px" }}>
                  <input
                    type="number"
                    name="absentClockInNoOutHours"
                    value={rules.absentClockInNoOutHours}
                    onChange={handleChange}
                    placeholder="Hours"
                    style={{ ...inputStyle, flex: 1 }}
                  />
                  <span style={{ color: colors.subtext, fontSize: "13px", whiteSpace: "nowrap" }}>hours → Mark Absent</span>
                </div>
              )}
            </div>
          </div>

          {/* Logic Preview */}
          <div style={{
            padding: "16px 20px",
            backgroundColor: colors.logicBg,
            borderRadius: "8px",
            border: `1px solid ${colors.logicBorder}`,
            display: "flex",
            alignItems: "flex-start",
            gap: "12px",
          }}>
            <div style={{
              width: "28px", height: "28px", borderRadius: "50%",
              backgroundColor: colors.accent,
              display: "flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0, fontSize: "14px",
            }}>
              ℹ️
            </div>
            <div>
              <div style={{ color: colors.text, fontSize: "13px", fontWeight: "600", marginBottom: "3px" }}>Logic Preview</div>
              <div style={{ color: colors.subtext, fontSize: "12px" }}>
                System will mark employee status automatically based on above rules
              </div>
            </div>
          </div>

        </div>
      )}
    </div>
  );
};

export default WorkingHoursRules;