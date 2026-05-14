/**
 * Payroll Configuration Usage Examples & React Hook
 * 
 * This file demonstrates how to use all payroll configuration APIs
 * with proper state management, error handling, and UI integration.
 */

import React, { useState, useEffect, useCallback } from "react";
import {
  getPayrollModelList,
  createSalaryTemplate,
  updateSalaryTemplate,
  deleteSalaryTemplate,
  assignTemplateToEmployees,
  getEmployeeListForAssignment,
  getPayrollModelDetail,
  getAllowanceList,
  getDeductionList,
  getPfVariableList,
  getCalendarMonthList,
  getAllPayrollReferenceData,
  formatTemplateList,
  formatSelectOptions,
  validateTemplateData,
  prepareTemplatePayload,
} from "../services/payrollConfigurationService";

// ============================================================================
// EXAMPLE 1: FETCH ALL SALARY TEMPLATES
// ============================================================================
export const fetchAllTemplates = async (userId) => {
  try {
    const response = await getPayrollModelList(userId);
    const formatted = formatTemplateList(response.data || response);
    console.log("✅ Salary templates fetched:", formatted);
    return formatted;
  } catch (error) {
    console.error("❌ Failed to fetch templates:", error);
    throw error;
  }
};

// ============================================================================
// EXAMPLE 2: CREATE NEW SALARY TEMPLATE
// ============================================================================
export const createNewTemplate = async (templateData) => {
  try {
    // Validate data
    const validation = validateTemplateData(templateData);
    if (!validation.isValid) {
      console.error("❌ Validation errors:", validation.errors);
      throw new Error(validation.errors.join(", "));
    }

    // Prepare payload
    const payload = prepareTemplatePayload(templateData);

    // Create template
    const result = await createSalaryTemplate(payload);
    console.log("✅ Template created:", result);
    return result;
  } catch (error) {
    console.error("❌ Failed to create template:", error);
    throw error;
  }
};

// ============================================================================
// EXAMPLE 3: UPDATE SALARY TEMPLATE
// ============================================================================
export const updateTemplate = async (templateData) => {
  try {
    const validation = validateTemplateData(templateData);
    if (!validation.isValid) {
      throw new Error(validation.errors.join(", "));
    }

    const payload = prepareTemplatePayload(templateData);
    payload.payrollModelId = templateData.payrollModelId;

    const result = await updateSalaryTemplate(payload);
    console.log("✅ Template updated:", result);
    return result;
  } catch (error) {
    console.error("❌ Failed to update template:", error);
    throw error;
  }
};

// ============================================================================
// EXAMPLE 4: DELETE SALARY TEMPLATE
// ============================================================================
export const removeTemplate = async (userId, templateId) => {
  try {
    if (!confirm("Are you sure you want to delete this template?")) {
      return null;
    }

    const result = await deleteSalaryTemplate(userId, templateId);
    console.log("✅ Template deleted:", result);
    return result;
  } catch (error) {
    console.error("❌ Failed to delete template:", error);
    throw error;
  }
};

// ============================================================================
// EXAMPLE 5: FETCH TEMPLATE DETAILS
// ============================================================================
export const fetchTemplateDetails = async (userId, templateId) => {
  try {
    const template = await getPayrollModelDetail(userId, templateId);
    console.log("✅ Template details:", template);
    return template;
  } catch (error) {
    console.error("❌ Failed to fetch template details:", error);
    throw error;
  }
};

// ============================================================================
// EXAMPLE 6: ASSIGN TEMPLATE TO EMPLOYEES
// ============================================================================
export const assignTemplatToEmployeeGroup = async (assignmentData) => {
  try {
    if (!assignmentData.employeeIds || assignmentData.employeeIds.length === 0) {
      throw new Error("Please select at least one employee");
    }

    const payload = {
      userId: assignmentData.userId,
      payrollModelId: assignmentData.payrollModelId,
      employeeIds: assignmentData.employeeIds,
      effectiveDate: assignmentData.effectiveDate || new Date().toISOString(),
      department: assignmentData.department,
      branch: assignmentData.branch,
      replacePrevious: assignmentData.replacePrevious !== false,
    };

    const result = await assignTemplateToEmployees(payload);
    console.log("✅ Template assigned to", result.assignedCount, "employees");
    return result;
  } catch (error) {
    console.error("❌ Failed to assign template:", error);
    throw error;
  }
};

