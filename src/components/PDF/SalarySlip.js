import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
} from "@react-pdf/renderer";

// ── Helper: convert number to words ──────────────────────────────────────────
const ones = [
  "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
  "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
  "Seventeen", "Eighteen", "Nineteen",
];
const tens = [
  "", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety",
];

function numberToWords(num) {
  if (!num || isNaN(num)) return "Zero";
  const n = Math.floor(parseFloat(num));
  if (n === 0) return "Zero";
  if (n < 20) return ones[n];
  if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? " " + ones[n % 10] : "");
  if (n < 1000) return ones[Math.floor(n / 100)] + " Hundred" + (n % 100 ? " " + numberToWords(n % 100) : "");
  if (n < 100000) return numberToWords(Math.floor(n / 1000)) + " Thousand" + (n % 1000 ? " " + numberToWords(n % 1000) : "");
  if (n < 10000000) return numberToWords(Math.floor(n / 100000)) + " Lakh" + (n % 100000 ? " " + numberToWords(n % 100000) : "");
  return numberToWords(Math.floor(n / 10000000)) + " Crore" + (n % 10000000 ? " " + numberToWords(n % 10000000) : "");
}

// ── Styles ────────────────────────────────────────────────────────────────────
const S = StyleSheet.create({
  page: {
    fontFamily: "Helvetica",
    fontSize: 8,
    padding: "20px 25px",
    color: "#000",
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 13,
    fontFamily: "Helvetica-Bold",
    textAlign: "center",
    marginBottom: 8,
    textDecoration: "underline",
    letterSpacing: 1,
  },
  // ── Generic table helpers ──
  table: { width: "100%", borderCollapse: "collapse" },
  row: { flexDirection: "row" },
  cell: {
    border: "0.5px solid #000",
    padding: "3px 5px",
    flex: 1,
    fontSize: 7.5,
    minHeight: 18,
  },
  cellBold: {
    border: "0.5px solid #000",
    padding: "3px 5px",
    flex: 1,
    fontSize: 7.5,
    fontFamily: "Helvetica-Bold",
    minHeight: 18,
  },
  headerCell: {
    border: "0.5px solid #000",
    padding: "3px 5px",
    flex: 1,
    fontSize: 7.5,
    fontFamily: "Helvetica-Bold",
    backgroundColor: "#e8e8e8",
  },
  labelCell: {
    border: "0.5px solid #000",
    padding: "3px 5px",
    flex: 1,
    fontSize: 7.5,
    fontFamily: "Helvetica-Bold",
    backgroundColor: "#f0f0f0",
  },
  amountCell: {
    border: "0.5px solid #000",
    padding: "3px 5px",
    width: 70,
    fontSize: 7.5,
    textAlign: "right",
    minHeight: 18,
  },
  amountCellBold: {
    border: "0.5px solid #000",
    padding: "3px 5px",
    width: 70,
    fontSize: 7.5,
    textAlign: "right",
    fontFamily: "Helvetica-Bold",
    minHeight: 18,
  },
  sectionGap: { marginTop: 6 },
  inWords: { fontSize: 7.5, marginTop: 4, marginBottom: 6 },
  // ── Bottom section ──
  bottomRow: { flexDirection: "row", marginTop: 6 },
  taxTable: { flex: 1 },
  tdsTable: { flex: 1.8, marginLeft: 6 },
  monthGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    width: "100%",
    marginTop: 2,
  },
  monthCell: {
    border: "0.5px solid #000",
    width: "16.66%",
    padding: "3px 0",
    textAlign: "center",
    fontSize: 7,
  },
  summaryLabel: {
    fontSize: 7.5,
    marginTop: 3,
  },
  summaryLine: {
    borderBottom: "0.5px solid #000",
    width: 80,
    marginTop: 1,
    marginBottom: 2,
  },
});

// ── Reusable tiny components ──────────────────────────────────────────────────
const EmpRow = ({ label1, val1, label2, val2 }) => (
  <View style={S.row}>
    <View style={[S.cell, { flex: 0.8 }]}><Text>{label1}</Text></View>
    <View style={[S.cell, { flex: 1.2 }]}><Text>{val1 || ""}</Text></View>
    <View style={[S.cell, { flex: 0.8 }]}><Text>{label2}</Text></View>
    <View style={[S.cell, { flex: 1.2 }]}><Text>{val2 || ""}</Text></View>
  </View>
);

