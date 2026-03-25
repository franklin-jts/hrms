import React, { useState, useMemo } from 'react';
import axios from 'axios';
import { pdf, Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

// ── Icons ──────────────────────────────────────────────────────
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

// ─── Theme (matching Leave Module) ───────────────────────────────────────────
const buildTheme = (isDark) => ({
  bgPage: isDark ? "#0D0B19" : "#F5F7FA",
  bgCard: isDark ? "#19152C" : "#FFFFFF",
  bgInput: isDark ? "#161421" : "#FFFFFF",
  textPrimary: isDark ? "#E3E2EB" : "#1A1A2E",
  textMuted: isDark ? "#9998A2" : "#6B6B8A",
  border: isDark ? "#2D2A45" : "#E0E0F0",
  borderFocus: isDark ? "#8660F8" : "#6C63FF",
  primary: isDark ? "#8660F8" : "#6C63FF",
  gradient: isDark ? "linear-gradient(135deg,#8660F8,#7550E8)" : "linear-gradient(135deg,#6C63FF,#5A52D5)",
  success: isDark ? "#22C55E" : "#16A34A",
  successBg: isDark ? "rgba(34,197,94,0.12)" : "rgba(22,163,74,0.08)",
  successBrd: isDark ? "rgba(34,197,94,0.35)" : "rgba(22,163,74,0.35)",
  danger: "#EF4444",
  warning: isDark ? "#F59E0B" : "#D97706",
  warningBg: isDark ? "rgba(245,158,11,0.12)" : "rgba(217,119,6,0.08)",
  cardShadow: isDark ? "0 2px 16px rgba(0,0,0,0.4)" : "0 2px 10px rgba(0,0,0,0.05)",
  cardHoverShadow: isDark ? "0 10px 28px rgba(134,96,248,0.22)" : "0 8px 22px rgba(108,99,255,0.13)",
  primaryShadow: isDark ? "0 4px 14px rgba(134,96,248,0.4)" : "0 4px 12px rgba(108,99,255,0.32)",
});

// ── Constants ──────────────────────────────────────────────────
const ALL_MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December"
];
const NOW = new Date();
const CURR_YEAR = NOW.getFullYear();
const CURR_MONTH = NOW.getMonth();

const getVisibleMonths = (year) => {
  if (Number(year) < CURR_YEAR) return ALL_MONTHS;
  if (Number(year) > CURR_YEAR) return [];
  return ALL_MONTHS.slice(0, CURR_MONTH + 1);
};

const YEARS = Array.from({ length: 5 }, (_, i) => CURR_YEAR - i);
const MONTH_NUM = {
  January:"01", February:"02", March:"03", April:"04",
  May:"05", June:"06", July:"07", August:"08",
  September:"09", October:"10", November:"11", December:"12"
};

const STEPS = [
  { label: "Fetching employee salary data", subLabel: "Loading all employees from server…", icon: "👥" },
  { label: "Generating PDFs", subLabel: "Rendering payslips for each employee…", icon: "📄" },
  { label: "Uploading to server", subLabel: "Sending combined PDF to backend…", icon: "☁️" },
];

const FY_MONTHS = ["APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC","JAN","FEB","MAR"];
const MONTH_TO_IDX = {"04":0,"05":1,"06":2,"07":3,"08":4,"09":5,"10":6,"11":7,"12":8,"01":9,"02":10,"03":11};

// ── PDF STYLES (unchanged) ─────────────────────────────────────────────────
const B = { borderWidth: 0.75, borderColor: "#000", borderStyle: "solid" };
const BR = { borderRightWidth: 0.75, borderRightColor: "#000", borderRightStyle: "solid" };
const BB = { borderBottomWidth: 0.75, borderBottomColor: "#000", borderBottomStyle: "solid" };