// ============================================================================
// EXAMPLE 7: GET EMPLOYEE LIST FOR ASSIGNMENT
// ============================================================================
export const fetchEmployeesForAssignment = async (filterParams) => {
  try {
    const employees = await getEmployeeListForAssignment({
      userId: filterParams.userId,
      payrollModelId: filterParams.payrollModelId,
      branchId: filterParams.branchId,
      departmentId: filterParams.departmentId,
      searchQuery: filterParams.searchQuery || "",
    });

    const formatted = (employees.data || employees || []).map((emp) => ({
      ...emp,
      displayName: `${emp.staffName || "N/A"} (${emp.employeeId || "N/A"})`,
      displayDept: emp.department || "N/A",
    }));

    console.log("✅ Employee list fetched:", formatted);
    return formatted;
  } catch (error) {
    console.error("❌ Failed to fetch employee list:", error);
    throw error;
  }
};

// ============================================================================
// EXAMPLE 8: FETCH ALL REFERENCE DATA
// ============================================================================
export const fetchAllReferenceData = async (userId) => {
  try {
    const refData = await getAllPayrollReferenceData(userId);

    const formatted = {
      allowances: formatSelectOptions(refData.allowances, "id", "allowanceName"),
      deductions: formatSelectOptions(refData.deductions, "id", "deductionName"),
      pfVariables: formatSelectOptions(refData.pfVariables, "id", "variableName"),
      months: formatSelectOptions(refData.months, "value", "label"),
    };

    console.log("✅ Reference data fetched:", formatted);
    return formatted;
  } catch (error) {
    console.error("❌ Failed to fetch reference data:", error);
    throw error;
  }
};

// ============================================================================
// REACT HOOK: USE PAYROLL CONFIGURATION
// ============================================================================
/**
 * Custom hook for payroll configuration management
 * 
 * Usage in component:
 * const { 
 *   templates, 
 *   referenceData, 
 *   loading, 
 *   error,
 *   fetchTemplates,
 *   createTemplate,
 *   updateTemplate,
 *   deleteTemplate,
 *   assignTemplate,
 *   getEmployeeList
 * } = usePayrollConfiguration(userId);
 */
