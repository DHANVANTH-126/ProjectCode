const { Op } = require('sequelize');
const { Workflow, Document, User, Notification } = require('../models');
const { sendEmail } = require('./emailService');

const REMINDER_INTERVAL_MS = 60 * 60 * 1000; // Check every hour
const PENDING_THRESHOLD_HOURS = 24;

const checkPendingApprovals = async () => {
  try {
    const thresholdDate = new Date(Date.now() - PENDING_THRESHOLD_HOURS * 60 * 60 * 1000);

    const pendingWorkflows = await Workflow.findAll({
      where: {
        status: 'pending',
        created_at: { [Op.lt]: thresholdDate },
      },
      include: [
        { model: Document, as: 'document', attributes: ['filename', 'original_name'] },
        { model: User, as: 'approver', attributes: ['name', 'email'] },
        { model: User, as: 'initiator', attributes: ['name', 'email'] },
      ],
    });

    for (const workflow of pendingWorkflows) {
      // Send reminder email to approver
      await sendEmail(
        workflow.approver.email,
        'Reminder: Document Pending Your Approval',
        `<h2>Approval Reminder</h2>
         <p>Hi ${workflow.approver.name},</p>
         <p>The document "<strong>${workflow.document.original_name}</strong>" has been pending your approval for more than 24 hours.</p>
         <p>Please review and take action at your earliest convenience.</p>
         <p>— DMS Platform</p>`
      );

      // Create in-app notification
      await Notification.create({
        user_id: workflow.approver_id,
        message: `Reminder: "${workflow.document.original_name}" is pending your approval for over 24 hours.`,
        type: 'reminder',
        link: `/documents/${workflow.document_id}`,
      });
    }

    if (pendingWorkflows.length > 0) {
      console.log(`[Reminder] Sent ${pendingWorkflows.length} pending approval reminders.`);
    }
  } catch (error) {
    console.error('Reminder service error:', error.message);
  }
};

const startReminderService = () => {
  console.log('[Reminder Service] Started - checking every hour for pending approvals.');
  setInterval(checkPendingApprovals, REMINDER_INTERVAL_MS);
  // Run initial check after 5 seconds
  setTimeout(checkPendingApprovals, 5000);
};

module.exports = { startReminderService, checkPendingApprovals };
