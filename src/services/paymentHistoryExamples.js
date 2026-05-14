/**
 * Payment History API Usage Examples
 * 
 * This file demonstrates how to use all payment history API functions
 * in your React components with proper error handling and state management.
 */

import React, { useState, useEffect, useCallback } from "react";
import {
  getPaymentHistory,
  getPaymentHistoryFiltered,
  getPaymentStatistics,
  exportPaymentHistory,
  getEmployeePaymentDetail,
  getPaymentHistoryComparative,
  getPaymentSummary,
  getPaymentIssues,
  searchPaymentRecords,
  getPaymentApprovalStatus,
  formatPaymentRecords,
  calculatePaymentStats,
  filterPaymentRecords,
  getMonthName,
} from "../services/paymentHistoryService";

// ============================================================================
// EXAMPLE 1: FETCH PAYMENT HISTORY FOR CURRENT MONTH
// ============================================================================
export const fetchCurrentMonthPayments = async (userId) => {
  try {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const selectedDate = `${year}-${month}-01`;

    const paymentData = await getPaymentHistory(userId, selectedDate);
    console.log("✅ Payment history fetched:", paymentData);
    return paymentData;
  } catch (error) {
    console.error("❌ Failed to fetch payment history:", error);
    throw error;
  }
};

// ============================================================================
// EXAMPLE 2: FETCH PAYMENT HISTORY FOR SPECIFIC MONTH
// ============================================================================
export const fetchPaymentsByMonth = async (userId, year, month) => {
  try {
    const monthStr = String(month).padStart(2, "0");
    const selectedDate = `${year}-${monthStr}-01`;

    const paymentData = await getPaymentHistory(userId, selectedDate);
    const formattedData = formatPaymentRecords(paymentData.records);
    const stats = calculatePaymentStats(paymentData.records);

    console.log("✅ Payments:", formattedData);
    console.log("✅ Statistics:", stats);

    return { records: formattedData, stats };
  } catch (error) {
    console.error("❌ Failed to fetch payments:", error);
    throw error;
  }
};

// ============================================================================
// EXAMPLE 3: FETCH WITH FILTERS (Department, Branch, Status)
// ============================================================================
export const fetchFilteredPayments = async (filterOptions) => {
  try {
    const filters = {
      userId: filterOptions.userId,
      selectedDate: filterOptions.selectedDate || new Date().toISOString().split("T")[0],
      department: filterOptions.department || null,
      branch: filterOptions.branch || null,
      paymentStatus: filterOptions.paymentStatus, // "paid", "pending", "failed"
      searchQuery: filterOptions.searchQuery || "",
    };

    const paymentData = await getPaymentHistoryFiltered(filters);
    const filtered = filterPaymentRecords(paymentData.records, filters);

    console.log("✅ Filtered payments:", formatted);
    return filtered;
  } catch (error) {
    console.error("❌ Failed to fetch filtered payments:", error);
    throw error;
  }
};

// ============================================================================
// EXAMPLE 4: GET PAYMENT STATISTICS
// ============================================================================
export const fetchPaymentStats = async (userId, year, month) => {
  try {
    const stats = await getPaymentStatistics(userId, year, month);

    const summary = {
      monthName: getMonthName(`${year}-${month}`),
      totalRecords: stats.totalRecords,
      totalAmount: `₹${(stats.totalAmount || 0).toLocaleString("en-IN")}`,
      paidAmount: `₹${(stats.totalPaid || 0).toLocaleString("en-IN")}`,
      pendingAmount: `₹${(stats.totalPending || 0).toLocaleString("en-IN")}`,
      failedAmount: `₹${(stats.totalFailed || 0).toLocaleString("en-IN")}`,
      averageSalary: `₹${(stats.averageSalary || 0).toLocaleString("en-IN")}`,
      highestSalary: `₹${(stats.highestSalary || 0).toLocaleString("en-IN")}`,
      lowestSalary: `₹${(stats.lowestSalary || 0).toLocaleString("en-IN")}`,
    };

    console.log("✅ Payment Statistics:", summary);
    return summary;
  } catch (error) {
    console.error("❌ Failed to fetch payment statistics:", error);
    throw error;
  }
};

// ============================================================================
// EXAMPLE 5: EXPORT PAYMENT HISTORY AS CSV
// ============================================================================
export const exportPaymentsToCsv = async (exportOptions) => {
  try {
    const exportData = {
      userId: exportOptions.userId,
      selectedDate: exportOptions.selectedDate,
      format: "csv",
      includeColumns: [
        "employeeId",
        "staffName",
        "email",
        "department",
        "baseSalary",
        "allowances",
        "deductions",
        "netSalary",
        "paymentStatus",
        "paymentDate",
      ],
    };

    const csvData = await exportPaymentHistory(exportData);
    console.log("✅ CSV exported successfully");
    
    // Trigger download (if backend returns blob)
    if (csvData instanceof Blob) {
      const url = URL.createObjectURL(csvData);
      const link = document.createElement("a");
      link.href = url;
      link.download = `payment-history-${exportOptions.selectedDate}.csv`;
      link.click();
    }

    return csvData;
  } catch (error) {
    console.error("❌ Failed to export CSV:", error);
    throw error;
  }
};

