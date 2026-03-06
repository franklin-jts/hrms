import { useState } from "react";

/* ══════════════════════════════════════════════════════════════
   All colors use CSS variables from your global stylesheet:
   var(--bg-page), var(--bg-card), var(--bg-table-hdr),
   var(--bg-row-odd), var(--bg-row-even), var(--primary),
   var(--text-primary), var(--text-muted), var(--border),
   var(--input-bg), var(--input-border), var(--input-color),
   var(--font), var(--radius-default), var(--radius-card)
   ══════════════════════════════════════════════════════════════ */

/* ─── Icons ──────────────────────────────────────────────────── */
const EditIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
  </svg>
);
const DeleteIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"/>
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
    <path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
  </svg>
);
const AssignIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
    <circle cx="9" cy="7" r="4"/>
    <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
    <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
  </svg>
);
const PlusIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);
const BackIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 18 9 12 15 6"/>
  </svg>
);
const CloseIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);

/* ─── Scoped CSS injected once ───────────────────────────────── */
const STYLES = `
  .ot-wrap { background: var(--bg-page); min-height: 100vh; font-family: var(--font, 'Outfit', sans-serif); }

  /* Header */
  .ot-header {
    display: flex; align-items: center; justify-content: space-between;
    padding: 18px 28px;
    background: var(--bg-page);
    border-bottom: 1px solid var(--border);
  }
  .ot-header-left { display: flex; align-items: center; gap: 14px; }
  .ot-back-btn {
    width: 36px; height: 36px; border-radius: 50%; cursor: pointer;
    background: var(--primary); color: #fff;
    display: flex; align-items: center; justify-content: center;
    border: none; flex-shrink: 0;
    box-shadow: 0 4px 12px rgba(134,96,248,0.35);
    transition: opacity 0.18s, transform 0.18s;
  }
  .ot-back-btn:hover { opacity: 0.85; transform: scale(1.05); }
  .ot-back-btn:active { transform: scale(0.98); }
  .ot-title {
    font-size: 20px; font-weight: 700; margin: 0;
    color: var(--text-primary); font-family: var(--font, 'Outfit', sans-serif);
  }

  /* Create button — uses your .universal-btn class */
  .ot-create-btn {
    display: inline-flex; align-items: center; gap: 7px;
    padding: 9px 20px; border-radius: var(--radius-default, 8px);
    border: none; cursor: pointer;
    background: var(--primary); color: #fff;
    font-family: var(--font, 'Outfit', sans-serif);
    font-size: 13px; font-weight: 600;
    box-shadow: 0 4px 16px rgba(134,96,248,0.35);
    transition: background 0.2s, box-shadow 0.2s;
  }
  .ot-create-btn:hover {
    background: var(--primary-hover, #7550E8);
    box-shadow: 0 4px 20px rgba(134,96,248,0.45);
  }

  /* Table container */
  .ot-table-wrap {
    padding: 24px 28px;
  }
  .ot-table-card {
    border-radius: var(--radius-card, 12px);
    overflow: hidden;
    border: 1px solid var(--border);
    background: var(--bg-card);
  }
  .ot-table { width: 100%; border-collapse: collapse; }

  /* Table header — uses --bg-table-hdr so it respects dark/light */
  .ot-table thead tr {
    background: var(--bg-table-hdr) !important;
  }
  .ot-th {
    padding: 13px 20px;
    color: var(--text-muted);
    font-size: 12px; font-weight: 500;
    font-family: var(--font, 'Outfit', sans-serif);
    text-align: left;
    border-bottom: 1px solid var(--border);
    background: var(--bg-table-hdr);
  }

  /* Table rows — alternating using --bg-row-odd / --bg-row-even */
  .ot-tr-odd  { background: var(--bg-row-odd);  transition: background 0.15s; }
  .ot-tr-even { background: var(--bg-row-even); transition: background 0.15s; }
  .ot-tr-odd:hover,
  .ot-tr-even:hover { background: rgba(134,96,248,0.07) !important; }

  .ot-td {
    padding: 15px 20px;
    color: var(--text-primary);
    font-size: 13px;
    font-family: var(--font, 'Outfit', sans-serif);
    border-bottom: 1px solid var(--border);
  }
  .ot-td-muted { color: var(--text-muted); font-weight: 600; }
  .ot-td-name  { font-weight: 600; }

  /* Action buttons */
  .ot-action-cell { display: flex; align-items: center; justify-content: center; gap: 8px; }
  .ot-btn-icon {
    width: 32px; height: 32px; border-radius: 8px;
    display: flex; align-items: center; justify-content: center;
    cursor: pointer; border: none; transition: all 0.18s;
  }
  .ot-btn-edit   { background: rgba(134,96,248,0.12); color: var(--primary);         border: 1px solid rgba(134,96,248,0.3); }
  .ot-btn-delete { background: rgba(239,68,68,0.10);  color: var(--color-danger, #EF4444); border: 1px solid rgba(239,68,68,0.25); }
  .ot-btn-assign { background: rgba(34,197,94,0.10);  color: #22C55E;                border: 1px solid rgba(34,197,94,0.25); }
  .ot-btn-edit:hover   { background: rgba(134,96,248,0.25); transform: scale(1.08); }
  .ot-btn-delete:hover { background: rgba(239,68,68,0.22);  transform: scale(1.08); }
  .ot-btn-assign:hover { background: rgba(34,197,94,0.22);  transform: scale(1.08); }

  /* Empty state */
  .ot-empty {
    text-align: center; padding: 52px 20px;
    color: var(--text-muted);
    font-family: var(--font, 'Outfit', sans-serif); font-size: 13px;
  }

  /* Pagination */
  .ot-pagination {
    display: flex; align-items: center; gap: 6px;
    padding: 13px 20px;
    background: var(--bg-table-hdr);
    border-top: 1px solid var(--border);
  }
  .ot-page-btn {
    width: 30px; height: 30px; border-radius: 7px;
    display: flex; align-items: center; justify-content: center;
    cursor: pointer; font-size: 13px; font-weight: 600;
    background: transparent; color: var(--text-muted);
    border: 1px solid var(--border);
    font-family: var(--font, 'Outfit', sans-serif);
    transition: all 0.18s;
  }
  .ot-page-btn.active {
    background: var(--primary); color: #fff; border-color: var(--primary);
  }
  .ot-page-btn:hover:not(.active) { border-color: var(--primary); color: var(--primary); }
  .ot-rows-label { margin-left: auto; display: flex; align-items: center; gap: 8px; color: var(--text-muted); font-size: 12px; font-family: var(--font, 'Outfit', sans-serif); }
  .ot-rows-select {
    background: var(--input-bg); border: 1px solid var(--input-border);
    color: var(--input-color); border-radius: 7px;
    padding: 4px 8px; font-size: 12px; outline: none;
    font-family: var(--font, 'Outfit', sans-serif);
  }

  /* ── Modal overlay ── */
  .ot-overlay {
    position: fixed; inset: 0; z-index: 1000;
    background: rgba(0,0,0,0.65);
    display: flex; align-items: center; justify-content: center;
    padding: 20px; backdrop-filter: blur(4px);
  }
  .ot-modal {
    background: var(--bg-card);
    border: 1px solid var(--border);
    border-radius: var(--radius-card, 12px);
    width: 100%; max-width: 840px; max-height: 90vh; overflow-y: auto;
    box-shadow: 0 24px 80px rgba(0,0,0,0.35);
  }
  .ot-modal-header {
    display: flex; align-items: center; justify-content: space-between;
    padding: 16px 22px;
    border-bottom: 1px solid var(--border);
    background: var(--bg-card);
    position: sticky; top: 0; z-index: 2;
    border-radius: var(--radius-card, 12px) var(--radius-card, 12px) 0 0;
  }
  .ot-modal-title {
    font-size: 15px; font-weight: 700; margin: 0;
    color: var(--text-primary);
    font-family: var(--font, 'Outfit', sans-serif);
  }
  .ot-modal-close {
    width: 28px; height: 28px; border-radius: 50%;
    background: var(--border); color: var(--text-muted);
    border: none; cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    transition: background 0.18s, color 0.18s;
  }
  .ot-modal-close:hover { background: var(--color-danger, #EF4444); color: #fff; }
  .ot-modal-body { padding: 22px; }

  /* ── Form inside modal ── */
  .ot-section-title {
    font-size: 10.5px; font-weight: 700; letter-spacing: 0.09em;
    text-transform: uppercase; margin: 0 0 10px;
    color: var(--text-muted);
    font-family: var(--font, 'Outfit', sans-serif);
  }
  .ot-form-grid   { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
  .ot-radio-stack { display: flex; flex-direction: column; gap: 8px; }

  /* Radio row */
  .ot-radio-row {
    display: flex; align-items: center; justify-content: space-between;
    padding: 10px 13px; border-radius: var(--radius-default, 8px); cursor: pointer;
    transition: background 0.18s, border-color 0.18s;
    border: 1.5px solid var(--border);
    background: var(--bg-row-odd);
  }
  .ot-radio-row.checked {
    background: rgba(134,96,248,0.14);
    border-color: var(--primary);
  }
  .ot-radio-left { display: flex; align-items: center; gap: 10px; }
  .ot-radio-dot-outer {
    width: 16px; height: 16px; border-radius: 50%; flex-shrink: 0;
    border: 2px solid var(--border);
    display: flex; align-items: center; justify-content: center;
    transition: all 0.18s;
    background: transparent;
  }
  .ot-radio-dot-outer.checked { border-color: var(--primary); background: var(--primary); }
  .ot-radio-dot-inner { width: 6px; height: 6px; border-radius: 50%; background: #fff; }
  .ot-radio-label { font-size: 13px; font-weight: 500; color: var(--text-muted); font-family: var(--font, 'Outfit', sans-serif); }
  .ot-radio-label.checked { color: var(--text-primary); }
  .ot-radio-sub { font-size: 11px; color: var(--text-muted); margin-top: 2px; font-family: var(--font, 'Outfit', sans-serif); }

  /* Mini input inside radio */
  .ot-mini-input {
    background: var(--input-bg); border: 1px solid var(--input-border);
    color: var(--input-color); border-radius: 6px; padding: 4px 8px;
    font-size: 12px; outline: none; width: 84px;
    font-family: var(--font, 'Outfit', sans-serif);
  }
  .ot-mini-input:focus { border-color: var(--primary); }

  /* Form footer */
  .ot-form-footer {
    display: flex; justify-content: flex-end; gap: 10px;
    padding-top: 16px; border-top: 1px solid var(--border); margin-top: 4px;
  }
  .ot-btn-cancel {
    padding: 9px 22px; border-radius: var(--radius-default, 8px);
    border: 1px solid var(--border); background: transparent;
    color: var(--text-muted); cursor: pointer; font-size: 13px; font-weight: 600;
    font-family: var(--font, 'Outfit', sans-serif); transition: all 0.18s;
  }
  .ot-btn-cancel:hover { border-color: var(--primary); color: var(--primary); }
  .ot-btn-save {
    padding: 9px 22px; border-radius: var(--radius-default, 8px);
    border: none; background: var(--primary); color: #fff;
    cursor: pointer; font-size: 13px; font-weight: 600;
    font-family: var(--font, 'Outfit', sans-serif);
    box-shadow: 0 4px 14px rgba(134,96,248,0.35);
    transition: background 0.18s;
  }
  .ot-btn-save:hover { background: var(--primary-hover, #7550E8); }

  /* Name input in create step 1 */
  .ot-name-input {
    width: 100%; padding: 10px 14px; border-radius: var(--radius-default, 8px);
    border: 1.5px solid var(--input-border);
    background: var(--input-bg); color: var(--input-color);
    font-size: 14px; outline: none; box-sizing: border-box;
    font-family: var(--font, 'Outfit', sans-serif); transition: border-color 0.18s;
  }
  .ot-name-input:focus { border-color: var(--primary); }
  .ot-name-input.error { border-color: var(--color-danger, #EF4444); }
  .ot-error-msg { color: var(--color-danger, #EF4444); font-size: 12px; margin-top: 5px; font-family: var(--font, 'Outfit', sans-serif); }
  .ot-hint { color: var(--text-muted); font-size: 13px; margin-bottom: 18px; font-family: var(--font, 'Outfit', sans-serif); }

  /* Assign grid */
  .ot-assign-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 20px; }
  .ot-assign-row {
    display: flex; align-items: center; gap: 12px;
    padding: 11px 14px; border-radius: 8px; cursor: pointer;
    border: 1.5px solid var(--border); background: var(--bg-row-odd);
    transition: all 0.18s;
  }
  .ot-assign-row.checked { background: rgba(134,96,248,0.12); border-color: var(--primary); }
  .ot-checkbox {
    width: 16px; height: 16px; border-radius: 4px; flex-shrink: 0;
    border: 2px solid var(--border); background: transparent;
    display: flex; align-items: center; justify-content: center;
    transition: all 0.18s;
  }
  .ot-checkbox.checked { border-color: var(--primary); background: var(--primary); }
  .ot-assign-name { font-size: 13px; font-weight: 500; color: var(--text-muted); font-family: var(--font, 'Outfit', sans-serif); }
  .ot-assign-name.checked { color: var(--text-primary); }
`;

