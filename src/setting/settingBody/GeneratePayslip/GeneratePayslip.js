import React, { useState } from 'react';
import axios from 'axios';
import { pdf } from '@react-pdf/renderer';
import SalarySlip from '../../../components/PDF/SalarySlip';

// ── Icons ──────────────────────────────────────────────────────
const BackIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 18 9 12 15 6" />
  </svg>
);
const ChevronIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9" />
  </svg>
);
const ArrowRightIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
);
const CheckIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);
const LinkIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
  </svg>
);
const CopyIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="9" y="9" width="13" height="13" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);

// ── Constants ──────────────────────────────────────────────────
const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December"
];
const YEARS = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);
const MONTH_NUM = {
  January:"01", February:"02", March:"03",   April:"04",
  May:"05",     June:"06",     July:"07",     August:"08",
  September:"09", October:"10", November:"11", December:"12"
};
const STEPS = [
  { label: "Fetching salary data",  subLabel: "Loading data from server…",   icon: "📋" },
  { label: "Generating PDF",        subLabel: "Rendering payslip document…", icon: "📄" },
  { label: "Uploading to server",   subLabel: "Sending PDF to backend…",     icon: "☁️"  },
];

// ─────────────────────────────────────────────────────────────
// ── MOCK DATA — exact shape your API returns ──────────────────
// Replace this with your real API call once backend is ready
// ─────────────────────────────────────────────────────────────
const getMockData = (userId, month, year) => ({
  // ── Root salary fields ──────────────────────────────────────
  basicPay:              50000,
  basicPayYearly:        600000,
  hraPay:                20000,
  hraPayYearly:          240000,
  grossSalary:           78000,
  netSalary:             66800,

  // ── allowanceList — your API's array ───────────────────────
  allowanceList: [
    { name: "Transport Allowance", monthlyAmount: 5000,  yearlyAmount: 60000  },
    { name: "Medical Allowance",   monthlyAmount: 3000,  yearlyAmount: 36000  },
    { name: "Special Allowance",   monthlyAmount: 2000,  yearlyAmount: 24000  },
    { name: "Statutory Bonus",     monthlyAmount: 1000,  yearlyAmount: 12000  },
  ],

  // ── deductionList — your API's array ───────────────────────
  deductionList: [
    { name: "Provident Fund",   monthlyAmount: 6000, yearlyAmount: 72000 },
    { name: "Professional Tax", monthlyAmount: 200,  yearlyAmount: 2400  },
    { name: "TDS",              monthlyAmount: 5000, yearlyAmount: 60000 },
    { name: "ESI",              monthlyAmount: 0,    yearlyAmount: 0     },
    { name: "LWF",              monthlyAmount: 0,    yearlyAmount: 0     },
  ],

  // ── Employee details ────────────────────────────────────────
  userDetails: [{
    employee_id:   `EMP${String(userId).padStart(3,"0")}`,
    full_name:     "John Doe",
    pfNumber:      "PF123456789",
    esiNumber:     "ESI987654321",
    dateOfJoining: "2021-06-01",
    designation:   "Software Developer",
    department:    "IT",
    branch:        "Head Office",
    panNumber:     "ABCDE1234F",
    uanNumber:     "UAN112233445",
    bankDetails: {
      bankAccountNumber: "1234567890123",
      ifscCode:          "SBIN0001234",
    },
  }],

  // ── Attendance / pay days ───────────────────────────────────
  earnedSalary: {
    netPayDays:  "26",
    presentDays: "26",
    lop:         "0",
  },

  // ── Company ────────────────────────────────────────────────
  companyDetails: {
    name:    "Acme Technologies Pvt. Ltd.",
    address: "123 Business Park, Chennai",
  },
});