const EarningRow = ({ name, ytd, amount, bold }) => {
  const cellStyle = bold ? S.cellBold : S.cell;
  return (
    <View style={S.row}>
      <View style={[cellStyle, { flex: 1.8 }]}><Text>{name || ""}</Text></View>
      <View style={[S.amountCell, bold ? { fontFamily: "Helvetica-Bold" } : {}]}><Text>{ytd || ""}</Text></View>
      <View style={[S.amountCell, bold ? { fontFamily: "Helvetica-Bold" } : {}]}><Text>{amount || ""}</Text></View>
    </View>
  );
};

const DeductionRow = ({ name, ytd, amount, bold }) => {
  const cellStyle = bold ? S.cellBold : S.cell;
  return (
    <View style={S.row}>
      <View style={[cellStyle, { flex: 1.8 }]}><Text>{name || ""}</Text></View>
      <View style={[S.amountCell, bold ? { fontFamily: "Helvetica-Bold" } : {}]}><Text>{ytd || ""}</Text></View>
      <View style={[S.amountCell, bold ? { fontFamily: "Helvetica-Bold" } : {}]}><Text>{amount || ""}</Text></View>
    </View>
  );
};

// ── Month list for the grid ───────────────────────────────────────────────────
const MONTHS = ["APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC", "JAN", "FEB", "MAR"];

