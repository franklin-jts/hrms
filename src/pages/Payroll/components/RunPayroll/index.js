import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import { useGlobalToast } from "../../../../stopOldToastGlobally";
import CustomPagination from "../../../../components/CustomPagination";
import { useDispatch, useSelector } from "react-redux";
import { commonSaveData, initSaveState } from "../../../../redux/slices/commonSlice";
import { calculateEarnedSalaryPath } from "../../../../services/config";

const formatInr = (n) => {
  if (n === null || n === undefined || n === "") return "—";
  const num = Number(n);
  if (Number.isNaN(num)) return "—";
  return `₹${num.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
};

const mapStaffDetailToRow = (s) => {
  const emp = s.empStaffDetails || {};
  const sc = s.salaryCountDays || {};
  const basic = s.basicPay ?? emp.basicPay ?? sc.basicPay ?? 0;
  const allowances =
    s.totalAllowance ?? s.allowancesTotal ?? emp.totalAllowance ?? emp.allowances ?? 0;
  const gross = s.CostToCompany ?? s.grossSalary ?? emp.grossSalary ?? emp.costToCompany ?? 0;
  const dedRaw = s.totalDeduction ?? s.deductions ?? emp.totalDeduction ?? 0;
  const net = s.netSalary ?? emp.netSalary ?? (Number(gross) - Math.abs(Number(dedRaw)));
  const fin = sc.finalizePayrollStaff ?? s.finalizePayrollStaff;
  let status = "Ready";
  let statusType = "success";
  if (fin === "1" || fin === 1) {
    status = "Finalized";
    statusType = "accent";
  } else if (s.payrollStatus === "Review" || s.status === "Review") {
    status = "Review";
    statusType = "warning";
  } else if (s.payrollStatus === "Hold" || s.status === "Hold") {
    status = "Hold";
    statusType = "error";
  }
  const name = s.staffName || "—";
  const avatar =
    s.avatar ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=8660F8&color=fff`;
  return {
    key: String(s.staffId ?? s.employeeId ?? name),
    staffId: s.staffId,
    name,
    role: s.jobTitle || emp.jobTitle || "—",
    id: s.employeeId || "—",
    dept: s.department || emp.department || "—",
    basic: formatInr(basic),
    allowances: formatInr(allowances),
    gross: formatInr(gross),
    deductions: formatInr(-Math.abs(Number(dedRaw) || 0)),
    net: formatInr(net),
    status,
    statusType,
    avatar,
  };
};

