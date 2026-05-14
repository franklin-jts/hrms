/**
 * Notification API Service
 * Handles all notification-related API calls
 * Includes: notifications, announcements, rules, and mass notifications
 */

import axios from "axios";
import { config as axiosConfig } from "./configHeader";

// ============================================================================
// NOTIFICATION ENDPOINTS
// ============================================================================

/**
 * 1. GET - Fetch all notifications for the logged-in user
 * @param {string} userId - The ID of the user
 * @returns {Promise} List of notifications
 */
export const getNotifications = async (userId) => {
  try {
    const response = await axios.get(`admin/getNotifications?userId=${userId}`, axiosConfig);
    return response.data;
  } catch (error) {
    console.error("Error fetching notifications:", error);
    throw error;
  }
};

/**
 * 2. POST - Save TDS notification rule (e.g., due date alerts)
 * @param {object} payload - Rule configuration data
 * @returns {Promise} Result of save operation
 */
export const saveNotificationRule = async (payload) => {
  try {
    const response = await axios.post("admin/saveNotificationRule", payload, axiosConfig);
    return response.data;
  } catch (error) {
    console.error("Error saving notification rule:", error);
    throw error;
  }
};

/**
 * 3. POST - Get attendance-related notifications (leave, regularize, auto clock-out)
 * @param {object} payload - Query parameters for attendance notifications
 * @returns {Promise} List of attendance notifications
 */