// ============================================================================
// EXAMPLE 6: GET EMPLOYEE PAYMENT DETAIL (Single Employee)
// ============================================================================
export const fetchEmployeePaymentDetail = async (userId, staffId, selectedDate) => {
  try {
    const employeeData = await getEmployeePaymentDetail(userId, staffId, selectedDate);

    const detail = {
      employeeName: employeeData.staffName,
      employeeId: employeeData.employeeId,
      department: employeeData.department,
      designation: employeeData.designation,
      baseSalary: `₹${(employeeData.baseSalary || 0).toLocaleString("en-IN")}`,
      allowances: `₹${(employeeData.allowances || 0).toLocaleString("en-IN")}`,
      deductions: `₹${(employeeData.deductions || 0).toLocaleString("en-IN")}`,
      netSalary: `₹${(employeeData.netSalary || 0).toLocaleString("en-IN")}`,
      paymentStatus: employeeData.paymentStatus,
      paymentDate: employeeData.paymentDate,
      breakdown: employeeData.breakdown || {}, // detailed breakdown
    };

    console.log("✅ Employee Payment Detail:", detail);
    return detail;
  } catch (error) {
    console.error("❌ Failed to fetch employee payment detail:", error);
    throw error;
  }
};

// ============================================================================
// EXAMPLE 7: GET COMPARATIVE PAYMENT DATA (Multiple Months)
// ============================================================================
export const fetchComparativePayments = async (userId, startDate, endDate) => {
  try {
    const comparativeData = await getPaymentHistoryComparative({
      userId: userId,
      startDate: startDate, // "2026-01-01"
      endDate: endDate, // "2026-05-31"
      comparisonType: "monthly",
      groupBy: "month",
      includeAnalytics: true,
    });

    const chartData = {
      labels: comparativeData.months || [],
      datasets: [
        {
          label: "Total Paid Amount",
          data: comparativeData.totalAmounts || [],
          borderColor: "rgb(75, 192, 192)",
          tension: 0.1,
        },
        {
          label: "Average Salary",
          data: comparativeData.averageSalaries || [],
          borderColor: "rgb(255, 99, 132)",
          tension: 0.1,
        },
      ],
    };

    console.log("✅ Comparative Payment Data:", chartData);
    return chartData;
  } catch (error) {
    console.error("❌ Failed to fetch comparative payments:", error);
    throw error;
  }
};

// ============================================================================
// EXAMPLE 8: GET PAYMENT SUMMARY FOR DASHBOARD
// ============================================================================
export const fetchPaymentSummaryForDashboard = async (userId, selectedDate) => {
  try {
    const summary = await getPaymentSummary(userId, selectedDate);

    const dashboardData = {
      totalEmployees: summary.totalRecords,
      totalAmount: `₹${(summary.totalAmount || 0).toLocaleString("en-IN")}`,
      paidCount: summary.paidCount || 0,
      pendingCount: summary.pendingCount || 0,
      failedCount: summary.failedCount || 0,
      monthName: getMonthName(selectedDate),
      paymentProgress: {
        paid: `${((summary.paidCount / summary.totalRecords) * 100).toFixed(1)}%`,
        pending: `${((summary.pendingCount / summary.totalRecords) * 100).toFixed(1)}%`,
        failed: `${((summary.failedCount / summary.totalRecords) * 100).toFixed(1)}%`,
      },
    };

    console.log("✅ Dashboard Summary:", dashboardData);
    return dashboardData;
  } catch (error) {
    console.error("❌ Failed to fetch dashboard summary:", error);
    throw error;
  }
};

// ============================================================================
// EXAMPLE 9: GET PAYMENT ISSUES/ANOMALIES
// ============================================================================
export const fetchPaymentIssues = async (userId, selectedDate) => {
  try {
    const issues = await getPaymentIssues({
      userId: userId,
      selectedDate: selectedDate,
      issueTypes: ["failed", "pending", "discrepancy"],
      severity: "all",
    });

    const categorized = {
      critical: issues.filter((i) => i.severity === "critical"),
      high: issues.filter((i) => i.severity === "high"),
      medium: issues.filter((i) => i.severity === "medium"),
      low: issues.filter((i) => i.severity === "low"),
    };

    console.log("✅ Payment Issues Found:", categorized);
    return categorized;
  } catch (error) {
    console.error("❌ Failed to fetch payment issues:", error);
    throw error;
  }
};

