/**
 * Notification API Usage Guide & Examples
 * 
 * This file demonstrates how to use all 16 notification APIs
 * in your React components with proper error handling and loading states.
 */

import {
  getNotifications,
  saveNotificationRule,
  getEmployeeAttendanceNotifications,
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
  sendAdminApprovalNotification,
  notifyApproveRequest,
  sendMassEmailNotification,
  getNotificationRule,
} from "../services/notificationService";

// ============================================================================
// EXAMPLE 1: FETCH NOTIFICATIONS
// ============================================================================
export const fetchUserNotifications = async (userId) => {
  try {
    const notifications = await getNotifications(userId);
    console.log("✅ Notifications fetched:", notifications);
    return notifications;
  } catch (error) {
    console.error("❌ Failed to fetch notifications:", error);
    throw error;
  }
};

// ============================================================================
// EXAMPLE 2: SAVE NOTIFICATION RULE (TDS alerts)
// ============================================================================
export const saveTDSNotificationRule = async (ruleData) => {
  const payload = {
    userId: ruleData.userId,
    ruleType: "TDS_DUE_DATE", // e.g., TDS_DUE_DATE, PAYROLL_ALERT
    notificationDaysBeforeDue: ruleData.daysBeforeDue || 7,
    enabled: ruleData.enabled || true,
    notificationChannels: ["email", "in-app"], // channels to notify on
    ...ruleData,
  };

  try {
    const result = await saveNotificationRule(payload);
    console.log("✅ Notification rule saved:", result);
    return result;
  } catch (error) {
    console.error("❌ Failed to save notification rule:", error);
    throw error;
  }
};

// ============================================================================
// EXAMPLE 3: GET ATTENDANCE NOTIFICATIONS
// ============================================================================
export const fetchAttendanceNotifications = async (attendanceData) => {
  const payload = {
    userId: attendanceData.userId,
    startDate: attendanceData.startDate,
    endDate: attendanceData.endDate,
    includeLeaves: true,
    includeRegularization: true,
    includeAutoClockOut: true,
    ...attendanceData,
  };

  try {
    const notifications = await getEmployeeAttendanceNotifications(payload);
    console.log("✅ Attendance notifications fetched:", notifications);
    return notifications;
  } catch (error) {
    console.error("❌ Failed to fetch attendance notifications:", error);
    throw error;
  }
};

// ============================================================================
// EXAMPLE 4: CREATE ANNOUNCEMENT
// ============================================================================
export const createNewAnnouncement = async (announcementData) => {
  // FormData is needed for file uploads
  const formData = new FormData();
  formData.append("title", announcementData.title);
  formData.append("description", announcementData.description);
  formData.append("announcementTypeId", announcementData.announcementTypeId);
  formData.append("userId", announcementData.userId);
  
  // Optional: Add banner/file
  if (announcementData.bannerFile) {
    formData.append("banner", announcementData.bannerFile);
  }
  
  if (announcementData.attachments) {
    announcementData.attachments.forEach((file, index) => {
      formData.append(`attachments[${index}]`, file);
    });
  }

  try {
    const result = await saveAnnouncement(formData);
    console.log("✅ Announcement created:", result);
    return result;
  } catch (error) {
    console.error("❌ Failed to create announcement:", error);
    throw error;
  }
};

// ============================================================================
// EXAMPLE 5: GET EMPLOYEE LIST FOR ANNOUNCEMENT TARGETING
// ============================================================================
export const getEmployeeListForAnnouncement = async (filters) => {
  const payload = {
    userId: filters.userId,
    department: filters.department || null, // Optional: filter by department
    branch: filters.branch || null, // Optional: filter by branch
    designation: filters.designation || null, // Optional: filter by designation
    ...filters,
  };

  try {
    const employees = await getAnnounceEmpList(payload);
    console.log("✅ Employee list fetched:", employees);
    return employees;
  } catch (error) {
    console.error("❌ Failed to fetch employee list:", error);
    throw error;
  }
};