const RunPayroll = () => {
  const customToast = useGlobalToast();
  const dispatch = useDispatch();
  const commonStore = useSelector((s) => s.common);
  const branchList = useSelector((s) => s.branch?.brnGetData || []);
  const departmentList = useSelector((s) => s.department?.depGetData || []);

  const user = useMemo(
    () => JSON.parse(localStorage.getItem("user_data") || "{}"),
    []
  );

  const today = new Date();
  const defaultMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;

  const [selectedMonth, setSelectedMonth] = useState(defaultMonth);
  const [selectedBranch, setSelectedBranch] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [selectedType, setSelectedType] = useState("All Types");
  const [selectedPayPeriod, setSelectedPayPeriod] = useState("Monthly");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedEmployees, setSelectedEmployees] = useState([]);
  const [showPostRun, setShowPostRun] = useState(false);
  const [runPayrollPage, setRunPayrollPage] = useState(0);
  const [runPayrollPageSize, setRunPayrollPageSize] = useState(10);
  const [employeeRows, setEmployeeRows] = useState([]);
  const [salarySummary, setSalarySummary] = useState(null);

  const monthLabel = useMemo(() => {
    const [y, m] = selectedMonth.split("-");
    if (!y || !m) return "";
    const d = new Date(Number(y), Number(m) - 1, 1);
    return d.toLocaleString("default", { month: "long", year: "numeric" });
  }, [selectedMonth]);

  const loadEarnedSalaryList = useCallback(() => {
    if (!user.user_id) return;
    dispatch(
      commonSaveData({
        path: calculateEarnedSalaryPath,
        data: {
          userId: user.user_id,
          selectedDate: `${selectedMonth}-01`,
          branchId: selectedBranch || null,
          departmentId: selectedDepartment || null,
          shiftId: null,
        },
      })
    );
  }, [dispatch, user.user_id, selectedMonth, selectedBranch, selectedDepartment]);

  useEffect(() => {
    loadEarnedSalaryList();
  }, [loadEarnedSalaryList]);

  useEffect(() => {
    if (commonStore.commonSuccess) {
      if (commonStore.commonData?.staffDetails) {
        setEmployeeRows((commonStore.commonData.staffDetails || []).map(mapStaffDetailToRow));
        setSalarySummary(commonStore.commonData.summary || null);
      } else {
        setEmployeeRows([]);
        setSalarySummary(commonStore.commonData?.summary || null);
      }
      dispatch(initSaveState());
    }
    if (commonStore.commonError) {
      customToast.error(commonStore.commonMessage || "Request failed");
      dispatch(initSaveState());
    }
  }, [
    commonStore.commonSuccess,
    commonStore.commonError,
    commonStore.commonData,
    commonStore.commonMessage,
    dispatch,
    customToast,
  ]);

  const kpiData = useMemo(() => {
    const s = salarySummary || {};
    const count = employeeRows.length;
    const occ = s.OverallCostToCompany ?? s.overallCostToCompany;
    const gross = s.TotalGross ?? s.totalGross ?? s.totalGrossSalary;
    const net = s.TotalNet ?? s.totalNet ?? s.totalNetSalary;
    return [
      {
        icon: "fa-solid fa-wallet",
        iconColor: "var(--primary)",
        glow: "rgba(134,96,248,0.12)",
        label: "Total payroll (CTC)",
        badge: "",
        bc: "status-chip-accent",
        value: occ != null && occ !== "" ? formatInr(occ) : "—",
        sub: "From calculateEarnedSalary summary",
      },
      {
        icon: "fa-solid fa-money-bill-trend-up",
        iconColor: "var(--color-success)",
        glow: "rgba(74,222,128,0.10)",
        label: "Total gross",
        badge: "",
        bc: "status-chip-success",
        value: gross != null && gross !== "" ? formatInr(gross) : "—",
        sub: "Before deductions (if provided)",
      },
      {
        icon: "fa-solid fa-hand-holding-dollar",
        iconColor: "#22d3ee",
        glow: "rgba(34,211,238,0.10)",
        label: "Total net",
        badge: "",
        bc: "status-chip-success",
        value: net != null && net !== "" ? formatInr(net) : "—",
        sub: "After deductions (if provided)",
      },
      {
        icon: "fa-solid fa-users",
        iconColor: "var(--color-warning)",
        glow: "rgba(245,158,11,0.10)",
        label: "Employees",
        badge: "",
        bc: "status-chip-success",
        value: count ? String(count) : "0",
        sub: "Loaded for selected period",
      },
      {
        icon: "fa-solid fa-building-columns",
        iconColor: "var(--color-success)",
        glow: "rgba(74,222,128,0.10)",
        label: "Period",
        badge: "",
        bc: "status-chip-accent",
        value: monthLabel || selectedMonth,
        sub: "Payroll month",
      },
      {
        icon: "fa-solid fa-triangle-exclamation",
        iconColor: "var(--color-danger)",
        glow: "rgba(239,68,68,0.10)",
        label: "Filters",
        badge: "",
        bc: "status-chip-error",
        value:
          [selectedBranch && "Branch", selectedDepartment && "Dept"].filter(Boolean).join("+") ||
          "All",
        sub: "Branch / department scope",
      },
    ];
  }, [salarySummary, employeeRows.length, monthLabel, selectedMonth, selectedBranch, selectedDepartment]);

  const filteredEmployeeRows = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return employeeRows;
    return employeeRows.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        String(r.id).toLowerCase().includes(q) ||
        r.dept.toLowerCase().includes(q)
    );
  }, [employeeRows, searchTerm]);

  const pagedRows = useMemo(() => {
    const start = runPayrollPage * runPayrollPageSize;
    return filteredEmployeeRows.slice(start, start + runPayrollPageSize);
  }, [filteredEmployeeRows, runPayrollPage, runPayrollPageSize]);

  useEffect(() => {
    setRunPayrollPage(0);
    setSelectedEmployees([]);
  }, [selectedMonth, selectedBranch, selectedDepartment]);

  useEffect(() => {
    const totalPages = Math.max(1, Math.ceil(filteredEmployeeRows.length / runPayrollPageSize));
    const maxIdx = Math.max(0, totalPages - 1);
    if (runPayrollPage > maxIdx) setRunPayrollPage(maxIdx);
  }, [filteredEmployeeRows.length, runPayrollPageSize, runPayrollPage]);

  // ── Calculate total disbursement for selected employees only ──
  const selectedEmployeesTotal = useMemo(() => {
    if (selectedEmployees.length === 0) {
      return salarySummary?.OverallCostToCompany || 0;
    }
    const selectedRows = employeeRows.filter((emp) => selectedEmployees.includes(emp.key));
    return selectedRows.reduce((sum, emp) => {
      // Extract numeric value from formatted gross salary
      const grossStr = emp.gross;
      const grossNum = typeof grossStr === "string"
        ? Number(grossStr.replace(/[₹,]/g, "")) || 0
        : Number(grossStr) || 0;
      return sum + grossNum;
    }, 0);
  }, [selectedEmployees, employeeRows, salarySummary?.OverallCostToCompany]);

  const insightData = useMemo(() => {
    const s = salarySummary || {};
    return [
      {
        icon: "fa-solid fa-users",
        grad: "linear-gradient(135deg, var(--primary), #7c3aed)",
        shadow: "rgba(134,96,248,0.2)",
        label: "Queue size",
        value: String(filteredEmployeeRows.length),
        trend: "Employees matching filters",
        trendColor: "var(--color-success)",
      },
      {
        icon: "fa-solid fa-wallet",
        grad: "linear-gradient(135deg, var(--color-success), #16a34a)",
        shadow: "rgba(74,222,128,0.2)",
        label: "Period cost",
        value:
          s.OverallCostToCompany != null && s.OverallCostToCompany !== ""
            ? formatInr(s.OverallCostToCompany)
            : "—",
        trend: "Overall cost to company",
        trendColor: "var(--text-muted)",
      },
    ];
  }, [salarySummary, filteredEmployeeRows.length]);

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedEmployees(filteredEmployeeRows.map((emp) => emp.key));
    } else {
      setSelectedEmployees([]);
    }
  };

  const handleEmployeeSelect = (empKey) => {
    if (selectedEmployees.includes(empKey)) {
      setSelectedEmployees(selectedEmployees.filter((id) => id !== empKey));
    } else {
      setSelectedEmployees([...selectedEmployees, empKey]);
    }
  };

  const handleRunPayroll = () => {
    setShowPostRun(true);
    setTimeout(() => {
      document.getElementById("post-run-actions")?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  return (
    <div style={{ backgroundColor: "transparent", minHeight: "100vh", fontFamily: "var(--font)" }}>
      {/* Back Navigation */}
      <div
        onClick={() => window.location.href = "/payroll"}
        style={{
          textDecoration: "none",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          gap: "8px",
          marginBottom: "20px",
          padding: "0 20px"
        }}
        className="color-white"
      >
        {/* <ArrowBack style={{ cursor: "pointer", fontSize: "20px" }} className="color-white" />
        <span style={{ fontSize: "14px" }}>Back to Payroll</span> */}
      </div>

      <main style={{ maxWidth: 1600, margin: "0 auto", padding: "0 24px 24px", display: "flex", flexDirection: "column", gap: 32 }}>

        {/* Header Section */}
        <header style={{ display: "flex", flexDirection: "row", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 24 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
              <h1 style={{ fontSize: 16, fontWeight: 700, margin: 0, color: "var(--text-primary)" }}>Run Payroll</h1>
              <span style={{
                padding: "4px 12px",
                borderRadius: "9999px",
                background: "rgba(134,96,248,0.2)",
                color: "var(--primary)",
                fontSize: 10,
                fontWeight: 500,
                border: "1px solid rgba(134,96,248,0.3)"
              }}>
                {monthLabel || selectedMonth}
              </span>
            </div>
            <p style={{ fontSize: 14, margin: 0, color: "var(--text-muted)" }}>
              {commonStore.commonLoading
                ? "Loading payroll data…"
                : `Process salary for ${filteredEmployeeRows.length} employee${filteredEmployeeRows.length === 1 ? "" : "s"} in the queue (after search filters). Open a row to verify pay and finalize on the detailed run payroll screen.`}
            </p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <button className="btn-ghost" style={{ padding: "10px 20px" }}>
              <i className="fa-solid fa-file-import" style={{ marginRight: 8 }} /> Import Adjustments
            </button>
            <button className="btn-secondary" style={{ padding: "10px 20px" }}>
              <i className="fa-solid fa-eye" style={{ marginRight: 8 }} /> Preview Payroll
            </button>
            <button
              className="btn-primary"
              style={{
                padding: "12px 28px",
                animation: "pulse-glow 2s ease-in-out infinite",
                cursor: "pointer"
              }}
              onClick={handleRunPayroll}
            >
              <i className="fa-solid fa-play" style={{ marginRight: 8 }} /> Run Payroll
            </button>
          </div>
        </header>

        {/* Filter Bar */}
        <div style={{
          background: "var(--pay-surface)",
          border: "1px solid var(--border)",
          borderRadius: 16,
          padding: 16,
          display: "flex",
          flexWrap: "wrap",
          gap: 14
        }}>
          {/* Month */}
          <div className="field-wrap field-month" style={{ flex: "1 1 160px" }}>
            <i className="field-icon fa-regular fa-calendar" />
            <input
              type="month"
              className="universal-input"
              style={{ width: "100%", paddingLeft: "30px", cursor: "pointer" }}
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
            />
          </div>
          {/* Branch */}
          <div className="field-wrap field-branch has-right-icon" style={{ flex: "1 1 150px" }}>
            <i className="field-icon fa-solid fa-building" />
            <select className="universal-input" style={{ width: "100%" }} value={selectedBranch} onChange={(e) => setSelectedBranch(e.target.value)}>
              <option value="">All Branches</option>
              {branchList.map(b => <option key={b.branchId} value={b.branchId}>{b.branch_name}</option>)}
            </select>
            <i className="field-icon-right fa-solid fa-chevron-down" />
          </div>
          {/* Department */}
          <div className="field-wrap field-dept has-right-icon" style={{ flex: "1 1 150px" }}>
            <i className="field-icon fa-solid fa-users" />
            <select className="universal-input" style={{ width: "100%" }} value={selectedDepartment} onChange={(e) => setSelectedDepartment(e.target.value)}>
              <option value="">All Departments</option>
              {departmentList.map(d => <option key={d.departmentId} value={d.departmentId}>{d.department_name}</option>)}
            </select>
            <i className="field-icon-right fa-solid fa-chevron-down" />
          </div>
          {/* Type */}
          <div className="field-wrap field-type has-right-icon" style={{ flex: "1 1 150px" }}>
            <i className="field-icon fa-solid fa-list-ul" />
            <select className="universal-input" style={{ width: "100%" }} value={selectedType} onChange={(e) => setSelectedType(e.target.value)}>
              <option>All Types</option>
              <option>Full-Time</option>
              <option>Contractor</option>
            </select>
            <i className="field-icon-right fa-solid fa-chevron-down" />
          </div>
          {/* Pay Period */}
          <div className="field-wrap field-period has-right-icon" style={{ flex: "1 1 150px" }}>
            <i className="field-icon fa-regular fa-clock" />
            <select className="universal-input" style={{ width: "100%" }} value={selectedPayPeriod} onChange={(e) => setSelectedPayPeriod(e.target.value)}>
              <option>Monthly</option>
              <option>Weekly</option>
              <option>Bi-weekly</option>
            </select>
            <i className="field-icon-right fa-solid fa-chevron-down" />
          </div>
          {/* Search */}
          <div className="field-wrap field-search" style={{ flex: "2 1 250px" }}>
            <i className="field-icon fa-solid fa-magnifying-glass" />
            <input
              type="text"
              placeholder="Search by Employee ID or Name"
              className="universal-input"
              style={{ width: "100%" }}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* KPI Summary Cards */}
        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 18 }}>
          {kpiData.map((k, i) => (
            <div
              key={i}
              className="glass-card"
              style={{
                padding: 18,
                position: "relative",
                overflow: "hidden",
                transition: "all 0.25s ease-in-out",
                cursor: "pointer",
                transform: "translateY(0)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-4px)";
                e.currentTarget.style.boxShadow = "0 12px 24px rgba(0,0,0,0.15)";
                e.currentTarget.style.borderColor = "var(--primary)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "";
                e.currentTarget.style.borderColor = "";
              }}
            >
              <div style={{
                position: "absolute",
                right: -20,
                top: -20,
                width: 90,
                height: 90,
                background: k.glow,
                borderRadius: "50%",
                filter: "blur(22px)",
                transition: "all 0.3s ease-in-out",
              }} />
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, fontWeight: 500, color: "var(--text-muted)" }}>
                  <i className={k.icon} style={{ color: k.iconColor, fontSize: 12 }} /> {k.label}
                </div>
                {k.badge ? (
                  <span className={k.bc} style={{ fontSize: 9, padding: "2px 8px", borderRadius: "9999px" }}>{k.badge}</span>
                ) : null}
              </div>
              <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: "-0.02em", color: "var(--text-primary)" }}>{k.value}</div>
              <div style={{ fontSize: 10, marginTop: 4, color: "var(--text-muted)" }}>{k.sub}</div>
            </div>
          ))}
        </section>

        {/* Pre-Run Checklist */}
        <div className="glass-card" style={{ padding: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 600, margin: 0, color: "var(--text-primary)" }}>Pre-run checklist</h3>
              <p style={{ fontSize: 12, margin: "4px 0 0", color: "var(--text-muted)" }}>
                Complete attendance lock, approvals, and statutory validation in their respective modules before you finalize payroll for individuals.
              </p>
            </div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: 24, borderLeft: "4px solid var(--border)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 600, margin: 0, color: "var(--text-primary)" }}>Exceptions</h3>
              <p style={{ fontSize: 12, margin: "4px 0 0", color: "var(--text-muted)" }}>
                Review employees marked Review or Hold in the queue. Detailed overtime, fines, and adjustments are managed from the per-employee run payroll screen (/run-payroll).
              </p>
            </div>
          </div>
        </div>

        {/* Employee Payroll Queue Table */}
        <div className="glass-card" style={{ overflow: "hidden" }}>
          <div style={{
            padding: "20px 24px",
            borderBottom: "1px solid var(--border)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 16
          }}>
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 600, margin: 0, color: "var(--text-primary)" }}>Employee Payroll Queue</h3>
              <p style={{ fontSize: 12, margin: "4px 0 0", color: "var(--text-muted)" }}>Individual salary processing status and controls</p>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="btn-ghost" style={{ fontSize: 13, padding: "6px 14px", border: "1px solid var(--border)" }}>
                <i className="fa-solid fa-check-double" style={{ marginRight: 8 }} /> Bulk Approve
              </button>
              <button className="btn-ghost" style={{ fontSize: 13, padding: "6px 14px", border: "1px solid var(--border)" }}>
                <i className="fa-solid fa-file-excel" style={{ marginRight: 8 }} /> Export Excel
              </button>
              <button className="btn-ghost" style={{ fontSize: 13, padding: "6px 14px", border: "1px solid var(--border)" }}>
                <i className="fa-solid fa-filter" style={{ marginRight: 8 }} /> Filter
              </button>
            </div>
          </div>

        <div style={{ overflowX: "auto" }}>
  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, whiteSpace: "nowrap" }}>
    <thead>
      <tr style={{ background: "var(--pay-surface-2)" }}>
        <th style={{ padding: "10px 12px", width: 40 }}>
          <input type="checkbox" style={{ width: 14, height: 14 }} onChange={handleSelectAll} checked={selectedEmployees.length === filteredEmployeeRows.length && filteredEmployeeRows.length > 0} />
        </th>
        <th style={{ padding: "10px 12px", fontWeight: 600, fontSize: 10, textTransform: "uppercase", color: "var(--text-muted)" }}>Employee</th>
        <th style={{ padding: "10px 12px", fontWeight: 600, fontSize: 10, textTransform: "uppercase", color: "var(--text-muted)" }}>ID & Dept</th>
        <th style={{ padding: "10px 12px", fontWeight: 600, fontSize: 10, textTransform: "uppercase", color: "var(--text-muted)" }}>Basic</th>
        <th style={{ padding: "10px 12px", fontWeight: 600, fontSize: 10, textTransform: "uppercase", color: "var(--text-muted)" }}>Allowances</th>
        <th style={{ padding: "10px 12px", fontWeight: 600, fontSize: 10, textTransform: "uppercase", color: "var(--text-muted)" }}>Gross</th>
        <th style={{ padding: "10px 12px", fontWeight: 600, fontSize: 10, textTransform: "uppercase", color: "var(--text-muted)" }}>Deductions</th>
        <th style={{ padding: "10px 12px", fontWeight: 600, fontSize: 10, textTransform: "uppercase", color: "var(--text-muted)" }}>Net</th>
        <th style={{ padding: "10px 12px", fontWeight: 600, fontSize: 10, textTransform: "uppercase", color: "var(--text-muted)" }}>Status</th>
        <th style={{ padding: "10px 12px", fontWeight: 600, fontSize: 10, textTransform: "uppercase", color: "var(--text-muted)", textAlign: "right" }}>Actions</th>
      </tr>
    </thead>
    <tbody>
      {pagedRows.length === 0 ? (
        <tr>
          <td colSpan={10} style={{ padding: 24, textAlign: "center", color: "var(--text-muted)", fontSize: 13 }}>
            {commonStore.commonLoading ? "Loading…" : "No employees in the queue for this period and filters."}
          </td>
        </tr>
      ) : (
        pagedRows.map((row) => (
        <tr key={row.key} style={{ borderBottom: "1px solid var(--border)" }}>
          <td style={{ padding: "8px 12px" }}>
            <input type="checkbox" style={{ width: 14, height: 14 }} checked={selectedEmployees.includes(row.key)} onChange={() => handleEmployeeSelect(row.key)} />
          </td>
          <td style={{ padding: "8px 12px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <img src={row.avatar} alt={row.name} style={{ width: 32, height: 32, borderRadius: "50%", objectFit: "cover" }} />
              <div>
                <div style={{ fontWeight: 500, fontSize: 12 }}>{row.name}</div>
                <div style={{ fontSize: 10, color: "var(--text-muted)" }}>{row.role}</div>
              </div>
            </div>
           </td>
          <td style={{ padding: "8px 12px" }}>
            <div style={{ fontWeight: 500, fontSize: 12 }}>{row.id}</div>
            <div style={{ fontSize: 10, color: "var(--text-muted)" }}>{row.dept}</div>
           </td>
          <td style={{ padding: "8px 12px", fontWeight: 500, fontSize: 12 }}>{row.basic}</td>
          <td style={{ padding: "8px 12px", color: "var(--color-success)", fontSize: 12 }}>{row.allowances}</td>
          <td style={{ padding: "8px 12px", fontWeight: 700, fontSize: 12 }}>{row.gross}</td>
          <td style={{ padding: "8px 12px", color: "var(--color-danger)", fontSize: 12 }}>{row.deductions}</td>
          <td style={{ padding: "8px 12px", fontWeight: 700, fontSize: 12 }}>{row.net}</td>
          <td style={{ padding: "8px 12px" }}>
            <span className={`status-chip-${row.statusType}`} style={{ fontSize: 10, padding: "3px 8px" }}>{row.status}</span>
           </td>
          <td style={{ padding: "8px 12px", textAlign: "right" }}>
            {row.staffId ? (
              <Link
                className="btn-ghost"
                style={{ padding: "0 4px", textDecoration: "none" }}
                to={`/run-payroll?user=${encodeURIComponent(user.user_id)}&staffId=${encodeURIComponent(row.staffId)}&staffName=${encodeURIComponent(row.name)}&month=${encodeURIComponent(selectedMonth)}`}
              >
                <i className="fa-solid fa-eye" style={{ fontSize: 11 }} title="Open run payroll" />
              </Link>
            ) : (
              <button type="button" className="btn-ghost" style={{ padding: "0 4px" }} disabled><i className="fa-solid fa-eye" style={{ fontSize: 11, opacity: 0.4 }} /></button>
            )}
            <button type="button" className="btn-ghost" style={{ padding: "0 4px" }} disabled title="Coming soon"><i className="fa-solid fa-pen-to-square" style={{ fontSize: 11, opacity: 0.4 }} /></button>
            <button type="button" className="btn-ghost" style={{ padding: "0 4px" }} disabled title="Coming soon"><i className="fa-solid fa-ellipsis-vertical" style={{ fontSize: 11, opacity: 0.4 }} /></button>
           </td>
         </tr>
        ))
      )}
    </tbody>
  </table>
</div>

          {/* Pagination */}
          <div style={{
            padding: "10px 16px",
            borderTop: "1px solid var(--border)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 11,
            color: "var(--text-muted)"
          }}>
            <span>
              {filteredEmployeeRows.length === 0
                ? "0 employees"
                : `Showing ${runPayrollPage * runPayrollPageSize + 1}–${Math.min((runPayrollPage + 1) * runPayrollPageSize, filteredEmployeeRows.length)} of ${filteredEmployeeRows.length} employees`}
            </span>
            <CustomPagination
              total={filteredEmployeeRows.length}
              page={runPayrollPage}
              pageSize={runPayrollPageSize}
              onPageChange={setRunPayrollPage}
              onPageSizeChange={(s) => { setRunPayrollPageSize(s); setRunPayrollPage(0); }}
            />
          </div>
        </div>

        {/* Smart Insights */}
        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(250px,1fr))", gap: 16 }}>
          {insightData.map((item, idx) => (
            <div
              key={idx}
              className="glass-card"
              style={{
                padding: 20,
                display: "flex",
                alignItems: "flex-start",
                gap: 16,
                cursor: "pointer",
                transition: "all 0.2s ease"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "var(--primary)";
                e.currentTarget.style.transform = "translateY(-2px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "";
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              <div style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                background: item.grad,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                boxShadow: `0 4px 12px ${item.shadow}`
              }}>
                <i className={item.icon} style={{ color: "#fff", fontSize: 18 }} />
              </div>
              <div>
                <div style={{ fontSize: 11, marginBottom: 4, color: "var(--text-muted)" }}>{item.label}</div>
                <div style={{ fontSize: 22, fontWeight: 700, color: "var(--text-primary)" }}>{item.value}</div>
                <div style={{ fontSize: 11, marginTop: 4, color: item.trendColor, display: "flex", alignItems: "center", gap: 4 }}>{item.trend}</div>
              </div>
            </div>
          ))}
        </section>

        {/* Post Run Actions - Success Message */}
        <section
          id="post-run-actions"
          className="glass-card"
          style={{
            padding: 24,
            borderLeft: "4px solid var(--color-success)",
            display: showPostRun ? "block" : "none",
            animation: "fadeInUp 0.5s ease-out"
          }}
        >
          <div style={{ display: "flex", alignItems: "flex-start", gap: 24, marginBottom: 24 }}>
            <div style={{
              width: 64,
              height: 64,
              borderRadius: "50%",
              background: "rgba(74,222,128,0.1)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0
            }}>
              <i className="fa-solid fa-check-circle" style={{ color: "var(--color-success)", fontSize: 32 }} />
            </div>
            <div style={{ flex: 1 }}>
              <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8, color: "var(--text-primary)" }}>Payroll Run Successful!</h3>
              <p style={{ color: "var(--text-muted)", fontSize: 14, marginBottom: 16 }}>
                {monthLabel || selectedMonth} payroll run recorded for {selectedEmployees.length || filteredEmployeeRows.length} selected employee(s).
                {selectedEmployeesTotal != null && selectedEmployeesTotal !== 0
                  ? ` Total disbursement (overall CTC): ${formatInr(selectedEmployeesTotal)}.`
                  : ""}
              </p>
              <div style={{ display: "flex", gap: 16, fontSize: 12 }}>
                <span style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--text-muted)" }}>
                  <i className="fa-solid fa-circle-info" /> Use the detailed `/run-payroll` screen to verify attendance, adjustments, and finalization.
                </span>
              </div>
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 12 }}>
            <button className="btn-primary" style={{ padding: "12px" }}><i className="fa-solid fa-file-invoice" style={{ marginRight: 8 }}></i>View Payroll Register</button>
            <button className="btn-secondary" style={{ padding: "12px" }}><i className="fa-solid fa-building-columns" style={{ marginRight: 8 }}></i>Generate Bank File</button>
            <button className="btn-secondary" style={{ padding: "12px" }}><i className="fa-solid fa-download" style={{ marginRight: 8 }}></i>Download Summary</button>
            <button className="btn-ghost" style={{ padding: "12px", border: "1px solid var(--border)" }}><i className="fa-solid fa-envelope" style={{ marginRight: 8 }}></i>Send Payslips</button>
          </div>
        </section>

      </main>

      {/* Add global animation keyframes */}
      <style>{`
        @keyframes pulse-glow {
          0%, 100% { box-shadow: 0 0 15px rgba(134, 96, 248, 0.3); }
          50% { box-shadow: 0 0 25px rgba(134, 96, 248, 0.5); }
        }
        
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .glass-card {
          background: var(--pay-surface);
          border: 1px solid var(--pay-border);
          border-radius: 16px;
          transition: all 0.2s ease;
        }
        
        .glass-elevated {
          background: var(--pay-surface-2);
          border: 1px solid var(--pay-border);
          border-radius: 12px;
          transition: all 0.2s ease;
        }
        
        .btn-primary {
          background: var(--primary);
          color: #fff;
          border: none;
          border-radius: 24px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        
        .btn-primary:hover {
          background: var(--primary-hover);
          transform: translateY(-1px);
          box-shadow: 0 6px 25px rgba(134, 96, 248, 0.5);
        }
        
        .btn-secondary {
          background: rgba(169, 163, 201, 0.1);
          color: #fff;
          border: 1px solid rgba(169, 163, 201, 0.2);
          border-radius: 24px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        
        .btn-secondary:hover {
          background: rgba(169, 163, 201, 0.2);
          border-color: rgba(169, 163, 201, 0.3);
        }
        
        .btn-ghost {
          background: transparent;
          color: var(--text-muted);
          border: none;
          border-radius: 24px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
          display: inline-flex;
          align-items: center;
        }
        
        .btn-ghost:hover {
          color: var(--text-primary);
          background: rgba(255, 255, 255, 0.05);
        }

        /* ── Light theme overrides ── */
        .light .glass-card {
          background: #ffffff !important;
          border-color: #e5e7eb !important;
          box-shadow: 0 2px 12px rgba(0,0,0,0.06) !important;
        }

        .light .glass-elevated {
          background: #f9fafb !important;
          border-color: #e5e7eb !important;
        }

        .light .btn-secondary {
          color: #1A1A2E !important;
          background: rgba(134,96,248,0.06) !important;
          border-color: rgba(134,96,248,0.2) !important;
        }

        .light .btn-secondary:hover {
          background: rgba(134,96,248,0.12) !important;
        }

        .light .btn-ghost {
          color: #6B6B8A !important;
        }

        .light .btn-ghost:hover {
          background: rgba(134,96,248,0.06) !important;
          color: #1A1A2E !important;
        }

        .light .universal-input {
          background: #ffffff !important;
          border-color: #E0E0F0 !important;
          color: #1A1A2E !important;
        }

        .light .page-btn {
          background: #f9fafb !important;
          color: #6B6B8A !important;
          border-color: #E0E0F0 !important;
        }

        .light .page-btn:hover {
          background: #E9ECF5 !important;
          color: #1A1A2E !important;
        }
        
        .status-chip-success {
          background: rgba(74, 222, 128, 0.1);
          color: var(--color-success);
          border: 1px solid rgba(74, 222, 128, 0.2);
          border-radius: 20px;
          font-weight: 500;
          display: inline-flex;
          align-items: center;
        }
        
        .status-chip-warning {
          background: rgba(245, 158, 11, 0.1);
          color: var(--color-warning);
          border: 1px solid rgba(245, 158, 11, 0.2);
          border-radius: 20px;
          font-weight: 500;
          display: inline-flex;
          align-items: center;
        }
        
        .status-chip-error {
          background: rgba(239, 68, 68, 0.1);
          color: var(--color-danger);
          border: 1px solid rgba(239, 68, 68, 0.2);
          border-radius: 20px;
          font-weight: 500;
          display: inline-flex;
          align-items: center;
        }
        
        .status-chip-accent {
          background: rgba(134, 96, 248, 0.1);
          color: var(--primary);
          border: 1px solid rgba(134, 96, 248, 0.2);
          border-radius: 20px;
          font-weight: 500;
          display: inline-flex;
          align-items: center;
        }
        
        .table-row-hover:hover {
          background: rgba(134, 96, 248, 0.05);
        }
        
        .universal-input {
          background: var(--input-bg);
          border: 1px solid var(--input-border);
          border-radius: 8px;
          padding: 8px 12px;
          color: var(--input-color);
          font-size: 13px;
          font-family: var(--font);
          outline: none;
          transition: all 0.2s ease;
        }
        
        .universal-input:focus {
          border-color: var(--input-focus-border);
          box-shadow: 0 0 0 3px var(--input-focus-shadow);
        }
        
        .w-100 {
          width: 100%;
        }
        
        .page-btn {
          transition: all 0.2s ease;
        }
        
        .page-btn:hover {
          background: var(--border);
          color: var(--text-primary);
        }
        
        .page-btn.active {
          background: var(--primary) !important;
          color: #fff !important;
          border: none !important;
        }
      `}</style>
    </div>
  );
};

export default RunPayroll;
