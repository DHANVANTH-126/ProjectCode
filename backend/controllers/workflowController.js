const { Op } = require('sequelize');
const { Workflow, Document, User, Notification } = require('../models');
const { logAction } = require('../utils/auditLogger');
const { sendEmail } = require('../services/emailService');

const startWorkflow = async (req, res) => {
  try {
    const { document_id, approver_id } = req.body;

    if (!document_id || !approver_id) {
      return res.status(400).json({ error: 'Document ID and approver ID are required.' });
    }

    const document = await Document.findByPk(document_id);
    if (!document) {
      return res.status(404).json({ error: 'Document not found.' });
    }

    if (document.owner_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Only the document owner can start a workflow.' });
    }

    const approver = await User.findByPk(approver_id);
    if (!approver || !['manager', 'senior_approver', 'admin'].includes(approver.role)) {
      return res.status(400).json({ error: 'Invalid approver.' });
    }

    // Count existing workflow steps for this document
    const existingSteps = await Workflow.count({ where: { document_id } });

    const workflow = await Workflow.create({
      document_id,
      initiated_by: req.user.id,
      approver_id,
      status: 'pending',
      step_order: existingSteps + 1,
    });

    // Update document status
    document.status = 'pending_approval';
    await document.save();

    // Notify approver
    await Notification.create({
      user_id: approver_id,
      message: `New document "${document.original_name}" requires your approval.`,
      type: 'approval',
      link: `/documents/${document_id}`,
    });

    // Send email
    await sendEmail(
      approver.email,
      'New Document Awaiting Your Approval',
      `<h2>Approval Request</h2>
       <p>Hi ${approver.name},</p>
       <p>${req.user.name} has submitted "<strong>${document.original_name}</strong>" for your approval.</p>
       <p>Please review the document in the DMS platform.</p>`
    );

    await logAction(req.user.id, 'WORKFLOW_START', 'workflow', workflow.id, {
      document_id,
      approver_id,
    }, req.ip);

    res.status(201).json({ message: 'Workflow started.', workflow });
  } catch (error) {
    console.error('Start workflow error:', error);
    res.status(500).json({ error: 'Failed to start workflow.' });
  }
};

const approveWorkflow = async (req, res) => {
  try {
    const { workflow_id, comments } = req.body;

    const workflow = await Workflow.findByPk(workflow_id, {
      include: [
        { model: Document, as: 'document' },
        { model: User, as: 'initiator', attributes: ['id', 'name', 'email'] },
      ],
    });

    if (!workflow) {
      return res.status(404).json({ error: 'Workflow not found.' });
    }

    if (workflow.approver_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'You are not the assigned approver.' });
    }

    if (workflow.status !== 'pending') {
      return res.status(400).json({ error: 'Workflow already processed.' });
    }

    workflow.status = 'approved';
    workflow.comments = comments || null;
    await workflow.save();

    // Check if all workflows for this document are approved
    const pendingWorkflows = await Workflow.count({
      where: { document_id: workflow.document_id, status: 'pending' },
    });

    if (pendingWorkflows === 0) {
      workflow.document.status = 'approved';
      await workflow.document.save();
    }

    // Notify initiator
    await Notification.create({
      user_id: workflow.initiated_by,
      message: `Your document "${workflow.document.original_name}" has been approved by ${req.user.name}.`,
      type: 'info',
      link: `/documents/${workflow.document_id}`,
    });

    await sendEmail(
      workflow.initiator.email,
      'Document Approved',
      `<h2>Document Approved</h2>
       <p>Hi ${workflow.initiator.name},</p>
       <p>Your document "<strong>${workflow.document.original_name}</strong>" has been approved by ${req.user.name}.</p>`
    );

    await logAction(req.user.id, 'APPROVE', 'workflow', workflow.id, {
      document_id: workflow.document_id,
    }, req.ip);

    res.json({ message: 'Workflow approved.', workflow });
  } catch (error) {
    console.error('Approve workflow error:', error);
    res.status(500).json({ error: 'Approval failed.' });
  }
};

const rejectWorkflow = async (req, res) => {
  try {
    const { workflow_id, comments } = req.body;

    if (!comments) {
      return res.status(400).json({ error: 'Comments are required when rejecting.' });
    }

    const workflow = await Workflow.findByPk(workflow_id, {
      include: [
        { model: Document, as: 'document' },
        { model: User, as: 'initiator', attributes: ['id', 'name', 'email'] },
      ],
    });

    if (!workflow) {
      return res.status(404).json({ error: 'Workflow not found.' });
    }

    if (workflow.approver_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'You are not the assigned approver.' });
    }

    if (workflow.status !== 'pending') {
      return res.status(400).json({ error: 'Workflow already processed.' });
    }

    workflow.status = 'rejected';
    workflow.comments = comments;
    await workflow.save();

    // Update document status
    workflow.document.status = 'rejected';
    await workflow.document.save();

    // Notify initiator
    await Notification.create({
      user_id: workflow.initiated_by,
      message: `Your document "${workflow.document.original_name}" was rejected by ${req.user.name}. Reason: ${comments}`,
      type: 'warning',
      link: `/documents/${workflow.document_id}`,
    });

    await sendEmail(
      workflow.initiator.email,
      'Document Rejected',
      `<h2>Document Rejected</h2>
       <p>Hi ${workflow.initiator.name},</p>
       <p>Your document "<strong>${workflow.document.original_name}</strong>" was rejected by ${req.user.name}.</p>
       <p><strong>Reason:</strong> ${comments}</p>`
    );

    await logAction(req.user.id, 'REJECT', 'workflow', workflow.id, {
      document_id: workflow.document_id,
      reason: comments,
    }, req.ip);

    res.json({ message: 'Workflow rejected.', workflow });
  } catch (error) {
    console.error('Reject workflow error:', error);
    res.status(500).json({ error: 'Rejection failed.' });
  }
};

const getWorkflows = async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const offset = (page - 1) * limit;

    let where = {};

    if (req.user.role !== 'admin') {
      where[Op.or] = [
        { approver_id: req.user.id },
        { initiated_by: req.user.id },
      ];
    }
    if (status) where.status = status;

    const { count, rows } = await Workflow.findAndCountAll({
      where,
      include: [
        { model: Document, as: 'document', attributes: ['id', 'original_name', 'status', 'department'] },
        { model: User, as: 'initiator', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'approver', attributes: ['id', 'name', 'email'] },
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset),
    });

    res.json({
      workflows: rows,
      total: count,
      page: parseInt(page),
      totalPages: Math.ceil(count / limit),
    });
  } catch (error) {
    console.error('Get workflows error:', error);
    res.status(500).json({ error: 'Failed to fetch workflows.' });
  }
};

module.exports = { startWorkflow, approveWorkflow, rejectWorkflow, getWorkflows };
