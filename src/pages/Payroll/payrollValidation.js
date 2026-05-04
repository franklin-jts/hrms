/**
 * payrollValidation.js
 * Centralised validation helper for the Payroll module.
 * Rules are driven by payrollMockData.json → "validation" section.
 *
 * Usage:
 *   import { validatePayrollForm } from '../../payrollValidation';
 *   const errors = validatePayrollForm('incentiveEntry', { employee, category, amount, effectiveMonth });
 *   if (Object.keys(errors).length) { ... show errors ... }
 */

import { getAllValidationRules } from './payrollDB';

const VALIDATION_RULES = getAllValidationRules();

/**
 * Validate a flat data object against a named rule set.
 *
 * @param {string} formName  - Key in validation section (e.g. 'incentiveEntry')
 * @param {object} data      - Field values to validate  { fieldName: value, ... }
 * @returns {object}         - { fieldName: errorMessage } — empty means valid
 */
export function validatePayrollForm(formName, data) {
  const schema = VALIDATION_RULES[formName];
  if (!schema) {
    console.warn(`[payrollValidation] No rules found for form: "${formName}"`);
    return {};
  }

  const errors = {};

  Object.entries(schema).forEach(([field, rule]) => {
    if (field === '_comment') return;

    const raw   = data[field];
    const value = raw !== undefined && raw !== null ? String(raw).trim() : '';

    // ── required ──────────────────────────────────────────────────────────
    if (rule.required && value === '') {
      errors[field] = rule.message;
      return; // skip further checks for this field
    }

    // Skip remaining checks if field is empty and not required
    if (value === '') return;

    // ── numeric ───────────────────────────────────────────────────────────
    if (rule.numeric) {
      const num = parseFloat(value);
      if (isNaN(num) || num <= 0) {
        errors[field] = rule.message;
        return;
      }
      if (rule.min !== undefined && num < rule.min) {
        errors[field] = rule.message;
        return;
      }
      if (rule.max !== undefined && num > rule.max) {
        errors[field] = rule.message;
        return;
      }
    }

    // ── maxLength ─────────────────────────────────────────────────────────
    if (rule.maxLength !== undefined && value.length > rule.maxLength) {
      errors[field] = rule.message;
      return;
    }

    // ── notFuture (date must not be in the future) ────────────────────────
    if (rule.notFuture === true) {
      const inputDate = new Date(value);
      const today     = new Date();
      today.setHours(0, 0, 0, 0);
      if (!isNaN(inputDate) && inputDate > today) {
        errors[field] = rule.message;
        return;
      }
    }
  });

  return errors;
}

/**
 * Quick single-field check — returns error string or null.
 *
 * @param {string} formName
 * @param {string} field
 * @param {*}      value
 * @returns {string|null}
 */
export function validateField(formName, field, value) {
  const errors = validatePayrollForm(formName, { [field]: value });
  return errors[field] || null;
}

/**
 * Returns true when the errors object has no keys.
 */
export function isFormValid(errors) {
  return Object.keys(errors).length === 0;
}
