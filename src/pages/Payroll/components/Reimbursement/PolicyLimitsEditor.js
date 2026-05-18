import { useState } from "react";

const C = {
  bg: "var(--pay-bg)",
  surface: "var(--pay-surface)",
  surfaceSecondary: "var(--pay-surface-2)",
  border: "var(--pay-border)",
  text: "var(--pay-text)",
  muted: "var(--pay-text-muted)",
  purple: "#8660F8",
};

const card = {
  background: C.surface,
  border: `1px solid ${C.border}`,
  borderRadius: 14,
  padding: 24,
};

const input = {
  width: "100%",
  background: C.surfaceSecondary,
  border: `1px solid ${C.border}`,
  borderRadius: 14,
  padding: "12px 16px",
  fontSize: 15,
  color: C.text,
  outline: "none",
  boxSizing: "border-box",
};

const POLICY_GROUPS = [
  { icon: "fa-users", label: "All Employees", count: "148", active: false },
  { icon: "fa-user-tie", label: "Executives", count: "12", active: false },
  { icon: "fa-code", label: "Engineers", count: "85", active: true },
  { icon: "fa-star", label: "Senior Engineers", count: "28", active: false },
  { icon: "fa-user-gear", label: "Managers", count: "18", active: false },
  { icon: "fa-crown", label: "Senior Managers", count: "5", active: false },
  { icon: "fa-sliders", label: "Custom Policies", count: "7", active: false },
  { icon: "fa-building", label: "Branch Specific", count: "3", active: false },
  { icon: "fa-ban", label: "Inactive Rules", count: "2", active: false, muted: true },
];

const HISTORY_ROWS = [
  { date: "Apr 16, 2026", action: "Updated Travel cap ₹2,000 → ₹2,500", user: "Admin User" },
  { date: "Apr 02, 2026", action: "Added Fuel category", user: "Finance Team" },
  { date: "Mar 28, 2026", action: "Created policy", user: "HR Admin" },
  { date: "Mar 15, 2026", action: "Updated monthly cap ₹4,000 → ₹5,000", user: "Admin User" },
  { date: "Mar 01, 2026", action: "Enabled duplicate detection", user: "Finance Team" },
];

function ToggleRow({ checked, onChange, label, sub }) {
  return (
    <label style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} style={{ width: 20, height: 20, accentColor: C.purple }} />
      <div>
        <p style={{ fontSize: 15, fontWeight: 500, color: C.text, margin: "0 0 4px" }}>{label}</p>
        <p style={{ fontSize: 13, color: C.muted, margin: 0 }}>{sub}</p>
      </div>
    </label>
  );
}

function PillToggle({ on, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!on)}
      style={{
        width: 56,
        height: 28,
        borderRadius: 14,
        border: `1px solid ${on ? C.purple : C.border}`,
        background: on ? C.purple : C.surfaceSecondary,
        cursor: "pointer",
        position: "relative",
        padding: 0,
        flexShrink: 0,
      }}
      aria-pressed={on}
    >
      <span
        style={{
          position: "absolute",
          top: 3,
          left: on ? 30 : 3,
          width: 20,
          height: 20,
          borderRadius: "50%",
          background: "#fff",
          transition: "left 0.2s",
        }}
      />
    </button>
  );
}

