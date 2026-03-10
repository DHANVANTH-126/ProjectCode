const { AuditLog } = require('../models');

const logAction = async (userId, action, resourceType = null, resourceId = null, details = null, ipAddress = null) => {
  try {
    await AuditLog.create({
      user_id: userId,
      action,
      resource_type: resourceType,
      resource_id: resourceId,
      details,
      ip_address: ipAddress,
    });
  } catch (error) {
    console.error('Audit log error:', error.message);
  }
};

module.exports = { logAction };
