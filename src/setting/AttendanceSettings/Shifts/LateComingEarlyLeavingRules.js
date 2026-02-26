import React, { useState } from "react";

const LateComingEarlyLeavingRules = ({ theme = "dark", shiftType = "fixed" }) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const isDark = theme === "dark";

  const [rules, setRules] = useState({
    // Late Coming
    lateGraceTime: "",
    lateInstances: "",
    latePenalty: "halfday",
    lateAmount: "",
    lateCurrency: "INR",
    lateConvertLeave: false,
    lateWarningOnly: false,
    lateResetCycle: "monthly",

    // Early Leaving
    earlyGraceTime: "",
    earlyInstances: "",
    earlyPenalty: "halfday",
    earlyAmount: "",
    earlyCurrency: "INR",
    earlyConvertLeave: false,
    earlyWarningOnly: false,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setRules((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handlePenaltyChange = (section, value) => {
    setRules((prev) => ({
      ...prev,
      [`${section}Penalty`]: value,
    }));
  };

  const colors = {
    bg: isDark ? "#0d0d1a" : "#f4f0f8",
    cardBg: isDark ? "#13132b" : "#ffffff",
    sectionBg: isDark ? "#1a1a35" : "#f9f7fc",
    rowBg: isDark ? "#1e1e3a" : "#f0ecf8",
    rowHover: isDark ? "#252545" : "#e8e2f4",
    border: isDark ? "rgba(120, 100, 200, 0.2)" : "rgba(74, 42, 130, 0.15)",
    text: isDark ? "#e8e4ff" : "#1a0f2e",
    subtext: isDark ? "rgba(200, 190, 255, 0.6)" : "rgba(74, 42, 130, 0.6)",
    accent: "#6c5ce7",
    accentLight: isDark ? "rgba(108, 92, 231, 0.3)" : "rgba(108, 92, 231, 0.1)",
    inputBg: isDark ? "#0f0f22" : "#ffffff",
    inputBorder: isDark ? "rgba(108, 92, 231, 0.3)" : "rgba(108, 92, 231, 0.25)",
    warning: "#f39c12",
    checkboxActive: "#6c5ce7",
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
  };

  const rowStyle = (isChecked) => ({
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "12px 16px",
    borderRadius: "8px",
    backgroundColor: isChecked ? colors.accentLight : colors.rowBg,
    border: `1px solid ${isChecked ? colors.accent : colors.border}`,
    marginBottom: "8px",
    cursor: "pointer",
    transition: "all 0.2s ease",
  });

  const CustomCheckbox = ({ checked, onChange, id }) => (
    <div
      onClick={onChange}
      style={{
        width: "18px",
        height: "18px",
        borderRadius: "4px",
        border: `2px solid ${checked ? colors.accent : colors.inputBorder}`,
        backgroundColor: checked ? colors.accent : "transparent",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        flexShrink: 0,
        transition: "all 0.2s",
      }}
    >
      {checked && (
        <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
          <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </div>
  );

  const PolicySection = ({ prefix, title, icon }) => {
    const penaltyKey = `${prefix}Penalty`;
    const amountKey = `${prefix}Amount`;
    const currencyKey = `${prefix}Currency`;
    const graceKey = `${prefix}GraceTime`;
    const instancesKey = `${prefix}Instances`;
    const convertKey = `${prefix}ConvertLeave`;
    const warningKey = `${prefix}WarningOnly`;

    const penaltyOptions = [
      { value: "halfday", label: "Deduct Half Day" },
      { value: "fullday", label: "Deduct 1 Day Salary" },
      { value: "salary", label: prefix === "late" ? "Salary deduction per late" : "Salary deduction per early exit" },
    ];

    return (
      <div style={{ flex: 1, minWidth: "280px" }}>
        {/* Section Header */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "20px" }}>
          <div style={{
            width: "28px",
            height: "28px",
            borderRadius: "6px",
            backgroundColor: colors.accentLight,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "14px",
          }}>
            {icon}
          </div>
          <h4 style={{
            color: colors.text,
            fontSize: "15px",
            fontWeight: "700",
            margin: 0,
            letterSpacing: "0.01em",
          }}>
            {title}
          </h4>
        </div>

        {/* Grace Time */}
        <div style={{ marginBottom: "16px" }}>
          <label style={{ color: colors.subtext, fontSize: "12px", display: "block", marginBottom: "6px", fontWeight: "500" }}>
            {prefix === "late" ? "Grace Time Allowed" : "Early Leave Grace Time"}
          </label>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <input
              type="number"
              name={graceKey}
              value={rules[graceKey]}
              onChange={handleChange}
              placeholder="Minutes"
              style={{ ...inputStyle }}
            />
            <span style={{ color: colors.subtext, fontSize: "13px", whiteSpace: "nowrap" }}>minutes</span>
          </div>
        </div>

        {/* Instances */}
        <div style={{ marginBottom: "20px" }}>
          <label style={{ color: colors.subtext, fontSize: "12px", display: "block", marginBottom: "6px", fontWeight: "500" }}>
            {prefix === "late" ? "Allow late instances per month" : "Allow early exits per month"}
          </label>
          <input
            type="number"
            name={instancesKey}
            value={rules[instancesKey]}
            onChange={handleChange}
            placeholder={prefix === "late" ? "e.g., 3" : "e.g., 2"}
            style={{ ...inputStyle }}
          />
        </div>

        {/* Penalty Label */}
        <label style={{ color: colors.subtext, fontSize: "12px", display: "block", marginBottom: "10px", fontWeight: "500" }}>
          After exceeding limit, apply penalty:
        </label>

        {/* Penalty Radio Rows */}
        {penaltyOptions.map((opt) => (
          <div
            key={opt.value}
            style={rowStyle(rules[penaltyKey] === opt.value)}
            onClick={() => handlePenaltyChange(prefix, opt.value)}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <CustomCheckbox
                checked={rules[penaltyKey] === opt.value}
                onChange={() => handlePenaltyChange(prefix, opt.value)}
              />
              <span style={{ color: colors.text, fontSize: "13px", fontWeight: "500" }}>{opt.label}</span>
            </div>
            {(opt.value !== "salary") && (
              <span style={{ fontSize: "16px" }}>⚠️</span>
            )}
          </div>
        ))}

        {/* Amount + Currency - shown below salary row */}
        <div style={{ display: "flex", gap: "8px", marginBottom: "8px", marginTop: "2px" }}>
          <input
            type="number"
            name={amountKey}
            value={rules[amountKey]}
            onChange={handleChange}
            placeholder="Amount"
            disabled={rules[penaltyKey] !== "salary"}
            style={{
              ...inputStyle,
              opacity: rules[penaltyKey] !== "salary" ? 0.5 : 1,
              flex: 1,
            }}
          />
          <select
            name={currencyKey}
            value={rules[currencyKey]}
            onChange={handleChange}
            disabled={rules[penaltyKey] !== "salary"}
            style={{
              ...inputStyle,
              width: "80px",
              opacity: rules[penaltyKey] !== "salary" ? 0.5 : 1,
              cursor: "pointer",
              flexShrink: 0,
            }}
          >
            <option value="INR">₹</option>
            <option value="USD">$</option>
            <option value="EUR">€</option>
          </select>
        </div>

        {/* Convert to Leave */}
        <div
          style={rowStyle(rules[convertKey])}
          onClick={() => setRules((prev) => ({ ...prev, [convertKey]: !prev[convertKey] }))}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <CustomCheckbox
              checked={rules[convertKey]}
              onChange={() => setRules((prev) => ({ ...prev, [convertKey]: !prev[convertKey] }))}
            />
            <span style={{ color: colors.text, fontSize: "13px", fontWeight: "500" }}>Convert to Leave</span>
          </div>
        </div>

        {/* Warning Only */}
        <div
          style={rowStyle(rules[warningKey])}
          onClick={() => setRules((prev) => ({ ...prev, [warningKey]: !prev[warningKey] }))}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <CustomCheckbox
              checked={rules[warningKey]}
              onChange={() => setRules((prev) => ({ ...prev, [warningKey]: !prev[warningKey] }))}
            />
            <span style={{ color: colors.text, fontSize: "13px", fontWeight: "500" }}>Warning Only</span>
          </div>
        </div>

        {/* Reset Cycle - only for late coming */}
        {prefix === "late" && (
          <div style={{ marginTop: "16px" }}>
            <label style={{ color: colors.subtext, fontSize: "12px", display: "block", marginBottom: "6px", fontWeight: "500" }}>
              Reset cycle
            </label>
            <select
              name="lateResetCycle"
              value={rules.lateResetCycle}
              onChange={handleChange}
              style={{ ...inputStyle, cursor: "pointer" }}
            >
              <option value="monthly">Monthly</option>
              <option value="quarterly">Quarterly</option>
              <option value="yearly">Yearly</option>
            </select>
          </div>
        )}
      </div>
    );
  };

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
            width: "36px",
            height: "36px",
            borderRadius: "10px",
            backgroundColor: colors.accent,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "18px",
          }}>
            🕐
          </div>
          <div>
            <div style={{ fontSize: "16px", fontWeight: "700", color: colors.text, letterSpacing: "0.01em" }}>
              Late Coming & Early Leaving Rules
            </div>
            <div style={{ fontSize: "12px", color: colors.subtext, marginTop: "2px" }}>
              Configure penalty and threshold settings
            </div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <div style={{
            width: "28px",
            height: "28px",
            borderRadius: "6px",
            border: `1px solid ${colors.border}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <rect x="1" y="1" width="4" height="4" rx="1" fill={colors.subtext} />
              <rect x="7" y="1" width="4" height="4" rx="1" fill={colors.subtext} />
              <rect x="1" y="7" width="4" height="4" rx="1" fill={colors.subtext} />
              <rect x="7" y="7" width="4" height="4" rx="1" fill={colors.subtext} />
            </svg>
          </div>
          <div style={{
            width: "28px",
            height: "28px",
            borderRadius: "6px",
            border: `1px solid ${colors.border}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: colors.subtext,
            fontSize: "14px",
            transition: "transform 0.2s",
            transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)",
          }}>
            ∨
          </div>
        </div>
      </div>

      {/* Content */}
      {isExpanded && (
        <div style={{ padding: "24px" }}>
          <div style={{ display: "flex", gap: "32px", flexWrap: "wrap" }}>
            <PolicySection prefix="late" title="Late Coming Policy" icon="🕐" />
            <div style={{ width: "1px", backgroundColor: colors.border, flexShrink: 0 }} />
            <PolicySection prefix="early" title="Early Leaving Policy" icon="🚪" />
          </div>
        </div>
      )}
    </div>
  );
};

export default LateComingEarlyLeavingRules;