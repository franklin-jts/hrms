/**
 * Payment History API Service
 * Handles all payment history related API calls
 * Features: Fetch payment records, filter by month, export, analytics
 */

import axios from "axios";
import { config as axiosConfig } from "./configHeader";

// ============================================================================
// PAYMENT HISTORY ENDPOINTS
// ============================================================================

/**
 * 1. GET - Fetch payment records by month
 * @param {string} userId - The ID of the user (admin)
 * @param {string} selectedDate - Date in format "YYYY-MM-01" (e.g., "2026-05-01")
 * @returns {Promise} Payment history records
 * 
 * Example:
 * const records = await getPaymentHistory("user_123", "2026-05-01");
 */
export const getPaymentHistory = async (userId, selectedDate) => {
  try {
    const response = await axios.post(
      "admin/getPaymentHistory",
      {
        userId: userId,
        selectedDate: selectedDate || new Date().toISOString().split("T")[0],
      },
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching payment history:", error);
    throw error;
  }
};

/**
 * 2. POST - Get payment history with filters
 * Fetch payment records by month with optional filters for department, branch, etc.
 * @param {object} filters - Filter parameters
 * @returns {Promise} Filtered payment history
 */
export const getPaymentHistoryFiltered = async (filters) => {
  try {
    const payload = {
      userId: filters.userId,
      selectedDate: filters.selectedDate || new Date().toISOString().split("T")[0],
      department: filters.department || null,
      branch: filters.branch || null,
      employeeStatus: filters.employeeStatus || "active", // active, inactive, all
      paymentStatus: filters.paymentStatus || null, // paid, pending, failed
      minAmount: filters.minAmount || 0,
      maxAmount: filters.maxAmount || null,
      searchQuery: filters.searchQuery || "",
      ...filters,
    };

    const response = await axios.post(
      "admin/getPaymentHistory",
      payload,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching filtered payment history:", error);
    throw error;
  }
};

/**
 * 3. POST - Get payment statistics by month
 * @param {string} userId - The ID of the user
 * @param {string} year - Year (e.g., "2026")
 * @param {string} month - Month (e.g., "05")
 * @returns {Promise} Payment statistics
 */
export const getPaymentStatistics = async (userId, year, month) => {
  try {
    const response = await axios.post(
      "admin/getPaymentHistory",
      {
        userId: userId,
        selectedDate: `${year}-${month}-01`,
        getStats: true,
      },
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching payment statistics:", error);
    throw error;
  }
};

/**
 * 4. POST - Export payment history as CSV
 * @param {object} exportData - Export parameters
 * @returns {Promise} CSV file data
 */
export const exportPaymentHistory = async (exportData) => {
  try {
    const payload = {
      userId: exportData.userId,
      selectedDate: exportData.selectedDate,
      format: exportData.format || "csv", // csv, pdf, xlsx
      includeColumns: exportData.includeColumns || [
        "employeeId",
        "staffName",
        "baseSalary",
        "allowances",
        "deductions",
        "netSalary",
        "paymentStatus",
        "paymentDate",
      ],
      ...exportData,
    };

    const response = await axios.post(
      "admin/getPaymentHistory",
      payload,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error exporting payment history:", error);
    throw error;
  }
};

/**
 * 5. POST - Get payment details for single employee
 * @param {string} userId - The ID of the user
 * @param {string} staffId - Employee staff ID
 * @param {string} selectedDate - Date in format "YYYY-MM-01"
 * @returns {Promise} Employee payment details
 */
export const getEmployeePaymentDetail = async (userId, staffId, selectedDate) => {
  try {
    const response = await axios.post(
      "admin/getPaymentHistory",
      {
        userId: userId,
        staffId: staffId,
        selectedDate: selectedDate,
        detailView: true,
      },
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching employee payment detail:", error);
    throw error;
  }
};

/**
 * 6. POST - Get payment history for multiple months (comparative)
 * @param {object} params - Query parameters
 * @returns {Promise} Comparative payment data
 */
export const getPaymentHistoryComparative = async (params) => {
  try {
    const payload = {
      userId: params.userId,
      startDate: params.startDate, // "2026-01-01"
      endDate: params.endDate, // "2026-05-31"
      comparisonType: params.comparisonType || "monthly", // monthly, quarterly, yearly
      groupBy: params.groupBy || "month", // month, department, paymentStatus
      includeAnalytics: params.includeAnalytics !== false,
      ...params,
    };

    const response = await axios.post(
      "admin/getPaymentHistory",
      payload,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching comparative payment history:", error);
    throw error;
  }
};

/**
 * 7. POST - Get payment summary dashboard
 * @param {string} userId - The ID of the user
 * @param {string} selectedDate - Date in format "YYYY-MM-01"
 * @returns {Promise} Payment summary for dashboard
 */
export const getPaymentSummary = async (userId, selectedDate) => {
  try {
    const response = await axios.post(
      "admin/getPaymentHistory",
      {
        userId: userId,
        selectedDate: selectedDate,
        summaryOnly: true,
      },
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching payment summary:", error);
    throw error;
  }
};

/**
 * 8. POST - Get payment anomalies/issues
 * Fetch payment records with issues (failed, pending, discrepancies)
 * @param {object} params - Filter parameters
 * @returns {Promise} Payment records with issues
 */
export const getPaymentIssues = async (params) => {
  try {
    const payload = {
      userId: params.userId,
      selectedDate: params.selectedDate,
      issueTypes: params.issueTypes || ["failed", "pending", "discrepancy"],
      severity: params.severity || "all", // critical, high, medium, low, all
      ...params,
    };

    const response = await axios.post(
      "admin/getPaymentHistory",
      payload,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching payment issues:", error);
    throw error;
  }
};

/**
 * 9. POST - Search payment records
 * @param {object} searchParams - Search criteria
 * @returns {Promise} Matching payment records
 */
export const searchPaymentRecords = async (searchParams) => {
  try {
    const payload = {
      userId: searchParams.userId,
      selectedDate: searchParams.selectedDate,
      query: searchParams.query, // search by name, email, employee id
      fields: searchParams.fields || ["employeeId", "staffName", "email"],
      limit: searchParams.limit || 50,
      offset: searchParams.offset || 0,
      ...searchParams,
    };

    const response = await axios.post(
      "admin/getPaymentHistory",
      payload,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error searching payment records:", error);
    throw error;
  }
};

/**
 * 10. POST - Get payment approval workflow
 * @param {string} userId - The ID of the user
 * @param {string} selectedDate - Date in format "YYYY-MM-01"
 * @returns {Promise} Payment approval status
 */
export const getPaymentApprovalStatus = async (userId, selectedDate) => {
  try {
    const response = await axios.post(
      "admin/getPaymentHistory",
      {
        userId: userId,
        selectedDate: selectedDate,
        approvalStatus: true,
      },
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching payment approval status:", error);
    throw error;
  }
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Format payment data for display
 * @param {array} records - Payment records
 * @returns {array} Formatted records
 */
export const formatPaymentRecords = (records) => {
  return (records || []).map((record) => ({
    ...record,
    displayName: `${record.staffName || "N/A"} (${record.employeeId || "N/A"})`,
    displaySalary: `₹${(record.netSalary || 0).toLocaleString("en-IN")}`,
    displayStatus: record.paymentStatus
      ? record.paymentStatus.charAt(0).toUpperCase() + record.paymentStatus.slice(1)
      : "Pending",
    statusColor:
      record.paymentStatus === "paid"
        ? "success"
        : record.paymentStatus === "failed"
        ? "danger"
        : "warning",
  }));
};

/**
 * Calculate payment statistics
 * @param {array} records - Payment records
 * @returns {object} Statistics
 */
export const calculatePaymentStats = (records) => {
  const stats = {
    totalRecords: records?.length || 0,
    totalAmount: 0,
    totalPaid: 0,
    totalPending: 0,
    totalFailed: 0,
    averageSalary: 0,
    highestSalary: 0,
    lowestSalary: 0,
    departmentBreakdown: {},
  };

  if (!records || records.length === 0) return stats;

  records.forEach((record) => {
    const amount = record.netSalary || 0;
    stats.totalAmount += amount;

    if (record.paymentStatus === "paid") {
      stats.totalPaid += amount;
    } else if (record.paymentStatus === "pending") {
      stats.totalPending += amount;
    } else if (record.paymentStatus === "failed") {
      stats.totalFailed += amount;
    }

    if (amount > stats.highestSalary) stats.highestSalary = amount;
    if (stats.lowestSalary === 0 || amount < stats.lowestSalary)
      stats.lowestSalary = amount;

    // Department breakdown
    const dept = record.department || "Other";
    if (!stats.departmentBreakdown[dept]) {
      stats.departmentBreakdown[dept] = { count: 0, amount: 0 };
    }
    stats.departmentBreakdown[dept].count += 1;
    stats.departmentBreakdown[dept].amount += amount;
  });

  stats.averageSalary =
    stats.totalRecords > 0 ? stats.totalAmount / stats.totalRecords : 0;

  return stats;
};

/**
 * Filter payment records by criteria
 * @param {array} records - Payment records
 * @param {object} criteria - Filter criteria
 * @returns {array} Filtered records
 */
export const filterPaymentRecords = (records, criteria) => {
  return (records || []).filter((record) => {
    // Search filter
    if (criteria.searchQuery) {
      const query = criteria.searchQuery.toLowerCase();
      if (
        !record.staffName?.toLowerCase().includes(query) &&
        !record.employeeId?.toLowerCase().includes(query)
      ) {
        return false;
      }
    }

    // Status filter
    if (criteria.paymentStatus && record.paymentStatus !== criteria.paymentStatus) {
      return false;
    }

    // Department filter
    if (criteria.department && record.department !== criteria.department) {
      return false;
    }

    // Amount range filter
    if (criteria.minAmount && record.netSalary < criteria.minAmount) {
      return false;
    }
    if (criteria.maxAmount && record.netSalary > criteria.maxAmount) {
      return false;
    }

    return true;
  });
};

/**
 * Get month name from date string
 * @param {string} dateString - Date in "YYYY-MM" format
 * @returns {string} Month name
 */
export const getMonthName = (dateString) => {
  const date = new Date(dateString + "-01");
  return date.toLocaleString("default", { month: "long", year: "numeric" });
};

export default {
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
  
  // Helpers
  formatPaymentRecords,
  calculatePaymentStats,
  filterPaymentRecords,
  getMonthName,
};