function CategoryCard({ title, icon, iconColor, iconBg, monthly, onMonthly, enabled, onEnabled, perDay, maxClaims }) {
  return (
    <div style={{ ...card, padding: 20, background: C.surfaceSecondary }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 8,
              background: iconBg,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <i className={`fa-solid ${icon}`} style={{ color: iconColor, fontSize: 18 }} />
          </div>
          <h4 style={{ fontSize: 17, fontWeight: 700, color: C.text, margin: 0 }}>{title}</h4>
        </div>
        <PillToggle on={enabled} onChange={onEnabled} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div>
          <label style={{ fontSize: 11, color: C.muted, textTransform: "uppercase", letterSpacing: "0.05em", display: "block", marginBottom: 4 }}>Monthly limit</label>
          <div style={{ position: "relative" }}>
            <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: C.text, fontSize: 15 }}>₹</span>
            <input value={monthly} onChange={(e) => onMonthly(e.target.value)} style={{ ...input, borderRadius: 8, paddingLeft: 28, paddingTop: 10, paddingBottom: 10 }} />
          </div>
        </div>
        <div>
          <label style={{ fontSize: 11, color: C.muted, textTransform: "uppercase", letterSpacing: "0.05em", display: "block", marginBottom: 4 }}>Per day cap (optional)</label>
          <input defaultValue={perDay} placeholder="No limit" style={{ ...input, borderRadius: 8 }} />
        </div>
        <div>
          <label style={{ fontSize: 11, color: C.muted, textTransform: "uppercase", letterSpacing: "0.05em", display: "block", marginBottom: 4 }}>Max claims/month</label>
          <input defaultValue={maxClaims} placeholder="Unlimited" style={{ ...input, borderRadius: 8 }} />
        </div>
      </div>
    </div>
  );
}

/**
 * Full policy limits editor — ported from Web_Reimbursement_01/3-Policy Limits.html (main content).
 * Shown when user clicks "+ Add Policy" on Policy Limits Dashboard.
 */