// ─────────────────────────────────────────────────────────────
// ── JSON → SalarySlip props mapper ───────────────────────────
// Converts your API JSON (with allowanceList + deductionList)
// into the exact props your SalarySlip PDF component expects
// ─────────────────────────────────────────────────────────────
const mapJsonToSlipProps = (raw, month, year) => {

  // ── Helper: find item in deductionList by keyword ─────────
  const findDed = (...keywords) =>
    (raw.deductionList || []).find(d =>
      keywords.some(k => (d.name || "").toLowerCase().includes(k.toLowerCase()))
    ) || { monthlyAmount: 0, yearlyAmount: 0 };

  // ── Map deductionList → individual fields ─────────────────
  const pfRow   = findDed("provident", "pf");
  const esiRow  = findDed("esi");
  const ptRow   = findDed("professional tax", "prof tax", "pt");
  const lwfRow  = findDed("lwf", "labour welfare", "welfare");
  const tdsRow  = findDed("tds", "tax deducted", "income tax");

  // ── mainData — what SalarySlip.jsx reads ─────────────────
  const mainData = {
    basicPay:              Number(raw.basicPay        || 0),
    basicPayYearly:        Number(raw.basicPayYearly   || 0),
    hraPay:                Number(raw.hraPay           || 0),
    hraPayYearly:          Number(raw.hraPayYearly     || 0),
    grossSalary:           Number(raw.grossSalary      || 0),
    netSalary:             Number(raw.netSalary        || 0),

    // Deductions mapped from deductionList[]
    employeePf:            Number(pfRow.monthlyAmount  || 0),
    employeePfYearly:      Number(pfRow.yearlyAmount   || 0),
    employeeEsi:           Number(esiRow.monthlyAmount || 0),
    employeeEsiYearly:     Number(esiRow.yearlyAmount  || 0),
    professionalTax:       Number(ptRow.monthlyAmount  || 0),
    professionalTaxYearly: Number(ptRow.yearlyAmount   || 0),
    lwfAmount:             Number(lwfRow.monthlyAmount || 0),
    tdsAmount:             Number(tdsRow.monthlyAmount || 0),
    tdsAmountYearly:       Number(tdsRow.yearlyAmount  || 0),

    // allowanceList → split:
    // Standard ones (Basic/HRA handled above as root fields)
    // Everything else goes into newAllowanceList for SalarySlip
    allowanceList:    [],   // SalarySlip reads basic/hra from root fields
    newAllowanceList: (raw.allowanceList || []).map(a => ({
      name:          a.name          || "",
      monthlyAmount: Number(a.monthlyAmount || a.amount || 0),
      yearlyAmount:  Number(a.yearlyAmount  || 0),
    })),
  };

  // ── userDetails array ─────────────────────────────────────
  const empArr = Array.isArray(raw.userDetails) ? raw.userDetails : [raw.userDetails || {}];
  const emp    = empArr[0] || {};
  const userDetails = [{
    employee_id:   emp.employee_id   || emp.employeeId || "",
    full_name:     emp.full_name     || emp.name       || "",
    pfNumber:      emp.pfNumber      || emp.pf_number  || "",
    esiNumber:     emp.esiNumber     || emp.esi_number || "",
    dateOfJoining: emp.dateOfJoining || emp.doj        || "",
    designation:   emp.designation   || "",
    department:    emp.department    || "",
    branch:        emp.branch        || emp.branchName || "",
    panNumber:     emp.panNumber     || emp.pan_number || "",
    uanNumber:     emp.uanNumber     || emp.uan_number || "",
    bankDetails: {
      bankAccountNumber: emp.bankDetails?.bankAccountNumber || emp.bank_account || "",
      ifscCode:          emp.bankDetails?.ifscCode          || emp.ifsc_code    || "",
    },
  }];

  // ── earnedSalary ─────────────────────────────────────────
  const att = raw.earnedSalary || {};
  const earnedSalary = {
    netPayDays:  att.netPayDays  || att.net_pay_days  || "",
    presentDays: att.presentDays || att.present_days  || "",
    lop:         att.lop         || "0",
  };

  // ── company ───────────────────────────────────────────────
  const companyDetails = raw.companyDetails || {};
  const companyName    = companyDetails.name || companyDetails.company_name || "";

  // ── month as "YYYY-MM" for SalarySlip ────────────────────
  const monthStr = `${year}-${MONTH_NUM[month]}`;

  return { mainData, userDetails, earnedSalary, month: monthStr, companyDetails, companyName };
};

