import React, { useState, useRef } from "react";

// ── Inline NumberInputField (matches − 60 + min style) ───────────────────────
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

  const btnStyle = (hovered, canAct) => ({
    display: "flex", alignItems: "center", justifyContent: "center",
    width: "38px", height: "42px",
    background: hovered && canAct ? colors.rowBg : "transparent",
    border: "none",
    color: hovered && canAct ? colors.text : colors.subtext,
    fontSize: "18px", fontWeight: "300",
    cursor: canAct ? "pointer" : "not-allowed",
    outline: "none", padding: 0,
    transition: "background 0.15s, color 0.15s", flexShrink: 0,
  });

  return (
    <div style={{
      display: "inline-flex", alignItems: "center",
      backgroundColor: colors.inputBg,
      border: `1px solid ${colors.inputBorder}`,
      borderRadius: "8px", overflow: "hidden",
      height: "42px", userSelect: "none",
      opacity: disabled ? 0.45 : 1, flexShrink: 0,
    }}>
      <button type="button" style={btnStyle(hoverMinus, canDec)}
        onClick={decrement} disabled={!canDec}
        onMouseEnter={() => setHoverMinus(true)} onMouseLeave={() => setHoverMinus(false)}>−</button>

      <div style={{ width: "1px", height: "22px", backgroundColor: colors.inputBorder, flexShrink: 0 }} />

      <input type="number" value={value === "" ? "" : value}
        min={min} max={max} step={step} disabled={disabled} onChange={handleInput}
        style={{
          width: "46px", height: "42px", background: "transparent", border: "none",
          outline: "none", color: colors.text, fontSize: "14px", fontWeight: "600",
          textAlign: "center", padding: 0, fontFamily: "inherit",
          MozAppearance: "textfield", WebkitAppearance: "none",
        }}
      />

      <div style={{ width: "1px", height: "22px", backgroundColor: colors.inputBorder, flexShrink: 0 }} />

      <button type="button" style={btnStyle(hoverPlus, canInc)}
        onClick={increment} disabled={!canInc}
        onMouseEnter={() => setHoverPlus(true)} onMouseLeave={() => setHoverPlus(false)}>+</button>

      {label && (
        <span style={{
          paddingLeft: "6px", paddingRight: "12px",
          color: colors.subtext, fontSize: "13px", fontWeight: "500", whiteSpace: "nowrap",
        }}>{label}</span>
      )}
    </div>
  );
};

// ── Reset cycle → human-readable label map ────────────────────────────────────
const CYCLE_LABELS = {
  monthly:     "per month",
  weekly:      "per week",
  quarterly:   "per quarter",
  "half-yearly": "per half year",
  yearly:      "per year",
};

