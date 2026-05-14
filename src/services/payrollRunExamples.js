/**
 * Payroll Run Usage Examples & React Hook
 * 
 * Demonstrates how to use all 17+ Payroll Run APIs with proper state management,
 * error handling, and UI integration patterns.
 */

import React, { useState, useEffect, useCallback } from "react";
import {
  calculateEarnedSalary,
  getRunPayrollEmployeeList,
  saveFinalizePayroll,
  saveOfflinePayment,
  savePaymentHistory,
  getOvertimePaySettings,
  getEarlyFineSettings,
  getLateFineSettings,
  getOvertimePayDetails,
  getEarlyFineDetails,
  getLateFineDetails,
  addWorkBasicPayAdjustment,
  addIncentiveAdjustment,
  addReimbursementAdjustment,
  addBonusWageAdjustment,
  addOtherEarningsAdjustment,
  addOtherDeductionsAdjustment,
  addAdvanceAdjustment,
  getAllPayrollSettings,
  getEmployeeAdjustmentDetails,
  validateAdjustment,
  buildAdjustmentPayload,
  validatePayrollFinalization,
} from "../services/payrollRunService";

// ============================================================================
// EXAMPLE 1: CALCULATE EARNED SALARY
// ============================================================================
export const fetchEarnedSalaryExample = async (userId, staffId, selectedDate) => {
  try {
    const result = await calculateEarnedSalary({
      userId,
      staffId,
      selectedDate, // "2024-01-01"
    });
    console.log("✅ Earned salary calculated:", result);
    return result;
  } catch (error) {
    console.error("❌ Failed to calculate salary:", error);
    throw error;
  }
};

// ============================================================================
// EXAMPLE 2: GET PAYROLL EMPLOYEE LIST
// ============================================================================
export const fetchPayrollEmployeeListExample = async (userId) => {
  try {
    const result = await getRunPayrollEmployeeList(userId);
    console.log("✅ Payroll employee list:", result);
    return result.data || result;
  } catch (error) {
    console.error("❌ Failed to fetch employee list:", error);
    throw error;
  }
};

// ============================================================================
// EXAMPLE 3: FINALIZE PAYROLL
// ============================================================================
export const finalizePayrollExample = async (params) => {
  try {
    // First validate
    const validation = validatePayrollFinalization(params.payrollData);
    if (!validation.canFinalize) {
      console.error("❌ Cannot finalize:", validation.blockedReasons);
      throw new Error(validation.blockedReasons.join(", "));
    }

    const result = await saveFinalizePayroll({
      userId: params.userId,
      month: params.month,
      year: params.year,
      staffIds: params.staffIds,
      action: "finalize", // or "unfinalize"
      remarks: params.remarks || "",
    });
    console.log("✅ Payroll finalized:", result);
    return result;
  } catch (error) {
    console.error("❌ Failed to finalize payroll:", error);
    throw error;
  }
};

// ============================================================================
// EXAMPLE 4: SAVE OFFLINE PAYMENT
// ============================================================================
export const recordOfflinePaymentExample = async (paymentDetails) => {
  try {
    const result = await saveOfflinePayment({
      userId: paymentDetails.userId,
      staffId: paymentDetails.staffId,
      amount: paymentDetails.amount,
      paymentMethod: paymentDetails.paymentMethod, // "cash", "check"
      paymentDate: new Date().toISOString(),
      remarks: paymentDetails.remarks || "",
    });
    console.log("✅ Offline payment recorded:", result);
    return result;
  } catch (error) {
    console.error("❌ Failed to record payment:", error);
    throw error;
  }
};

// ============================================================================
// EXAMPLE 5: SAVE PAYMENT HISTORY
// ============================================================================
export const recordPaymentHistoryExample = async (historyDetails) => {
  try {
    const result = await savePaymentHistory({
      userId: historyDetails.userId,
      staffId: historyDetails.staffId,
      selectedDate: historyDetails.selectedDate,
      grossSalary: historyDetails.grossSalary,
      netSalary: historyDetails.netSalary,
      deductions: historyDetails.deductions,
      paymentStatus: "processed",
      paymentMethod: "bank_transfer",
      transactionId: historyDetails.transactionId || "",
    });
    console.log("✅ Payment history recorded:", result);
    return result;
  } catch (error) {
    console.error("❌ Failed to record payment history:", error);
    throw error;
  }
};