/* ─── Inject styles once ─────────────────────────────────────── */
let stylesInjected = false;
const injectStyles = () => {
  if (stylesInjected) return;
  const tag = document.createElement("style");
  tag.textContent = STYLES;
  document.head.appendChild(tag);
  stylesInjected = true;
};

/* ─── RadioRow ───────────────────────────────────────────────── */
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

/* ─── OTSettingsForm ─────────────────────────────────────────── */
const OTSettingsForm = ({ initialData, onSave, onCancel }) => {
  const [eligibility,   setEligibility]   = useState(initialData?.eligibility   || "gross");
  const [customHours,   setCustomHours]   = useState(initialData?.customHours   || "");
  const [minBlock,      setMinBlock]      = useState(initialData?.minBlock      || "30min");
  const [customMinutes, setCustomMinutes] = useState(initialData?.customMinutes || "");
  const [calculation,   setCalculation]   = useState(initialData?.calculation   || "fixed");
  const [fixedAmount,   setFixedAmount]   = useState(initialData?.fixedAmount   || "");
  const [customRate,    setCustomRate]    = useState(initialData?.customRate    || "");
  const [weekOff,       setWeekOff]       = useState(initialData?.weekOff       || "normal");
  const [approval,      setApproval]      = useState(initialData?.approval      || "manager");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>

      {/* Row 1 */}
      <div className="ot-form-grid">
        <div>
          <p className="ot-section-title">Overtime Eligibility</p>
          <div className="ot-radio-stack">
            <RadioRow id="elig-gross"     label="After Gross Hours"     checked={eligibility==="gross"}     onChange={()=>setEligibility("gross")} />
            <RadioRow id="elig-mandatory" label="After Mandatory Hours" checked={eligibility==="mandatory"} onChange={()=>setEligibility("mandatory")} />
            <RadioRow id="elig-custom"    label="After Custom Hours"    checked={eligibility==="custom"}    onChange={()=>setEligibility("custom")}>
              <div style={{display:"flex",alignItems:"center",gap:"5px"}}>
                <input className="ot-mini-input" placeholder="Hours" value={customHours}
                  onChange={e=>setCustomHours(e.target.value)} onClick={()=>setEligibility("custom")} />
                <span style={{color:"var(--text-muted)",fontSize:"12px"}}>hrs</span>
              </div>
            </RadioRow>
          </div>
        </div>
        <div>
          <p className="ot-section-title">Minimum Overtime Block</p>
          <div className="ot-radio-stack">
            <RadioRow id="min-30"     label="30 minutes"     checked={minBlock==="30min"}  onChange={()=>setMinBlock("30min")} />
            <RadioRow id="min-1h"     label="1 hour"         checked={minBlock==="1hour"}  onChange={()=>setMinBlock("1hour")} />
            <RadioRow id="min-custom" label="Custom Minutes" checked={minBlock==="custom"} onChange={()=>setMinBlock("custom")}>
              <input className="ot-mini-input" placeholder="Minutes" value={customMinutes}
                onChange={e=>setCustomMinutes(e.target.value)} onClick={()=>setMinBlock("custom")} />
            </RadioRow>
          </div>
        </div>
      </div>

      {/* Row 2 */}
      <div className="ot-form-grid">
        <div>
          <p className="ot-section-title">Overtime Calculation</p>
          <div className="ot-radio-stack">
            <RadioRow id="calc-fixed" label="Per hour fixed" checked={calculation==="fixed"} onChange={()=>setCalculation("fixed")}>
              <div style={{display:"flex",alignItems:"center",gap:"4px"}}>
                <span style={{color:"var(--text-muted)",fontSize:"13px"}}>₹</span>
                <input className="ot-mini-input" placeholder="Amount" value={fixedAmount}
                  onChange={e=>setFixedAmount(e.target.value)} onClick={()=>setCalculation("fixed")} />
              </div>
            </RadioRow>
            <RadioRow id="calc-2x"  label="2× hourly rate"   checked={calculation==="2x"}  onChange={()=>setCalculation("2x")} />
          </div>
        </div>
        <div>
          <p className="ot-section-title" style={{visibility:"hidden"}}>.</p>
          <div className="ot-radio-stack">
            <RadioRow id="calc-1.5x"  label="1.5× hourly rate"  checked={calculation==="1.5x"}   onChange={()=>setCalculation("1.5x")} />
            <RadioRow id="calc-custom" label="Custom multiplier" checked={calculation==="custom"} onChange={()=>setCalculation("custom")}>
              <input className="ot-mini-input" placeholder="e.g. 1.75" value={customRate}
                onChange={e=>setCustomRate(e.target.value)} onClick={()=>setCalculation("custom")} />
            </RadioRow>
          </div>
        </div>
      </div>

      {/* Row 3 */}
      <div className="ot-form-grid">
        <div>
          <p className="ot-section-title">Week Off Overtime</p>
          <div className="ot-radio-stack">
            <RadioRow id="wo-normal"  label="Count as normal OT" checked={weekOff==="normal"}  onChange={()=>setWeekOff("normal")} />
            <RadioRow id="wo-double"  label="Double pay"         checked={weekOff==="double"}  onChange={()=>setWeekOff("double")} />
            <RadioRow id="wo-fullday" label="Full Day Pay"       checked={weekOff==="fullday"} onChange={()=>setWeekOff("fullday")} />
            <RadioRow id="wo-compoff" label="Comp Off"           checked={weekOff==="compoff"} onChange={()=>setWeekOff("compoff")} />
          </div>
        </div>
        <div>
          <p className="ot-section-title">Approval Required?</p>
          <div className="ot-radio-stack">
            <RadioRow id="appr-manager" label="Yes — Manager Approval" subtitle="OT pending until approved"
              checked={approval==="manager"} onChange={()=>setApproval("manager")} />
            <RadioRow id="appr-auto" label="Auto Approved" subtitle="OT calculated automatically"
              checked={approval==="auto"} onChange={()=>setApproval("auto")} />
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="ot-form-footer">
        <button className="ot-btn-cancel" onClick={onCancel}>Cancel</button>
        <button className="ot-btn-save" onClick={()=>onSave({eligibility,customHours,minBlock,customMinutes,calculation,fixedAmount,customRate,weekOff,approval})}>
          Save Settings
        </button>
      </div>
    </div>
  );
};