// ============================================================================
// EXAMPLE 6: SEND ANNOUNCEMENT TO GROUP
// ============================================================================
export const sendAnnouncementToEmployeeGroup = async (announcementData) => {
  const payload = {
    announcementId: announcementData.announcementId,
    employeeIds: announcementData.employeeIds, // Array of employee IDs
    notificationChannels: announcementData.notificationChannels || ["email", "in-app"],
    sendNow: announcementData.sendNow !== false,
    ...announcementData,
  };

  try {
    const result = await sendAnnouncementToGroup(payload);
    console.log("✅ Announcement sent to group:", result);
    return result;
  } catch (error) {
    console.error("❌ Failed to send announcement:", error);
    throw error;
  }
};

// ============================================================================
// EXAMPLE 7: GET DRAFT ANNOUNCEMENTS
// ============================================================================
export const fetchDraftAnnouncements = async (userId) => {
  const payload = {
    userId: userId,
    limit: 10, // optional: limit number of drafts
    offset: 0, // optional: pagination offset
  };

  try {
    const drafts = await getRecentDraftList(payload);
    console.log("✅ Draft announcements fetched:", drafts);
    return drafts;
  } catch (error) {
    console.error("❌ Failed to fetch drafts:", error);
    throw error;
  }
};

// ============================================================================
// EXAMPLE 8: GET ANNOUNCEMENT TITLES
// ============================================================================
export const fetchAnnouncementTitles = async (userId) => {
  try {
    const titles = await getAnnouncementTitles(userId);
    console.log("✅ Announcement titles fetched:", titles);
    return titles;
  } catch (error) {
    console.error("❌ Failed to fetch announcement titles:", error);
    throw error;
  }
};

// ============================================================================
// EXAMPLE 9: GET ANNOUNCEMENT TYPES
// ============================================================================
export const fetchAnnouncementTypes = async (userId) => {
  try {
    const types = await getAnnouncementTypes(userId);
    console.log("✅ Announcement types fetched:", types);
    return types;
  } catch (error) {
    console.error("❌ Failed to fetch announcement types:", error);
    throw error;
  }
};

// ============================================================================
// EXAMPLE 10: CREATE ANNOUNCEMENT TYPE
// ============================================================================
export const createNewAnnouncementType = async (typeData) => {
  const formData = new FormData();
  formData.append("typeName", typeData.typeName);
  formData.append("description", typeData.description);
  formData.append("userId", typeData.userId);
  
  if (typeData.icon) {
    formData.append("icon", typeData.icon);
  }

  try {
    const result = await createAnnouncementType(formData);
    console.log("✅ Announcement type created:", result);
    return result;
  } catch (error) {
    console.error("❌ Failed to create announcement type:", error);
    throw error;
  }
};

// ============================================================================
// EXAMPLE 11: UPDATE ANNOUNCEMENT TYPE
// ============================================================================
export const updateExistingAnnouncementType = async (typeData) => {
  const formData = new FormData();
  formData.append("id", typeData.id);
  formData.append("typeName", typeData.typeName);
  formData.append("description", typeData.description);
  formData.append("userId", typeData.userId);
  
  if (typeData.icon) {
    formData.append("icon", typeData.icon);
  }

  try {
    const result = await updateAnnouncementType(formData);
    console.log("✅ Announcement type updated:", result);
    return result;
  } catch (error) {
    console.error("❌ Failed to update announcement type:", error);
    throw error;
  }
};

// ============================================================================
// EXAMPLE 12: DELETE ANNOUNCEMENT TYPE
// ============================================================================
export const removeAnnouncementType = async (typeId, userId) => {
  const payload = {
    id: typeId,
    userId: userId,
  };

  try {
    const result = await deleteAnnouncementType(payload);
    console.log("✅ Announcement type deleted:", result);
    return result;
  } catch (error) {
    console.error("❌ Failed to delete announcement type:", error);
    throw error;
  }
};

// ============================================================================
// EXAMPLE 13: GET EMPLOYEE ANNOUNCEMENTS
// ============================================================================
export const fetchEmployeeAnnouncements = async (employeeData) => {
  const payload = {
    staffId: employeeData.staffId,
    limit: employeeData.limit || 20,
    offset: employeeData.offset || 0,
    ...employeeData,
  };

  try {
    const announcements = await getEmployeeAnnouncements(payload);
    console.log("✅ Employee announcements fetched:", announcements);
    return announcements;
  } catch (error) {
    console.error("❌ Failed to fetch employee announcements:", error);
    throw error;
  }
};

