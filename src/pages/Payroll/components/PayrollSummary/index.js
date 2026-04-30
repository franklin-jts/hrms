import { useEffect, useRef } from "react";

const PayrollSummary = () => {
  const trendChartRef = useRef(null);
  const breakdownChartRef = useRef(null);

  // Function to get CSS variable values
  const cssVar = (name) =>
    getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "";

  const initTrendChart = () => {
    if (!window.Plotly || !trendChartRef.current) return;
    
    const primary = cssVar("--primary") || "#8660F8";
    const muted = cssVar("--text-muted") || "#A9A3C9";
    const bg = cssVar("--bg-card") || "#0F0B24";
    
    const data = [{
      x: ["May", "Jun", "Jul", "Aug", "Sep", "Oct"],
      y: [1.15, 1.18, 1.20, 1.21, 1.21, 1.24],
      type: "scatter",
      mode: "lines",
      fill: "tozeroy",
      line: { color: primary, width: 3, shape: "spline", smoothing: 1.3 },
      fillcolor: "rgba(134,96,248,0.08)",
      marker: { size: 6, color: bg, line: { color: primary, width: 2 } },
    }];
    
    const layout = {
      margin: { t: 10, r: 10, b: 30, l: 40 },
      plot_bgcolor: "transparent",
      paper_bgcolor: "transparent",
      xaxis: {
        showgrid: false,
        color: muted,
        tickfont: { family: "Outfit, sans-serif", size: 11 }
      },
      yaxis: {
        showgrid: true,
        gridcolor: "rgba(128,128,128,0.1)",
        color: muted,
        tickprefix: "₹",
        ticksuffix: "Cr",
        tickfont: { family: "Outfit, sans-serif", size: 11 }
      },
      hovermode: "x unified",
      showlegend: false,
    };
    
    window.Plotly.newPlot(trendChartRef.current, data, layout, { responsive: true, displayModeBar: false });
  };

  const initBreakdownChart = () => {
    if (!window.Plotly || !breakdownChartRef.current) return;
    
    const muted = cssVar("--text-muted") || "#A9A3C9";
    const textPrimary = cssVar("--text-primary") || "#E3E2EB";
    
    const data = [{
      values: [548200, 298400, 186200, 124600, 87600],
      labels: ["Engineering", "Sales", "Marketing", "Customer Success", "Operations"],
      type: "pie",
      hole: 0.5,
      marker: { colors: ["#8660F8", "#F59E0B", "#4ADE80", "#3B82F6", "#A855F7"] },
      textinfo: "label+percent",
      textfont: { family: "Outfit, sans-serif", size: 12, color: "#FFFFFF" },
      hovertemplate: "<b>%{label}</b><br>₹%{value:,.0f}<br>%{percent}<extra></extra>",
    }];
    
    const layout = {
      margin: { t: 20, r: 20, b: 20, l: 20 },
      plot_bgcolor: "transparent",
      paper_bgcolor: "transparent",
      showlegend: true,
      legend: {
        orientation: "h",
        y: -0.1,
        x: 0.5,
        xanchor: "center",
        font: { family: "Outfit, sans-serif", size: 11, color: muted }
      },
      annotations: [{
        text: "<b>₹1.24Cr</b><br><span style='font-size:11px;font-family:Outfit,sans-serif'>Total</span>",
        x: 0.5,
        y: 0.5,
        font: { size: 13, family: "Outfit, sans-serif", color: textPrimary },
        showarrow: false
      }],
    };
    
    window.Plotly.newPlot(breakdownChartRef.current, data, layout, { responsive: true, displayModeBar: false });
  };

  // Load Plotly and initialize charts
  useEffect(() => {
    const loadScript = (src, id) =>
      new Promise((resolve) => {
        if (document.getElementById(id)) { resolve(); return; }
        const s = document.createElement("script");
        s.src = src;
        s.id = id;
        s.onload = resolve;
        document.head.appendChild(s);
      });

    if (!document.getElementById("ps-plotly-js")) {
      loadScript("https://cdn.plot.ly/plotly-3.1.1.min.js", "ps-plotly-js").then(() => {
        initTrendChart();
        initBreakdownChart();
      });
    } else if (window.Plotly) {
      initTrendChart();
      initBreakdownChart();
    }
  }, []);

  // Re-initialize charts when theme changes
  useEffect(() => {
    const observer = new MutationObserver(() => {
      if (window.Plotly && trendChartRef.current && breakdownChartRef.current) {
        initTrendChart();
        initBreakdownChart();
      }
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "class"]
    });

    return () => observer.disconnect();
  }, []);

  // ── Shared table style helpers ───────────────────────────────────────────
  const thStyle = (alignRight = false) => ({
    padding: "10px 18px",
    fontWeight: 600,
    fontSize: 10,
    fontFamily: "var(--font, 'Outfit', sans-serif)",
    textTransform: "uppercase",
    letterSpacing: "0.07em",
    color: "var(--text-muted)",
    textAlign: alignRight ? "right" : "left",
    whiteSpace: "nowrap",
  });

  const tdStyle = (extra = {}) => ({
    padding: "11px 18px",
    fontSize: 12,
    fontFamily: "var(--font, 'Outfit', sans-serif)",
    color: "var(--text-primary)",
    verticalAlign: "middle",
    ...extra,
  });

  const tableStyle = {
    width: "100%",
    borderCollapse: "collapse",
    fontFamily: "var(--font, 'Outfit', sans-serif)",
    fontSize: 12,
  };

  // ── Status chip ──────────────────────────────────────────────────────────
  const Chip = ({ label, cc }) => {
    const map = {
      success: { bg: "rgba(74,222,128,0.12)",  color: "var(--color-success)", border: "rgba(74,222,128,0.25)"  },
      warning: { bg: "rgba(245,158,11,0.12)",  color: "var(--color-warning)", border: "rgba(245,158,11,0.25)"  },
      error:   { bg: "rgba(239,68,68,0.12)",   color: "var(--color-danger)",  border: "rgba(239,68,68,0.25)"   },
      accent:  { bg: "rgba(134,96,248,0.12)",  color: "var(--primary)",       border: "rgba(134,96,248,0.25)"  },
    };
    const t = map[cc] || map.accent;
    return (
      <span style={{ background: t.bg, color: t.color, border: `1px solid ${t.border}`, borderRadius: "9999px", padding: "3px 9px", fontSize: 10, fontWeight: 600, fontFamily: "var(--font, 'Outfit', sans-serif)", letterSpacing: "0.02em", display: "inline-block" }}>
        {label}
      </span>
    );
  };

  // ── Ghost button ─────────────────────────────────────────────────────────
  const GhostBtn = ({ children }) => (
    <button style={{ background: "transparent", color: "var(--text-muted)", padding: "6px 14px", borderRadius: 20, fontWeight: 500, fontSize: 12, fontFamily: "var(--font, 'Outfit', sans-serif)", border: "1px solid var(--border)", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6, transition: "all 0.2s" }}
      onMouseEnter={e => { e.currentTarget.style.background = "var(--bg-table-hdr)"; e.currentTarget.style.color = "var(--text-primary)"; e.currentTarget.style.borderColor = "var(--primary)"; }}
      onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "var(--text-muted)"; e.currentTarget.style.borderColor = "var(--border)"; }}>
      {children}
    </button>
  );

  // ── Row hover handlers ───────────────────────────────────────────────────
  const rowHoverIn  = e => { e.currentTarget.style.background = "rgba(134,96,248,0.04)"; };
  const rowHoverOut = e => { e.currentTarget.style.background = "transparent"; };

  return (
    <div style={{ fontFamily: "var(--font, 'Outfit', sans-serif)", minHeight: "100vh" }}>
      <main style={{ maxWidth: 1600, margin: "0 auto", padding: "32px", display: "flex", flexDirection: "column", gap: 32 }}>

        {/* ── Page Header ── */}
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 24 }}>
          <div>
            <h1 style={{ fontSize: 15, fontWeight: 700, margin: "0 0 6px", color: "var(--text-primary)", fontFamily: "var(--font, 'Outfit', sans-serif)" }}>Payroll Summary</h1>
            <p style={{ fontSize: 13, margin: 0, color: "var(--text-muted)", fontFamily: "var(--font, 'Outfit', sans-serif)" }}>Review, analyze, and finalize payroll for October 2023.</p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button style={{ background: "transparent", color: "var(--text-muted)", padding: "8px 20px", borderRadius: 24, fontWeight: 500, fontSize: 13, fontFamily: "var(--font, 'Outfit', sans-serif)", border: "1px solid var(--border)", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 8, transition: "all 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.background = "var(--bg-table-hdr)"; e.currentTarget.style.color = "var(--text-primary)"; e.currentTarget.style.borderColor = "var(--primary)"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "var(--text-muted)"; e.currentTarget.style.borderColor = "var(--border)"; }}>
              <i className="fa-solid fa-download" style={{ fontSize: 12 }} /> Export Summary
            </button>
            <button style={{ background: "var(--primary)", color: "#fff", padding: "8px 20px", borderRadius: 24, fontWeight: 600, fontSize: 13, fontFamily: "var(--font, 'Outfit', sans-serif)", border: "none", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 8, transition: "all 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.background = "var(--primary-hover)"; e.currentTarget.style.transform = "translateY(-1px)"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "var(--primary)"; e.currentTarget.style.transform = "translateY(0)"; }}>
              <i className="fa-solid fa-play" style={{ fontSize: 12 }} /> Run Payroll
            </button>
          </div>
        </header>

        {/* ── Filter Bar ── */}
<div style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 16, padding: 16, display: "flex", flexWrap: "wrap", gap: 14 }}>

{/* Month Picker */}
<div style={{ flex: "1 1 200px", position: "relative" }}>
  <i className="fa-regular fa-calendar" style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", fontSize: 12, color: "var(--text-muted)", zIndex: 1, pointerEvents: "none" }} />
  <select style={{ width: "100%", background: "var(--input-bg)", border: "1px solid var(--input-border)", borderRadius: "var(--radius-default)", color: "var(--input-color)", padding: "8px 36px 8px 12px", fontSize: 12, fontFamily: "var(--font, 'Outfit', sans-serif)", outline: "none", appearance: "none", cursor: "pointer" }}>
    <option>October 2023</option>
    <option>September 2023</option>
    <option>August 2023</option>
  </select>
</div>

  {/* Branch */}
  <div style={{ flex: "1 1 150px", position: "relative" }}>
    <select style={{ width: "100%", background: "var(--input-bg)", border: "1px solid var(--input-border)", borderRadius: "var(--radius-default)", color: "var(--input-color)", padding: "8px 32px 8px 12px", fontSize: 12, fontFamily: "var(--font, 'Outfit', sans-serif)", outline: "none", appearance: "none", cursor: "pointer" }}>
      <option>All Branches</option>
      <option>New York HQ</option>
      <option>London Office</option>
    </select>
    <i className="fa-solid fa-chevron-down" style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", fontSize: 10, color: "var(--text-muted)", zIndex: 1, pointerEvents: "none" }} />
  </div>

  {/* Department */}
  <div style={{ flex: "1 1 150px", position: "relative" }}>
    <select style={{ width: "100%", background: "var(--input-bg)", border: "1px solid var(--input-border)", borderRadius: "var(--radius-default)", color: "var(--input-color)", padding: "8px 32px 8px 12px", fontSize: 12, fontFamily: "var(--font, 'Outfit', sans-serif)", outline: "none", appearance: "none", cursor: "pointer" }}>
      <option>All Departments</option>
      <option>Engineering</option>
      <option>Sales</option>
      <option>Marketing</option>
    </select>
    <i className="fa-solid fa-chevron-down" style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", fontSize: 10, color: "var(--text-muted)", zIndex: 1, pointerEvents: "none" }} />
  </div>

  {/* Employee Type */}
  <div style={{ flex: "1 1 150px", position: "relative" }}>
    <select style={{ width: "100%", background: "var(--input-bg)", border: "1px solid var(--input-border)", borderRadius: "var(--radius-default)", color: "var(--input-color)", padding: "8px 32px 8px 12px", fontSize: 12, fontFamily: "var(--font, 'Outfit', sans-serif)", outline: "none", appearance: "none", cursor: "pointer" }}>
      <option>All Types</option>
      <option>Full-Time</option>
      <option>Contractor</option>
    </select>
    <i className="fa-solid fa-chevron-down" style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", fontSize: 10, color: "var(--text-muted)", zIndex: 1, pointerEvents: "none" }} />
  </div>

  {/* Search */}
  <div style={{ flex: "2 1 250px", position: "relative" }}>
    <i className="fa-solid fa-search" style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontSize: 12, color: "var(--text-muted)", zIndex: 1, pointerEvents: "none" }} />
    <input type="text" placeholder="Search by Employee ID or Name" style={{ width: "100%", background: "var(--input-bg)", border: "1px solid var(--input-border)", borderRadius: "var(--radius-default)", color: "var(--input-color)", padding: "8px 12px 8px 38px", fontSize: 12, fontFamily: "var(--font, 'Outfit', sans-serif)", outline: "none", boxSizing: "border-box" }} />
  </div>