/* ─── Modal wrapper ──────────────────────────────────────────── */
const Modal = ({ title, onClose, children }) => (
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

/* ─── Assign Modal ───────────────────────────────────────────── */
const AssignModal = ({ module, onClose }) => {
  const employees = ["Alice Johnson","Bob Smith","Carol White","David Lee","Emma Brown","Frank Thomas"];
  const [selected, setSelected] = useState([]);
  const toggle = name => setSelected(p => p.includes(name) ? p.filter(n=>n!==name) : [...p,name]);

  return (
    <Modal title={`Assign "${module.name}" to Employees`} onClose={onClose}>
      <p className="ot-hint">Select employees to assign this OT settings module to.</p>
      <div className="ot-assign-grid">
        {employees.map(emp => (
          <label key={emp} className={`ot-assign-row${selected.includes(emp)?" checked":""}`}>
            <div className={`ot-checkbox${selected.includes(emp)?" checked":""}`}>
              {selected.includes(emp) && <span style={{color:"#fff",fontSize:"10px",fontWeight:"bold",lineHeight:1}}>✓</span>}
            </div>
            <span className={`ot-assign-name${selected.includes(emp)?" checked":""}`}>{emp}</span>
            <input type="checkbox" checked={selected.includes(emp)} onChange={()=>toggle(emp)} style={{display:"none"}} />
          </label>
        ))}
      </div>
      <div className="ot-form-footer">
        <button className="ot-btn-cancel" onClick={onClose}>Cancel</button>
        <button className="ot-btn-save" onClick={onClose}>
          Assign {selected.length>0 ? `(${selected.length})` : ""}
        </button>
      </div>
    </Modal>
  );
};

/* ─── Main Component ─────────────────────────────────────────── */
const OvertimeSettings = () => {
  injectStyles();

  const [modules, setModules] = useState([
    { id: 1, name: "Standard OT",    settings: null },
    { id: 2, name: "Night Shift OT", settings: null },
  ]);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingModule,   setEditingModule]   = useState(null);
  const [assigningModule, setAssigningModule] = useState(null);
  const [newModuleName,   setNewModuleName]   = useState("");
  const [nameError,       setNameError]       = useState("");
  const [createStep,      setCreateStep]      = useState(1);
  const [pendingName,     setPendingName]     = useState("");

  const openCreate = () => { setShowCreateModal(true); setCreateStep(1); setNewModuleName(""); setNameError(""); };

  const handleCreateNext = () => {
    if (!newModuleName.trim()) { setNameError("Module name is required"); return; }
    setPendingName(newModuleName.trim()); setCreateStep(2); setNameError("");
  };
  const handleCreateSave = settings => {
    setModules(p => [...p, { id: Date.now(), name: pendingName, settings }]);
    setShowCreateModal(false); setNewModuleName(""); setCreateStep(1);
  };
  const handleEditSave = settings => {
    setModules(p => p.map(m => m.id===editingModule.id ? {...m,settings} : m));
    setEditingModule(null);
  };
  const handleDelete = id => {
    if (window.confirm("Delete this OT settings module?"))
      setModules(p => p.filter(m => m.id!==id));
  };

  // Back button functionality - navigate to previous page or dashboard
  const handleBackClick = () => {
    // Check if there's a history to go back to
    if (window.history.length > 1) {
      window.history.back();
    } else {
      // If no history, navigate to dashboard or home
      // You can replace this with your actual dashboard route
      window.location.href = '/dashboard';
    }
  };

  return (
    <div className="ot-wrap">

      {/* ── Header ── */}
      <div className="ot-header">
        <div className="ot-header-left">
          <button className="ot-back-btn" onClick={handleBackClick} title="Go back">
            <BackIcon />
          </button>
          <h1 className="ot-title">Overtime Settings</h1>
        </div>
        <button className="ot-create-btn" onClick={openCreate}>
          <PlusIcon /> Create OT Settings
        </button>
      </div>

      {/* ── Table ── */}
      <div className="ot-table-wrap">
        <div className="ot-table-card">
          <table className="ot-table">
            <thead>
              <tr>
                <th className="ot-th" style={{width:"70px",textAlign:"center"}}>S.No</th>
                <th className="ot-th">Module Name</th>
                <th className="ot-th" style={{width:"180px",textAlign:"center"}}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {modules.length === 0 ? (
                <tr>
                  <td colSpan={3} className="ot-empty">
                    <div>📋</div>
                    <div style={{marginTop:"8px",fontWeight:"500"}}>No OT modules yet</div>
                    <div style={{marginTop:"4px",fontSize:"12px"}}>Click "Create OT Settings" to add one</div>
                  </td>
                </tr>
              ) : modules.map((mod, idx) => (
                <tr key={mod.id} className={idx % 2 === 0 ? "ot-tr-odd" : "ot-tr-even"}>
                  <td className="ot-td ot-td-muted" style={{textAlign:"center"}}>{idx+1}</td>
                  <td className="ot-td ot-td-name">{mod.name}</td>
                  <td className="ot-td">
                    <div className="ot-action-cell">
                      <button className="ot-btn-icon ot-btn-edit"   title="Edit"   onClick={()=>setEditingModule(mod)}><EditIcon /></button>
                      <button className="ot-btn-icon ot-btn-delete" title="Delete" onClick={()=>handleDelete(mod.id)}><DeleteIcon /></button>
                      <button className="ot-btn-icon ot-btn-assign" title="Assign" onClick={()=>setAssigningModule(mod)}><AssignIcon /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Pagination */}
          {modules.length > 0 && (
            <div className="ot-pagination">
              <button className="ot-page-btn">‹</button>
              <button className="ot-page-btn active">1</button>
              <button className="ot-page-btn">›</button>
              <div className="ot-rows-label">
                <span>Rows per page:</span>
                <select className="ot-rows-select">
                  <option>10</option><option>25</option><option>50</option>
                </select>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Create Modal ── */}
      {showCreateModal && (
        <Modal
          title={createStep===1 ? "Create OT Settings Module" : `Configure: ${pendingName}`}
          onClose={()=>{ setShowCreateModal(false); setCreateStep(1); setNewModuleName(""); }}
        >
          {createStep===1 ? (
            <div style={{maxWidth:"440px"}}>
              <p className="ot-hint">Give this overtime module a name before configuring its rules.</p>
              <label style={{display:"block",marginBottom:"7px"}} className="ot-section-title">Module Name</label>
              <input
                autoFocus
                className={`ot-name-input${nameError?" error":""}`}
                value={newModuleName}
                onChange={e=>{ setNewModuleName(e.target.value); setNameError(""); }}
                onKeyDown={e=>e.key==="Enter"&&handleCreateNext()}
                placeholder="e.g. Night Shift OT, Weekend OT…"
              />
              {nameError && <p className="ot-error-msg">{nameError}</p>}
              <div className="ot-form-footer" style={{marginTop:"22px"}}>
                <button className="ot-btn-cancel" onClick={()=>{ setShowCreateModal(false); setNewModuleName(""); }}>Cancel</button>
                <button className="ot-btn-save" onClick={handleCreateNext}>Next → Configure</button>
              </div>
            </div>
          ) : (
            <OTSettingsForm
              onSave={handleCreateSave}
              onCancel={()=>{ setShowCreateModal(false); setCreateStep(1); setNewModuleName(""); }}
            />
          )}
        </Modal>
      )}

      {/* ── Edit Modal ── */}
      {editingModule && (
        <Modal title={`Edit Module: ${editingModule.name}`} onClose={()=>setEditingModule(null)}>
          <OTSettingsForm initialData={editingModule.settings} onSave={handleEditSave} onCancel={()=>setEditingModule(null)} />
        </Modal>
      )}

      {/* ── Assign Modal ── */}
      {assigningModule && (
        <AssignModal module={assigningModule} onClose={()=>setAssigningModule(null)} />
      )}
    </div>
  );
};

export default OvertimeSettings;