// ============================================================================
// EXAMPLE 6: ADD INCENTIVE ADJUSTMENT
// ============================================================================
export const addIncentiveExample = async (incentiveDetails) => {
  try {
    const payload = buildAdjustmentPayload(incentiveDetails, "performance");
    const validation = validateAdjustment(payload);

    if (!validation.isValid) {
      console.error("❌ Validation errors:", validation.errors);
      throw new Error(validation.errors.join(", "));
    }

    const result = await addIncentiveAdjustment({
      ...payload,
      incentiveType: incentiveDetails.incentiveType || "performance",
    });
    console.log("✅ Incentive added:", result);
    return result;
  } catch (error) {
    console.error("❌ Failed to add incentive:", error);
    throw error;
  }
};

// ============================================================================
// EXAMPLE 7: ADD OTHER EARNINGS
// ============================================================================
export const addOtherEarningsExample = async (earningsDetails) => {
  try {
    const payload = buildAdjustmentPayload(earningsDetails, "earning");
    const validation = validateAdjustment(payload);

    if (!validation.isValid) {
      throw new Error(validation.errors.join(", "));
    }

    const result = await addOtherEarningsAdjustment({
      ...payload,
      earningsType: earningsDetails.earningsType || "special_allowance",
    });
    console.log("✅ Other earnings added:", result);
    return result;
  } catch (error) {
    console.error("❌ Failed to add earnings:", error);
    throw error;
  }
};

// ============================================================================
// EXAMPLE 8: ADD DEDUCTIONS
// ============================================================================
export const addOtherDeductionsExample = async (deductionDetails) => {
  try {
    const payload = buildAdjustmentPayload(deductionDetails, "deduction");
    const result = await addOtherDeductionsAdjustment({
      ...payload,
      deductionType: deductionDetails.deductionType || "penalty",
    });
    console.log("✅ Deduction added:", result);
    return result;
  } catch (error) {
    console.error("❌ Failed to add deduction:", error);
    throw error;
  }
};

// ============================================================================
// REACT HOOK: USE PAYROLL RUN
// ============================================================================
/**
 * Custom hook for payroll run management
 * 
 * Usage:
 * const {
 *   payrollEmployees,
 *   currentEmployee,
 *   settings,
 *   adjustmentDetails,
 *   loading,
 *   error,
 *   loadPayroll,
 *   calculateSalary,
 *   addAdjustment,
 *   finalizePayroll,
 * } = usePayrollRun(userId, month, year);
 */