// ============================================================================
// EXAMPLE 10: SEARCH PAYMENT RECORDS
// ============================================================================
export const searchPayments = async (searchTerm, userId, selectedDate) => {
  try {
    const results = await searchPaymentRecords({
      userId: userId,
      selectedDate: selectedDate,
      query: searchTerm,
      fields: ["employeeId", "staffName", "email", "department"],
      limit: 20,
    });

    const formatted = formatPaymentRecords(results.records);
    console.log("✅ Search Results:", formatted);
    return formatted;
  } catch (error) {
    console.error("❌ Failed to search payments:", error);
    throw error;
  }
};

// ============================================================================
// REACT HOOK: USE PAYMENT HISTORY
// ============================================================================
/**
 * Custom hook for payment history data management
 * 
 * Usage in component:
 * const { 
 *   payments, 
 *   stats, 
 *   loading, 
 *   error, 
 *   fetchPayments,
 *   filterPayments,
 *   refetch
 * } = usePaymentHistory(userId);
 */
export const usePaymentHistory = (userId) => {
  const [payments, setPayments] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(() => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    return `${year}-${month}-01`;
  });

  const fetchPayments = useCallback(async (date = selectedDate) => {
    setLoading(true);
    try {
      const data = await getPaymentHistory(userId, date);
      const formatted = formatPaymentRecords(data.records || []);
      const statistics = calculatePaymentStats(data.records || []);

      setPayments(formatted);
      setStats(statistics);
      setError(null);
      setSelectedDate(date);
    } catch (err) {
      setError(err.message);
      setPayments([]);
    } finally {
      setLoading(false);
    }
  }, [userId, selectedDate]);

  const filterPaymentsByStatus = useCallback((status) => {
    const filtered = payments.filter((p) => p.displayStatus.toLowerCase() === status.toLowerCase());
    return filtered;
  }, [payments]);

  const searchInPayments = useCallback((query) => {
    return payments.filter(
      (p) =>
        p.displayName.toLowerCase().includes(query.toLowerCase()) ||
        p.employeeId?.toLowerCase().includes(query.toLowerCase())
    );
  }, [payments]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  return {
    payments,
    stats,
    loading,
    error,
    selectedDate,
    fetchPayments,
    filterPaymentsByStatus,
    searchInPayments,
    refetch: () => fetchPayments(selectedDate),
  };
};

// ============================================================================
// REACT COMPONENT EXAMPLE
// ============================================================================
/**
 * Example Payment History Component
 */
export const PaymentHistoryExample = ({ userId }) => {
  const { 
    payments, 
    stats, 
    loading, 
    error, 
    fetchPayments 
  } = usePaymentHistory(userId);

  const [searchTerm, setSearchTerm] = useState("");
  const filteredPayments = payments.filter((p) =>
    p.displayName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div>Loading payment history...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div className="payment-history-container">
      <div className="stats-section">
        <h3>Payment Summary</h3>
        <div className="stats-grid">
          <div className="stat-card">
            <label>Total Amount</label>
            <p>{stats?.totalAmount || "₹0"}</p>
          </div>
          <div className="stat-card">
            <label>Total Paid</label>
            <p>{stats?.totalPaid || "₹0"}</p>
          </div>
          <div className="stat-card">
            <label>Pending</label>
            <p>{stats?.totalPending || "₹0"}</p>
          </div>
          <div className="stat-card">
            <label>Failed</label>
            <p>{stats?.totalFailed || "₹0"}</p>
          </div>
        </div>
      </div>

      <div className="search-section">
        <input
          type="text"
          placeholder="Search by name or employee ID..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="table-section">
        <table>
          <thead>
            <tr>
              <th>Employee</th>
              <th>Department</th>
              <th>Net Salary</th>
              <th>Status</th>
              <th>Payment Date</th>
            </tr>
          </thead>
          <tbody>
            {filteredPayments.map((payment) => (
              <tr key={payment.staffId}>
                <td>{payment.displayName}</td>
                <td>{payment.department}</td>
                <td>{payment.displaySalary}</td>
                <td className={`status-${payment.statusColor}`}>
                  {payment.displayStatus}
                </td>
                <td>{payment.paymentDate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default {
  fetchCurrentMonthPayments,
  fetchPaymentsByMonth,
  fetchFilteredPayments,
  fetchPaymentStats,
  exportPaymentsToCsv,
  fetchEmployeePaymentDetail,
  fetchComparativePayments,
  fetchPaymentSummaryForDashboard,
  fetchPaymentIssues,
  searchPayments,
  usePaymentHistory,
  PaymentHistoryExample,
};