const PolicyLimitsEditor = ({ onBack }) => {
  const [policyName, setPolicyName] = useState("Engineer Standard Policy");
  const [policyActive, setPolicyActive] = useState(true);
  const [monthlyCap, setMonthlyCap] = useState("5,000");
  const [carryForward, setCarryForward] = useState(false);
  const [splitMonths, setSplitMonths] = useState(true);
  const [travelOn, setTravelOn] = useState(true);
  const [foodOn, setFoodOn] = useState(true);
  const [fuelOn, setFuelOn] = useState(true);
  const [otherOn, setOtherOn] = useState(true);
  const [travelAmt, setTravelAmt] = useState("2,500");
  const [foodAmt, setFoodAmt] = useState("1,500");
  const [fuelAmt, setFuelAmt] = useState("3,000");
  const [otherAmt, setOtherAmt] = useState("1,000");

  const btnOutline = {
    background: C.surface,
    border: `1px solid ${C.border}`,
    borderRadius: 14,
    padding: "12px 20px",
    color: C.text,
    fontSize: 15,
    fontWeight: 600,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
  };

  const btnPrimary = {
    ...btnOutline,
    background: C.purple,
    border: "none",
    color: "#fff",
    boxShadow: "0 0 20px rgba(134,96,248,0.15)",
  };

  return (
    <div style={{ background: C.bg, minHeight: "100%", fontFamily: "'Outfit', sans-serif", color: C.text, padding: "24px 32px 40px" }}>
        <section
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 24,
            marginBottom: 32,
            paddingBottom: 24,
            borderBottom: `1px solid ${C.border}`,
          }}
        >
          <div style={{ display: "flex", alignItems: "flex-start", gap: 16 }}>
            <button type="button" onClick={onBack} style={{ ...btnOutline, padding: "10px 14px" }} title="Back to policy list">
              <i className="fa-solid fa-arrow-left" style={{ fontSize: 12 }} />
            </button>
            <div>
              <h1 style={{ fontSize: 28, fontWeight: 700, margin: "0 0 8px", lineHeight: 1.2 }}>Reimbursement Policy Limits</h1>
              <p style={{ fontSize: 15, color: C.muted, margin: 0 }}>Manage monthly caps, category limits, designation rules and exceptions.</p>
            </div>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            <button type="button" style={btnOutline}>
              <i className="fa-solid fa-plus" /> New Policy
            </button>
            <button type="button" style={btnOutline}>
              <i className="fa-solid fa-file-import" /> Import Rules
            </button>
            <button type="button" style={btnPrimary}>
              <i className="fa-solid fa-save" /> Save Changes
            </button>
          </div>
        </section>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(12, 1fr)",
            gap: 24,
          }}
        >
          {/* Left column */}
          <div style={{ gridColumn: "span 3", display: "flex", flexDirection: "column", gap: 24 }}>
            <div style={{ position: "relative" }}>
              <i className="fa-solid fa-search" style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: C.muted, fontSize: 14 }} />
              <input type="search" placeholder="Search policies..." style={{ ...input, paddingLeft: 44 }} />
            </div>
            <div style={card}>
              <h3 style={{ fontSize: 13, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.08em", margin: "0 0 16px" }}>Policy groups</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {POLICY_GROUPS.map((g, i) => (
                  <button
                    key={i}
                    type="button"
                    style={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "12px 16px",
                      borderRadius: 8,
                      border: g.active ? `1px solid rgba(134,96,248,0.3)` : `1px solid transparent`,
                      background: g.active ? "rgba(134,96,248,0.1)" : C.surfaceSecondary,
                      color: g.muted ? C.muted : C.text,
                      cursor: "pointer",
                      textAlign: "left",
                    }}
                  >
                    <span style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <i className={`fa-solid ${g.icon}`} style={{ fontSize: 14, color: g.active ? C.purple : C.muted }} />
                      <span style={{ fontSize: 15, fontWeight: 500 }}>{g.label}</span>
                    </span>
                    <span style={{ fontSize: 13, color: g.active ? C.purple : C.muted, fontWeight: g.active ? 600 : 400 }}>{g.count}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Center column */}
          <div style={{ gridColumn: "span 6", display: "flex", flexDirection: "column", gap: 24 }}>
            <div style={card}>
              <h3 style={{ fontSize: 18, fontWeight: 700, margin: "0 0 24px", display: "flex", alignItems: "center", gap: 12 }}>
                <i className="fa-solid fa-info-circle" style={{ color: C.purple }} />
                Policy information
              </h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
                <div>
                  <label style={{ fontSize: 13, color: C.muted, display: "block", marginBottom: 8 }}>Policy name</label>
                  <input value={policyName} onChange={(e) => setPolicyName(e.target.value)} style={input} />
                </div>
                <div>
                  <label style={{ fontSize: 13, color: C.muted, display: "block", marginBottom: 8 }}>Applies to</label>
                  <select style={input}>
                    <option>Designation = Engineer</option>
                    <option>Designation = Manager</option>
                    <option>Department = Engineering</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 13, color: C.muted, display: "block", marginBottom: 8 }}>Branch</label>
                  <select style={input}>
                    <option>All Branches</option>
                    <option>Bangalore</option>
                    <option>Mumbai</option>
                    <option>Delhi</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 13, color: C.muted, display: "block", marginBottom: 8 }}>Effective from</label>
                  <input type="date" defaultValue="2026-04-01" style={input} />
                </div>
              </div>
              <div style={{ marginTop: 20, paddingTop: 20, borderTop: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div>
                  <p style={{ fontSize: 15, fontWeight: 600, margin: "0 0 4px" }}>Policy status</p>
                  <p style={{ fontSize: 13, color: C.muted, margin: 0 }}>Toggle to activate or deactivate this policy</p>
                </div>
                <PillToggle on={policyActive} onChange={setPolicyActive} />
              </div>
            </div>

            <div style={card}>
              <h3 style={{ fontSize: 18, fontWeight: 700, margin: "0 0 24px", display: "flex", alignItems: "center", gap: 12 }}>
                <i className="fa-solid fa-calendar-days" style={{ color: C.purple }} />
                Overall monthly employee cap
              </h3>
              <div style={{ marginBottom: 20 }}>
                <label style={{ fontSize: 13, color: C.muted, display: "block", marginBottom: 8 }}>Monthly limit</label>
                <div style={{ position: "relative" }}>
                  <span style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", fontWeight: 600 }}>₹</span>
                  <input value={monthlyCap} onChange={(e) => setMonthlyCap(e.target.value)} style={{ ...input, borderColor: C.purple, paddingLeft: 32, paddingRight: 100 }} />
                  <span style={{ position: "absolute", right: 16, top: "50%", transform: "translateY(-50%)", fontSize: 13, color: C.muted }}>per month</span>
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <ToggleRow checked={carryForward} onChange={setCarryForward} label="Carry forward unused balance" sub="Allow unused amount to roll over to next month" />
                <ToggleRow checked={splitMonths} onChange={setSplitMonths} label="Claim split across months" sub="Allow claims to be submitted across month boundaries" />
              </div>
            </div>

            <div style={card}>
              <h3 style={{ fontSize: 18, fontWeight: 700, margin: "0 0 24px", display: "flex", alignItems: "center", gap: 12 }}>
                <i className="fa-solid fa-layer-group" style={{ color: C.purple }} />
                Category limits
              </h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
                <CategoryCard
                  title="Travel"
                  icon="fa-plane"
                  iconColor="#3b82f6"
                  iconBg="rgba(59,130,246,0.1)"
                  monthly={travelAmt}
                  onMonthly={setTravelAmt}
                  enabled={travelOn}
                  onEnabled={setTravelOn}
                  perDay=""
                  maxClaims=""
                />
                <CategoryCard
                  title="Food"
                  icon="fa-utensils"
                  iconColor="#22c55e"
                  iconBg="rgba(34,197,94,0.1)"
                  monthly={foodAmt}
                  onMonthly={setFoodAmt}
                  enabled={foodOn}
                  onEnabled={setFoodOn}
                  perDay=""
                  maxClaims=""
                />
                <CategoryCard
                  title="Fuel"
                  icon="fa-gas-pump"
                  iconColor="#f59e0b"
                  iconBg="rgba(245,158,11,0.1)"
                  monthly={fuelAmt}
                  onMonthly={setFuelAmt}
                  enabled={fuelOn}
                  onEnabled={setFuelOn}
                  perDay=""
                  maxClaims=""
                />
                <CategoryCard
                  title="Other"
                  icon="fa-ellipsis"
                  iconColor="#a855f7"
                  iconBg="rgba(168,85,247,0.1)"
                  monthly={otherAmt}
                  onMonthly={setOtherAmt}
                  enabled={otherOn}
                  onEnabled={setOtherOn}
                  perDay=""
                  maxClaims=""
                />
              </div>
            </div>

            <div style={card}>
              <h3 style={{ fontSize: 18, fontWeight: 700, margin: "0 0 24px", display: "flex", alignItems: "center", gap: 12 }}>
                <i className="fa-solid fa-shield-halved" style={{ color: C.purple }} />
                Approval rules
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                <div>
                  <label style={{ fontSize: 13, color: C.muted, display: "block", marginBottom: 8 }}>Manager approval threshold</label>
                  <select style={input}>
                    <option>Required above ₹2,000</option>
                    <option>Required above ₹1,000</option>
                    <option>Required above ₹5,000</option>
                    <option>Always required</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 13, color: C.muted, display: "block", marginBottom: 8 }}>Finance approval threshold</label>
                  <select style={input}>
                    <option>Required above ₹5,000</option>
                    <option>Required above ₹3,000</option>
                    <option>Required above ₹10,000</option>
                    <option>Always required</option>
                  </select>
                </div>
                <div style={{ paddingTop: 16, borderTop: `1px solid ${C.border}`, display: "flex", flexDirection: "column", gap: 16 }}>
                  <ToggleRow checked onChange={() => {}} label="Receipt mandatory above ₹500" sub="Require attachment for claims exceeding threshold" />
                  <ToggleRow checked onChange={() => {}} label="GPS / Trip note mandatory for travel" sub="Require location or trip details for travel claims" />
                  <ToggleRow checked onChange={() => {}} label="Duplicate bill detection ON" sub="Auto-flag potential duplicate submissions" />
                </div>
              </div>
            </div>

            <div style={card}>
              <h3 style={{ fontSize: 18, fontWeight: 700, margin: "0 0 24px", display: "flex", alignItems: "center", gap: 12 }}>
                <i className="fa-solid fa-triangle-exclamation" style={{ color: C.purple }} />
                Exception rules
              </h3>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 20 }}>
                {[
                  { t: "Night Shift Meal Allowance", c: C.purple },
                  { t: "Client Visit Override", c: "#3b82f6" },
                  { t: "Emergency Fuel Override", c: "#f59e0b" },
                  { t: "Special Approval Only", c: "#ef4444" },
                ].map((x, i) => (
                  <span
                    key={i}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 8,
                      padding: "8px 16px",
                      borderRadius: 8,
                      fontSize: 15,
                      fontWeight: 500,
                      color: x.c,
                      background: `${x.c}14`,
                      border: `1px solid ${x.c}4d`,
                    }}
                  >
                    {x.t}
                    <button type="button" style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", padding: 0, opacity: 0.7 }}>
                      <i className="fa-solid fa-xmark" style={{ fontSize: 12 }} />
                    </button>
                  </span>
                ))}
              </div>
              <button type="button" style={{ ...btnOutline, width: "100%", justifyContent: "center" }}>
                <i className="fa-solid fa-plus" /> Add exception
              </button>
            </div>
          </div>

          {/* Right column */}
          <div style={{ gridColumn: "span 3", display: "flex", flexDirection: "column", gap: 24 }}>
            <div style={card}>
              <h3 style={{ fontSize: 15, fontWeight: 700, margin: "0 0 20px", display: "flex", alignItems: "center", gap: 8 }}>
                <i className="fa-solid fa-eye" style={{ color: C.purple }} />
                Policy preview
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div style={{ background: C.surfaceSecondary, borderRadius: 14, padding: 16, textAlign: "center" }}>
                  <p style={{ fontSize: 11, color: C.muted, textTransform: "uppercase", margin: "0 0 8px" }}>Employee type</p>
                  <p style={{ fontSize: 17, fontWeight: 700, margin: 0 }}>Engineer</p>
                </div>
                <div style={{ background: "rgba(134,96,248,0.1)", border: "1px solid rgba(134,96,248,0.3)", borderRadius: 14, padding: 16, textAlign: "center" }}>
                  <p style={{ fontSize: 11, color: C.muted, textTransform: "uppercase", margin: "0 0 8px" }}>Monthly max</p>
                  <p style={{ fontSize: 24, fontWeight: 700, color: C.purple, margin: 0 }}>₹{monthlyCap}</p>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  {[
                    ["Travel", travelAmt],
                    ["Food", foodAmt],
                    ["Fuel", fuelAmt],
                    ["Other", otherAmt],
                  ].map(([k, v], i) => (
                    <div key={i} style={{ background: C.surfaceSecondary, borderRadius: 8, padding: 12, textAlign: "center" }}>
                      <p style={{ fontSize: 10, color: C.muted, textTransform: "uppercase", margin: "0 0 4px" }}>{k}</p>
                      <p style={{ fontSize: 15, fontWeight: 700, margin: 0 }}>₹{v}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div style={card}>
              <h3 style={{ fontSize: 15, fontWeight: 700, margin: "0 0 20px", display: "flex", alignItems: "center", gap: 8 }}>
                <i className="fa-solid fa-chart-line" style={{ color: C.purple }} />
                Impact analysis
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div style={{ textAlign: "center", padding: "16px 0", background: C.surfaceSecondary, borderRadius: 14 }}>
                  <p style={{ fontSize: 13, color: C.muted, margin: "0 0 8px" }}>Employees affected</p>
                  <p style={{ fontSize: 28, fontWeight: 700, margin: 0 }}>148</p>
                </div>
                <div style={{ background: "rgba(134,96,248,0.05)", border: "1px solid rgba(134,96,248,0.2)", borderRadius: 14, padding: 16 }}>
                  <p style={{ fontSize: 11, color: C.muted, textTransform: "uppercase", margin: "0 0 8px" }}>Est. monthly exposure</p>
                  <p style={{ fontSize: 22, fontWeight: 700, color: C.purple, margin: 0 }}>₹7,40,000</p>
                </div>
                <div style={{ paddingTop: 16, borderTop: `1px solid ${C.border}` }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                    <span style={{ fontSize: 13, color: C.muted }}>Previous limit</span>
                    <span style={{ fontSize: 15, fontWeight: 600 }}>₹4,000</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ fontSize: 13, color: C.muted }}>Increase</span>
                    <span style={{ fontSize: 15, fontWeight: 600, color: "#22c55e" }}>+₹1,000</span>
                  </div>
                </div>
              </div>
            </div>

            <div style={card}>
              <h3 style={{ fontSize: 15, fontWeight: 700, margin: "0 0 20px", display: "flex", alignItems: "center", gap: 8 }}>
                <i className="fa-solid fa-bell" style={{ color: C.purple }} />
                Policy alerts
              </h3>
              {[
                ["fa-triangle-exclamation", "Multiple Policies", "7 employees under multiple policies"],
                ["fa-building", "Inactive Branches", "2 inactive branches mapped"],
                ["fa-layer-group", "Overlapping Rules", "3 overlapping exceptions"],
              ].map(([icon, title, sub], i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    gap: 12,
                    padding: 12,
                    marginBottom: 12,
                    background: "rgba(245,158,11,0.05)",
                    border: "1px solid rgba(245,158,11,0.2)",
                    borderRadius: 8,
                  }}
                >
                  <i className={`fa-solid ${icon}`} style={{ color: "#f59e0b", fontSize: 14, marginTop: 2 }} />
                  <div>
                    <p style={{ fontSize: 13, fontWeight: 600, margin: "0 0 4px" }}>{title}</p>
                    <p style={{ fontSize: 12, color: C.muted, margin: 0 }}>{sub}</p>
                  </div>
                </div>
              ))}
            </div>

            <div style={card}>
              <h3 style={{ fontSize: 15, fontWeight: 700, margin: "0 0 20px" }}>Quick actions</h3>
              {[
                ["fa-clone", "Clone policy"],
                ["fa-user-plus", "Assign employees"],
                ["fa-power-off", "Deactivate"],
                ["fa-download", "Download rules"],
              ].map(([icon, label], i) => (
                <button key={i} type="button" style={{ ...btnOutline, width: "100%", justifyContent: "center", marginBottom: 12 }}>
                  <i className={`fa-solid ${icon}`} /> {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <section style={{ ...card, marginTop: 32, padding: 24 }}>
          <h3 style={{ fontSize: 18, fontWeight: 700, margin: "0 0 24px", display: "flex", alignItems: "center", gap: 12 }}>
            <i className="fa-solid fa-clock-rotate-left" style={{ color: C.purple }} />
            Policy history
          </h3>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${C.border}` }}>
                  {["Date", "Action", "User"].map((h) => (
                    <th key={h} style={{ textAlign: "left", padding: "12px 16px", fontSize: 13, fontWeight: 600, color: C.muted, textTransform: "uppercase" }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {HISTORY_ROWS.map((r, i) => (
                  <tr key={i} style={{ borderBottom: `1px solid ${C.border}` }}>
                    <td style={{ padding: "16px", fontSize: 15 }}>{r.date}</td>
                    <td style={{ padding: "16px", fontSize: 15 }}>{r.action}</td>
                    <td style={{ padding: "16px", fontSize: 15, color: C.muted }}>{r.user}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
    </div>
  );
};

export default PolicyLimitsEditor;