export const usePayrollRun = (userId, month, year) => {
  const [payrollEmployees, setPayrollEmployees] = useState([]);
  const [currentEmployee, setCurrentEmployee] = useState(null);
  const [settings, setSettings] = useState(null);
  const [adjustmentDetails, setAdjustmentDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Load payroll employee list
  const loadPayroll = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getRunPayrollEmployeeList(userId);
      setPayrollEmployees(data.data || data);
      setError(null);
    } catch (err) {
      setError(err.message);
      setPayrollEmployees([]);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  // Load all settings
  const loadSettings = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAllPayrollSettings(userId);
      setSettings(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  // Calculate salary for employee
  const calculateSalary = useCallback(async (staffId, selectedDate) => {
    try {
      const data = await calculateEarnedSalary({
        userId,
        staffId,
        selectedDate,
      });
      setCurrentEmployee(data);
      setError(null);
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, [userId]);

  // Load adjustment details
  const loadAdjustmentDetails = useCallback(async (staffId) => {
    setLoading(true);
    try {
      const data = await getEmployeeAdjustmentDetails({
        userId,
        staffId,
      });
      setAdjustmentDetails(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  // Add adjustment
  const addAdjustment = useCallback(
    async (adjustmentData, adjustmentType) => {
      try {
        let result;
        const payload = buildAdjustmentPayload(adjustmentData, adjustmentType);

        switch (adjustmentType) {
          case "incentive":
            result = await addIncentiveAdjustment(payload);
            break;
          case "earnings":
            result = await addOtherEarningsAdjustment(payload);
            break;
          case "deduction":
            result = await addOtherDeductionsAdjustment(payload);
            break;
          case "bonus":
            result = await addBonusWageAdjustment(payload);
            break;
          case "reimbursement":
            result = await addReimbursementAdjustment(payload);
            break;
          case "advance":
            result = await addAdvanceAdjustment(payload);
            break;
          default:
            throw new Error("Unknown adjustment type");
        }

        setSuccess(`${adjustmentType} adjustment added successfully`);
        return result;
      } catch (err) {
        setError(err.message);
        throw err;
      }
    },
    []
  );

  // Finalize payroll
  const finalizePayroll = useCallback(
    async (staffIds, remarks) => {
      try {
        const result = await saveFinalizePayroll({
          userId,
          month,
          year,
          staffIds,
          action: "finalize",
          remarks,
        });
        setSuccess("Payroll finalized successfully");
        return result;
      } catch (err) {
        setError(err.message);
        throw err;
      }
    },
    [userId, month, year]
  );

  // Initial load
  useEffect(() => {
    loadPayroll();
    loadSettings();
  }, [loadPayroll, loadSettings]);

  return {
    payrollEmployees,
    currentEmployee,
    settings,
    adjustmentDetails,
    loading,
    error,
    success,
    setError,
    setSuccess,
    loadPayroll,
    loadSettings,
    calculateSalary,
    loadAdjustmentDetails,
    addAdjustment,
    finalizePayroll,
  };
};

// ============================================================================
// EXAMPLE COMPONENT
// ============================================================================
export const RunPayrollExample = ({ userId, month, year }) => {
  const {
    payrollEmployees,
    currentEmployee,
    settings,
    loading,
    error,
    success,
    calculateSalary,
    addAdjustment,
    finalizePayroll,
  } = usePayrollRun(userId, month, year);

  const [selectedEmployeeId, setSelectedEmployeeId] = useState(null);
  const [adjustmentForm, setAdjustmentForm] = useState({
    adjustmentAmount: "",
    reason: "",
  });

  const handleEmployeeSelect = async (staffId) => {
    setSelectedEmployeeId(staffId);
    const selectedDate = `${year}-${String(month).padStart(2, "0")}-01`;
    await calculateSalary(staffId, selectedDate);
  };

  const handleAddIncentive = async () => {
    try {
      await addAdjustment(
        {
          userId,
          staffId: selectedEmployeeId,
          month,
          year,
          adjustmentAmount: parseFloat(adjustmentForm.adjustmentAmount),
          reason: adjustmentForm.reason,
        },
        "incentive"
      );
      setAdjustmentForm({ adjustmentAmount: "", reason: "" });
    } catch (error) {
      console.error("Failed to add incentive:", error);
    }
  };

  const handleFinalizePayroll = async () => {
    try {
      const staffIds = payrollEmployees.map(emp => emp.staffId);
      await finalizePayroll(staffIds, "Payroll finalization");
    } catch (error) {
      console.error("Failed to finalize payroll:", error);
    }
  };

  if (loading) return <div className="loading">Loading payroll...</div>;

  return (
    <div className="payroll-run-container">
      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="payroll-grid">
        {/* Employee List */}
        <div className="employees-list">
          <h4>Employees ({payrollEmployees.length})</h4>
          {payrollEmployees.map(emp => (
            <div
              key={emp.staffId}
              className={`employee-item ${
                selectedEmployeeId === emp.staffId ? "selected" : ""
              }`}
              onClick={() => handleEmployeeSelect(emp.staffId)}
            >
              <div>{emp.staffName}</div>
              <div className="emp-id">{emp.employeeId}</div>
            </div>
          ))}
        </div>

        {/* Employee Salary Details */}
        {currentEmployee && (
          <div className="salary-details">
            <h4>{currentEmployee.staffName}</h4>
            <div className="salary-row">
              <span>Gross Salary:</span>
              <strong>₹{currentEmployee.grossSalary}</strong>
            </div>
            <div className="salary-row">
              <span>Deductions:</span>
              <strong>₹{currentEmployee.deductions}</strong>
            </div>
            <div className="salary-row">
              <span>Net Salary:</span>
              <strong className="text-success">
                ₹{currentEmployee.netSalary}
              </strong>
            </div>

            {/* Adjustment Form */}
            <div className="adjustment-form">
              <h5>Add Incentive</h5>
              <div className="form-group">
                <label>Amount</label>
                <input
                  type="number"
                  value={adjustmentForm.adjustmentAmount}
                  onChange={(e) =>
                    setAdjustmentForm(prev => ({
                      ...prev,
                      adjustmentAmount: e.target.value,
                    }))
                  }
                  placeholder="0"
                />
              </div>
              <div className="form-group">
                <label>Reason</label>
                <input
                  type="text"
                  value={adjustmentForm.reason}
                  onChange={(e) =>
                    setAdjustmentForm(prev => ({
                      ...prev,
                      reason: e.target.value,
                    }))
                  }
                  placeholder="Enter reason"
                />
              </div>
              <button onClick={handleAddIncentive} className="btn btn-primary">
                Add Incentive
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Finalize Button */}
      <div className="payroll-actions">
        <button
          onClick={handleFinalizePayroll}
          className="btn btn-success btn-lg"
        >
          Finalize Payroll
        </button>
      </div>
    </div>
  );
};

export default {
  fetchEarnedSalaryExample,
  fetchPayrollEmployeeListExample,
  finalizePayrollExample,
  recordOfflinePaymentExample,
  recordPaymentHistoryExample,
  addIncentiveExample,
  addOtherEarningsExample,
  addOtherDeductionsExample,
  usePayrollRun,
  RunPayrollExample,
};