export const getEmployeeAttendanceNotifications = async (payload) => {
  try {
    const response = await axios.post(
      "admin/employeeAttendanceNotifications",
      payload,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching employee attendance notifications:", error);
    throw error;
  }
};

// ============================================================================
// ANNOUNCEMENT ENDPOINTS
// ============================================================================

/**
 * 4. POST - Create a new announcement with optional files/banner
 * @param {object} payload - Announcement data with optional file uploads
 * @returns {Promise} Created announcement details
 */
export const saveAnnouncement = async (payload) => {
  try {
    const response = await axios.post("admin/saveAnnouncement", payload, axiosConfig);
    return response.data;
  } catch (error) {
    console.error("Error creating announcement:", error);
    throw error;
  }
};

/**
 * 5. POST - Get list of employees for announcement targeting
 * @param {object} payload - Filter criteria for employee list
 * @returns {Promise} List of employees
 */
export const getAnnounceEmpList = async (payload) => {
  try {
    const response = await axios.post("admin/announceEmpList", payload, axiosConfig);
    return response.data;
  } catch (error) {
    console.error("Error fetching employee list for announcement:", error);
    throw error;
  }
};

/**
 * 6. POST - Send announcement to a group of employees
 * @param {object} payload - Announcement ID and employee group data
 * @returns {Promise} Result of announcement send operation
 */
export const sendAnnouncementToGroup = async (payload) => {
  try {
    const response = await axios.post("admin/announceEmpGroup", payload, axiosConfig);
    return response.data;
  } catch (error) {
    console.error("Error sending announcement to group:", error);
    throw error;
  }
};

/**
 * 7. POST - Fetch recent draft announcements
 * @param {object} payload - Query parameters for draft list
 * @returns {Promise} List of draft announcements
 */
export const getRecentDraftList = async (payload) => {
  try {
    const response = await axios.post("admin/recentDraftList", payload, axiosConfig);
    return response.data;
  } catch (error) {
    console.error("Error fetching draft announcements:", error);
    throw error;
  }
};

/**
 * 8. GET - Retrieve announcement titles
 * @param {string} userId - The ID of the user
 * @returns {Promise} List of announcement titles
 */
export const getAnnouncementTitles = async (userId) => {
  try {
    const response = await axios.get(
      `admin/getAnnouncementTitle?userId=${userId}`,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching announcement titles:", error);
    throw error;
  }
};

/**
 * 9. GET - Get all announcement types
 * @param {string} userId - The ID of the user
 * @returns {Promise} List of announcement types
 */
export const getAnnouncementTypes = async (userId) => {
  try {
    const response = await axios.get(
      `admin/getAnnouncementTypes?userId=${userId}`,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching announcement types:", error);
    throw error;
  }
};

/**
 * 10. POST - Create a new announcement type (with image upload)
 * @param {object} payload - Announcement type data with optional image
 * @returns {Promise} Created announcement type details
 */
export const createAnnouncementType = async (payload) => {
  try {
    const response = await axios.post(
      "admin/createAnnouncementType",
      payload,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error creating announcement type:", error);
    throw error;
  }
};

/**
 * 11. POST - Update an existing announcement type
 * @param {object} payload - Updated announcement type data
 * @returns {Promise} Updated announcement type details
 */
export const updateAnnouncementType = async (payload) => {
  try {
    const response = await axios.post(
      "admin/updateAnnouncementType",
      payload,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error updating announcement type:", error);
    throw error;
  }
};

/**
 * 12. POST - Delete an announcement type
 * @param {object} payload - Announcement type ID to delete
 * @returns {Promise} Result of delete operation
 */
export const deleteAnnouncementType = async (payload) => {
  try {
    const response = await axios.post(
      "admin/deleteAnnouncementType",
      payload,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error deleting announcement type:", error);
    throw error;
  }
};

/**
 * 13. POST - Employee-side announcement list
 * @param {object} payload - Query parameters for employee announcement list
 * @returns {Promise} List of announcements for employee
 */
export const getEmployeeAnnouncements = async (payload) => {
  try {
    const response = await axios.post("admin/announcementApi", payload, axiosConfig);
    return response.data;
  } catch (error) {
    console.error("Error fetching employee announcements:", error);
    throw error;
  }
};

// ============================================================================
// APPROVAL & REQUEST NOTIFICATION ENDPOINTS
// ============================================================================

/**
 * 14. POST - Send approval notification to admin/manager
 * @param {object} payload - Approval notification details
 * @returns {Promise} Result of notification send
 */
export const sendAdminApprovalNotification = async (payload) => {
  try {
    const response = await axios.post(
      "admin/adminApprovalNotification",
      payload,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error sending admin approval notification:", error);
    throw error;
  }
};

/**
 * 15. POST - Notify requester after request is approved/rejected
 * @param {object} payload - Approval status and requester details
 * @returns {Promise} Result of notification send
 */
export const notifyApproveRequest = async (payload) => {
  try {
    const response = await axios.post("admin/notifyApproveRequest", payload, axiosConfig);
    return response.data;
  } catch (error) {
    console.error("Error notifying approve request:", error);
    throw error;
  }
};

// ============================================================================
// MASS NOTIFICATION ENDPOINTS
// ============================================================================

/**
 * 16. POST - Send mass email notification to employees
 * @param {object} payload - Email data with employee list and message
 * @returns {Promise} Result of mass email send
 */
export const sendMassEmailNotification = async (payload) => {
  try {
    const response = await axios.post(
      "admin/employeeDataSentAllMail",
      payload,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error sending mass email notification:", error);
    throw error;
  }
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Get notification rule for a user
 * @param {string} userId - The ID of the user
 * @returns {Promise} User notification rule
 */
export const getNotificationRule = async (userId) => {
  try {
    const response = await axios.get(
      `admin/getNotificationRule?userId=${userId}`,
      axiosConfig
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching notification rule:", error);
    throw error;
  }
};

/**
 * Batch operation to send announcements to multiple employees
 * @param {array} employeeIds - List of employee IDs
 * @param {object} announcementData - Announcement details
 * @returns {Promise} Array of send operation results
 */
export const sendAnnouncementBatch = async (employeeIds, announcementData) => {
  try {
    const responses = await Promise.all(
      employeeIds.map((empId) =>
        sendAnnouncementToGroup({
          employeeId: empId,
          ...announcementData,
        })
      )
    );
    return responses;
  } catch (error) {
    console.error("Error in batch announcement send:", error);
    throw error;
  }
};

/**
 * Get notification statistics for dashboard
 * @param {string} userId - The ID of the user
 * @returns {Promise} Notification counts and statistics
 */
export const getNotificationStats = async (userId) => {
  try {
    const notifications = await getNotifications(userId);
    
    // Calculate stats from notifications
    const stats = {
      total: notifications?.length || 0,
      unread: notifications?.filter((n) => !n.isRead)?.length || 0,
      byType: {},
    };

    // Group by type if available
    notifications?.forEach((n) => {
      const type = n.type || "other";
      stats.byType[type] = (stats.byType[type] || 0) + 1;
    });

    return stats;
  } catch (error) {
    console.error("Error calculating notification stats:", error);
    throw error;
  }
};

export default {
  // Notifications
  getNotifications,
  saveNotificationRule,
  getEmployeeAttendanceNotifications,
  getNotificationRule,

  // Announcements
  saveAnnouncement,
  getAnnounceEmpList,
  sendAnnouncementToGroup,
  getRecentDraftList,
  getAnnouncementTitles,
  getAnnouncementTypes,
  createAnnouncementType,
  updateAnnouncementType,
  deleteAnnouncementType,
  getEmployeeAnnouncements,

  // Approvals & Requests
  sendAdminApprovalNotification,
  notifyApproveRequest,

  // Mass Notifications
  sendMassEmailNotification,

  // Helpers
  sendAnnouncementBatch,
  getNotificationStats,
};