// ── Generating Modal ───────────────────────────────────────────
const GeneratingModal = ({ visible, currentStep, done, error, generatedLink, onClose }) => {
  const [copied, setCopied] = useState(false);
  if (!visible) return null;
  const handleCopy = () => {
    navigator.clipboard.writeText(generatedLink).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 1000,
      background: "rgba(0,0,0,0.75)",
      display: "flex", alignItems: "center", justifyContent: "center",
      backdropFilter: "blur(4px)",
    }}>
      <div style={{
        background: "#12141c", border: "1px solid rgba(255,255,255,0.1)",
        borderRadius: "20px", padding: "36px 40px",
        width: "100%", maxWidth: "420px",
        boxShadow: "0 24px 60px rgba(0,0,0,0.6)",
      }}>

        {/* ── DONE ── */}
        {done && !error ? (
          <>
            <div style={{ textAlign: "center", marginBottom: "20px" }}>
              <div style={{
                width: "64px", height: "64px", borderRadius: "50%",
                background: "rgba(16,185,129,0.15)", border: "2px solid rgba(16,185,129,0.4)",
                display: "flex", alignItems: "center", justifyContent: "center",
                margin: "0 auto", color: "#34d399",
              }}><CheckIcon /></div>
            </div>
            <h2 style={{ textAlign: "center", margin: "0 0 6px", fontSize: "17px", fontWeight: "700", color: "#34d399" }}>
              Payslip Ready!
            </h2>
            <p style={{ textAlign: "center", margin: "0 0 24px", fontSize: "12px", color: "#6b7280" }}>
              Generated successfully. Open or copy the link below.
            </p>
            <div style={{
              background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.09)",
              borderRadius: "10px", padding: "12px 14px", marginBottom: "14px",
              display: "flex", alignItems: "center", gap: "10px",
            }}>
              <LinkIcon />
              <span style={{ fontSize: "12px", color: "#a5b4fc", flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {generatedLink}
              </span>
              <button onClick={handleCopy} style={{
                background: copied ? "rgba(16,185,129,0.15)" : "rgba(255,255,255,0.06)",
                border: `1px solid ${copied ? "rgba(16,185,129,0.3)" : "rgba(255,255,255,0.1)"}`,
                borderRadius: "6px", padding: "4px 8px",
                color: copied ? "#34d399" : "#9ca3af",
                fontSize: "11px", fontWeight: "600", cursor: "pointer",
                display: "flex", alignItems: "center", gap: "4px", flexShrink: 0,
              }}>
                <CopyIcon />{copied ? "Copied!" : "Copy"}
              </button>
            </div>
            <button onClick={() => { window.open(generatedLink, "_blank"); onClose(); }} style={{
              width: "100%", padding: "12px", borderRadius: "12px", border: "none",
              background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
              color: "#fff", fontSize: "14px", fontWeight: "700", cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
              marginBottom: "10px",
            }}>
              <LinkIcon /> Open Payslip
            </button>
            <button onClick={onClose} style={{
              width: "100%", padding: "10px", borderRadius: "12px",
              border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.04)",
              color: "#9ca3af", fontSize: "13px", fontWeight: "600", cursor: "pointer",
            }}>Close</button>
          </>

        ) : error ? (
          /* ── ERROR ── */
          <>
            <div style={{ textAlign: "center", marginBottom: "20px" }}>
              <div style={{
                width: "64px", height: "64px", borderRadius: "50%",
                background: "rgba(239,68,68,0.15)", border: "2px solid rgba(239,68,68,0.4)",
                display: "flex", alignItems: "center", justifyContent: "center",
                margin: "0 auto", fontSize: "28px",
              }}>❌</div>
            </div>
            <h2 style={{ textAlign: "center", margin: "0 0 6px", fontSize: "17px", fontWeight: "700", color: "#f87171" }}>
              Generation Failed
            </h2>
            <p style={{ textAlign: "center", margin: "0 0 24px", fontSize: "12px", color: "#6b7280" }}>{error}</p>
            <button onClick={onClose} style={{
              width: "100%", padding: "10px", borderRadius: "12px",
              border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.04)",
              color: "#9ca3af", fontSize: "13px", fontWeight: "600", cursor: "pointer",
            }}>Close</button>
          </>

        ) : (
          /* ── LOADING ── */
          <>
            <div style={{ textAlign: "center", marginBottom: "24px" }}>
              <div style={{ width: "64px", height: "64px", margin: "0 auto", position: "relative" }}>
                <div style={{
                  width: "64px", height: "64px", borderRadius: "50%",
                  border: "3px solid rgba(99,102,241,0.15)", borderTopColor: "#6366f1",
                  animation: "spin 0.9s linear infinite", position: "absolute",
                }} />
                <div style={{
                  width: "48px", height: "48px", borderRadius: "50%",
                  border: "3px solid rgba(139,92,246,0.1)", borderBottomColor: "#8b5cf6",
                  animation: "spin 1.4s linear infinite reverse",
                  position: "absolute", top: "8px", left: "8px",
                }} />
                <div style={{
                  position: "absolute", inset: 0,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "20px",
                }}>🧾</div>
              </div>
            </div>
            <h2 style={{ textAlign: "center", margin: "0 0 6px", fontSize: "17px", fontWeight: "700", color: "#e2e4f0" }}>
              Generating Payslip…
            </h2>
            <p style={{ textAlign: "center", margin: "0 0 28px", fontSize: "12px", color: "#6b7280" }}>
              Please wait, this may take up to a minute…
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "24px" }}>
              {STEPS.map((step, i) => {
                const isActive  = i === currentStep;
                const isDone    = i < currentStep;
                const isPending = i > currentStep;
                return (
                  <div key={i} style={{
                    display: "flex", alignItems: "center", gap: "12px",
                    padding: "10px 14px", borderRadius: "10px",
                    background: isActive ? "rgba(99,102,241,0.1)" : isDone ? "rgba(16,185,129,0.07)" : "rgba(255,255,255,0.03)",
                    border: `1px solid ${isActive ? "rgba(99,102,241,0.25)" : isDone ? "rgba(16,185,129,0.2)" : "rgba(255,255,255,0.05)"}`,
                    transition: "all 0.3s",
                  }}>
                    <div style={{
                      width: "28px", height: "28px", borderRadius: "50%", flexShrink: 0,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      background: isActive ? "rgba(99,102,241,0.2)" : isDone ? "rgba(16,185,129,0.2)" : "rgba(255,255,255,0.06)",
                      border: `1.5px solid ${isActive ? "#6366f1" : isDone ? "#10b981" : "rgba(255,255,255,0.1)"}`,
                    }}>
                      {isDone
                        ? <span style={{ fontSize: "13px", color: "#34d399" }}>✓</span>
                        : isActive
                          ? <div style={{ width: "10px", height: "10px", borderRadius: "50%", border: "2px solid #818cf8", borderTopColor: "transparent", animation: "spin 0.7s linear infinite" }} />
                          : <span style={{ fontSize: "11px", color: "#4b5563", fontWeight: "700" }}>{i + 1}</span>
                      }
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: "13px", fontWeight: "600", color: isActive ? "#c4b5fd" : isDone ? "#6ee7b7" : "#6b7280" }}>
                        {step.label}
                      </div>
                      {isActive && (
                        <div style={{ fontSize: "11px", color: "#818cf8", marginTop: "2px", animation: "pulse 1.5s ease-in-out infinite" }}>
                          {step.subLabel}
                        </div>
                      )}
                      {isDone && <div style={{ fontSize: "11px", color: "#4b5563", marginTop: "2px" }}>Completed</div>}
                    </div>
                    <span style={{ fontSize: "16px", flexShrink: 0, opacity: isPending ? 0.3 : 1 }}>{step.icon}</span>
                  </div>
                );
              })}
            </div>
            <div style={{ height: "4px", borderRadius: "2px", background: "rgba(255,255,255,0.06)", overflow: "hidden" }}>
              <div style={{
                height: "100%", borderRadius: "2px",
                background: "linear-gradient(90deg,#6366f1,#8b5cf6)",
                width: `${Math.round(((currentStep + 0.5) / STEPS.length) * 100)}%`,
                transition: "width 0.5s ease",
              }} />
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// ── Link Modal ─────────────────────────────────────────────────
const LinkModal = ({ visible, link, onClose }) => {
  const [copied, setCopied] = useState(false);
  if (!visible) return null;
  const handleCopy = () => {
    navigator.clipboard.writeText(link).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };
  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 1000,
      background: "rgba(0,0,0,0.75)",
      display: "flex", alignItems: "center", justifyContent: "center",
      backdropFilter: "blur(4px)",
    }}>
      <div style={{
        background: "#12141c", border: "1px solid rgba(255,255,255,0.1)",
        borderRadius: "20px", padding: "32px 36px",
        width: "100%", maxWidth: "420px",
        boxShadow: "0 24px 60px rgba(0,0,0,0.6)",
      }}>
        <div style={{ textAlign: "center", marginBottom: "18px" }}>
          <div style={{
            width: "56px", height: "56px", borderRadius: "50%",
            background: "rgba(16,185,129,0.15)", border: "2px solid rgba(16,185,129,0.4)",
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto", color: "#34d399",
          }}><CheckIcon /></div>
        </div>
        <h2 style={{ textAlign: "center", margin: "0 0 4px", fontSize: "16px", fontWeight: "700", color: "#34d399" }}>
          Payslip Link
        </h2>
        <p style={{ textAlign: "center", margin: "0 0 20px", fontSize: "12px", color: "#6b7280" }}>
          Already generated — use the link below.
        </p>
        <div style={{
          background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.09)",
          borderRadius: "10px", padding: "12px 14px", marginBottom: "14px",
          display: "flex", alignItems: "center", gap: "10px",
        }}>
          <LinkIcon />
          <span style={{ fontSize: "12px", color: "#a5b4fc", flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {link}
          </span>
          <button onClick={handleCopy} style={{
            background: copied ? "rgba(16,185,129,0.15)" : "rgba(255,255,255,0.06)",
            border: `1px solid ${copied ? "rgba(16,185,129,0.3)" : "rgba(255,255,255,0.1)"}`,
            borderRadius: "6px", padding: "4px 8px",
            color: copied ? "#34d399" : "#9ca3af",
            fontSize: "11px", fontWeight: "600", cursor: "pointer",
            display: "flex", alignItems: "center", gap: "4px", flexShrink: 0,
          }}>
            <CopyIcon />{copied ? "Copied!" : "Copy"}
          </button>
        </div>
        <button onClick={() => { window.open(link, "_blank"); onClose(); }} style={{
          width: "100%", padding: "11px", borderRadius: "12px", border: "none",
          background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
          color: "#fff", fontSize: "13px", fontWeight: "700", cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
          marginBottom: "10px",
        }}>
          <LinkIcon /> Open Payslip
        </button>
        <button onClick={onClose} style={{
          width: "100%", padding: "9px", borderRadius: "12px",
          border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.04)",
          color: "#9ca3af", fontSize: "13px", fontWeight: "600", cursor: "pointer",
        }}>Close</button>
      </div>
    </div>
  );
};

