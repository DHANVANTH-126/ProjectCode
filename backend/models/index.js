const sequelize = require('../config/database');
const User = require('./User');
const Document = require('./Document');
const Workflow = require('./Workflow');
const Notification = require('./Notification');
const AuditLog = require('./AuditLog');
const ShareLink = require('./ShareLink');

// User -> Documents (one to many)
User.hasMany(Document, { foreignKey: 'owner_id', as: 'documents' });
Document.belongsTo(User, { foreignKey: 'owner_id', as: 'owner' });

// Document -> Workflows (one to many)
Document.hasMany(Workflow, { foreignKey: 'document_id', as: 'workflows' });
Workflow.belongsTo(Document, { foreignKey: 'document_id', as: 'document' });

// User -> Workflows (as initiator)
User.hasMany(Workflow, { foreignKey: 'initiated_by', as: 'initiated_workflows' });
Workflow.belongsTo(User, { foreignKey: 'initiated_by', as: 'initiator' });

// User -> Workflows (as approver)
User.hasMany(Workflow, { foreignKey: 'approver_id', as: 'approval_workflows' });
Workflow.belongsTo(User, { foreignKey: 'approver_id', as: 'approver' });

// User -> Notifications (one to many)
User.hasMany(Notification, { foreignKey: 'user_id', as: 'notifications' });
Notification.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// User -> AuditLogs (one to many)
User.hasMany(AuditLog, { foreignKey: 'user_id', as: 'audit_logs' });
AuditLog.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Document -> ShareLinks (one to many)
Document.hasMany(ShareLink, { foreignKey: 'document_id', as: 'share_links' });
ShareLink.belongsTo(Document, { foreignKey: 'document_id', as: 'document' });

// User -> ShareLinks (created_by)
User.hasMany(ShareLink, { foreignKey: 'created_by', as: 'shared_links' });
ShareLink.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });

module.exports = {
  sequelize,
  User,
  Document,
  Workflow,
  Notification,
  AuditLog,
  ShareLink,
};