const PS = StyleSheet.create({
  page: { fontFamily: "Helvetica", fontSize: 8, padding: "20px 26px", backgroundColor: "#fff", color: "#000" },
  title: { fontSize: 12, fontFamily: "Helvetica-Bold", textAlign: "center", textDecoration: "underline", letterSpacing: 1, marginBottom: 2 },
  sub: { fontSize: 8, textAlign: "center", marginBottom: 8, color: "#333" },
  empBox: { ...B, marginBottom: 6 },
  empHdr: { backgroundColor: "#d0d0d0", padding: "3px 5px", fontFamily: "Helvetica-Bold", fontSize: 8, ...BB },
  empRow: { flexDirection: "row", ...BB },
  eL: { flex: 0.9, padding: "2.5px 5px", fontFamily: "Helvetica-Bold", fontSize: 7.5, backgroundColor: "#f0f0f0", ...BR },
  eV: { flex: 1.1, padding: "2.5px 5px", fontSize: 7.5, ...BR },
  eL2: { flex: 0.9, padding: "2.5px 5px", fontFamily: "Helvetica-Bold", fontSize: 7.5, backgroundColor: "#f0f0f0", ...BR },
  eV2: { flex: 1.1, padding: "2.5px 5px", fontSize: 7.5 },
  twoCol: { flexDirection: "row" },
  half: { flex: 1, ...B },
  halfR: { flex: 1, ...B, borderLeftWidth: 0 },
  tHdr: { flexDirection: "row", backgroundColor: "#e8e8e8", ...BB },
  tHdrN: { flex: 1, padding: "3px 4px", fontFamily: "Helvetica-Bold", fontSize: 7.5, ...BR },
  tHdrY: { width: 52, padding: "3px 4px", fontFamily: "Helvetica-Bold", fontSize: 7.5, textAlign: "right", ...BR },
  tHdrA: { width: 52, padding: "3px 4px", fontFamily: "Helvetica-Bold", fontSize: 7.5, textAlign: "right" },
  dRow: { flexDirection: "row", ...BB, minHeight: 13 },
  dN: { flex: 1, padding: "2px 4px", fontSize: 7, ...BR },
  dY: { width: 52, padding: "2px 4px", fontSize: 7, textAlign: "right", ...BR },
  dA: { width: 52, padding: "2px 4px", fontSize: 7, textAlign: "right" },
  gRow: { flexDirection: "row", backgroundColor: "#e0e0e0", ...BB },
  gN: { flex: 1, padding: "2.5px 4px", fontFamily: "Helvetica-Bold", fontSize: 7.5, ...BR },
  gY: { width: 52, padding: "2.5px 4px", fontSize: 7.5, ...BR },
  gA: { width: 52, padding: "2.5px 4px", fontSize: 7.5 },
  sRow: { flexDirection: "row", ...BB },
  sN: { flex: 1, padding: "2.5px 4px", fontSize: 7.5, ...BR },
  sNB: { flex: 1, padding: "2.5px 4px", fontSize: 7.5, fontFamily: "Helvetica-Bold", ...BR },
  sY: { width: 52, padding: "2.5px 4px", fontSize: 7.5, ...BR },
  sA: { width: 52, padding: "2.5px 4px", fontSize: 7.5, textAlign: "right" },
  sAB: { width: 52, padding: "2.5px 4px", fontSize: 7.5, textAlign: "right", fontFamily: "Helvetica-Bold" },
  inW: { fontSize: 7.5, marginTop: 4, marginBottom: 5 },
  bot: { flexDirection: "row", marginTop: 3 },
  botL: { flex: 1, marginRight: 4 },
  botR: { flex: 1.7 },
  taxHdr: { ...B, padding: "3px 5px", fontFamily: "Helvetica-Bold", fontSize: 8, backgroundColor: "#d0d0d0", ...BB },
  taxRow: { flexDirection: "row", borderLeftWidth: 0.75, borderLeftColor: "#000", borderLeftStyle: "solid", borderRightWidth: 0.75, borderRightColor: "#000", borderRightStyle: "solid", ...BB, minHeight: 15 },
  tC1: { flex: 1, padding: "2px 4px", fontSize: 7, ...BR },
  tC2: { flex: 1, padding: "2px 4px", fontSize: 7 },
  slRow: { flexDirection: "row", alignItems: "center", marginTop: 5, marginBottom: 3 },
  slL: { fontSize: 7.5, width: 90 },
  slD: { flex: 1, borderBottomWidth: 0.75, borderBottomColor: "#000", borderBottomStyle: "solid" },
  slV: { fontSize: 7.5, width: 55, textAlign: "right" },
  tdsHdr: { ...B, padding: "3px 5px", fontFamily: "Helvetica-Bold", fontSize: 8, backgroundColor: "#d0d0d0", ...BB },
  tdsChdr: { flexDirection: "row", borderLeftWidth: 0.75, borderLeftColor: "#000", borderLeftStyle: "solid", borderRightWidth: 0.75, borderRightColor: "#000", borderRightStyle: "solid", ...BB, backgroundColor: "#e8e8e8" },
  tdsCN: { flex: 1.6, padding: "2.5px 3px", fontFamily: "Helvetica-Bold", fontSize: 7, ...BR },
  tdsCG: { flex: 1, padding: "2.5px 3px", fontFamily: "Helvetica-Bold", fontSize: 7, textAlign: "right", ...BR },
  tdsCA: { flex: 1, padding: "2.5px 3px", fontFamily: "Helvetica-Bold", fontSize: 7, textAlign: "right" },
  tdsRow: { flexDirection: "row", borderLeftWidth: 0.75, borderLeftColor: "#000", borderLeftStyle: "solid", borderRightWidth: 0.75, borderRightColor: "#000", borderRightStyle: "solid", ...BB, minHeight: 13 },
  tdsRN: { flex: 1.6, padding: "2px 3px", fontSize: 7, ...BR },
  tdsRG: { flex: 1, padding: "2px 3px", fontSize: 7, textAlign: "right", ...BR },
  tdsRA: { flex: 1, padding: "2px 3px", fontSize: 7, textAlign: "right" },
  mGrid: { flexDirection: "row", flexWrap: "wrap", marginTop: 4 },
  mCell: { width: "16.66%", ...B, padding: "2.5px 0", textAlign: "center", fontSize: 7 },
  mCellOn: { width: "16.66%", ...B, padding: "2.5px 0", textAlign: "center", fontSize: 7, backgroundColor: "#555" },
  mCellT: { color: "#fff" },
  footer: { fontSize: 6.5, marginTop: 10, color: "#666", textAlign: "center" },
});

const fmt = (v) => { const n = parseFloat(v || 0); return isNaN(n) ? "0.00" : n.toFixed(2); };
const oW = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const tW = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
const numW = (n) => {
  n = Math.floor(Math.abs(n || 0));
  if (!n) return "Zero";
  if (n < 20) return oW[n];
  if (n < 100) return tW[Math.floor(n / 10)] + (n % 10 ? " " + oW[n % 10] : "");
  if (n < 1000) return oW[Math.floor(n / 100)] + " Hundred" + (n % 100 ? " " + numW(n % 100) : "");
  if (n < 100000) return numW(Math.floor(n / 1000)) + " Thousand" + (n % 1000 ? " " + numW(n % 1000) : "");
  if (n < 10000000) return numW(Math.floor(n / 100000)) + " Lakh" + (n % 100000 ? " " + numW(n % 100000) : "");
  return numW(Math.floor(n / 10000000)) + " Crore" + (n % 10000000 ? " " + numW(n % 10000000) : "");
};