export const usePayrollConfiguration = (userId) => {
  const [templates, setTemplates] = useState([]);
  const [referenceData, setReferenceData] = useState(null);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Fetch all templates
  const fetchTemplates = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getPayrollModelList(userId);
      const formatted = formatTemplateList(data.data || data);
      setTemplates(formatted);
      setError(null);
    } catch (err) {
      setError(err.message);
      setTemplates([]);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  // Fetch reference data
  const fetchRefData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAllPayrollReferenceData(userId);
      const formatted = {
        allowances: formatSelectOptions(data.allowances, "id", "allowanceName"),
        deductions: formatSelectOptions(data.deductions, "id", "deductionName"),
        pfVariables: formatSelectOptions(data.pfVariables, "id", "variableName"),
        months: formatSelectOptions(data.months, "value", "label"),
      };
      setReferenceData(formatted);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  // Create template
  const createTemplate = useCallback(async (templateData) => {
    try {
      const payload = prepareTemplatePayload({
        ...templateData,
        userId,
      });
      const result = await createSalaryTemplate(payload);
      setSuccess("Template created successfully");
      await fetchTemplates(); // Refresh list
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, [userId, fetchTemplates]);

  // Update template
  const updateTemplate = useCallback(async (templateData) => {
    try {
      const payload = prepareTemplatePayload({
        ...templateData,
        userId,
      });
      const result = await updateSalaryTemplate(payload);
      setSuccess("Template updated successfully");
      await fetchTemplates();
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, [userId, fetchTemplates]);

  // Delete template
  const deleteTemplate = useCallback(async (templateId) => {
    try {
      if (!confirm("Delete this template?")) return null;
      const result = await deleteSalaryTemplate(userId, templateId);
      setSuccess("Template deleted successfully");
      await fetchTemplates();
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, [userId, fetchTemplates]);

  // Assign template
  const assignTemplate = useCallback(async (assignmentData) => {
    try {
      const result = await assignTemplateToEmployees({
        ...assignmentData,
        userId,
      });
      setSuccess(`Template assigned to ${result.assignedCount} employees`);
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, [userId]);

  // Get employee list
  const getEmployeeList = useCallback(async (payrollModelId, filters = {}) => {
    try {
      const employees = await getEmployeeListForAssignment({
        userId,
        payrollModelId,
        ...filters,
      });
      return employees.data || employees;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, [userId]);

  // Initial fetch
  useEffect(() => {
    fetchTemplates();
    fetchRefData();
  }, [fetchTemplates, fetchRefData]);

  return {
    templates,
    referenceData,
    selectedTemplate,
    loading,
    error,
    success,
    setSelectedTemplate,
    fetchTemplates,
    createTemplate,
    updateTemplate,
    deleteTemplate,
    assignTemplate,
    getEmployeeList,
  };
};

// ============================================================================
// EXAMPLE COMPONENT
// ============================================================================
export const PayrollConfigurationExample = ({ userId }) => {
  const {
    templates,
    referenceData,
    loading,
    error,
    success,
    createTemplate,
    updateTemplate,
    deleteTemplate,
    assignTemplate,
  } = usePayrollConfiguration(userId);

  const [formData, setFormData] = useState({
    templateName: "",
    basicSalary: "",
    selectedAllowances: [],
    selectedDeductions: [],
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createTemplate(formData);
      setFormData({
        templateName: "",
        basicSalary: "",
        selectedAllowances: [],
        selectedDeductions: [],
      });
    } catch (error) {
      console.error("Submit failed:", error);
    }
  };

  if (loading) return <div className="loading">Loading payroll configuration...</div>;

  return (
    <div className="payroll-config-container">
      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      <div className="config-form">
        <h3>Create New Salary Template</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Template Name</label>
            <input
              type="text"
              name="templateName"
              value={formData.templateName}
              onChange={handleInputChange}
              placeholder="e.g., Senior Developer Template"
              required
            />
          </div>

          <div className="form-group">
            <label>Basic Salary</label>
            <input
              type="number"
              name="basicSalary"
              value={formData.basicSalary}
              onChange={handleInputChange}
              placeholder="50000"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary">
            Create Template
          </button>
        </form>
      </div>

      <div className="templates-list">
        <h3>Available Templates ({templates.length})</h3>
        <table>
          <thead>
            <tr>
              <th>Template Name</th>
              <th>Status</th>
              <th>Employees</th>
              <th>Last Modified</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {templates.map((template) => (
              <tr key={template.payrollModelId}>
                <td>{template.displayName}</td>
                <td>{template.isActive ? "Active" : "Inactive"}</td>
                <td>{template.employeeCount}</td>
                <td>{template.lastModified}</td>
                <td>
                  <button
                    onClick={() => updateTemplate(template)}
                    className="btn btn-sm btn-edit"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => deleteTemplate(template.payrollModelId)}
                    className="btn btn-sm btn-delete"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default {
  fetchAllTemplates,
  createNewTemplate,
  updateTemplate,
  removeTemplate,
  fetchTemplateDetails,
  assignTemplatToEmployeeGroup,
  fetchEmployeesForAssignment,
  fetchAllReferenceData,
  usePayrollConfiguration,
  PayrollConfigurationExample,
};