</div>
        {/* ── KPI Cards ── */}
        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 18 }}>
          {[
            { icon: "fa-solid fa-wallet",               iconColor: "var(--primary)",       glow: "rgba(134,96,248,0.12)", label: "Total Payroll",    badge: "↑ 2.4%", bc: "success", value: "₹1,24,50,000", sub: "vs ₹1,21,58,000 last month" },
            { icon: "fa-solid fa-money-bill-trend-up",  iconColor: "var(--color-success)",  glow: "rgba(74,222,128,0.10)", label: "Total Gross",      badge: "↑ 1.8%", bc: "success", value: "₹1,84,20,000", sub: "Before deductions" },
            { icon: "fa-solid fa-hand-holding-dollar",  iconColor: "#22d3ee",               glow: "rgba(34,211,238,0.10)", label: "Total Net",        badge: "↑ 2.1%", bc: "success", value: "₹1,48,50,780", sub: "After all deductions" },
            { icon: "fa-solid fa-users",                iconColor: "var(--color-warning)",  glow: "rgba(245,158,11,0.10)", label: "Active Employees", badge: "+12",    bc: "success", value: "842",           sub: "Processed in current batch" },
            { icon: "fa-solid fa-building-columns",     iconColor: "var(--color-success)",  glow: "rgba(74,222,128,0.10)", label: "Statutory Dues",  badge: "— 0.0%", bc: "accent",  value: "₹35,69,220",    sub: "Taxes, PF, Insurance" },
            { icon: "fa-solid fa-triangle-exclamation", iconColor: "var(--color-danger)",   glow: "rgba(239,68,68,0.10)",  label: "Exceptions",      badge: "↓ 3",    bc: "error",   value: "14",            sub: "Requires manual review" },
          ].map((k, i) => (
            <div key={i} style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 16, padding: 18, position: "relative", overflow: "hidden", transition: "all 0.25s", cursor: "pointer" }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 12px 24px rgba(0,0,0,0.15)"; e.currentTarget.style.borderColor = "var(--primary)"; }}
              onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = ""; e.currentTarget.style.borderColor = ""; }}>
              <div style={{ position: "absolute", right: -20, top: -20, width: 90, height: 90, background: k.glow, borderRadius: "50%", filter: "blur(22px)" }} />
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, fontWeight: 500, color: "var(--text-muted)", fontFamily: "var(--font, 'Outfit', sans-serif)" }}>
                  <i className={k.icon} style={{ color: k.iconColor, fontSize: 12 }} /> {k.label}
                </div>
                <Chip label={k.badge} cc={k.bc} />
              </div>
              <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: "-0.02em", color: "var(--text-primary)", fontFamily: "var(--font, 'Outfit', sans-serif)" }}>{k.value}</div>
              <div style={{ fontSize: 10, marginTop: 4, color: "var(--text-muted)", fontFamily: "var(--font, 'Outfit', sans-serif)" }}>{k.sub}</div>
            </div>
          ))}
        </section>

        {/* ── Trend + Compliance ── */}
        <section style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 22 }}>
          <div style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 16, padding: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h3 style={{ fontSize: 15, fontWeight: 600, margin: 0, color: "var(--text-primary)", fontFamily: "var(--font, 'Outfit', sans-serif)" }}>Payroll Trend Overview</h3>
              <select style={{ padding: "5px 10px", fontSize: 12, background: "var(--input-bg)", border: "1px solid var(--input-border)", borderRadius: 8, color: "var(--input-color)", fontFamily: "var(--font, 'Outfit', sans-serif)", outline: "none" }}>
                <option>Last 6 Months</option><option>YTD</option>
              </select>
            </div>
            <div ref={trendChartRef} style={{ width: "100%", height: 280 }} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 16, padding: 22 }}>
              <h3 style={{ fontSize: 15, fontWeight: 600, marginTop: 0, marginBottom: 14, color: "var(--text-primary)", fontFamily: "var(--font, 'Outfit', sans-serif)" }}>Compliance Status</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {[
                  { icon: "fa-solid fa-file-invoice-dollar", ibg: "rgba(74,222,128,0.1)", ic: "var(--color-success)", title: "Tax Filings",    sub: "Due Oct 15",  label: "Cleared", cc: "success" },
                  { icon: "fa-solid fa-shield-halved",       ibg: "rgba(245,158,11,0.1)", ic: "var(--color-warning)", title: "Provident Fund", sub: "Draft ready", label: "Pending", cc: "warning" },
                ].map((row, i) => (
                  <div key={i} style={{ background: "var(--bg-table-hdr)", border: "1px solid var(--border)", borderRadius: 12, padding: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ width: 30, height: 30, borderRadius: "50%", background: row.ibg, display: "flex", alignItems: "center", justifyContent: "center", color: row.ic }}><i className={row.icon} /></div>
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 500, color: "var(--text-primary)", fontFamily: "var(--font, 'Outfit', sans-serif)" }}>{row.title}</div>
                        <div style={{ fontSize: 11, color: "var(--text-muted)", fontFamily: "var(--font, 'Outfit', sans-serif)" }}>{row.sub}</div>
                      </div>
                    </div>
                    <Chip label={row.label} cc={row.cc} />
                  </div>
                ))}
              </div>
            </div>
            <div style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 16, padding: 22 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <h3 style={{ fontSize: 15, fontWeight: 600, margin: 0, color: "var(--text-primary)", fontFamily: "var(--font, 'Outfit', sans-serif)" }}>Critical Alerts</h3>
                <div style={{ width: 22, height: 22, borderRadius: "50%", background: "rgba(239,68,68,0.15)", color: "var(--color-danger)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700, fontFamily: "var(--font, 'Outfit', sans-serif)" }}>2</div>
              </div>
              {[
                { icon: "fa-solid fa-circle-exclamation", ic: "var(--color-danger)",  bl: "var(--color-danger)",  title: "Missing Bank Details",  sub: "5 new contractors missing payment info." },
                { icon: "fa-solid fa-clock",              ic: "var(--color-warning)", bl: "var(--color-warning)", title: "Timesheet Discrepancy", sub: "Engineering dept shows 200+ overtime hours." },
              ].map((a, i) => (
                <div key={i} style={{ display: "flex", gap: 10, fontSize: 12, borderLeft: `2px solid ${a.bl}`, paddingLeft: 10, marginBottom: i === 0 ? 12 : 0, fontFamily: "var(--font, 'Outfit', sans-serif)" }}>
                  <i className={a.icon} style={{ color: a.ic, marginTop: 2 }} />
                  <div>
                    <span style={{ fontWeight: 600, display: "block", color: "var(--text-primary)" }}>{a.title}</span>
                    <span style={{ fontSize: 11, color: "var(--text-muted)" }}>{a.sub}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Statutory Compliance Cards ── */}
        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 14 }}>
          {[
            { bl: "var(--color-success)", icon: "fa-solid fa-file-invoice-dollar", ibg: "rgba(74,222,128,0.1)",  ic: "var(--color-success)", title: "Income Tax",       sub: "TDS Returns",      amount: "₹48,20,000", due: "Due: Oct 15", chip: "Filed",   cc: "success" },
            { bl: "var(--color-warning)", icon: "fa-solid fa-shield-halved",       ibg: "rgba(245,158,11,0.1)",  ic: "var(--color-warning)", title: "Provident Fund",   sub: "EPF Contribution", amount: "₹86,40,000", due: "Due: Oct 20", chip: "Pending", cc: "warning" },
            { bl: "var(--color-success)", icon: "fa-solid fa-heart-pulse",         ibg: "rgba(74,222,128,0.1)",  ic: "var(--color-success)", title: "Health Insurance", sub: "ESI Contribution", amount: "₹32,60,000", due: "Due: Oct 18", chip: "Cleared", cc: "success" },
            { bl: "var(--primary)",       icon: "fa-solid fa-landmark",            ibg: "rgba(134,96,248,0.1)",  ic: "var(--primary)",       title: "Professional Tax", sub: "State PT",          amount: "₹17,00,000", due: "Due: Oct 25", chip: "Draft",   cc: "accent"  },
          ].map((s, i) => (
            <div key={i} style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 12, padding: 14, borderLeft: `3px solid ${s.bl}` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                <div style={{ width: 34, height: 34, borderRadius: 8, background: s.ibg, display: "flex", alignItems: "center", justifyContent: "center", color: s.ic }}><i className={s.icon} style={{ fontSize: 14 }} /></div>
                <div>
                  <h4 style={{ fontWeight: 600, margin: 0, fontSize: 12, color: "var(--text-primary)", fontFamily: "var(--font, 'Outfit', sans-serif)" }}>{s.title}</h4>
                  <p style={{ fontSize: 10, margin: 0, color: "var(--text-muted)", fontFamily: "var(--font, 'Outfit', sans-serif)" }}>{s.sub}</p>
                </div>
              </div>
              <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 6, color: "var(--text-primary)", fontFamily: "var(--font, 'Outfit', sans-serif)" }}>{s.amount}</div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 9, color: "var(--text-muted)", fontFamily: "var(--font, 'Outfit', sans-serif)" }}>{s.due}</span>
                <Chip label={s.chip} cc={s.cc} />
              </div>
            </div>
          ))}
        </section>

        {/* ── Payout Distribution + Quick Insights ── */}
        <section style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 22 }}>
          <div style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 16, padding: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
              <div>
                <h3 style={{ fontSize: 15, fontWeight: 600, margin: 0, color: "var(--text-primary)", fontFamily: "var(--font, 'Outfit', sans-serif)" }}>Payout Distribution Status</h3>
                <p style={{ fontSize: 11, margin: "4px 0 0", color: "var(--text-muted)", fontFamily: "var(--font, 'Outfit', sans-serif)" }}>Real-time payment processing overview</p>
              </div>
              <GhostBtn><i className="fa-solid fa-rotate-right" style={{ fontSize: 11 }} /> Refresh</GhostBtn>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
              {[
                { icon: "fa-solid fa-check-circle",         ibg: "rgba(74,222,128,0.1)", ic: "var(--color-success)", label: "Direct Deposits Processed", sub: "Bank transfers completed",     count: "784 / 842", pl: "93.1%", pct: 93.1, grad: "linear-gradient(to right,#4ADE80,#86efac)" },
                { icon: "fa-solid fa-clock",                ibg: "rgba(245,158,11,0.1)", ic: "var(--color-warning)", label: "Pending Verification",      sub: "Awaiting bank confirmation",   count: "44 / 842",  pl: "5.2%",  pct: 5.2,  grad: "linear-gradient(to right,#F59E0B,#fcd34d)" },
                { icon: "fa-solid fa-exclamation-triangle", ibg: "rgba(239,68,68,0.1)",  ic: "var(--color-danger)",  label: "Failed Transactions",       sub: "Requires manual intervention", count: "14 / 842",  pl: "1.7%",  pct: 1.7,  grad: "linear-gradient(to right,#EF4444,#f87171)" },
              ].map((p, i) => (
                <div key={i}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ width: 36, height: 36, borderRadius: 8, background: p.ibg, display: "flex", alignItems: "center", justifyContent: "center", color: p.ic, fontSize: 13 }}><i className={p.icon} /></div>
                      <div>
                        <div style={{ fontWeight: 500, color: "var(--text-primary)", fontSize: 12, fontFamily: "var(--font, 'Outfit', sans-serif)" }}>{p.label}</div>
                        <div style={{ fontSize: 11, color: "var(--text-muted)", fontFamily: "var(--font, 'Outfit', sans-serif)" }}>{p.sub}</div>
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontWeight: 700, color: "var(--text-primary)", fontSize: 12, fontFamily: "var(--font, 'Outfit', sans-serif)" }}>{p.count}</div>
                      <div style={{ fontSize: 11, color: p.ic, fontFamily: "var(--font, 'Outfit', sans-serif)" }}>{p.pl}</div>
                    </div>
                  </div>
                  <div style={{ width: "100%", height: 8, background: "var(--bg-table-hdr)", borderRadius: 9999, overflow: "hidden" }}>
                    <div style={{ width: `${p.pct}%`, height: "100%", borderRadius: 9999, background: p.grad }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {[
              { grad: "linear-gradient(135deg,var(--primary),#7c3aed)",       shadow: "rgba(134,96,248,0.2)", icon: "fa-solid fa-bolt",   label: "Avg Processing Time", value: "2.4 hrs", trend: "↓ 18% faster", tc: "var(--color-success)" },
              { grad: "linear-gradient(135deg,var(--color-success),#16a34a)", shadow: "rgba(74,222,128,0.2)", icon: "fa-solid fa-trophy", label: "Compliance Score",    value: "98.6%",   trend: "✓ Excellent",   tc: "var(--color-success)" },
              { grad: "linear-gradient(135deg,var(--color-warning),#ea580c)", shadow: "rgba(245,158,11,0.2)", icon: "fa-solid fa-coins",  label: "Overtime Cost",       value: "₹42.8L",  trend: "↑ +12% MoM",   tc: "var(--color-warning)" },
            ].map((q, i) => (
              <div key={i} style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 16, padding: 18, display: "flex", alignItems: "flex-start", gap: 14, cursor: "pointer" }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: q.grad, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: `0 4px 12px ${q.shadow}` }}>
                  <i className={q.icon} style={{ color: "#fff", fontSize: 12 }} />
                </div>
                <div>
                  <div style={{ fontSize: 11, marginBottom: 4, color: "var(--text-muted)", fontFamily: "var(--font, 'Outfit', sans-serif)" }}>{q.label}</div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: "var(--text-primary)", fontFamily: "var(--font, 'Outfit', sans-serif)" }}>{q.value}</div>
                  <div style={{ fontSize: 11, marginTop: 4, color: q.tc, fontFamily: "var(--font, 'Outfit', sans-serif)" }}>{q.trend}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── Gross Payroll Cost Breakdown Chart (PIE CHART - MOVED TO TOP) ── */}
        <div style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 16, padding: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
            <div>
              <h3 style={{ fontSize: 15, fontWeight: 600, margin: 0, color: "var(--text-primary)", fontFamily: "var(--font, 'Outfit', sans-serif)" }}>Gross Payroll Cost Breakdown</h3>
              <p style={{ fontSize: 11, margin: "4px 0 0", color: "var(--text-muted)", fontFamily: "var(--font, 'Outfit', sans-serif)" }}>Distribution of total payroll components</p>
            </div>
            <select style={{ padding: "5px 10px", fontSize: 12, background: "var(--input-bg)", border: "1px solid var(--input-border)", borderRadius: 8, color: "var(--input-color)", fontFamily: "var(--font, 'Outfit', sans-serif)", outline: "none" }}>
              <option>October 2023</option><option>Q3 2023</option><option>YTD</option>
            </select>
          </div>
          <div ref={breakdownChartRef} style={{ width: "100%", height: 340 }} />
        </div>

        {/* ══════════════════════════════════════════════════════════
            EMPLOYEE PAYROLL STATUS TABLE (BELOW PIE CHART)
        ══════════════════════════════════════════════════════════ */}
        <div style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 16, overflow: "hidden" }}>
          <div style={{ padding: "20px 22px 16px", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 14 }}>
            <div>
              <h3 style={{ fontSize: 15, fontWeight: 600, margin: 0, color: "var(--text-primary)", fontFamily: "var(--font, 'Outfit', sans-serif)" }}>Employee Payroll Status</h3>
              <p style={{ fontSize: 12, margin: "3px 0 0", color: "var(--text-muted)", fontFamily: "var(--font, 'Outfit', sans-serif)" }}>Detailed view of individual processing states.</p>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <GhostBtn><i className="fa-solid fa-filter" style={{ fontSize: 10 }} /> Filter</GhostBtn>
              <GhostBtn><i className="fa-solid fa-columns" style={{ fontSize: 10 }} /> Columns</GhostBtn>
            </div>
          </div>
          <div style={{ overflowX: "auto" }}>
            <table style={tableStyle}>
              <thead>
                <tr style={{ background: "var(--bg-table-hdr)" }}>
                  <th style={thStyle()}>Employee</th>
                  <th style={thStyle()}>ID &amp; Role</th>
                  <th style={thStyle()}>Gross Pay</th>
                  <th style={thStyle()}>Deductions</th>
                  <th style={thStyle()}>Net Pay</th>
                  <th style={thStyle()}>Status</th>
                  <th style={thStyle(true)}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { avatar: "https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-4.jpg", name: "Sarah Jenkins",    id: "ENG-042", role: "Senior Developer",  gross: "₹9,45,000",       ded: "-₹2,14,050", net: "₹7,30,950", chip: "Ready",         cc: "success" },
                  { avatar: "https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-5.jpg", name: "Marcus Chen",     id: "SAL-118", role: "Account Executive", gross: "₹6,20,000 +Comm", ded: "-₹1,45,000", net: "₹4,75,000", chip: "Review Needed", cc: "warning" },
                  { initials: "TJ",                                                                           name: "Thomas Jefferson",id: "MKT-089", role: "Marketing Lead",    gross: "₹7,80,000",       ded: "-₹1,89,020", net: "₹5,90,980", chip: "Hold",          cc: "error"   },
                ].map((row, i) => (
                  <tr key={i} style={{ borderBottom: "1px solid var(--border)", transition: "background 0.15s" }} onMouseEnter={rowHoverIn} onMouseLeave={rowHoverOut}>
                    <td style={tdStyle()}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        {row.avatar
                          ? <img src={row.avatar} alt={row.name} style={{ width: 30, height: 30, borderRadius: "50%", objectFit: "cover", border: "2px solid rgba(134,96,248,0.2)" }} />
                          : <div style={{ width: 30, height: 30, borderRadius: "50%", background: "var(--bg-table-hdr)", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700, color: "var(--text-muted)", fontFamily: "var(--font, 'Outfit', sans-serif)" }}>{row.initials}</div>
                        }
                        <span style={{ fontWeight: 600 }}>{row.name}</span>
                      </div>
                    </td>
                    <td style={tdStyle()}>
                      <div style={{ fontWeight: 600 }}>{row.id}</div>
                      <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{row.role}</div>
                    </td>
                    <td style={tdStyle({ fontWeight: 600 })}>{row.gross}</td>
                    <td style={tdStyle({ color: "var(--color-danger)", fontWeight: 500 })}>{row.ded}</td>
                    <td style={tdStyle({ fontWeight: 700 })}>{row.net}</td>
                    <td style={tdStyle()}><Chip label={row.chip} cc={row.cc} /></td>
                    <td style={tdStyle({ textAlign: "right" })}>
                      <button style={{ background: "none", border: "none", cursor: "pointer", padding: "0 6px", color: "var(--text-muted)" }}><i className="fa-solid fa-eye" style={{ fontSize: 12 }} /></button>
                      <button style={{ background: "none", border: "none", cursor: "pointer", padding: "0 6px", color: "var(--text-muted)" }}><i className="fa-solid fa-ellipsis-vertical" style={{ fontSize: 12 }} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ padding: "11px 22px", borderTop: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 11, fontFamily: "var(--font, 'Outfit', sans-serif)", color: "var(--text-muted)" }}>
            <span>Showing 1–3 of 842 employees</span>
            <div style={{ display: "flex", gap: 4 }}>
              {["‹", "1", "2", "3", "›"].map((p, i) => (
                <button key={i} style={{ width: 28, height: 28, borderRadius: 4, fontSize: 11, fontFamily: "var(--font, 'Outfit', sans-serif)", fontWeight: p === "1" ? 700 : 500, background: p === "1" ? "var(--primary)" : "var(--bg-table-hdr)", color: p === "1" ? "#fff" : "var(--text-muted)", border: p === "1" ? "none" : "1px solid var(--border)", cursor: "pointer" }}>{p}</button>
              ))}
            </div>
          </div>
        </div>

        {/* ══════════════════════════════════════════════════════════
            DEPARTMENT-WISE PAYROLL TABLE (BELOW EMPLOYEE TABLE)
        ══════════════════════════════════════════════════════════ */}
        <div style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 16, overflow: "hidden" }}>
          <div style={{ padding: "20px 22px 16px", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 14 }}>
            <div>
              <h3 style={{ fontSize: 15, fontWeight: 600, margin: 0, color: "var(--text-primary)", fontFamily: "var(--font, 'Outfit', sans-serif)" }}>Department-wise Payroll Summary</h3>
              <p style={{ fontSize: 12, margin: "3px 0 0", color: "var(--text-muted)", fontFamily: "var(--font, 'Outfit', sans-serif)" }}>Cost allocation across organizational units.</p>
            </div>
            <GhostBtn><i className="fa-solid fa-download" style={{ fontSize: 10 }} /> Export</GhostBtn>
          </div>
          <div style={{ overflowX: "auto" }}>
            <table style={tableStyle}>
              <thead>
                <tr style={{ background: "#2d1a5e" }}>
                  <th style={thStyle()}>Department</th>
                  <th style={thStyle()}>Employees</th>
                  <th style={thStyle()}>Gross Payroll</th>
                  <th style={thStyle()}>Benefits</th>
                  <th style={thStyle()}>Deductions</th>
                  <th style={thStyle()}>Net Payroll</th>
                  <th style={thStyle()}>Status</th>
                  <th style={thStyle(true)}>% of Total</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { icon: "fa-solid fa-code",       ibg: "rgba(134,96,248,0.1)", ic: "var(--primary)",       name: "Engineering",      count: 342, gross: "₹5,48,20,000", ben: "₹82,30,000", ded: "-₹1,24,60,000", net: "₹5,05,90,000", chip: "Complete", cc: "success", pct: "44.0%" },
                  { icon: "fa-solid fa-chart-line", ibg: "rgba(245,158,11,0.1)", ic: "var(--color-warning)", name: "Sales",            count: 186, gross: "₹2,98,40,000", ben: "₹44,70,000", ded: "-₹67,80,000",   net: "₹2,75,30,000", chip: "Review",   cc: "warning", pct: "24.0%" },
                  { icon: "fa-solid fa-bullhorn",   ibg: "rgba(74,222,128,0.1)", ic: "var(--color-success)", name: "Marketing",        count: 124, gross: "₹1,86,20,000", ben: "₹27,90,000", ded: "-₹42,30,000",   net: "₹1,71,80,000", chip: "Complete", cc: "success", pct: "15.0%" },
                  { icon: "fa-solid fa-headset",    ibg: "rgba(59,130,246,0.1)", ic: "#60a5fa",              name: "Customer Success", count:  98, gross: "₹1,24,60,000", ben: "₹18,70,000", ded: "-₹28,30,000",   net: "₹1,15,00,000", chip: "Complete", cc: "success", pct: "10.0%" },
                  { icon: "fa-solid fa-briefcase",  ibg: "rgba(168,85,247,0.1)", ic: "#a855f7",              name: "Operations",       count:  92, gross: "₹87,60,000",   ben: "₹13,10,000", ded: "-₹19,90,000",   net: "₹80,80,000",   chip: "Complete", cc: "success", pct:  "7.0%" },
                ].map((d, i) => (
                  <tr key={i} style={{ borderBottom: "1px solid var(--border)", transition: "background 0.15s" }} onMouseEnter={rowHoverIn} onMouseLeave={rowHoverOut}>
                    <td style={tdStyle()}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{ width: 32, height: 32, borderRadius: 8, background: d.ibg, display: "flex", alignItems: "center", justifyContent: "center", color: d.ic, fontSize: 13 }}><i className={d.icon} /></div>
                        <span style={{ fontWeight: 600 }}>{d.name}</span>
                      </div>
                    </td>
                    <td style={tdStyle()}>{d.count}</td>
                    <td style={tdStyle({ fontWeight: 600 })}>{d.gross}</td>
                    <td style={tdStyle({ color: "var(--color-success)", fontWeight: 500 })}>{d.ben}</td>
                    <td style={tdStyle({ color: "var(--color-danger)", fontWeight: 500 })}>{d.ded}</td>
                    <td style={tdStyle({ fontWeight: 700 })}>{d.net}</td>
                    <td style={tdStyle()}><Chip label={d.chip} cc={d.cc} /></td>
                    <td style={tdStyle({ textAlign: "right", fontWeight: 600 })}>{d.pct}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </main>
    </div>
  );
};

export default PayrollSummary;