// ── Salary Slip PDF (unchanged) ────────────────────────────────────────────
const SalarySlipPDF = ({ employees, monthLabel, companyName, monthNum }) => {
  const activeFyIdx = monthNum ? (MONTH_TO_IDX[monthNum] ?? -1) : -1;
  const BLANK = { name: "", ytd: 0, amount: 0 };
  const MIN_ROWS = 8;
  return (
    <Document>
      {(employees || []).map((emp, idx) => {
        const totalE = (emp.earnings || []).reduce((s, e) => s + (Number(e.amount) || 0), 0);
        const totalD = (emp.deductions || []).reduce((s, d) => s + (Number(d.amount) || 0), 0);
        const net = Number(emp.netSalary) || (totalE - totalD);
        const eArr = [...(emp.earnings || []), ...Array(Math.max(0, MIN_ROWS - (emp.earnings || []).length)).fill(BLANK)];
        const dArr = [...(emp.deductions || []), ...Array(Math.max(0, MIN_ROWS - (emp.deductions || []).length)).fill(BLANK)];
        while (eArr.length < dArr.length) eArr.push(BLANK);
        while (dArr.length < eArr.length) dArr.push(BLANK);
        return (
          <Page key={idx} size="A4" style={PS.page}>
            <Text style={PS.title}>SALARY SLIP</Text>
            <Text style={PS.sub}>{companyName || "Company"} | {monthLabel}</Text>
            <View style={PS.empBox}>
              <View style={PS.empHdr}><Text>Employee Details</Text></View>
              {[
                ["Emp ID", emp.employee_id || "", "Employee Name", emp.full_name || ""],
                ["PF No", emp.pfNumber || "", "ESI No", emp.esiNumber || ""],
                ["Net Pay Days", emp.netPayDays || "", "Present Days", emp.presentDays || ""],
                ["DOJ", emp.doj || "", "Designation", emp.designation || ""],
                ["Department", emp.department || "", "Branch", emp.branch || ""],
                ["Bank A/c", emp.bankAccount || "", "IFSC", emp.ifscCode || ""],
                ["PAN", emp.panNumber || "", "Mode of Pay", "Bank Transfer"],
                ["UAN", emp.uanNumber || "", "LOP", String(emp.lop || "0")],
              ].map(([l1, v1, l2, v2], i) => (
                <View key={i} style={PS.empRow}>
                  <Text style={PS.eL}>{l1}</Text><Text style={PS.eV}>{v1}</Text>
                  <Text style={PS.eL2}>{l2}</Text><Text style={PS.eV2}>{v2}</Text>
                </View>
              ))}
            </View>
            <View style={PS.twoCol}>
              <View style={PS.half}>
                <View style={PS.tHdr}>
                  <Text style={PS.tHdrN}>Earnings</Text>
                  <Text style={PS.tHdrY}>YTD</Text>
                  <Text style={PS.tHdrA}>Amount</Text>
                </View>
                {eArr.map((e, i) => (
                  <View key={i} style={PS.dRow}>
                    <Text style={PS.dN}>{e.name || ""}</Text>
                    <Text style={PS.dY}>{e.name && e.ytd ? fmt(e.ytd) : ""}</Text>
                    <Text style={PS.dA}>{e.name && e.amount ? fmt(e.amount) : ""}</Text>
                  </View>
                ))}
                <View style={PS.gRow}><Text style={PS.gN}>Summary</Text><Text style={PS.gY} /><Text style={PS.gA} /></View>
                <View style={PS.sRow}><Text style={PS.sN}>Total Earnings</Text><Text style={PS.sY} /><Text style={PS.sA}>{fmt(totalE)}</Text></View>
                <View style={PS.sRow}><Text style={PS.sN}>Total Deductions</Text><Text style={PS.sY} /><Text style={PS.sA}>{fmt(totalD)}</Text></View>
                <View style={PS.sRow}><Text style={PS.sNB}>Net Pay</Text><Text style={PS.sY} /><Text style={PS.sAB}>{fmt(net)}</Text></View>
              </View>
              <View style={PS.halfR}>
                <View style={PS.tHdr}>
                  <Text style={PS.tHdrN}>Deductions</Text>
                  <Text style={PS.tHdrY}>YTD</Text>
                  <Text style={PS.tHdrA}>Amount</Text>
                </View>
                {dArr.map((d, i) => (
                  <View key={i} style={PS.dRow}>
                    <Text style={PS.dN}>{d.name || ""}</Text>
                    <Text style={PS.dY}>{d.name && d.ytd ? fmt(d.ytd) : ""}</Text>
                    <Text style={PS.dA}>{d.name && d.amount ? fmt(d.amount) : ""}</Text>
                  </View>
                ))}
                <View style={PS.gRow}><Text style={PS.gN}>Deductions</Text><Text style={PS.gY} /><Text style={PS.gA} /></View>
                <View style={PS.sRow}><Text style={PS.sN}>Reductions</Text><Text style={PS.sY} /><Text style={PS.sA} /></View>
                <View style={PS.sRow}><Text style={PS.sN}>Total Deductions</Text><Text style={PS.sY} /><Text style={PS.sA}>{fmt(totalD)}</Text></View>
                <View style={PS.sRow}><Text style={PS.sN} /><Text style={PS.sY} /><Text style={PS.sA} /></View>
              </View>
            </View>
            <Text style={PS.inW}>In Words : {numW(net)} Rupees Only</Text>
            <View style={PS.bot}>
              <View style={PS.botL}>
                <Text style={PS.taxHdr}>New Tax Regime Opted</Text>
                {[0, 1, 2, 3].map(i => (<View key={i} style={PS.taxRow}><Text style={PS.tC1}> </Text><Text style={PS.tC2}> </Text></View>))}
                {[["Total Earnings", fmt(totalE)], ["Total Deductions", fmt(totalD)], ["Net Pay", fmt(net)]].map(([lbl, val], i) => (
                  <View key={i} style={PS.slRow}><Text style={PS.slL}>{lbl}</Text><View style={PS.slD} /><Text style={PS.slV}>{val}</Text></View>
                ))}
              </View>
              <View style={PS.botR}>
                <Text style={PS.tdsHdr}>TDS Details</Text>
                <View style={PS.tdsChdr}>
                  <Text style={PS.tdsCN}>Description</Text>
                  <Text style={PS.tdsCG}>Gross</Text>
                  <Text style={PS.tdsCG}>Exempt</Text>
                  <Text style={PS.tdsCA}>Taxable</Text>
                </View>
                {[0, 1, 2, 3].map(i => (<View key={i} style={PS.tdsRow}><Text style={PS.tdsRN}> </Text><Text style={PS.tdsRG}> </Text><Text style={PS.tdsRG}> </Text><Text style={PS.tdsRA}> </Text></View>))}
                <View style={PS.mGrid}>
                  {FY_MONTHS.map((m, i) => (
                    <View key={i} style={i === activeFyIdx ? PS.mCellOn : PS.mCell}>
                      <Text style={i === activeFyIdx ? PS.mCellT : {}}>{m}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>
            <Text style={PS.footer}>This is a computer generated salary slip and does not require a signature.</Text>
          </Page>
        );
      })}
    </Document>
  );
};

// ── Mock Data ──────────────────────────────────────────────────
const getMockEmployeeList = () => {
  const people = [
    { name: "John Doe", id: "EMP001", desig: "Software Developer", dept: "IT", basic: 50000 },
    { name: "Jane Smith", id: "EMP002", desig: "UI Designer", dept: "Design", basic: 40000 },
    { name: "Mike Johnson", id: "EMP003", desig: "QA Engineer", dept: "QA", basic: 35000 },
    { name: "Sara Wilson", id: "EMP004", desig: "HR Manager", dept: "HR", basic: 45000 },
    { name: "David Brown", id: "EMP005", desig: "DevOps Engineer", dept: "IT", basic: 55000 },
  ];
  return people.map(p => ({
    employee_id: p.id, full_name: p.name, designation: p.desig, department: p.dept,
    pfNumber: `PF${p.id.slice(3).padStart(6, "0")}`, esiNumber: "",
    panNumber: `ABCDE${p.id.slice(3).padStart(4, "0")}F`,
    uanNumber: `UAN${p.id.slice(3).padStart(9, "0")}`,
    bankAccount: `12345678${p.id.slice(3).padStart(4, "0")}`, ifscCode: "SBIN0001234",
    netPayDays: "26", presentDays: "26", doj: "2021-01-01", branch: "Head Office", lop: "0",
    netSalary: p.basic + Math.round(p.basic * 0.4) - Math.round(p.basic * 0.18),
    companyName: "Acme Technologies Pvt. Ltd.",
    earnings: [
      { name: "Basic Salary", amount: p.basic, ytd: p.basic * 3 },
      { name: "House Rent Allowance", amount: Math.round(p.basic * 0.4), ytd: Math.round(p.basic * 0.4) * 3 },
      { name: "Transport Allowance", amount: 4000, ytd: 12000 },
      { name: "Medical Allowance", amount: 2000, ytd: 6000 },
    ],
    deductions: [
      { name: "Provident Fund", amount: Math.round(p.basic * 0.12), ytd: Math.round(p.basic * 0.12) * 3 },
      { name: "Professional Tax", amount: 200, ytd: 600 },
      { name: "TDS", amount: Math.round(p.basic * 0.05), ytd: Math.round(p.basic * 0.05) * 3 },
    ],
  }));
};

// ── API Mapper ─────────────────────────────────────────────────
const mapApiEmployee = (raw) => {
  if (!raw || typeof raw !== "object") return null;
  const empArr = Array.isArray(raw.userDetails) ? raw.userDetails : [raw.userDetails || {}];
  const emp = empArr[0] || {};
  const earnings = [];
  if (raw.basicPay) earnings.push({ name: "Basic Salary", amount: Number(raw.basicPay), ytd: Number(raw.basicPayYearly || 0) });
  if (raw.hraPay) earnings.push({ name: "House Rent Allowance", amount: Number(raw.hraPay), ytd: Number(raw.hraPayYearly || 0) });
  (raw.allowanceList || []).forEach(a => { if (a.name && Number(a.monthlyAmount || 0) > 0) earnings.push({ name: a.name, amount: Number(a.monthlyAmount), ytd: Number(a.yearlyAmount || 0) }); });
  const deductions = [];
  (raw.deductionList || []).forEach(d => { if (d.name && Number(d.monthlyAmount || 0) > 0) deductions.push({ name: d.name, amount: Number(d.monthlyAmount), ytd: Number(d.yearlyAmount || 0) }); });
  const totalE = earnings.reduce((s, e) => s + (e.amount || 0), 0);
  const totalD = deductions.reduce((s, d) => s + (d.amount || 0), 0);
  return {
    employee_id: emp.employee_id || emp.employeeId || "", full_name: emp.full_name || emp.name || "",
    designation: emp.designation || "", department: emp.department || "",
    pfNumber: emp.pfNumber || emp.pf_number || "", esiNumber: emp.esiNumber || emp.esi_number || "",
    panNumber: emp.panNumber || emp.pan_number || "", uanNumber: emp.uanNumber || emp.uan_number || "",
    bankAccount: emp.bankDetails?.bankAccountNumber || emp.bank_account || "",
    ifscCode: emp.bankDetails?.ifscCode || emp.ifsc_code || "",
    netPayDays: raw.earnedSalary?.netPayDays || "26", presentDays: raw.earnedSalary?.presentDays || "26",
    doj: emp.dateOfJoining || emp.doj || "", branch: emp.branch || emp.branchName || "",
    lop: String(raw.earnedSalary?.lop || "0"),
    netSalary: Number(raw.netSalary || (totalE - totalD) || 0),
    companyName: raw.companyDetails?.name || raw.companyDetails?.company_name || "",
    earnings, deductions,
  };
};

// ── Generating Modal with Theme ───────────────────────────────────────────
const GeneratingModal = ({ visible, currentStep, done, error, generatedLink, onClose, totalEmp, doneEmp, t }) => {
  const [copied, setCopied] = useState(false);
  if (!visible) return null;
  const pct = totalEmp > 0 ? Math.round((doneEmp / totalEmp) * 100) : 0;
  const handleCopy = () => { navigator.clipboard.writeText(generatedLink).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); }); };
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.75)", display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(4px)" }}>
      <div style={{ background: t.bgCard, border: `1px solid ${t.border}`, borderRadius: "20px", padding: "32px 38px", width: "100%", maxWidth: "430px", boxShadow: t.cardShadow }}>
        {done && !error ? (
          <>
            <div style={{ textAlign: "center", marginBottom: "18px" }}>
              <div style={{ width: "60px", height: "60px", borderRadius: "50%", background: t.successBg, border: `2px solid ${t.successBrd}`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto", color: t.success }}><CheckIcon /></div>
            </div>
            <h2 style={{ textAlign: "center", margin: "0 0 4px", fontSize: "16px", fontWeight: "700", color: t.success }}>All Payslips Ready!</h2>
            <p style={{ textAlign: "center", margin: "0 0 4px", fontSize: "12px", color: t.success }}>{totalEmp} payslip{totalEmp !== 1 ? "s" : ""} generated successfully</p>
            <p style={{ textAlign: "center", margin: "0 0 20px", fontSize: "11px", color: t.textMuted }}>Click the link below to view the combined payslip PDF.</p>
            <div style={{ background: "rgba(255,255,255,0.04)", border: `1px solid ${t.border}`, borderRadius: "10px", padding: "11px 13px", marginBottom: "12px", display: "flex", alignItems: "center", gap: "10px" }}>
              <LinkIcon />
              <span style={{ fontSize: "11px", color: t.primary, flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{generatedLink}</span>
              <button onClick={handleCopy} style={{ background: copied ? t.successBg : "rgba(255,255,255,0.06)", border: `1px solid ${copied ? t.successBrd : t.border}`, borderRadius: "6px", padding: "4px 8px", color: copied ? t.success : t.textMuted, fontSize: "11px", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", gap: "4px", flexShrink: 0 }}>
                <CopyIcon />{copied ? "Copied!" : "Copy"}
              </button>
            </div>
            <button onClick={() => { window.open(generatedLink, "_blank"); onClose(); }} style={{ width: "100%", padding: "11px", borderRadius: "11px", border: "none", background: t.gradient, color: "#fff", fontSize: "13px", fontWeight: "700", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", marginBottom: "9px" }}>
              <LinkIcon /> View Payslip PDF
            </button>
            <button onClick={onClose} style={{ width: "100%", padding: "9px", borderRadius: "11px", border: `1px solid ${t.border}`, background: "rgba(255,255,255,0.04)", color: t.textMuted, fontSize: "13px", fontWeight: "600", cursor: "pointer" }}>Close</button>
          </>
        ) : error ? (
          <>
            <div style={{ textAlign: "center", marginBottom: "18px" }}>
              <div style={{ width: "60px", height: "60px", borderRadius: "50%", background: "rgba(239,68,68,0.15)", border: "2px solid rgba(239,68,68,0.4)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto", fontSize: "26px" }}>❌</div>
            </div>
            <h2 style={{ textAlign: "center", margin: "0 0 6px", fontSize: "16px", fontWeight: "700", color: "#f87171" }}>Generation Failed</h2>
            <p style={{ textAlign: "center", margin: "0 0 20px", fontSize: "12px", color: t.textMuted }}>{error}</p>
            <button onClick={onClose} style={{ width: "100%", padding: "9px", borderRadius: "11px", border: `1px solid ${t.border}`, background: "rgba(255,255,255,0.04)", color: t.textMuted, fontSize: "13px", fontWeight: "600", cursor: "pointer" }}>Close</button>
          </>
        ) : (
          <>
            <div style={{ textAlign: "center", marginBottom: "20px" }}>
              <div style={{ width: "60px", height: "60px", margin: "0 auto", position: "relative" }}>
                <div style={{ width: "60px", height: "60px", borderRadius: "50%", border: `3px solid ${t.primary}15`, borderTopColor: t.primary, animation: "spin 0.9s linear infinite", position: "absolute" }} />
                <div style={{ width: "44px", height: "44px", borderRadius: "50%", border: `3px solid ${t.primary}10`, borderBottomColor: t.primary, animation: "spin 1.4s linear infinite reverse", position: "absolute", top: "8px", left: "8px" }} />
                <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px" }}>🧾</div>
              </div>
            </div>
            <h2 style={{ textAlign: "center", margin: "0 0 4px", fontSize: "16px", fontWeight: "700", color: t.textPrimary }}>Generating Payslips…</h2>
            {currentStep === 1 && totalEmp > 0 ? (
              <div style={{ textAlign: "center", margin: "0 0 16px" }}>
                <span style={{ fontSize: "12px", color: t.primary }}>{doneEmp} / {totalEmp} employees processed</span>
                <div style={{ height: "3px", borderRadius: "2px", background: "rgba(255,255,255,0.06)", margin: "8px 0 0", overflow: "hidden" }}>
                  <div style={{ height: "100%", borderRadius: "2px", background: t.gradient, width: `${pct}%`, transition: "width 0.3s ease" }} />
                </div>
              </div>
            ) : (
              <p style={{ textAlign: "center", margin: "0 0 16px", fontSize: "12px", color: t.textMuted }}>Please wait, this may take a minute…</p>
            )}
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "20px" }}>
              {STEPS.map((step, i) => {
                const isActive = i === currentStep, isDone = i < currentStep;
                return (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: "11px", padding: "9px 13px", borderRadius: "9px", background: isActive ? `${t.primary}1A` : isDone ? t.successBg : "rgba(255,255,255,0.03)", border: `1px solid ${isActive ? `${t.primary}40` : isDone ? t.successBrd : t.border}`, transition: "all 0.3s" }}>
                    <div style={{ width: "26px", height: "26px", borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", background: isActive ? `${t.primary}33` : isDone ? t.successBg : "rgba(255,255,255,0.06)", border: `1.5px solid ${isActive ? t.primary : isDone ? t.success : t.border}` }}>
                      {isDone ? <span style={{ fontSize: "12px", color: t.success }}>✓</span> : isActive ? <div style={{ width: "9px", height: "9px", borderRadius: "50%", border: `2px solid ${t.primary}`, borderTopColor: "transparent", animation: "spin 0.7s linear infinite" }} /> : <span style={{ fontSize: "11px", color: t.textMuted, fontWeight: "700" }}>{i + 1}</span>}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: "12px", fontWeight: "600", color: isActive ? t.primary : isDone ? t.success : t.textMuted }}>{step.label}</div>
                      {isActive && <div style={{ fontSize: "10px", color: t.primary, marginTop: "1px", animation: "pulse 1.5s ease-in-out infinite" }}>{step.subLabel}</div>}
                      {isDone && <div style={{ fontSize: "10px", color: t.textMuted, marginTop: "1px" }}>Completed</div>}
                    </div>
                    <span style={{ fontSize: "14px", flexShrink: 0, opacity: i > currentStep ? 0.3 : 1 }}>{step.icon}</span>
                  </div>
                );
              })}
            </div>
            <div style={{ height: "3px", borderRadius: "2px", background: "rgba(255,255,255,0.06)", overflow: "hidden" }}>
              <div style={{ height: "100%", borderRadius: "2px", background: t.gradient, width: `${Math.round(((currentStep + 0.5) / STEPS.length) * 100)}%`, transition: "width 0.5s ease" }} />
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// ── Link Modal with Theme ─────────────────────────────────────────────────
const LinkModal = ({ visible, link, empCount, onClose, t }) => {
  const [copied, setCopied] = useState(false);
  if (!visible) return null;
  const handleCopy = () => { navigator.clipboard.writeText(link).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); }); };
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.75)", display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(4px)" }}>
      <div style={{ background: t.bgCard, border: `1px solid ${t.border}`, borderRadius: "20px", padding: "28px 34px", width: "100%", maxWidth: "400px", boxShadow: t.cardShadow }}>
        <div style={{ textAlign: "center", marginBottom: "14px" }}>
          <div style={{ width: "52px", height: "52px", borderRadius: "50%", background: t.successBg, border: `2px solid ${t.successBrd}`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto", color: t.success }}><CheckIcon /></div>
        </div>
        <h2 style={{ textAlign: "center", margin: "0 0 3px", fontSize: "15px", fontWeight: "700", color: t.success }}>Payslip Link</h2>
        {empCount > 0 && <p style={{ textAlign: "center", margin: "0 0 4px", fontSize: "11px", color: t.success }}>{empCount} employee{empCount !== 1 ? "s" : ""} included</p>}
        <p style={{ textAlign: "center", margin: "0 0 16px", fontSize: "11px", color: t.textMuted }}>Already generated — use the link below.</p>
        <div style={{ background: "rgba(255,255,255,0.04)", border: `1px solid ${t.border}`, borderRadius: "9px", padding: "10px 12px", marginBottom: "12px", display: "flex", alignItems: "center", gap: "9px" }}>
          <LinkIcon />
          <span style={{ fontSize: "11px", color: t.primary, flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{link}</span>
          <button onClick={handleCopy} style={{ background: copied ? t.successBg : "rgba(255,255,255,0.06)", border: `1px solid ${copied ? t.successBrd : t.border}`, borderRadius: "6px", padding: "3px 7px", color: copied ? t.success : t.textMuted, fontSize: "10px", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", gap: "4px", flexShrink: 0 }}>
            <CopyIcon />{copied ? "Copied!" : "Copy"}
          </button>
        </div>
        <button onClick={() => { window.open(link, "_blank"); onClose(); }} style={{ width: "100%", padding: "10px", borderRadius: "10px", border: "none", background: t.gradient, color: "#fff", fontSize: "13px", fontWeight: "700", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", marginBottom: "8px" }}>
          <LinkIcon /> Open Payslip
        </button>
        <button onClick={onClose} style={{ width: "100%", padding: "8px", borderRadius: "10px", border: `1px solid ${t.border}`, background: "rgba(255,255,255,0.04)", color: t.textMuted, fontSize: "12px", fontWeight: "600", cursor: "pointer" }}>Close</button>
      </div>
    </div>
  );
};

// ── Month Row Item with Theme ──────────────────────────────────────────────
const MonthRowItem = ({ month, year, cacheEntry, onArrowClick, t }) => {
  const [hov, setHov] = useState(false);
  const hasLink = !!cacheEntry?.link;
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "12px 18px", width: "100%", boxSizing: "border-box",
        background: hov ? `${t.primary}1F` : hasLink ? t.successBg : "rgba(255,255,255,0.03)",
        border: `1px solid ${hasLink ? t.successBrd : hov ? `${t.primary}40` : t.border}`,
        borderRadius: "10px", transition: "background 0.15s, border-color 0.15s", cursor: "pointer",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "13px" }}>
        <div style={{
          padding: "4px 10px", borderRadius: "7px",
          background: hasLink ? t.successBg : `${t.primary}33`,
          border: `1px solid ${hasLink ? t.successBrd : `${t.primary}66`}`,
          fontSize: "10px", fontWeight: "800", letterSpacing: "0.08em",
          color: hasLink ? t.success : t.primary, minWidth: "38px", textAlign: "center",
        }}>
          {month.slice(0, 3).toUpperCase()}
        </div>
        <span style={{ fontSize: "14px", fontWeight: "500", color: t.textPrimary }}>{month} {year}</span>
        {hasLink && (
          <span style={{ fontSize: "10px", color: t.success, background: t.successBg, border: `1px solid ${t.successBrd}`, borderRadius: "20px", padding: "2px 10px", fontWeight: "600" }}>
            ✓ {cacheEntry.count} generated
          </span>
        )}
      </div>
      <button
        onClick={onArrowClick}
        style={{
          width: "30px", height: "30px", borderRadius: "8px",
          border: `1px solid ${hasLink ? t.successBrd : `${t.primary}66`}`,
          background: hasLink ? t.successBg : `${t.primary}26`,
          color: hasLink ? t.success : t.primary,
          display: "flex", alignItems: "center", justifyContent: "center",
          cursor: "pointer", transition: "all 0.15s", flexShrink: 0,
        }}
        onMouseEnter={e => { e.currentTarget.style.background = hasLink ? `${t.success}33` : `${t.primary}47`; e.currentTarget.style.transform = "translateX(2px)"; }}
        onMouseLeave={e => { e.currentTarget.style.background = hasLink ? t.successBg : `${t.primary}26`; e.currentTarget.style.transform = "translateX(0)"; }}
      >
        <ArrowRightIcon />
      </button>
    </div>
  );
};

// ── Main Component ────────────────────────────────────────────────────────
const GeneratePayslip = () => {
  const userData = JSON.parse(localStorage.getItem("user_data") || "{}");
  const userId = userData?.user_id || userData?.userId || userData?.id || "1";
  
  // Get theme from Redux store (same as Leave Module)
  const themeStore = useSelector((s) => s.theme);
  const isDark = themeStore?.theme === "dark" || !themeStore?.theme;
  const t = useMemo(() => buildTheme(isDark), [isDark]);

  const [selectedYear, setSelectedYear] = useState(CURR_YEAR);
  const [filterMonth, setFilterMonth] = useState("");
  const [linkCache, setLinkCache] = useState({});
  const [genModal, setGenModal] = useState(false);
  const [curStep, setCurStep] = useState(0);
  const [genDone, setGenDone] = useState(false);
  const [genError, setGenError] = useState("");
  const [genLink, setGenLink] = useState("");
  const [totalEmp, setTotalEmp] = useState(0);
  const [doneEmp, setDoneEmp] = useState(0);
  const [linkModal, setLinkModal] = useState(false);
  const [linkModalUrl, setLinkModalUrl] = useState("");
  const [linkEmpCnt, setLinkEmpCnt] = useState(0);

  const delay = (ms) => new Promise(r => setTimeout(r, ms));

  const visibleMonths = (() => {
    const all = getVisibleMonths(selectedYear);
    return filterMonth ? all.filter(m => m === filterMonth) : all;
  })();

  const handleArrowClick = (month, year) => {
    const key = `${month}-${year}`;
    if (linkCache[key]) { setLinkModalUrl(linkCache[key].link); setLinkEmpCnt(linkCache[key].count); setLinkModal(true); return; }
    runGenerate(month, year, key);
  };

  const runGenerate = async (month, year, cacheKey) => {
    setGenModal(true); setGenDone(false); setGenError(""); setGenLink("");
    setCurStep(0); setTotalEmp(0); setDoneEmp(0);
    try {
      await delay(400);
      let rawList = [];
      try {
        const res = await axios.get("/api/salary", { params: { userId, month: MONTH_NUM[month], year: String(year) }, timeout: 15000 });
        const d = res.data?.data || res.data; rawList = Array.isArray(d) ? d : [d];
      } catch (apiErr) { console.warn("⚠️ Using mock:", apiErr.message); rawList = getMockEmployeeList(); }
      if (!rawList.length) throw new Error("No salary data found for this month");
      const employees = rawList.map(raw => (raw.earnings && raw.deductions && raw.employee_id ? raw : mapApiEmployee(raw))).filter(Boolean);
      setTotalEmp(employees.length); setCurStep(1); await delay(200);
      for (let i = 0; i < employees.length; i++) { setDoneEmp(i + 1); await delay(40); }
      const blob = await pdf(
        <SalarySlipPDF employees={employees} monthLabel={`${month} ${year}`} companyName={employees[0]?.companyName || "Company"} monthNum={MONTH_NUM[month]} />
      ).toBlob();
      setCurStep(2); await delay(200);
      const fd = new FormData();
      fd.append("file", blob, `payslips_${userId}_${MONTH_NUM[month]}_${year}.pdf`);
      fd.append("userId", String(userId)); fd.append("month", MONTH_NUM[month]);
      fd.append("year", String(year)); fd.append("employeeCount", String(employees.length));
      let finalLink = "";
      try {
        const up = await axios.post("/api/upload-payslip", fd, { headers: { "Content-Type": "multipart/form-data" }, timeout: 60000 });
        finalLink = up?.data?.link || up?.data?.url || up?.data?.fileUrl || up?.data?.pdfUrl || "";
      } catch (upErr) { finalLink = URL.createObjectURL(blob); }
      if (!finalLink) throw new Error("No link returned from server");
      setLinkCache(prev => ({ ...prev, [cacheKey]: { link: finalLink, count: employees.length } }));
      setGenLink(finalLink); setGenDone(true);
    } catch (err) { setGenError(err?.message || "Something went wrong."); }
  };

  const handleBack = () => { if (window.history.length > 1) window.history.back(); else window.location.href = "/dashboard"; };

  const selStyle = {
    appearance: "none", background: t.bgInput,
    border: `1px solid ${t.border}`, borderRadius: "9px",
    color: t.textPrimary, fontSize: "12px", fontWeight: "500",
    padding: "7px 32px 7px 12px", cursor: "pointer",
    outline: "none", minWidth: "120px",
  };

  return (
    <>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.5; } }
      `}</style>

      <GeneratingModal visible={genModal} currentStep={curStep} done={genDone} error={genError} generatedLink={genLink} onClose={() => setGenModal(false)} totalEmp={totalEmp} doneEmp={doneEmp} t={t} />
      <LinkModal visible={linkModal} link={linkModalUrl} empCount={linkEmpCnt} onClose={() => setLinkModal(false)} t={t} />

      <div style={{ minHeight: "100vh", background: t.bgPage, fontFamily: "inherit", display: "flex", flexDirection: "column" }}>

        {/* ── Header with Back Button ── */}
        <div style={{ borderBottom: `1px solid ${t.border}`, background: t.bgPage, position: "sticky", top: 0, zIndex: 10, padding: "16px 32px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" }}>
            <Link to="/dashboard" style={{ textDecoration: "none" }}>
              <button onClick={handleBack}
                style={{ width: "34px", height: "34px", borderRadius: "9px", border: `1px solid ${t.border}`, background: "rgba(255,255,255,0.05)", color: t.textPrimary, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}
                onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.1)"}
                onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.05)"}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
            </Link>
            <div>
              <h1 style={{ margin: 0, fontSize: "16px", fontWeight: "700", color: t.textPrimary, letterSpacing: "-0.01em" }}>Generate Payslips</h1>
              <p style={{ margin: "2px 0 0", fontSize: "11px", color: t.textMuted }}>Select a month to generate all employee payslips · click again to view the link</p>
            </div>
          </div>

          {/* Filters */}
          <div style={{ display: "flex", alignItems: "center", gap: "8px", paddingLeft: "46px" }}>
            <div style={{ position: "relative", display: "inline-flex", alignItems: "center" }}>
              <select style={selStyle} value={filterMonth} onChange={e => setFilterMonth(e.target.value)}>
                <option value="">All Months</option>
                {getVisibleMonths(selectedYear).map(m => <option key={m} value={m}>{m}</option>)}
              </select>
              <span style={{ position: "absolute", right: "9px", color: t.textMuted, pointerEvents: "none" }}><ChevronIcon /></span>
            </div>
            <div style={{ position: "relative", display: "inline-flex", alignItems: "center" }}>
              <select style={selStyle} value={selectedYear} onChange={e => setSelectedYear(Number(e.target.value))}>
                {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
              <span style={{ position: "absolute", right: "9px", color: t.textMuted, pointerEvents: "none" }}><ChevronIcon /></span>
            </div>
          </div>
        </div>

        {/* ── Body ── */}
        <div style={{ flex: 1, padding: "24px 32px", overflowY: "auto" }}>

          {/* Section label */}
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "16px" }}>
            <div style={{ width: "3px", height: "14px", background: t.gradient, borderRadius: "2px" }} />
            <span style={{ fontSize: "11px", fontWeight: "600", color: t.textMuted, textTransform: "uppercase", letterSpacing: "0.06em" }}>
              {filterMonth ? filterMonth : "All Months"} · {selectedYear}
            </span>
            <span style={{ fontSize: "11px", color: t.textMuted }}>
              ({visibleMonths.length} month{visibleMonths.length !== 1 ? "s" : ""})
            </span>
          </div>

          {/* Month cards grid */}
          {visibleMonths.length === 0 ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "300px", gap: "12px" }}>
              <div style={{ width: "52px", height: "52px", borderRadius: "50%", background: `${t.primary}1A`, border: `1px solid ${t.primary}33`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "22px" }}>📅</div>
              <p style={{ color: t.textMuted, fontSize: "13px", margin: 0 }}>No months available for {selectedYear}</p>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: "8px" }}>
              {visibleMonths.map(month => {
                const key = `${month}-${selectedYear}`;
                return (
                  <MonthRowItem
                    key={key} month={month} year={selectedYear}
                    cacheEntry={linkCache[key] || null}
                    onArrowClick={() => handleArrowClick(month, selectedYear)}
                    t={t}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default GeneratePayslip;