// ── Main Component ────────────────────────────────────────────────────────────
const LateComingEarlyLeavingRules = ({ theme = "dark", shiftType = "fixed" }) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const isDark = theme === "dark";

  const [rules, setRules] = useState({
    lateGraceTime:    0,
    lateInstances:    0,
    latePenalty:      "halfday",
    lateAmount:       0,
    lateCurrency:     "INR",
    lateConvertLeave: false,
    lateWarningOnly:  false,

    earlyGraceTime:    0,
    earlyInstances:    0,
    earlyPenalty:      "halfday",
    earlyAmount:       0,
    earlyCurrency:     "INR",
    earlyConvertLeave: false,
    earlyWarningOnly:  false,

    commonResetCycle: "monthly",
  });

  const set = (key, val) => setRules((prev) => ({ ...prev, [key]: val }));

  // Dynamic label from reset cycle
  const cycleLabel = CYCLE_LABELS[rules.commonResetCycle] || "per month";

  const colors = {
    cardBg:      isDark ? "#13132b" : "#ffffff",
    sectionBg:   isDark ? "#1a1a35" : "#f9f7fc",
    rowBg:       isDark ? "#1e1e3a" : "#f0ecf8",
    border:      isDark ? "rgba(120,100,200,0.2)" : "rgba(74,42,130,0.15)",
    text:        isDark ? "#e8e4ff" : "#1a0f2e",
    subtext:     isDark ? "rgba(200,190,255,0.6)" : "rgba(74,42,130,0.6)",
    accent:      "#6c5ce7",
    accentLight: isDark ? "rgba(108,92,231,0.3)" : "rgba(108,92,231,0.1)",
    inputBg:     isDark ? "#0f0f22" : "#ffffff",
    inputBorder: isDark ? "rgba(108,92,231,0.3)" : "rgba(108,92,231,0.25)",
  };

  const inputStyle = {
    backgroundColor: colors.inputBg, color: colors.text,
    border: `1px solid ${colors.inputBorder}`, borderRadius: "8px",
    padding: "10px 14px", fontSize: "13px", outline: "none",
    width: "100%", height: "42px", boxSizing: "border-box",
    fontFamily: "inherit", cursor: "text",
  };

  const rowStyle = (isChecked) => ({
    display: "flex", alignItems: "center", justifyContent: "space-between",
    padding: "12px 16px", borderRadius: "8px",
    backgroundColor: isChecked ? colors.accentLight : colors.rowBg,
    border: `1px solid ${isChecked ? colors.accent : colors.border}`,
    marginBottom: "8px", cursor: "pointer", transition: "all 0.2s ease",
  });

  // ── Sub-components ──────────────────────────────────────────────────────────
  const CustomCheckbox = ({ checked, onChange }) => (
    <div onClick={onChange} style={{
      width: "18px", height: "18px", borderRadius: "4px",
      border: `2px solid ${checked ? colors.accent : colors.inputBorder}`,
      backgroundColor: checked ? colors.accent : "transparent",
      display: "flex", alignItems: "center", justifyContent: "center",
      cursor: "pointer", flexShrink: 0, transition: "all 0.2s",
    }}>
      {checked && (
        <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
          <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </div>
  );

  // ── Policy Section ──────────────────────────────────────────────────────────
  const PolicySection = ({ prefix, title, icon }) => {
    const penaltyKey  = `${prefix}Penalty`;
    const amountKey   = `${prefix}Amount`;
    const currencyKey = `${prefix}Currency`;
    const graceKey    = `${prefix}GraceTime`;
    const instancesKey= `${prefix}Instances`;
    const convertKey  = `${prefix}ConvertLeave`;
    const warningKey  = `${prefix}WarningOnly`;

    const isSalarySelected = rules[penaltyKey] === "salary";

    const penaltyOptions = [
      { value: "halfday", label: "Deduct Half Day",      showWarn: true  },
      { value: "fullday", label: "Deduct 1 Day Salary",  showWarn: true  },
      { value: "salary",  label: prefix === "late"
          ? "Salary deduction per late"
          : "Salary deduction per early exit",            showWarn: false },
    ];

    return (
      <div style={{ flex: 1, minWidth: "280px" }}>
        {/* Section Header */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "20px" }}>
          <div style={{
            width: "28px", height: "28px", borderRadius: "6px",
            backgroundColor: colors.accentLight,
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px",
          }}>
            {icon}
          </div>
          <h4 style={{ color: colors.text, fontSize: "15px", fontWeight: "700", margin: 0 }}>
            {title}
          </h4>
        </div>

        {/* Grace Time */}
        <div style={{ marginBottom: "16px" }}>
          <label style={{ color: colors.subtext, fontSize: "12px", display: "block", marginBottom: "8px", fontWeight: "500" }}>
            {prefix === "late" ? "Grace Time Allowed" : "Early Leave Grace Time"}
          </label>
          <NumberInputField
            value={rules[graceKey]}
            onChange={(v) => set(graceKey, v)}
            label="min"
            min={0} max={120}
            colors={colors}
          />
        </div>

        {/* Instances — label updates with reset cycle */}
        <div style={{ marginBottom: "20px" }}>
          <label style={{ color: colors.subtext, fontSize: "12px", display: "block", marginBottom: "8px", fontWeight: "500" }}>
            {prefix === "late"
              ? `Allow late instances ${cycleLabel}`
              : `Allow early exits ${cycleLabel}`}
          </label>
          <NumberInputField
            value={rules[instancesKey]}
            onChange={(v) => set(instancesKey, v)}
            label="times"
            min={0} max={99}
            colors={colors}
          />
        </div>

        {/* Penalty Label */}
        <label style={{ color: colors.subtext, fontSize: "12px", display: "block", marginBottom: "10px", fontWeight: "500" }}>
          After exceeding limit, apply penalty:
        </label>

        {/* Penalty Radio Rows */}
        {penaltyOptions.map((opt) => (
          <div key={opt.value} style={rowStyle(rules[penaltyKey] === opt.value)}
            onClick={() => set(penaltyKey, opt.value)}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <CustomCheckbox
                checked={rules[penaltyKey] === opt.value}
                onChange={() => set(penaltyKey, opt.value)}
              />
              <span style={{ color: colors.text, fontSize: "13px", fontWeight: "500" }}>{opt.label}</span>
            </div>
            {opt.showWarn && <span style={{ fontSize: "16px" }}>⚠️</span>}
          </div>
        ))}

        {/* Amount + Currency */}
        <div style={{ display: "flex", gap: "8px", marginBottom: "8px", marginTop: "4px", alignItems: "center" }}>
          <NumberInputField
            value={rules[amountKey]}
            onChange={(v) => set(amountKey, v)}
            label=""
            min={0} max={99999} step={100}
            disabled={!isSalarySelected}
            colors={colors}
          />
          <select
            name={currencyKey}
            value={rules[currencyKey]}
            onChange={(e) => set(currencyKey, e.target.value)}
            disabled={!isSalarySelected}
            style={{
              ...inputStyle,
              width: "75px", flexShrink: 0,
              opacity: isSalarySelected ? 1 : 0.45,
              cursor: isSalarySelected ? "pointer" : "not-allowed",
            }}
          >
            <option value="INR">₹ INR</option>
            <option value="USD">$ USD</option>
            <option value="EUR">€ EUR</option>
          </select>
        </div>

        {/* Convert to Leave */}
        <div style={rowStyle(rules[convertKey])}
          onClick={() => set(convertKey, !rules[convertKey])}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <CustomCheckbox checked={rules[convertKey]} onChange={() => set(convertKey, !rules[convertKey])} />
            <span style={{ color: colors.text, fontSize: "13px", fontWeight: "500" }}>Convert to Leave</span>
          </div>
        </div>

        {/* Warning Only */}
        <div style={rowStyle(rules[warningKey])}
          onClick={() => set(warningKey, !rules[warningKey])}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <CustomCheckbox checked={rules[warningKey]} onChange={() => set(warningKey, !rules[warningKey])} />
            <span style={{ color: colors.text, fontSize: "13px", fontWeight: "500" }}>Warning Only</span>
          </div>
        </div>
      </div>
    );
  };

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div style={{
      backgroundColor: colors.cardBg, borderRadius: "12px",
      overflow: "hidden", border: `1px solid ${colors.border}`,
      fontFamily: "'Segoe UI', system-ui, sans-serif",
    }}>
      {/* Header */}
      <div onClick={() => setIsExpanded(!isExpanded)} style={{
        padding: "18px 24px", backgroundColor: colors.sectionBg,
        cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between",
        borderBottom: isExpanded ? `1px solid ${colors.border}` : "none",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <div style={{
            width: "36px", height: "36px", borderRadius: "10px",
            backgroundColor: colors.accent,
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px",
          }}>🕐</div>
          <div>
            <div style={{ fontSize: "16px", fontWeight: "700", color: colors.text }}>
              Late Coming &amp; Early Leaving Rules
            </div>
            <div style={{ fontSize: "12px", color: colors.subtext, marginTop: "2px" }}>
              Configure penalty and threshold settings
            </div>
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
          }}>∨</div>
        </div>
      </div>

      {/* Content */}
      {isExpanded && (
        <div style={{ padding: "24px" }}>

          {/* ── Reset Cycle — moved to TOP so label updates are immediately visible ── */}
          <div style={{
            padding: "20px 24px",
            backgroundColor: colors.sectionBg,
            borderRadius: "12px",
            border: `1px solid ${colors.accent}`,
            marginBottom: "28px",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "16px" }}>
              <div style={{
                width: "32px", height: "32px", borderRadius: "8px",
                backgroundColor: colors.accent,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "16px", color: "#fff",
              }}>🔄</div>
              <div>
                <h4 style={{ color: colors.text, fontSize: "15px", fontWeight: "700", margin: 0 }}>
                  Common Reset Cycle
                </h4>
                <p style={{ color: colors.subtext, fontSize: "12px", margin: "3px 0 0 0" }}>
                  Changing this updates the instance limit labels below
                </p>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
              {[
                { value: "weekly",       label: "Weekly"     },
                { value: "monthly",      label: "Monthly"    },
                { value: "quarterly",    label: "Quarterly"  },
                { value: "half-yearly",  label: "Half Yearly"},
                { value: "yearly",       label: "Yearly"     },
              ].map((opt) => {
                const active = rules.commonResetCycle === opt.value;
                return (
                  <div key={opt.value}
                    onClick={() => set("commonResetCycle", opt.value)}
                    style={{
                      padding: "8px 18px", borderRadius: "20px",
                      border: `1px solid ${active ? colors.accent : colors.border}`,
                      backgroundColor: active ? colors.accent : "transparent",
                      color: active ? "#fff" : colors.subtext,
                      fontSize: "13px", fontWeight: active ? "600" : "400",
                      cursor: "pointer", transition: "all 0.2s",
                      userSelect: "none",
                    }}
                  >
                    {opt.label}
                  </div>
                );
              })}
            </div>

            {/* Live preview banner */}
            <div style={{
              marginTop: "12px", padding: "8px 14px",
              backgroundColor: colors.accentLight,
              borderRadius: "8px", border: `1px solid ${colors.inputBorder}`,
              display: "flex", alignItems: "center", gap: "8px",
            }}>
              <span style={{ fontSize: "13px" }}>ⓘ</span>
              <span style={{ color: colors.subtext, fontSize: "12px" }}>
                Instance limits will count <strong style={{ color: colors.text }}>
                  {CYCLE_LABELS[rules.commonResetCycle]}
                </strong> and reset automatically
              </span>
            </div>
          </div>

          {/* ── Two Policy Sections ── */}
          <div style={{ display: "flex", gap: "32px", flexWrap: "wrap" }}>
            <PolicySection prefix="late"  title="Late Coming Policy"  icon="🕐" />
            <div style={{ width: "1px", backgroundColor: colors.border, flexShrink: 0 }} />
            <PolicySection prefix="early" title="Early Leaving Policy" icon="🚪" />
          </div>

        </div>
      )}
    </div>
  );
};

export default LateComingEarlyLeavingRules;