import { useState } from "react";

/* ─── Icons ──────────────────────────────────────────────────── */
const EditIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
  </svg>
);
const DeleteIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"/>
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
    <path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
  </svg>
);
const AssignIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
    <polyline points="16 11 18 13 22 9"/>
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
const ChevronIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9"/>
  </svg>
);
const ChevronLeftIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 18 9 12 15 6"/>
  </svg>
);
const ChevronRightIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6"/>
  </svg>
);
const SearchIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);

/* ─── Avatar color palette ───────────────────────────────────── */
const AVATAR_COLORS = [
  "#4f7c6b","#c4a020","#7c4fc4","#c44f7c","#207cc4","#4fc47c","#c4204f","#207c4f"
];
const getAvatarColor = (name) => {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h);
  return AVATAR_COLORS[Math.abs(h) % AVATAR_COLORS.length];
};
const getInitials = (name) => {
  const parts = name.trim().split(" ");
  return parts.length >= 2
    ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    : name.slice(0, 2).toUpperCase();
};

/* ─── Scoped CSS ─────────────────────────────────────────────── */
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&display=swap');

  .ot-wrap { background: #13111a; min-height: 100vh; font-family: 'Outfit', sans-serif; }

  .ot-header {
    display: flex; align-items: center; justify-content: space-between;
    padding: 18px 28px; background: #13111a;
    border-bottom: 1px solid rgba(255,255,255,0.08);
  }
  .ot-header-left { display: flex; align-items: center; gap: 14px; }
  .ot-back-btn {
    width: 36px; height: 36px; border-radius: 50%; cursor: pointer;
    background: #8660F8; color: #fff;
    display: flex; align-items: center; justify-content: center;
    border: none; flex-shrink: 0;
    box-shadow: 0 4px 12px rgba(134,96,248,0.35);
    transition: opacity 0.18s, transform 0.18s;
  }
  .ot-back-btn:hover { opacity: 0.85; transform: scale(1.05); }
  .ot-header-text { display: flex; flex-direction: column; gap: 2px; }
  .ot-title { font-size: 20px; font-weight: 700; margin: 0; color: #fff; font-family: 'Outfit', sans-serif; }
  .ot-subtitle { font-size: 12px; color: #666; margin: 0; font-family: 'Outfit', sans-serif; font-weight: 400; }
  .ot-create-btn {
    display: inline-flex; align-items: center; gap: 7px;
    padding: 9px 20px; border-radius: 8px; border: none; cursor: pointer;
    background: #8660F8; color: #fff;
    font-family: 'Outfit', sans-serif; font-size: 13px; font-weight: 600;
    box-shadow: 0 4px 16px rgba(134,96,248,0.35); transition: background 0.2s;
  }
  .ot-create-btn:hover { background: #7550E8; }

  .ot-table-wrap { padding: 24px 28px; }
  .ot-table-card { border-radius: 12px; overflow: hidden; border: 1px solid rgba(255,255,255,0.08); background: #1c1826; }
  .ot-table { width: 100%; border-collapse: collapse; }
  .ot-table thead tr { background: #1c1826 !important; }
  .ot-th {
    padding: 13px 20px; color: #888; font-size: 12px; font-weight: 600;
    font-family: 'Outfit', sans-serif; text-align: left;
    border-bottom: 1px solid rgba(255,255,255,0.08);
    background: #1c1826; letter-spacing: 0.04em; text-transform: uppercase;
  }
  .ot-tr-odd  { background: #1c1826; transition: background 0.15s; }
  .ot-tr-even { background: #201d2b; transition: background 0.15s; }
  .ot-tr-odd:hover, .ot-tr-even:hover { background: rgba(134,96,248,0.07) !important; }
  .ot-td { padding: 15px 20px; color: #fff; font-size: 13px; font-family: 'Outfit', sans-serif; border-bottom: 1px solid rgba(255,255,255,0.06); }
  .ot-td-muted { color: #888; font-weight: 600; }
  .ot-td-name  { font-weight: 600; }
  .ot-td-sub   { font-size: 11.5px; color: #666; margin-top: 3px; font-weight: 400; }
  .ot-td-date  { color: #bbb; font-size: 13px; }

  /* Status badge */
  .ot-badge {
    display: inline-flex; align-items: center; gap: 5px;
    padding: 4px 10px; border-radius: 20px; font-size: 12px; font-weight: 600;
    font-family: 'Outfit', sans-serif;
  }
  .ot-badge-dot { width: 6px; height: 6px; border-radius: 50%; }
  .ot-badge-active   { background: rgba(34,197,94,0.15); color: #22c55e; }
  .ot-badge-inactive { background: rgba(156,163,175,0.15); color: #9ca3af; }
  .ot-badge-active .ot-badge-dot   { background: #22c55e; }
  .ot-badge-inactive .ot-badge-dot { background: #9ca3af; }

  /* Action icons — all purple by default, red for delete */
  .ot-action-cell { display: flex; align-items: center; justify-content: center; gap: 10px; }
  .ot-btn-icon {
    width: 32px; height: 32px; border-radius: 7px;
    display: flex; align-items: center; justify-content: center;
    cursor: pointer; border: none; background: rgba(134,96,248,0.12);
    transition: all 0.18s; padding: 0; color: #8660F8;
  }
  .ot-btn-delete { background: rgba(239,68,68,0.1); color: #EF4444; }
  .ot-btn-icon:hover   { background: rgba(134,96,248,0.25); transform: scale(1.1); }
  .ot-btn-delete:hover { background: rgba(239,68,68,0.22); transform: scale(1.1); }

  .ot-empty { text-align: center; padding: 52px 20px; color: #888; font-family: 'Outfit', sans-serif; font-size: 13px; }

  /* ── Pagination — matches screenshot exactly ── */
  .ot-pagination {
    display: flex; align-items: center; gap: 4px;
    padding: 14px 20px; background: #1c1826;
    border-top: 1px solid rgba(255,255,255,0.07);
    flex-wrap: wrap;
  }
  .ot-rows-label {
    display: flex; align-items: center; gap: 8px;
    color: #888; font-size: 12.5px; font-family: 'Outfit', sans-serif; margin-right: 10px;
  }
  .ot-rows-select-wrap { position: relative; display: flex; align-items: center; }
  .ot-rows-select {
    appearance: none; -webkit-appearance: none;
    background: #13111a;
    border: 1px solid rgba(255,255,255,0.12);
    color: #fff; border-radius: 7px;
    padding: 5px 28px 5px 10px; font-size: 13px; font-weight: 500; outline: none;
    font-family: 'Outfit', sans-serif; cursor: pointer; transition: border-color 0.18s; min-width: 60px;
  }
  .ot-rows-select:focus { border-color: #8660F8; }
  .ot-select-chevron { position: absolute; right: 7px; pointer-events: none; color: #888; display: flex; align-items: center; }

  .ot-page-info {
    color: #888; font-size: 12.5px; font-family: 'Outfit', sans-serif; margin-left: 6px;
  }

  /* Spacer pushes nav to the right */
  .ot-pagination-spacer { flex: 1; }

  .ot-page-nav { display: flex; align-items: center; gap: 4px; }
  .ot-page-arrow-btn {
    width: 32px; height: 32px; border-radius: 8px;
    display: flex; align-items: center; justify-content: center;
    cursor: pointer; background: transparent;
    color: #888; border: 1px solid rgba(255,255,255,0.1);
    transition: all 0.18s; user-select: none; padding: 0;
  }
  .ot-page-arrow-btn:hover:not(:disabled) { border-color: #8660F8; color: #8660F8; }
  .ot-page-arrow-btn:disabled { opacity: 0.3; cursor: not-allowed; }

  .ot-page-num {
    min-width: 32px; height: 32px; border-radius: 8px;
    display: flex; align-items: center; justify-content: center;
    cursor: pointer; font-size: 13px; font-weight: 600;
    color: #888; border: none; background: transparent;
    font-family: 'Outfit', sans-serif; transition: all 0.18s; padding: 0 6px;
    user-select: none;
  }
  .ot-page-num.active {
    background: #8660F8; color: #fff; border-radius: 8px;
    box-shadow: 0 2px 12px rgba(134,96,248,0.45);
  }
  .ot-page-num:hover:not(.active) { color: #8660F8; background: rgba(134,96,248,0.1); border-radius: 8px; }

  /* ── Settings modal ── */
  .ot-overlay {
    position: fixed; inset: 0; z-index: 1000;
    background: rgba(0,0,0,0.65);
    display: flex; align-items: center; justify-content: center;
    padding: 20px; backdrop-filter: blur(4px);
  }
  .ot-modal {
    background: #1c1826;
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 12px; width: 100%; max-width: 840px; max-height: 90vh; overflow-y: auto;
    box-shadow: 0 24px 80px rgba(0,0,0,0.5);
  }
  .ot-modal-header {
    display: flex; align-items: center; justify-content: space-between;
    padding: 16px 22px; border-bottom: 1px solid rgba(255,255,255,0.08);
    background: #1c1826; position: sticky; top: 0; z-index: 2;
    border-radius: 12px 12px 0 0;
  }
  .ot-modal-title { font-size: 15px; font-weight: 700; margin: 0; color: #fff; font-family: 'Outfit', sans-serif; }
  .ot-modal-close {
    width: 28px; height: 28px; border-radius: 50%;
    background: rgba(255,255,255,0.08); color: #888;
    border: none; cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    transition: background 0.18s, color 0.18s;
  }
  .ot-modal-close:hover { background: #EF4444; color: #fff; }
  .ot-modal-body { padding: 22px; }

  /* Form */
  .ot-section-title {
    font-size: 10.5px; font-weight: 700; letter-spacing: 0.09em;
    text-transform: uppercase; margin: 0 0 10px; color: #888; font-family: 'Outfit', sans-serif;
  }
  .ot-form-grid   { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
  .ot-radio-stack { display: flex; flex-direction: column; gap: 8px; }
  .ot-radio-row {
    display: flex; align-items: center; justify-content: space-between;
    padding: 10px 13px; border-radius: 8px; cursor: pointer;
    transition: background 0.18s, border-color 0.18s;
    border: 1.5px solid rgba(255,255,255,0.08);
    background: #1c1826;
  }
  .ot-radio-row.checked { background: rgba(134,96,248,0.14); border-color: #8660F8; }
  .ot-radio-left { display: flex; align-items: center; gap: 10px; }
  .ot-radio-dot-outer {
    width: 16px; height: 16px; border-radius: 50%; flex-shrink: 0;
    border: 2px solid rgba(255,255,255,0.2);
    display: flex; align-items: center; justify-content: center;
    transition: all 0.18s; background: transparent;
  }
  .ot-radio-dot-outer.checked { border-color: #8660F8; background: #8660F8; }
  .ot-radio-dot-inner { width: 6px; height: 6px; border-radius: 50%; background: #fff; }
  .ot-radio-label { font-size: 13px; font-weight: 500; color: #888; font-family: 'Outfit', sans-serif; }
  .ot-radio-label.checked { color: #fff; }
  .ot-radio-sub { font-size: 11px; color: #888; margin-top: 2px; font-family: 'Outfit', sans-serif; }
  .ot-mini-input {
    background: #13111a; border: 1px solid rgba(255,255,255,0.12);
    color: #fff; border-radius: 6px; padding: 4px 8px;
    font-size: 12px; outline: none; width: 84px; font-family: 'Outfit', sans-serif;
  }
  .ot-mini-input:focus { border-color: #8660F8; }
  .ot-form-footer {
    display: flex; justify-content: flex-end; gap: 10px;
    padding-top: 16px; border-top: 1px solid rgba(255,255,255,0.08); margin-top: 4px;
  }
  .ot-btn-cancel {
    padding: 9px 22px; border-radius: 8px;
    border: 1px solid rgba(255,255,255,0.1); background: transparent;
    color: #888; cursor: pointer; font-size: 13px; font-weight: 600;
    font-family: 'Outfit', sans-serif; transition: all 0.18s;
  }
  .ot-btn-cancel:hover { border-color: #8660F8; color: #8660F8; }
  .ot-btn-save {
    padding: 9px 22px; border-radius: 8px; border: none; background: #8660F8; color: #fff;
    cursor: pointer; font-size: 13px; font-weight: 600; font-family: 'Outfit', sans-serif;
    box-shadow: 0 4px 14px rgba(134,96,248,0.35); transition: background 0.18s;
  }
  .ot-btn-save:hover { background: #7550E8; }
  .ot-name-input {
    width: 100%; padding: 10px 14px; border-radius: 8px;
    border: 1.5px solid rgba(255,255,255,0.1);
    background: #13111a; color: #fff;
    font-size: 14px; outline: none; box-sizing: border-box;
    font-family: 'Outfit', sans-serif; transition: border-color 0.18s;
  }
  .ot-name-input:focus { border-color: #8660F8; }
  .ot-name-input.error { border-color: #EF4444; }
  .ot-error-msg { color: #EF4444; font-size: 12px; margin-top: 5px; font-family: 'Outfit', sans-serif; }
  .ot-hint { color: #888; font-size: 13px; margin-bottom: 18px; font-family: 'Outfit', sans-serif; }

  /* ── Assign Modal ── */
  .ae-overlay {
    position: fixed; inset: 0; z-index: 1000;
    background: rgba(0,0,0,0.70);
    display: flex; align-items: center; justify-content: center;
    padding: 20px; backdrop-filter: blur(5px);
  }
  .ae-modal {
    background: #1a1726;
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 14px; width: 100%; max-width: 900px;
    max-height: 88vh; display: flex; flex-direction: column;
    box-shadow: 0 30px 100px rgba(0,0,0,0.6);
    overflow: hidden;
  }
  .ae-header {
    display: flex; align-items: center; justify-content: space-between;
    padding: 16px 22px;
    border-bottom: 1px solid rgba(255,255,255,0.07);
    background: #1a1726; flex-shrink: 0;
  }
  .ae-header-left { display: flex; align-items: center; gap: 14px; }
  .ae-close-btn {
    width: 34px; height: 34px; border-radius: 50%; border: none; cursor: pointer;
    background: rgba(255,255,255,0.1); color: #aaa;
    display: flex; align-items: center; justify-content: center;
    font-size: 15px; font-weight: 700; transition: background 0.18s, color 0.18s;
    font-family: 'Outfit', sans-serif;
  }
  .ae-close-btn:hover { background: #EF4444; color: #fff; }
  .ae-header-title { font-size: 16px; font-weight: 700; color: #fff; font-family: 'Outfit', sans-serif; margin: 0; }
  .ae-save-btn {
    padding: 10px 26px; border-radius: 8px; border: none;
    background: #8660F8; color: #fff; cursor: pointer;
    font-size: 13px; font-weight: 700; font-family: 'Outfit', sans-serif;
    box-shadow: 0 4px 16px rgba(134,96,248,0.4); transition: background 0.18s;
  }
  .ae-save-btn:hover { background: #7550E8; }
  .ae-body { padding: 20px 22px; overflow-y: auto; flex: 1; }
  .ae-module-name { font-size: 13px; font-weight: 500; color: #aaa; margin: 0 0 16px; font-family: 'Outfit', sans-serif; }
  .ae-module-name span { color: #fff; font-weight: 600; }
  .ae-filters { display: grid; grid-template-columns: 1fr auto auto; gap: 10px; margin-bottom: 18px; }
  .ae-search-wrap { position: relative; display: flex; align-items: center; }
  .ae-search-icon { position: absolute; left: 12px; color: #666; pointer-events: none; display: flex; }
  .ae-search-input {
    width: 100%; padding: 10px 14px 10px 36px;
    background: #13111a; border: 1px solid rgba(255,255,255,0.1);
    color: #fff; border-radius: 9px; font-size: 13px; outline: none;
    font-family: 'Outfit', sans-serif; transition: border-color 0.18s; box-sizing: border-box;
  }
  .ae-search-input::placeholder { color: #555; }
  .ae-search-input:focus { border-color: #8660F8; }
  .ae-filter-select {
    appearance: none; -webkit-appearance: none;
    background: #13111a; border: 1px solid rgba(255,255,255,0.1);
    color: #888; border-radius: 9px;
    padding: 10px 36px 10px 14px; font-size: 13px; outline: none;
    font-family: 'Outfit', sans-serif; cursor: pointer; transition: border-color 0.18s;
    min-width: 150px;
  }
  .ae-filter-select:focus { border-color: #8660F8; color: #fff; }
  .ae-filter-wrap { position: relative; display: flex; align-items: center; }
  .ae-filter-chevron { position: absolute; right: 10px; pointer-events: none; color: #666; display: flex; }
  .ae-select-all-row {
    display: flex; align-items: center; gap: 10px;
    padding: 4px 0 14px; border-bottom: 1px solid rgba(255,255,255,0.06);
    margin-bottom: 4px; cursor: pointer;
  }
  .ae-cb {
    width: 18px; height: 18px; border-radius: 5px; flex-shrink: 0;
    border: 2px solid rgba(255,255,255,0.2); background: transparent;
    display: flex; align-items: center; justify-content: center; transition: all 0.18s;
  }
  .ae-cb.checked { border-color: #8660F8; background: #8660F8; }
  .ae-cb-label { font-size: 13px; font-weight: 500; color: #bbb; font-family: 'Outfit', sans-serif; }
  .ae-emp-row {
    display: flex; align-items: center; gap: 14px;
    padding: 13px 4px; border-bottom: 1px solid rgba(255,255,255,0.05);
    cursor: pointer; transition: background 0.15s; border-radius: 8px;
  }
  .ae-emp-row:hover { background: rgba(134,96,248,0.06); }
  .ae-avatar {
    width: 42px; height: 42px; border-radius: 50%; flex-shrink: 0;
    display: flex; align-items: center; justify-content: center;
    font-size: 13px; font-weight: 700; color: #fff;
    font-family: 'Outfit', sans-serif; letter-spacing: 0.03em;
  }
  .ae-emp-info { flex: 1; min-width: 0; }
  .ae-emp-name { font-size: 14px; font-weight: 600; color: #fff; font-family: 'Outfit', sans-serif; }
  .ae-emp-id   { font-size: 12px; color: #666; margin-top: 2px; font-family: 'Outfit', sans-serif; }
  .ae-radio {
    width: 20px; height: 20px; border-radius: 50%; flex-shrink: 0;
    border: 2px solid rgba(255,255,255,0.2);
    display: flex; align-items: center; justify-content: center;
    transition: all 0.18s; background: transparent;
  }
  .ae-radio.checked { border-color: #8660F8; background: #8660F8; }
  .ae-radio-dot { width: 7px; height: 7px; border-radius: 50%; background: #fff; }
`;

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
                <span style={{color:"#888",fontSize:"12px"}}>hrs</span>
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
      <div className="ot-form-grid">
        <div>
          <p className="ot-section-title">Overtime Calculation</p>
          <div className="ot-radio-stack">
            <RadioRow id="calc-fixed" label="Per hour fixed" checked={calculation==="fixed"} onChange={()=>setCalculation("fixed")}>
              <div style={{display:"flex",alignItems:"center",gap:"4px"}}>
                <span style={{color:"#888",fontSize:"13px"}}>₹</span>
                <input className="ot-mini-input" placeholder="Amount" value={fixedAmount}
                  onChange={e=>setFixedAmount(e.target.value)} onClick={()=>setCalculation("fixed")} />
              </div>
            </RadioRow>
            <RadioRow id="calc-2x" label="2× hourly rate" checked={calculation==="2x"} onChange={()=>setCalculation("2x")} />
          </div>
        </div>
        <div>
          <p className="ot-section-title" style={{visibility:"hidden"}}>.</p>
          <div className="ot-radio-stack">
            <RadioRow id="calc-1.5x"   label="1.5× hourly rate"  checked={calculation==="1.5x"}   onChange={()=>setCalculation("1.5x")} />
            <RadioRow id="calc-custom" label="Custom multiplier"  checked={calculation==="custom"} onChange={()=>setCalculation("custom")}>
              <input className="ot-mini-input" placeholder="e.g. 1.75" value={customRate}
                onChange={e=>setCustomRate(e.target.value)} onClick={()=>setCalculation("custom")} />
            </RadioRow>
          </div>
        </div>
      </div>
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
      <div className="ot-form-footer">
        <button className="ot-btn-cancel" onClick={onCancel}>Cancel</button>
        <button className="ot-btn-save" onClick={()=>onSave({eligibility,customHours,minBlock,customMinutes,calculation,fixedAmount,customRate,weekOff,approval})}>
          Save Settings
        </button>
      </div>
    </div>
  );
};

/* ─── Settings Modal ─────────────────────────────────────────── */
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

/* ─── ASSIGN EMPLOYEES MODAL ─────────────────────────────────── */
const EMPLOYEES = [
  { id: "JST0001", name: "Rocking" },
  { id: "JST0002", name: "Suriya" },
  { id: "JST0003", name: "Babu" },
  { id: "JST0004", name: "Bhushan" },
  { id: "JST0005", name: "G Manikam" },
  { id: "JST0006", name: "Kunal" },
  { id: "JST0007", name: "Priya Sharma" },
  { id: "JST0008", name: "Arun Kumar" },
  { id: "JST0009", name: "Divya Nair" },
  { id: "JST0010", name: "Ravi Teja" },
];
const BRANCHES = ["Branch A", "Branch B", "Branch C"];
const DEPARTMENTS = ["Engineering", "HR", "Finance", "Operations"];

const AssignModal = ({ module, onClose }) => {
  const [selected,   setSelected]   = useState([]);
  const [search,     setSearch]     = useState("");
  const [branch,     setBranch]     = useState("");
  const [department, setDepartment] = useState("");

  const filtered = EMPLOYEES.filter(e => {
    const q = search.toLowerCase();
    return e.name.toLowerCase().includes(q) || e.id.toLowerCase().includes(q);
  });

  const allSelected = filtered.length > 0 && filtered.every(e => selected.includes(e.id));
  const toggleAll   = () => {
    if (allSelected) setSelected(p => p.filter(id => !filtered.find(e => e.id === id)));
    else setSelected(p => [...new Set([...p, ...filtered.map(e => e.id)])]);
  };
  const toggleOne = (id) => setSelected(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id]);

  return (
    <div className="ae-overlay">
      <div className="ae-modal">
        <div className="ae-header">
          <div className="ae-header-left">
            <button className="ae-close-btn" onClick={onClose}>✕</button>
            <h2 className="ae-header-title">Assign Employees</h2>
          </div>
          <button className="ae-save-btn" onClick={onClose}>
            Save Changes{selected.length > 0 ? ` (${selected.length})` : ""}
          </button>
        </div>
        <div className="ae-body">
          <p className="ae-module-name">Name: <span>{module.name}</span></p>
          <div className="ae-filters">
            <div className="ae-search-wrap">
              <span className="ae-search-icon"><SearchIcon /></span>
              <input className="ae-search-input" placeholder="Search employees..." value={search} onChange={e=>setSearch(e.target.value)} />
            </div>
            <div className="ae-filter-wrap">
              <select className="ae-filter-select" value={branch} onChange={e=>setBranch(e.target.value)}>
                <option value="">Select Branch</option>
                {BRANCHES.map(b=><option key={b} value={b}>{b}</option>)}
              </select>
              <span className="ae-filter-chevron"><ChevronIcon /></span>
            </div>
            <div className="ae-filter-wrap">
              <select className="ae-filter-select" value={department} onChange={e=>setDepartment(e.target.value)}>
                <option value="">Select Department</option>
                {DEPARTMENTS.map(d=><option key={d} value={d}>{d}</option>)}
              </select>
              <span className="ae-filter-chevron"><ChevronIcon /></span>
            </div>
          </div>
          <div className="ae-select-all-row" onClick={toggleAll}>
            <div className={`ae-cb${allSelected?" checked":""}`}>
              {allSelected && <span style={{color:"#fff",fontSize:"11px",fontWeight:"bold",lineHeight:1}}>✓</span>}
            </div>
            <span className="ae-cb-label">Select All</span>
          </div>
          {filtered.length === 0 ? (
            <div style={{textAlign:"center",padding:"40px 0",color:"#555",fontFamily:"'Outfit',sans-serif",fontSize:"13px"}}>No employees found</div>
          ) : filtered.map(emp => {
            const isChecked = selected.includes(emp.id);
            return (
              <div key={emp.id} className="ae-emp-row" onClick={()=>toggleOne(emp.id)}>
                <div className="ae-avatar" style={{background:getAvatarColor(emp.name)}}>{getInitials(emp.name)}</div>
                <div className="ae-emp-info">
                  <div className="ae-emp-name">{emp.name}</div>
                  <div className="ae-emp-id">{emp.id}</div>
                </div>
                <div className={`ae-radio${isChecked?" checked":""}`}>
                  {isChecked && <div className="ae-radio-dot" />}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ─── Status Badge ───────────────────────────────────────────── */
const StatusBadge = ({ active }) => (
  <span className={`ot-badge ${active ? "ot-badge-active" : "ot-badge-inactive"}`}>
    <span className="ot-badge-dot" />
    {active ? "Active" : "Inactive"}
  </span>
);

/* ─── Pagination ─────────────────────────────────────────────── */
const Pagination = ({ total, rowsPerPage, page, onPage, onRowsChange }) => {
  const totalPages = Math.max(1, Math.ceil(total / rowsPerPage));
  const start = (page - 1) * rowsPerPage + 1;
  const end   = Math.min(page * rowsPerPage, total);

  const getPages = () => {
    const pages = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (page > 3) pages.push("...");
      for (let i = Math.max(2, page-1); i <= Math.min(totalPages-1, page+1); i++) pages.push(i);
      if (page < totalPages - 2) pages.push("...");
      pages.push(totalPages);
    }
    return pages;
  };

  return (
    <div className="ot-pagination">
      {/* Rows per page */}
      <div className="ot-rows-label">
        <span>Rows per page:</span>
        <div className="ot-rows-select-wrap">
          <select className="ot-rows-select" value={rowsPerPage} onChange={e=>{ onRowsChange(Number(e.target.value)); onPage(1); }}>
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>
          <span className="ot-select-chevron"><ChevronIcon /></span>
        </div>
      </div>

      {/* Showing info */}
      <span className="ot-page-info">Showing {start}–{end} of {total}</span>

      <div className="ot-pagination-spacer" />

      {/* Page nav */}
      <div className="ot-page-nav">
        <button className="ot-page-arrow-btn" onClick={()=>onPage(page-1)} disabled={page===1}>
          <ChevronLeftIcon />
        </button>

        {getPages().map((p, i) =>
          p === "..." ? (
            <span key={`dot-${i}`} style={{color:"#666",padding:"0 4px",fontSize:"13px",fontFamily:"'Outfit',sans-serif"}}>…</span>
          ) : (
            <button key={p} className={`ot-page-num${p===page?" active":""}`} onClick={()=>onPage(p)}>{p}</button>
          )
        )}

        <button className="ot-page-arrow-btn" onClick={()=>onPage(page+1)} disabled={page===totalPages}>
          <ChevronRightIcon />
        </button>
      </div>
    </div>
  );
};

/* ─── Main ───────────────────────────────────────────────────── */
const OvertimeSettings = () => {
  injectStyles();

  const [modules, setModules] = useState([
    { id: 1, name: "Standard Overtime",    subtitle: "All staff regular OT rules",       createdOn: "Oct 12, 2023", active: true,  settings: null },
    { id: 2, name: "Night Shift Premium",  subtitle: "Night shift specific calculations", createdOn: "Nov 05, 2023", active: true,  settings: null },
    { id: 3, name: "Holiday Multiplier",   subtitle: "2× OT for public holidays",        createdOn: "Dec 01, 2023", active: false, settings: null },
  ]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingModule,   setEditingModule]   = useState(null);
  const [assigningModule, setAssigningModule] = useState(null);
  const [newModuleName,   setNewModuleName]   = useState("");
  const [nameError,       setNameError]       = useState("");
  const [createStep,      setCreateStep]      = useState(1);
  const [pendingName,     setPendingName]     = useState("");
  const [page,            setPage]            = useState(1);
  const [rowsPerPage,     setRowsPerPage]     = useState(10);

  const openCreate = () => { setShowCreateModal(true); setCreateStep(1); setNewModuleName(""); setNameError(""); };
  const handleCreateNext = () => {
    if (!newModuleName.trim()) { setNameError("Module name is required"); return; }
    setPendingName(newModuleName.trim()); setCreateStep(2); setNameError("");
  };
  const handleCreateSave = settings => {
    const now = new Date();
    const createdOn = now.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
    setModules(p => [...p, { id: Date.now(), name: pendingName, subtitle: "", createdOn, active: true, settings }]);
    setShowCreateModal(false); setNewModuleName(""); setCreateStep(1);
  };
  const handleEditSave = settings => {
    setModules(p => p.map(m => m.id===editingModule.id ? {...m, settings} : m));
    setEditingModule(null);
  };
  const handleDelete = id => {
    if (window.confirm("Delete this OT settings module?"))
      setModules(p => p.filter(m => m.id !== id));
  };
  const handleBackClick = () => {
    if (window.history.length > 1) window.history.back();
    else window.location.href = '/dashboard';
  };

  const paged = modules.slice((page-1)*rowsPerPage, page*rowsPerPage);

  return (
    <div className="ot-wrap">
      <div className="ot-header">
        <div className="ot-header-left">
          <button className="ot-back-btn" onClick={handleBackClick} title="Go back"><BackIcon /></button>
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
                <th className="ot-th" style={{width:"70px",textAlign:"center"}}>S.No</th>
                <th className="ot-th">Module Name</th>
                <th className="ot-th">Created On</th>
                <th className="ot-th">Status</th>
                <th className="ot-th" style={{width:"160px",textAlign:"center"}}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={5} className="ot-empty">
                    <div>📋</div>
                    <div style={{marginTop:"8px",fontWeight:"500"}}>No OT modules yet</div>
                    <div style={{marginTop:"4px",fontSize:"12px"}}>Click "Create OT Settings" to add one</div>
                  </td>
                </tr>
              ) : paged.map((mod, idx) => (
                <tr key={mod.id} className={idx % 2 === 0 ? "ot-tr-odd" : "ot-tr-even"}>
                  <td className="ot-td ot-td-muted" style={{textAlign:"center"}}>
                    {String((page-1)*rowsPerPage + idx + 1).padStart(2, "0")}
                  </td>
                  <td className="ot-td">
                    <div className="ot-td-name">{mod.name}</div>
                    {mod.subtitle && <div className="ot-td-sub">{mod.subtitle}</div>}
                  </td>
                  <td className="ot-td ot-td-date">{mod.createdOn}</td>
                  <td className="ot-td"><StatusBadge active={mod.active} /></td>
                  <td className="ot-td">
                    <div className="ot-action-cell">
                      <button className="ot-btn-icon" title="Assign" onClick={()=>setAssigningModule(mod)}><AssignIcon /></button>
                      <button className="ot-btn-icon" title="Edit"   onClick={()=>setEditingModule(mod)}><EditIcon /></button>
                      <button className="ot-btn-icon ot-btn-delete" title="Delete" onClick={()=>handleDelete(mod.id)}><DeleteIcon /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {modules.length > 0 && (
            <Pagination total={modules.length} rowsPerPage={rowsPerPage} page={page} onPage={setPage} onRowsChange={setRowsPerPage} />
          )}
        </div>
      </div>

      {/* Create Modal */}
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
            <OTSettingsForm onSave={handleCreateSave} onCancel={()=>{ setShowCreateModal(false); setCreateStep(1); setNewModuleName(""); }} />
          )}
        </Modal>
      )}

      {/* Edit Modal */}
      {editingModule && (
        <Modal title={`Edit Module: ${editingModule.name}`} onClose={()=>setEditingModule(null)}>
          <OTSettingsForm initialData={editingModule.settings} onSave={handleEditSave} onCancel={()=>setEditingModule(null)} />
        </Modal>
      )}

      {/* Assign Modal */}
      {assigningModule && (
        <AssignModal module={assigningModule} onClose={()=>setAssigningModule(null)} />
      )}
    </div>
  );
};

export default OvertimeSettings;