// ── Month Row ──────────────────────────────────────────────────
const MonthRowItem = ({ month, year, cachedLink, onArrowClick }) => {
  const [hov, setHov] = useState(false);
  const hasLink = !!cachedLink;
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "16px 22px",
        background: hov ? "#17192a" : "#12141c",
        border: `1px solid ${hasLink ? "rgba(16,185,129,0.2)" : "rgba(255,255,255,0.07)"}`,
        borderRadius: "12px", transition: "background 0.15s, border-color 0.15s",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
        <div style={{
          padding: "5px 12px", borderRadius: "7px",
          background: hasLink ? "rgba(16,185,129,0.1)" : "rgba(255,255,255,0.05)",
          border: `1px solid ${hasLink ? "rgba(16,185,129,0.25)" : "rgba(255,255,255,0.09)"}`,
          fontSize: "11px", fontWeight: "700", letterSpacing: "0.07em",
          color: hasLink ? "#34d399" : "#6b7280",
        }}>
          {month.slice(0, 3).toUpperCase()}
        </div>
        <span style={{ fontSize: "15px", fontWeight: "600", color: "#e2e4f0" }}>
          {month} {year}
        </span>
        {hasLink && (
          <span style={{
            fontSize: "11px", color: "#34d399",
            background: "rgba(16,185,129,0.08)",
            border: "1px solid rgba(16,185,129,0.2)",
            borderRadius: "20px", padding: "2px 10px", fontWeight: "500",
          }}>✓ Generated</span>
        )}
      </div>
      <button
        onClick={onArrowClick}
        title={hasLink ? "View payslip link" : "Generate payslip"}
        style={{
          width: "34px", height: "34px", borderRadius: "9px",
          border: `1px solid ${hasLink ? "rgba(16,185,129,0.3)" : "rgba(255,255,255,0.1)"}`,
          background: hasLink ? "rgba(16,185,129,0.1)" : "rgba(255,255,255,0.05)",
          color: hasLink ? "#34d399" : "#9ca3af",
          display: "flex", alignItems: "center", justifyContent: "center",
          cursor: "pointer", transition: "background 0.15s", flexShrink: 0,
        }}
        onMouseEnter={e => e.currentTarget.style.background = hasLink ? "rgba(16,185,129,0.2)" : "rgba(255,255,255,0.1)"}
        onMouseLeave={e => e.currentTarget.style.background = hasLink ? "rgba(16,185,129,0.1)" : "rgba(255,255,255,0.05)"}
      >
        <ArrowRightIcon />
      </button>
    </div>
  );
};