// ── Main SalarySlip component ─────────────────────────────────────────────────
const SalarySlip = ({
  mainData,
  userDetails,
  month,
  companyDetails,
  earnedSalary,
  logo,
  companyName,
}) => {
  const emp = userDetails?.[0] || {};
  const sal = mainData || {};
  const earned = earnedSalary || {};

  // Safe float formatter
  const fmt = (v) => (v !== undefined && v !== null && !isNaN(v) ? parseFloat(v).toFixed(2) : "0.00");

  // Employee details
  const empId       = emp.employee_id || emp.emp_id || "";
  const empName     = emp.full_name || "";
  const pfNo        = emp.pfNumber || emp.pf_number || "";
  const esiNo       = emp.esiNumber || emp.esi_number || "";
  const netPayDays  = earned.netPayDays || earned.presentDays || "";
  const presentDays = earned.presentDays || "";
  const doj         = emp.dateOfJoining || emp.doj || "";
  const designation = emp.designation || emp.emp_designation || "";
  const department  = emp.department || emp.emp_department || "";
  const branch      = emp.branch || emp.emp_branch || "";
  const bankAc      = emp.bankDetails?.bankAccountNumber || "";
  const ifsc        = emp.bankDetails?.ifscCode || "";
  const pan         = emp.panNumber || emp.pan_number || "";
  const modeOfPay   = "Bank Transfer";
  const uan         = emp.uanNumber || emp.uan_number || "";
  const lop         = earned.lop || earned.lopDays || "0";

  // Earnings
  const basicM      = fmt(sal.basicPay);
  const basicY      = fmt(sal.basicPayYearly);
  const hraM        = fmt(sal.hraPay);
  const hraY        = fmt(sal.hraPayYearly);
  const otherM      = fmt(sal.otherAllowances);
  const otherY      = fmt(sal.otherAllowancesYearly);
  const grossM      = fmt(sal.grossSalary);
  const netM        = fmt(sal.netSalary);
  const netY        = fmt(sal.netSalaryYearly);

  // Deductions
  const empPfM      = fmt(sal.employeePf);
  const empPfY      = fmt(sal.employeePfYearly);
  const empEsiM     = fmt(sal.employeeEsi);
  const empEsiY     = fmt(sal.employeeEsiYearly);
  const profTaxM    = fmt(sal.professionalTax);
  const profTaxY    = fmt(sal.professionalTaxYearly);
  const lwfM        = fmt(sal.lwfAmount);

  const totalDeductM = fmt(
    parseFloat(sal.employeePf || 0) +
    parseFloat(sal.employeeEsi || 0) +
    parseFloat(sal.lwfAmount || 0) +
    parseFloat(sal.professionalTax || 0)
  );

  // Extra allowances from allowanceList
  const allowances = sal.allowanceList || [];

  // YTD helper (use yearlyAmount as YTD placeholder)
  const ytd = (yearly) => fmt(yearly);

  // In words
  const netInWords = numberToWords(Math.floor(parseFloat(sal.netSalary || 0))) + " Rupees Only";

  // Month/year display
  const [yr, mn] = (month || "").split("-");
  const monthNames = ["", "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"];
  const monthLabel = mn ? `${monthNames[parseInt(mn)]} ${yr}` : month;

  // Build earning and deduction item arrays
  const earningItems = [
    { name: "Basic", ytd: ytd(sal.basicPayYearly), amount: basicM },
    { name: "HRA", ytd: ytd(sal.hraPayYearly), amount: hraM },
    ...allowances
      .filter(a => a.name !== "Other Allowance")
      .map(a => ({ name: a.name, ytd: ytd(a.yearlyAmount), amount: fmt(a.monthlyAmount) })),
    { name: "Other Allowance", ytd: ytd(sal.otherAllowancesYearly), amount: otherM },
  ];

  const deductionItems = [
    { name: sal.employeePFText || "PF (12% on Basic)", ytd: ytd(sal.employeePfYearly), amount: empPfM },
    { name: "ESI (0.75% on Gross)", ytd: ytd(sal.employeeEsiYearly), amount: empEsiM },
    { name: "Professional Tax", ytd: ytd(sal.professionalTaxYearly), amount: profTaxM },
    { name: "LWF", ytd: "0.00", amount: lwfM },
  ];

  // ── KEY FIX: both sides pad to the SAME max count so rows align perfectly ──
  const MIN_ROWS = 8; // minimum blank rows visible
  const maxDataRows = Math.max(earningItems.length, deductionItems.length, MIN_ROWS);
  const earningPadding   = Math.max(0, maxDataRows - earningItems.length);
  const deductionPadding = Math.max(0, maxDataRows - deductionItems.length);

  return (
    <Document>
      <Page size="A4" style={S.page}>

        {/* Title */}
        <Text style={S.title}>SALARY SLIP</Text>
        {companyName && (
          <Text style={{ textAlign: "center", fontSize: 8, marginBottom: 4 }}>
            {companyName} {monthLabel ? `| ${monthLabel}` : ""}
          </Text>
        )}

        {/* ── Employee Details Table ── */}
        <View style={S.table}>
          <View style={S.row}>
            <View style={[S.labelCell, { flex: 4 }]}>
              <Text>Employee Details</Text>
            </View>
          </View>
          <EmpRow label1="Emp ID"     val1={empId}       label2="Employee Name" val2={empName} />
          <EmpRow label1="PF No"      val1={pfNo}         label2="ESI No"        val2={esiNo} />
          <EmpRow label1="Net Pay Days" val1={netPayDays} label2="Present Days"  val2={presentDays} />
          <EmpRow label1="DOJ"        val1={doj}          label2="Designation"   val2={designation} />
          <EmpRow label1="Department" val1={department}   label2="Branch"        val2={branch} />
          <EmpRow label1="Bank A/c"   val1={bankAc}       label2="IFSC"          val2={ifsc} />
          <EmpRow label1="PAN"        val1={pan}          label2="Mode of Pay"   val2={modeOfPay} />
          <EmpRow label1="UAN"        val1={uan}          label2="LOP"           val2={lop} />
        </View>

        {/* ── Earnings & Deductions Tables side by side ── */}
        <View style={[S.row, S.sectionGap]}>
          {/* Earnings */}
          <View style={{ flex: 1, marginRight: 4 }}>
            <View style={S.row}>
              <View style={[S.headerCell, { flex: 1.8 }]}><Text>Earnings</Text></View>
              <View style={[S.headerCell, { width: 70 }]}><Text style={{ textAlign: "right" }}>YTD</Text></View>
              <View style={[S.headerCell, { width: 70 }]}><Text style={{ textAlign: "right" }}>Amount</Text></View>
            </View>
            {earningItems.map((e, i) => (
              <EarningRow key={i} name={e.name} ytd={e.ytd} amount={e.amount} />
            ))}
            {/* Padding rows */}
            {Array.from({ length: earningPadding }).map((_, i) => (
              <EarningRow key={`ep${i}`} name="" ytd="" amount="" />
            ))}
            {/* Summary rows */}
            <View style={[S.row, { backgroundColor: "#e8e8e8" }]}>
              <View style={[S.cellBold, { flex: 1.8 }]}><Text>Summary</Text></View>
              <View style={[S.amountCell]}><Text></Text></View>
              <View style={[S.amountCell]}><Text></Text></View>
            </View>
            <EarningRow name="Total Earnings" ytd="" amount={grossM} />
            <EarningRow name="Total Deductions" ytd="" amount={totalDeductM} />
            <EarningRow name="Net Pay" ytd="" amount={netM} bold />
          </View>

          {/* Deductions */}
          <View style={{ flex: 1 }}>
            <View style={S.row}>
              <View style={[S.headerCell, { flex: 1.8 }]}><Text>Deductions</Text></View>
              <View style={[S.headerCell, { width: 70 }]}><Text style={{ textAlign: "right" }}>YTD</Text></View>
              <View style={[S.headerCell, { width: 70 }]}><Text style={{ textAlign: "right" }}>Amount</Text></View>
            </View>
            {deductionItems.map((d, i) => (
              <DeductionRow key={i} name={d.name} ytd={d.ytd} amount={d.amount} />
            ))}
            {/* Padding rows */}
            {Array.from({ length: deductionPadding }).map((_, i) => (
              <DeductionRow key={`dp${i}`} name="" ytd="" amount="" />
            ))}
            {/* Summary rows */}
            <View style={[S.row, { backgroundColor: "#e8e8e8" }]}>
              <View style={[S.cellBold, { flex: 1.8 }]}><Text>Deductions</Text></View>
              <View style={[S.amountCell]}><Text></Text></View>
              <View style={[S.amountCell]}><Text></Text></View>
            </View>
            <DeductionRow name="Reductions" ytd="" amount="" />
            <DeductionRow name="Total Deductions" ytd="" amount={totalDeductM} />
            <DeductionRow name="" ytd="" amount="" />
          </View>
        </View>

        {/* In Words */}
        <Text style={S.inWords}>In Words : {netInWords}</Text>

        {/* ── Bottom Section: New Tax Regime | TDS Details ── */}
        <View style={S.row}>
          {/* Left: New Tax Regime Opted */}
          <View style={{ flex: 1, marginRight: 4 }}>
            <View style={S.table}>
              <View style={S.row}>
                <View style={[S.labelCell, { flex: 2 }]}>
                  <Text>New Tax Regime Opted</Text>
                </View>
              </View>
              {/* 4 empty rows for tax regime data */}
              {[1, 2, 3, 4].map(i => (
                <View style={S.row} key={i}>
                  <View style={[S.cell, { flex: 1 }]}><Text> </Text></View>
                  <View style={[S.cell, { flex: 1 }]}><Text> </Text></View>
                </View>
              ))}
            </View>

            {/* Summary: Total Earnings / Total Deductions / Net Pay */}
            <View style={{ marginTop: 8 }}>
              <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 3 }}>
                <Text style={{ fontSize: 7.5, width: 100 }}>Total Earnings</Text>
                <View style={{ borderBottom: "0.8px solid #000", flex: 1 }} />
                <Text style={{ fontSize: 7.5, marginLeft: 4, width: 60, textAlign: "right" }}>{grossM}</Text>
              </View>
              <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 3 }}>
                <Text style={{ fontSize: 7.5, width: 100 }}>Total Deductions</Text>
                <View style={{ borderBottom: "0.8px solid #000", flex: 1 }} />
                <Text style={{ fontSize: 7.5, marginLeft: 4, width: 60, textAlign: "right" }}>{totalDeductM}</Text>
              </View>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Text style={{ fontSize: 7.5, width: 100 }}>Net Pay</Text>
                <View style={{ borderBottom: "0.8px solid #000", flex: 1 }} />
                <Text style={{ fontSize: 7.5, marginLeft: 4, width: 60, textAlign: "right" }}>{netM}</Text>
              </View>
            </View>
          </View>

          {/* Right: TDS Details + Month Grid */}
          <View style={{ flex: 1.6 }}>
            <View style={S.table}>
              <View style={S.row}>
                <View style={[S.labelCell, { flex: 4 }]}>
                  <Text>TDS Details</Text>
                </View>
              </View>
              {/* TDS header */}
              <View style={S.row}>
                <View style={[S.headerCell, { flex: 1.6 }]}><Text>Description</Text></View>
                <View style={[S.headerCell, { flex: 1 }]}><Text style={{ textAlign: "right" }}>Gross</Text></View>
                <View style={[S.headerCell, { flex: 1 }]}><Text style={{ textAlign: "right" }}>Exempt</Text></View>
                <View style={[S.headerCell, { flex: 1 }]}><Text style={{ textAlign: "right" }}>Taxable</Text></View>
              </View>
              {/* TDS rows */}
              {[1, 2, 3, 4].map(i => (
                <View style={S.row} key={i}>
                  <View style={[S.cell, { flex: 1.6 }]}><Text> </Text></View>
                  <View style={[S.cell, { flex: 1 }]}><Text> </Text></View>
                  <View style={[S.cell, { flex: 1 }]}><Text> </Text></View>
                  <View style={[S.cell, { flex: 1 }]}><Text> </Text></View>
                </View>
              ))}
            </View>

            {/* Month Grid */}
            <View style={{ marginTop: 6 }}>
              <View style={S.monthGrid}>
                {MONTHS.map((m, i) => (
                  <View key={i} style={S.monthCell}>
                    <Text>{m}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        </View>

        {/* Footer note */}
        <Text style={{ fontSize: 6.5, marginTop: 8, color: "#555", textAlign: "center" }}>
          This is a computer generated salary slip and does not require a signature.
        </Text>

      </Page>
    </Document>
  );
};

export default SalarySlip;