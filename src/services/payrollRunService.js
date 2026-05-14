/**
 * Payroll Run API Service
 * Handles all payroll execution, adjustments, and finalization APIs
 * Features: Calculate salary, run payroll, apply adjustments, finalize, offline payments
 */

import axios from "axios";
import { config as axiosConfig } from "./configHeader";

// ============================================================================
// CORE PAYROLL OPERATIONS
// ============================================================================

/**
 * 1. POST - Calculate Earned Salary for Employee
 * Loads employee earned salary list with detailed breakdown
 * @param {object} params - Calculation parameters
 * @returns {Promise} Earned salary details
 */
export const calculateEarnedSalary = async (params) => {
  try {
    const payload = {
      userId: params.userId,
      staffId: params.staffId,
      selectedDate: params.selectedDate, // YYYY-MM-01
      month: params.month || new Date().getMonth() + 1,
      year: params.year || new Date().getFullYear(),
    };

    const response = await axios.post(
      "admin/calculateEarnedSalary",
      payload,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error calculating earned salary:", error);
    throw error;
  }
};

/**
 * 2. GET - Get Run Payroll Employee List
 * Retrieves list of employees eligible for payroll run
 * @param {string} userId - Admin user ID
 * @param {object} filterParams - Optional filters
 * @returns {Promise} Employee list with payroll status
 */
export const getRunPayrollEmployeeList = async (userId, filterParams = {}) => {
  try {
    const response = await axios.get(
      `admin/getRunPayrollEmployee?userId=${userId}`,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching run payroll employee list:", error);
    throw error;
  }
};

/**
 * 3. POST - Save and Finalize/Un-finalize Payroll
 * Finalize or reverse payroll for a period
 * @param {object} params - Payroll finalization data
 * @returns {Promise} Finalization result
 */
export const saveFinalizePayroll = async (params) => {
  try {
    const payload = {
      userId: params.userId,
      month: params.month,
      year: params.year,
      staffIds: params.staffIds || [], // Array of staff IDs
      action: params.action, // "finalize" or "unfinalize"
      remarks: params.remarks || "",
      approverComments: params.approverComments || "",
    };

    const response = await axios.post(
      "admin/saveFinalizePayroll",
      payload,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error finalizing payroll:", error);
    throw error;
  }
};

/**
 * 4. POST - Save Offline Payment
 * Record offline/manual salary payments
 * @param {object} paymentData - Offline payment details
 * @returns {Promise} Payment recording result
 */
export const saveOfflinePayment = async (paymentData) => {
  try {
    const payload = {
      userId: paymentData.userId,
      staffId: paymentData.staffId,
      amount: paymentData.amount,
      paymentMethod: paymentData.paymentMethod, // "cash", "check", "manual_transfer"
      paymentDate: paymentData.paymentDate,
      remarks: paymentData.remarks || "",
      month: paymentData.month,
      referenceNo: paymentData.referenceNo || "",
    };

    const response = await axios.post(
      "admin/saveOfflinePayment",
      payload,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error saving offline payment:", error);
    throw error;
  }
};

/**
 * 5. POST - Save Payment History Record
 * Record payment transaction in history
 * @param {object} historyData - Payment history details
 * @returns {Promise} History record result
 */
export const savePaymentHistory = async (historyData) => {
  try {
    const payload = {
      userId: historyData.userId,
      staffId: historyData.staffId,
      selectedDate: historyData.selectedDate,
      grossSalary: historyData.grossSalary,
      netSalary: historyData.netSalary,
      deductions: historyData.deductions || 0,
      paymentStatus: historyData.paymentStatus, // "pending", "processed", "paid"
      paymentMethod: historyData.paymentMethod,
      transactionId: historyData.transactionId || "",
      remarks: historyData.remarks || "",
      branchId: historyData.branchId,
      shiftId: historyData.shiftId,
    };

    const response = await axios.post(
      "/admin/savePaymentHistory",
      payload,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error saving payment history:", error);
    throw error;
  }
};

// ============================================================================
// FINE & OVERTIME CONFIGURATION
// ============================================================================

/**
 * 6. GET - Get Overtime Pay Settings
 * Retrieve overtime pay configuration
 * @param {string} userId - Admin user ID
 * @returns {Promise} Overtime settings
 */
export const getOvertimePaySettings = async (userId) => {
  try {
    const response = await axios.get(
      `admin/overtimePaySettings?userId=${userId}`,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching overtime pay settings:", error);
    throw error;
  }
};

/**
 * 7. GET - Get Early Fine Settings
 * Retrieve early check-in fine configuration
 * @param {string} userId - Admin user ID
 * @returns {Promise} Early fine settings
 */
export const getEarlyFineSettings = async (userId) => {
  try {
    const response = await axios.get(
      `admin/earlyFineSettings?userId=${userId}`,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching early fine settings:", error);
    throw error;
  }
};

/**
 * 8. GET - Get Late Fine Settings
 * Retrieve late attendance fine configuration
 * @param {string} userId - Admin user ID
 * @returns {Promise} Late fine settings
 */
export const getLateFineSettings = async (userId) => {
  try {
    const response = await axios.get(
      `admin/lateFineSettings?userId=${userId}`,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching late fine settings:", error);
    throw error;
  }
};

/**
 * 9. GET - Get Overtime Pay Details
 * Fetch overtime hours and calculated overtime pay
 * @param {object} params - Query parameters
 * @returns {Promise} Overtime details
 */
export const getOvertimePayDetails = async (params) => {
  try {
    const response = await axios.get(
      `admin/getOvertimePayDetails?userId=${params.userId}&staffId=${params.staffId}`,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching overtime pay details:", error);
    throw error;
  }
};

/**
 * 10. GET - Get Early Fine Details
 * Fetch early check-in instances and calculated fines
 * @param {object} params - Query parameters
 * @returns {Promise} Early fine details
 */
export const getEarlyFineDetails = async (params) => {
  try {
    const response = await axios.get(
      `admin/getEarlyFineDetails?userId=${params.userId}&staffId=${params.staffId}`,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching early fine details:", error);
    throw error;
  }
};

/**
 * 11. GET - Get Late Fine Details
 * Fetch late attendance instances and calculated fines
 * @param {object} params - Query parameters
 * @returns {Promise} Late fine details
 */
export const getLateFineDetails = async (params) => {
  try {
    const response = await axios.get(
      `admin/getLateFineDetails?userId=${params.userId}&staffId=${params.staffId}`,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching late fine details:", error);
    throw error;
  }
};

// ============================================================================
// SALARY ADJUSTMENTS
// ============================================================================

/**
 * 12. POST - Add Work Basic Pay Adjustment
 * Adjust basic pay based on work days / performance
 * @param {object} adjustmentData - Work basic pay adjustment
 * @returns {Promise} Adjustment result
 */
export const addWorkBasicPayAdjustment = async (adjustmentData) => {
  try {
    const payload = {
      userId: adjustmentData.userId,
      staffId: adjustmentData.staffId,
      month: adjustmentData.month,
      year: adjustmentData.year,
      adjustmentAmount: adjustmentData.adjustmentAmount,
      adjustmentType: adjustmentData.adjustmentType, // "percentage" or "fixed"
      reason: adjustmentData.reason || "",
      approverRemarks: adjustmentData.approverRemarks || "",
    };

    const response = await axios.post(
      "admin/addWorkBasicPay",
      payload,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error adding work basic pay adjustment:", error);
    throw error;
  }
};

/**
 * 13. POST - Add Incentive Adjustment
 * Add performance-based incentive or bonus
 * @param {object} incentiveData - Incentive details
 * @returns {Promise} Incentive result
 */
export const addIncentiveAdjustment = async (incentiveData) => {
  try {
    const payload = {
      userId: incentiveData.userId,
      staffId: incentiveData.staffId,
      month: incentiveData.month,
      year: incentiveData.year,
      incentiveAmount: incentiveData.incentiveAmount,
      incentiveType: incentiveData.incentiveType, // "performance", "attendance", "sales"
      reason: incentiveData.reason || "",
      approverRemarks: incentiveData.approverRemarks || "",
    };

    const response = await axios.post(
      "admin/addIncentiveStaff",
      payload,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error adding incentive adjustment:", error);
    throw error;
  }
};

/**
 * 14. POST - Add Reimbursement Adjustment
 * Add travel, medical, or other reimbursements
 * @param {object} reimbursementData - Reimbursement details
 * @returns {Promise} Reimbursement result
 */
export const addReimbursementAdjustment = async (reimbursementData) => {
  try {
    const payload = {
      userId: reimbursementData.userId,
      staffId: reimbursementData.staffId,
      month: reimbursementData.month,
      year: reimbursementData.year,
      reimbursementAmount: reimbursementData.reimbursementAmount,
      reimbursementType: reimbursementData.reimbursementType, // "travel", "medical", "food"
      reason: reimbursementData.reason || "",
      receipts: reimbursementData.receipts || [],
      approverRemarks: reimbursementData.approverRemarks || "",
    };

    const response = await axios.post(
      "admin/addReimbursementStaff",
      payload,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error adding reimbursement adjustment:", error);
    throw error;
  }
};

/**
 * 15. POST - Add Bonus/Wage Adjustment
 * Add bonuses, festival payouts, or wage adjustments
 * @param {object} bonusData - Bonus/wage details
 * @returns {Promise} Bonus result
 */
export const addBonusWageAdjustment = async (bonusData) => {
  try {
    const payload = {
      userId: bonusData.userId,
      staffId: bonusData.staffId,
      month: bonusData.month,
      year: bonusData.year,
      bonusAmount: bonusData.bonusAmount,
      bonusType: bonusData.bonusType, // "festival", "annual", "special"
      reason: bonusData.reason || "",
      approverRemarks: bonusData.approverRemarks || "",
    };

    const response = await axios.post(
      "admin/addBonusWage",
      payload,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error adding bonus/wage adjustment:", error);
    throw error;
  }
};

/**
 * 16. POST - Add Other Earnings Adjustment
 * Add miscellaneous earnings or allowances
 * @param {object} earningsData - Other earnings details
 * @returns {Promise} Earnings result
 */
export const addOtherEarningsAdjustment = async (earningsData) => {
  try {
    const payload = {
      userId: earningsData.userId,
      staffId: earningsData.staffId,
      month: earningsData.month,
      year: earningsData.year,
      earningsAmount: earningsData.earningsAmount,
      earningsType: earningsData.earningsType, // "conveyance", "special_allowance"
      reason: earningsData.reason || "",
      approverRemarks: earningsData.approverRemarks || "",
    };

    const response = await axios.post(
      "admin/addOtherEarnings",
      payload,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error adding other earnings adjustment:", error);
    throw error;
  }
};

/**
 * 17. POST - Add Other Deductions Adjustment
 * Add miscellaneous deductions or penalties
 * @param {object} deductionData - Other deduction details
 * @returns {Promise} Deduction result
 */
export const addOtherDeductionsAdjustment = async (deductionData) => {
  try {
    const payload = {
      userId: deductionData.userId,
      staffId: deductionData.staffId,
      month: deductionData.month,
      year: deductionData.year,
      deductionAmount: deductionData.deductionAmount,
      deductionType: deductionData.deductionType, // "penalty", "recovery", "other"
      reason: deductionData.reason || "",
      approverRemarks: deductionData.approverRemarks || "",
    };

    const response = await axios.post(
      "admin/addOtherDeductions",
      payload,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error adding other deductions adjustment:", error);
    throw error;
  }
};

/**
 * BONUS: POST - Add Advance Adjustment
 * Add salary advance or loan recovery
 * @param {object} advanceData - Advance/loan details
 * @returns {Promise} Advance result
 */
export const addAdvanceAdjustment = async (advanceData) => {
  try {
    const payload = {
      userId: advanceData.userId,
      staffId: advanceData.staffId,
      month: advanceData.month,
      year: advanceData.year,
      advanceAmount: advanceData.advanceAmount,
      advanceType: advanceData.advanceType, // "advance", "loan", "recovery"
      reason: advanceData.reason || "",
      recoveryPeriod: advanceData.recoveryPeriod || 12,
      approverRemarks: advanceData.approverRemarks || "",
    };

    const response = await axios.post(
      "admin/addAdvance",
      payload,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error adding advance adjustment:", error);
    throw error;
  }
};

// ============================================================================
// BATCH SETTINGS FETCH
// ============================================================================

/**
 * Get all fine and overtime settings in one call
 * @param {string} userId - Admin user ID
 * @returns {Promise} All settings
 */
export const getAllPayrollSettings = async (userId) => {
  try {
    const [overtimeSettings, earlyFineSettings, lateFineSettings] = await Promise.all([
      getOvertimePaySettings(userId),
      getEarlyFineSettings(userId),
      getLateFineSettings(userId),
    ]);

    return {
      overtimeSettings,
      earlyFineSettings,
      lateFineSettings,
    };
  } catch (error) {
    console.error("Error fetching all payroll settings:", error);
    throw error;
  }
};

/**
 * Get all adjustment details for an employee
 * @param {object} params - Employee parameters
 * @returns {Promise} All adjustment details
 */
export const getEmployeeAdjustmentDetails = async (params) => {
  try {
    const [overtime, earlyFine, lateFine] = await Promise.all([
      getOvertimePayDetails(params),
      getEarlyFineDetails(params),
      getLateFineDetails(params),
    ]);

    return {
      overtimePayDetails: overtime,
      earlyFineDetails: earlyFine,
      lateFineDetails: lateFine,
    };
  } catch (error) {
    console.error("Error fetching employee adjustment details:", error);
    throw error;
  }
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Calculate net salary after all adjustments
 * @param {object} salaryData - Salary breakdown
 * @returns {number} Net salary
 */
export const calculateNetSalary = (salaryData) => {
  const {
    grossSalary = 0,
    deductions = 0,
    adjustments = 0,
  } = salaryData;

  return grossSalary - deductions + adjustments;
};

/**
 * Format salary data for display
 * @param {object} salaryData - Raw salary data
 * @returns {object} Formatted salary data
 */
export const formatSalaryData = (salaryData) => {
  return {
    ...salaryData,
    grossSalaryFormatted: `₹${(salaryData.grossSalary || 0).toLocaleString()}`,
    netSalaryFormatted: `₹${(salaryData.netSalary || 0).toLocaleString()}`,
    deductionsFormatted: `₹${(salaryData.deductions || 0).toLocaleString()}`,
  };
};

/**
 * Validate adjustment data
 * @param {object} adjustmentData - Adjustment to validate
 * @returns {object} Validation result
 */
export const validateAdjustment = (adjustmentData) => {
  const errors = [];

  if (!adjustmentData.staffId) errors.push("Staff ID is required");
  if (!adjustmentData.month || adjustmentData.month < 1 || adjustmentData.month > 12) {
    errors.push("Valid month is required (1-12)");
  }
  if (!adjustmentData.adjustmentAmount || adjustmentData.adjustmentAmount < 0) {
    errors.push("Adjustment amount must be greater than 0");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Build adjustment payload with default values
 * @param {object} formData - Form data from component
 * @param {string} adjustmentType - Type of adjustment
 * @returns {object} Complete payload
 */
export const buildAdjustmentPayload = (formData, adjustmentType) => {
  const currentDate = new Date();
  return {
    userId: formData.userId,
    staffId: formData.staffId,
    month: formData.month || currentDate.getMonth() + 1,
    year: formData.year || currentDate.getFullYear(),
    adjustmentAmount: parseFloat(formData.adjustmentAmount) || 0,
    adjustmentType,
    reason: formData.reason?.trim() || "",
    approverRemarks: formData.approverRemarks?.trim() || "",
  };
};

/**
 * Check if payroll can be finalized
 * @param {object} payrollData - Payroll details
 * @returns {object} Validation and blocked reasons
 */
export const validatePayrollFinalization = (payrollData) => {
  const blockedReasons = [];

  if (!payrollData.employees || payrollData.employees.length === 0) {
    blockedReasons.push("No employees in payroll");
  }

  if (payrollData.employees?.some(e => !e.grossSalary)) {
    blockedReasons.push("Some employees missing gross salary");
  }

  if (payrollData.employees?.some(e => e.status === "pending_approval")) {
    blockedReasons.push("Some adjustments pending approval");
  }

  return {
    canFinalize: blockedReasons.length === 0,
    blockedReasons,
  };
};

export default {
  // Core operations
  calculateEarnedSalary,
  getRunPayrollEmployeeList,
  saveFinalizePayroll,
  saveOfflinePayment,
  savePaymentHistory,

  // Fine & overtime settings
  getOvertimePaySettings,
  getEarlyFineSettings,
  getLateFineSettings,
  getOvertimePayDetails,
  getEarlyFineDetails,
  getLateFineDetails,

  // Adjustments
  addWorkBasicPayAdjustment,
  addIncentiveAdjustment,
  addReimbursementAdjustment,
  addBonusWageAdjustment,
  addOtherEarningsAdjustment,
  addOtherDeductionsAdjustment,
  addAdvanceAdjustment,

  // Batch operations
  getAllPayrollSettings,
  getEmployeeAdjustmentDetails,

  // Helpers
  calculateNetSalary,
  formatSalaryData,
  validateAdjustment,
  buildAdjustmentPayload,
  validatePayrollFinalization,
};