// ── Main ───────────────────────────────────────────────────────
const GeneratePayslip = () => {
  const userData = JSON.parse(localStorage.getItem("user_data") || "{}");
  const userId   = userData?.user_id || userData?.userId || userData?.id || "1";

  const [selectedYear,  setSelectedYear]  = useState(new Date().getFullYear());
  const [visibleMonths, setVisibleMonths] = useState(MONTHS);
  const [linkCache,     setLinkCache]     = useState({});

  const [genModal,    setGenModal]    = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [genDone,     setGenDone]     = useState(false);
  const [genError,    setGenError]    = useState("");
  const [genLink,     setGenLink]     = useState("");

  const [linkModal,    setLinkModal]    = useState(false);
  const [linkModalUrl, setLinkModalUrl] = useState("");

  const delay = (ms) => new Promise(res => setTimeout(res, ms));

  const handleArrowClick = (month, year) => {
    const key = `${month}-${year}`;
    if (linkCache[key]) {
      setLinkModalUrl(linkCache[key]);
      setLinkModal(true);
      return;
    }
    runGenerate(month, year, key);
  };

  const runGenerate = async (month, year, cacheKey) => {
    setGenModal(true);
    setGenDone(false);
    setGenError("");
    setGenLink("");
    setCurrentStep(0);

    try {
      // ══════════════════════════════════════════════════════
      // STEP 0 — Get JSON data
      // ══════════════════════════════════════════════════════
      await delay(500);

      let raw;

      try {
        // Try real API first
        const res = await axios.get("/api/salary", {
          params: { userId, month: MONTH_NUM[month], year: String(year) },
          timeout: 8000,
        });
        raw = res.data?.data || res.data;
        console.log("✅ API data received:", raw);
      } catch (apiErr) {
        // API failed — use mock data (this is expected during dev)
        console.warn("⚠️ API failed, using mock data:", apiErr.message);
        raw = getMockData(userId, month, year);
      }

      // ── Convert JSON → SalarySlip props ──────────────────
      const slipProps = mapJsonToSlipProps(raw, month, year);
      console.log("📋 Mapped slip props:", slipProps);

      setCurrentStep(1);

      // ══════════════════════════════════════════════════════
      // STEP 1 — JSON → PDF blob
      // ══════════════════════════════════════════════════════
      await delay(300);

      const pdfDoc = (
        <SalarySlip
          mainData={slipProps.mainData}
          userDetails={slipProps.userDetails}
          month={slipProps.month}
          companyDetails={slipProps.companyDetails}
          earnedSalary={slipProps.earnedSalary}
          companyName={slipProps.companyName}
        />
      );

      const blob = await pdf(pdfDoc).toBlob();
      console.log("📄 PDF blob generated, size:", blob.size, "bytes");

      await delay(200);
      setCurrentStep(2);

      // ══════════════════════════════════════════════════════
      // STEP 2 — Upload PDF blob → server → get link
      // ══════════════════════════════════════════════════════
      await delay(300);

      const fileName = `payslip_${userId}_${MONTH_NUM[month]}_${year}.pdf`;
      const formData = new FormData();
      formData.append("file",   blob, fileName);
      formData.append("userId", String(userId));
      formData.append("month",  MONTH_NUM[month]);
      formData.append("year",   String(year));

      let finalLink = "";

      try {
        // Try real upload endpoint
        const uploadRes = await axios.post("/api/upload-payslip", formData, {
          headers: { "Content-Type": "multipart/form-data" },
          timeout: 30000,
        });

        finalLink =
          uploadRes?.data?.link    ||
          uploadRes?.data?.url     ||
          uploadRes?.data?.fileUrl ||
          uploadRes?.data?.pdfUrl  || "";

        console.log("☁️ Upload response:", uploadRes.data);

      } catch (uploadErr) {
        // Upload API not ready — simulate with a blob URL for testing
        console.warn("⚠️ Upload API failed, using local blob URL for testing:", uploadErr.message);
        finalLink = URL.createObjectURL(blob);
      }

      if (!finalLink) throw new Error("Could not get payslip link");

      console.log("🔗 Final link:", finalLink);

      setLinkCache(prev => ({ ...prev, [cacheKey]: finalLink }));
      setGenLink(finalLink);
      setGenDone(true);

    } catch (err) {
      console.error("❌ Payslip generation error:", err);
      setGenError(err?.message || "Something went wrong. Please try again.");
    }
  };

  const handleBack = () => {
    if (window.history.length > 1) window.history.back();
    else window.location.href = "/dashboard";
  };

  const selStyle = {
    appearance: "none", background: "#1a1d2e",
    border: "1px solid rgba(255,255,255,0.1)", borderRadius: "10px",
    color: "#e2e4f0", fontSize: "13px", fontWeight: "500",
    padding: "8px 32px 8px 12px", cursor: "pointer",
    outline: "none", minWidth: "110px",
  };

  return (
    <>
      <style>{`
        @keyframes spin  { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%,100%{opacity:1;} 50%{opacity:0.5;} }
      `}</style>

      <GeneratingModal
        visible={genModal}
        currentStep={currentStep}
        done={genDone}
        error={genError}
        generatedLink={genLink}
        onClose={() => setGenModal(false)}
      />
      <LinkModal
        visible={linkModal}
        link={linkModalUrl}
        onClose={() => setLinkModal(false)}
      />

      <div style={{ minHeight: "100vh", background: "#0f1117", fontFamily: "inherit" }}>

        {/* Header */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "16px 28px", borderBottom: "1px solid rgba(255,255,255,0.06)",
          background: "#0f1117", position: "sticky", top: 0, zIndex: 10,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "13px" }}>
            <button onClick={handleBack} style={{
              width: "34px", height: "34px", borderRadius: "9px",
              border: "1px solid rgba(255,255,255,0.1)",
              background: "rgba(255,255,255,0.05)", color: "#e2e4f0",
              display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
            }}
              onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.1)"}
              onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.05)"}
            ><BackIcon /></button>
            <div>
              <h1 style={{ margin: 0, fontSize: "18px", fontWeight: "600", color: "#e2e4f0" }}>
                Generate Payslip
              </h1>
              <p style={{ margin: "1px 0 0", fontSize: "11px", color: "#6b7280" }}>
                Click arrow to generate · Click again to view link
              </p>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{ position: "relative", display: "inline-flex", alignItems: "center" }}>
              <select style={selStyle} onChange={e => setVisibleMonths(e.target.value ? [e.target.value] : MONTHS)}>
                <option value="">All Months</option>
                {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
              <span style={{ position: "absolute", right: "9px", color: "#6b7280", pointerEvents: "none" }}><ChevronIcon /></span>
            </div>
            <div style={{ position: "relative", display: "inline-flex", alignItems: "center" }}>
              <select style={selStyle} value={selectedYear} onChange={e => setSelectedYear(Number(e.target.value))}>
                {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
              <span style={{ position: "absolute", right: "9px", color: "#6b7280", pointerEvents: "none" }}><ChevronIcon /></span>
            </div>
          </div>
        </div>

        {/* Month rows */}
        <div style={{ padding: "20px 28px", display: "flex", flexDirection: "column", gap: "8px" }}>
          {visibleMonths.map(month => {
            const key = `${month}-${selectedYear}`;
            return (
              <MonthRowItem
                key={key}
                month={month}
                year={selectedYear}
                cachedLink={linkCache[key] || ""}
                onArrowClick={() => handleArrowClick(month, selectedYear)}
              />
            );
          })}
        </div>
      </div>
    </>
  );
};

export default GeneratePayslip;