/**
 * Payroll Configuration API Service
 * Handles all payroll template, salary configuration, and related API calls
 * Features: Template management, employee assignment, dropdowns, calculations
 */

import axios from "axios";
import { config as axiosConfig } from "./configHeader";

// ============================================================================
// PAYROLL TEMPLATE MANAGEMENT
// ============================================================================

/**
 * 1. GET - Fetch all salary templates
 * @param {string} userId - The ID of the user (admin)
 * @returns {Promise} List of payroll templates
 * 
 * Example:
 * const templates = await getPayrollModelList("user_123");
 */
export const getPayrollModelList = async (userId) => {
  try {
    const response = await axios.get(
      `admin/getPayrollModelList?userId=${userId}`,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching payroll model list:", error);
    throw error;
  }
};

/**
 * 2. POST - Create new salary template
 * @param {object} templateData - Template configuration data
 * @returns {Promise} Created template details with ID
 */
export const createSalaryTemplate = async (templateData) => {
  try {
    const payload = {
      userId: templateData.userId,
      templateName: templateData.templateName,
      description: templateData.description || "",
      salaryComponents: templateData.salaryComponents, // Basic, DA, HRA, etc.
      allowances: templateData.allowances || [],
      deductions: templateData.deductions || [],
      pfConfiguration: templateData.pfConfiguration || {},
      pfVariables: templateData.pfVariables || {},
      tdsConfiguration: templateData.tdsConfiguration || {},
      leavePolicy: templateData.leavePolicy || {},
      overtimeSettings: templateData.overtimeSettings || {},
      isActive: templateData.isActive !== false,
      ...templateData,
    };

    const response = await axios.post(
      "admin/createPayrollModel",
      payload,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error creating salary template:", error);
    throw error;
  }
};

/**
 * 3. POST - Update existing template
 * @param {object} templateData - Updated template data with ID
 * @returns {Promise} Updated template details
 */
export const updateSalaryTemplate = async (templateData) => {
  try {
    const payload = {
      payrollModelId: templateData.payrollModelId,
      userId: templateData.userId,
      templateName: templateData.templateName,
      description: templateData.description || "",
      salaryComponents: templateData.salaryComponents,
      allowances: templateData.allowances || [],
      deductions: templateData.deductions || [],
      pfConfiguration: templateData.pfConfiguration || {},
      pfVariables: templateData.pfVariables || {},
      tdsConfiguration: templateData.tdsConfiguration || {},
      leavePolicy: templateData.leavePolicy || {},
      overtimeSettings: templateData.overtimeSettings || {},
      isActive: templateData.isActive !== false,
      ...templateData,
    };

    const response = await axios.post(
      "admin/updatePayrollModel",
      payload,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error updating salary template:", error);
    throw error;
  }
};

/**
 * 4. POST - Delete template
 * @param {string} userId - The ID of the user
 * @param {string} payrollModelId - Template ID to delete
 * @returns {Promise} Deletion confirmation
 */
export const deleteSalaryTemplate = async (userId, payrollModelId) => {
  try {
    const response = await axios.post(
      "admin/deletePayrollModel",
      {
        userId: userId,
        payrollModelId: payrollModelId,
      },
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error deleting salary template:", error);
    throw error;
  }
};

/**
 * 5. POST - Assign template to employees
 * @param {object} assignData - Employee assignment data
 * @returns {Promise} Assignment result
 */
export const assignTemplateToEmployees = async (assignData) => {
  try {
    const payload = {
      payrollModelId: assignData.payrollModelId,
      userId: assignData.userId,
      employeeIds: assignData.employeeIds, // Array of employee IDs
      effectiveDate: assignData.effectiveDate,
      department: assignData.department || null,
      branch: assignData.branch || null,
      designation: assignData.designation || null,
      replacePrevious: assignData.replacePrevious !== false,
      ...assignData,
    };

    const response = await axios.post(
      "admin/assignEmployeePayrollModel",
      payload,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error assigning template to employees:", error);
    throw error;
  }
};

/**
 * 6. POST - Get employee list for assignment (with branch/department filter)
 * @param {object} filterData - Filter parameters
 * @returns {Promise} Filtered employee list
 */
export const getEmployeeListForAssignment = async (filterData) => {
  try {
    const payload = {
      userId: filterData.userId,
      payrollModelId: filterData.payrollModelId,
      branchId: filterData.branchId || null,
      departmentId: filterData.departmentId || null,
      designation: filterData.designation || null,
      status: filterData.status || "active", // active, inactive, all
      excludeAssigned: filterData.excludeAssigned || false,
      searchQuery: filterData.searchQuery || "",
      limit: filterData.limit || 100,
      offset: filterData.offset || 0,
      ...filterData,
    };

    const response = await axios.post(
      `admin/getStaffPayrollModelList?userId=${filterData.userId}&payrollModelId=${filterData.payrollModelId}&branchId=${filterData.branchId || "0"}&departmentId=${filterData.departmentId || "0"}`,
      payload,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching employee list for assignment:", error);
    throw error;
  }
};

/**
 * 7. GET - Fetch single template details
 * @param {string} userId - The ID of the user
 * @param {string} payrollModelId - Template ID
 * @returns {Promise} Template detail object
 */
export const getPayrollModelDetail = async (userId, payrollModelId) => {
  try {
    const response = await axios.get(
      `admin/getPayrollModelDetail?userId=${userId}&payrollModelId=${payrollModelId}`,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching payroll model detail:", error);
    throw error;
  }
};

// ============================================================================
// DROPDOWN / REFERENCE DATA ENDPOINTS
// ============================================================================

/**
 * 8. GET - Allowance dropdown options
 * @param {string} userId - The ID of the user
 * @returns {Promise} List of available allowances
 */
export const getAllowanceList = async (userId) => {
  try {
    const response = await axios.get(
      `admin/getAllowanceList?userId=${userId}`,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching allowance list:", error);
    throw error;
  }
};

/**
 * 9. GET - Deduction dropdown options
 * @param {string} userId - The ID of the user
 * @returns {Promise} List of available deductions
 */
export const getDeductionList = async (userId) => {
  try {
    const response = await axios.get(
      `admin/getDeductionList?userId=${userId}`,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching deduction list:", error);
    throw error;
  }
};

/**
 * 10. GET - PF variable list
 * @param {string} userId - The ID of the user
 * @returns {Promise} PF configuration options
 */
export const getPfVariableList = async (userId) => {
  try {
    const response = await axios.get(
      `admin/getEmpPfVariableList?userId=${userId}`,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching PF variable list:", error);
    throw error;
  }
};

/**
 * 11. GET - Calendar month options
 * @param {string} userId - The ID of the user
 * @returns {Promise} List of months for dropdown
 */
export const getCalendarMonthList = async (userId) => {
  try {
    const response = await axios.get(
      `admin/getCalendarMonthList/?userId=${userId}`,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching calendar month list:", error);
    throw error;
  }
};

// ============================================================================
// ADVANCED PAYROLL QUERIES
// ============================================================================

/**
 * Get all reference data (allowances, deductions, PF vars, months) in one call
 * @param {string} userId - The ID of the user
 * @returns {Promise} All reference data
 */
export const getAllPayrollReferenceData = async (userId) => {
  try {
    const [allowances, deductions, pfVariables, months] = await Promise.all([
      getAllowanceList(userId),
      getDeductionList(userId),
      getPfVariableList(userId),
      getCalendarMonthList(userId),
    ]);

    return {
      allowances: allowances.data || allowances,
      deductions: deductions.data || deductions,
      pfVariables: pfVariables.data || pfVariables,
      months: months.data || months,
    };
  } catch (error) {
    console.error("Error fetching payroll reference data:", error);
    throw error;
  }
};

/**
 * Get employees already assigned to a template
 * @param {string} userId - The ID of the user
 * @param {string} payrollModelId - Template ID
 * @returns {Promise} List of assigned employees
 */
export const getAssignedEmployeesList = async (userId, payrollModelId) => {
  try {
    const response = await axios.get(
      `admin/getStaffPayrollModelList?userId=${userId}&payrollModelId=${payrollModelId}&branchId=0&departmentId=0`,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching assigned employees:", error);
    throw error;
  }
};

/**
 * Calculate salary breakdown based on template
 * @param {object} params - Calculation parameters
 * @returns {Promise} Salary breakdown
 */
export const calculateSalaryBreakdown = async (params) => {
  try {
    const payload = {
      userId: params.userId,
      payrollModelId: params.payrollModelId,
      basicSalary: params.basicSalary,
      month: params.month,
      daysWorked: params.daysWorked || 30,
      ...params,
    };

    const response = await axios.post(
      "admin/calculateSalaryBreakdown",
      payload,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error calculating salary breakdown:", error);
    throw error;
  }
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Format template data for display
 * @param {array} templates - List of templates
 * @returns {array} Formatted templates
 */
export const formatTemplateList = (templates) => {
  return (templates || []).map((t) => ({
    ...t,
    displayName: `${t.templateName || "N/A"} ${
      t.isActive ? "(Active)" : "(Inactive)"
    }`,
    employeeCount: t.assignedEmployees || 0,
    lastModified: t.updatedAt ? new Date(t.updatedAt).toLocaleDateString() : "N/A",
  }));
};

/**
 * Format dropdown options for select inputs
 * @param {array} items - List of items
 * @param {string} valueKey - Key for value
 * @param {string} labelKey - Key for label
 * @returns {array} Formatted options
 */
export const formatSelectOptions = (items, valueKey = "id", labelKey = "name") => {
  return (items || []).map((item) => ({
    value: item[valueKey],
    label: item[labelKey],
    ...item,
  }));
};

/**
 * Validate template data
 * @param {object} templateData - Template to validate
 * @returns {object} Validation result
 */
export const validateTemplateData = (templateData) => {
  const errors = [];

  if (!templateData.templateName || templateData.templateName.trim() === "") {
    errors.push("Template name is required");
  }

  if (!templateData.salaryComponents || templateData.salaryComponents.length === 0) {
    errors.push("At least one salary component is required");
  }

  if (templateData.basicSalary && templateData.basicSalary <= 0) {
    errors.push("Basic salary must be greater than 0");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Prepare template data for API submission
 * @param {object} formData - Form data from component
 * @returns {object} API payload
 */
export const prepareTemplatePayload = (formData) => {
  return {
    userId: formData.userId,
    templateName: formData.templateName?.trim(),
    description: formData.description?.trim() || "",
    salaryComponents: Array.isArray(formData.salaryComponents)
      ? formData.salaryComponents
      : [],
    allowances: formData.selectedAllowances || [],
    deductions: formData.selectedDeductions || [],
    pfConfiguration: {
      employeePf: formData.employeePf || 0,
      employerPf: formData.employerPf || 0,
      isOptional: formData.pfOptional || false,
    },
    pfVariables: formData.pfVariables || {},
    tdsConfiguration: {
      calculateTds: formData.calculateTds || true,
      tdsPercentage: formData.tdsPercentage || 0,
    },
    leavePolicy: {
      casualLeaves: formData.casualLeaves || 0,
      sickLeaves: formData.sickLeaves || 0,
      paidLeaves: formData.paidLeaves || 0,
    },
    overtimeSettings: {
      isEnabled: formData.overtimeEnabled || false,
      overtimeRate: formData.overtimeRate || 0,
    },
    isActive: formData.isActive !== false,
  };
};

export default {
  // Template management
  getPayrollModelList,
  createSalaryTemplate,
  updateSalaryTemplate,
  deleteSalaryTemplate,
  assignTemplateToEmployees,
  getEmployeeListForAssignment,
  getPayrollModelDetail,

  // Reference data
  getAllowanceList,
  getDeductionList,
  getPfVariableList,
  getCalendarMonthList,
  getAllPayrollReferenceData,

  // Advanced queries
  getAssignedEmployeesList,
  calculateSalaryBreakdown,

  // Helpers
  formatTemplateList,
  formatSelectOptions,
  validateTemplateData,
  prepareTemplatePayload,
};