// ============================================================================
// EXAMPLE 14: SEND ADMIN APPROVAL NOTIFICATION
// ============================================================================
export const sendApprovalToAdmin = async (approvalData) => {
  const payload = {
    requestId: approvalData.requestId,
    requestType: approvalData.requestType, // e.g., "LEAVE_REQUEST", "EXPENSE_CLAIM"
    employeeId: approvalData.employeeId,
    employeeName: approvalData.employeeName,
    adminId: approvalData.adminId || approvalData.managerId,
    message: approvalData.message,
    attachmentUrls: approvalData.attachmentUrls || [],
    ...approvalData,
  };

  try {
    const result = await sendAdminApprovalNotification(payload);
    console.log("✅ Admin approval notification sent:", result);
    return result;
  } catch (error) {
    console.error("❌ Failed to send admin approval notification:", error);
    throw error;
  }
};

// ============================================================================
// EXAMPLE 15: NOTIFY REQUESTER OF APPROVAL STATUS
// ============================================================================
export const notifyEmployeeOfApproval = async (approvalStatusData) => {
  const payload = {
    requestId: approvalStatusData.requestId,
    employeeId: approvalStatusData.employeeId,
    status: approvalStatusData.status, // "approved", "rejected", "pending"
    approverName: approvalStatusData.approverName,
    approverComments: approvalStatusData.approverComments || "",
    reason: approvalStatusData.reason, // required if rejected
    ...approvalStatusData,
  };

  try {
    const result = await notifyApproveRequest(payload);
    console.log("✅ Employee approval notification sent:", result);
    return result;
  } catch (error) {
    console.error("❌ Failed to notify employee:", error);
    throw error;
  }
};

// ============================================================================
// EXAMPLE 16: SEND MASS EMAIL NOTIFICATION
// ============================================================================
export const sendMassEmailToEmployees = async (emailData) => {
  const payload = {
    employeeIds: emailData.employeeIds, // Array of employee IDs or "ALL"
    subject: emailData.subject,
    emailBody: emailData.emailBody,
    htmlBody: emailData.htmlBody || null,
    attachmentUrls: emailData.attachmentUrls || [],
    senderId: emailData.senderId || emailData.userId,
    schedule: emailData.schedule || null, // optional: { date, time }
    ...emailData,
  };

  try {
    const result = await sendMassEmailNotification(payload);
    console.log("✅ Mass email sent:", result);
    return result;
  } catch (error) {
    console.error("❌ Failed to send mass email:", error);
    throw error;
  }
};

// ============================================================================
// HELPER: USE IN REACT COMPONENTS
// ============================================================================
/**
 * Example React Hook for notifications
 * 
 * Usage in component:
 * const { notifications, loading, error, fetchNotifications } = useNotifications();
 */
export const useNotificationsExample = (userId) => {
  const [notifications, setNotifications] = React.useState([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState(null);

  const fetchNotifications = React.useCallback(async () => {
    setLoading(true);
    try {
      const data = await getNotifications(userId);
      setNotifications(data);
      setError(null);
    } catch (err) {
      setError(err.message);
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  React.useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  return { notifications, loading, error, fetchNotifications };
};

export default {
  fetchUserNotifications,
  saveTDSNotificationRule,
  fetchAttendanceNotifications,
  createNewAnnouncement,
  getEmployeeListForAnnouncement,
  sendAnnouncementToEmployeeGroup,
  fetchDraftAnnouncements,
  fetchAnnouncementTitles,
  fetchAnnouncementTypes,
  createNewAnnouncementType,
  updateExistingAnnouncementType,
  removeAnnouncementType,
  fetchEmployeeAnnouncements,
  sendApprovalToAdmin,
  notifyEmployeeOfApproval,
  sendMassEmailToEmployees,
  useNotificationsExample,
};
