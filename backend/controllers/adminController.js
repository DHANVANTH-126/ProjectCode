const { User, Document, Workflow, AuditLog } = require('../models');
const { Op } = require('sequelize');
const bcrypt = require('bcryptjs');

const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.count();
    const totalDocuments = await Document.count();
    const activeWorkflows = await Workflow.count({ where: { status: 'pending' } });
    const approvedCount = await Workflow.count({ where: { status: 'approved' } });
    const rejectedCount = await Workflow.count({ where: { status: 'rejected' } });

    const recentActivity = await AuditLog.findAll({
      include: [{ model: User, as: 'user', attributes: ['name', 'email'] }],
      order: [['created_at', 'DESC']],
      limit: 10,
    });

    // Documents by status
    const documentsByStatus = {
      draft: await Document.count({ where: { status: 'draft' } }),
      pending_approval: await Document.count({ where: { status: 'pending_approval' } }),
      approved: await Document.count({ where: { status: 'approved' } }),
      rejected: await Document.count({ where: { status: 'rejected' } }),
    };

    res.json({
      stats: {
        total_users: totalUsers,
        total_documents: totalDocuments,
        active_workflows: activeWorkflows,
        approved_count: approvedCount,
        rejected_count: rejectedCount,
        documents_by_status: documentsByStatus,
      },
      recent_activity: recentActivity,
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard stats.' });
  }
};

const getManagerDashboard = async (req, res) => {
  try {
    const department = req.user.department;

    const departmentDocuments = await Document.count({ where: { department } });
    const pendingApprovals = await Workflow.count({
      where: { approver_id: req.user.id, status: 'pending' },
    });

    const recentDocuments = await Document.findAll({
      where: { department },
      order: [['created_at', 'DESC']],
      limit: 10,
      include: [{ model: User, as: 'owner', attributes: ['name', 'email'] }],
    });

    res.json({
      stats: {
        department_documents: departmentDocuments,
        pending_approvals: pendingApprovals,
      },
      recent_documents: recentDocuments,
    });
  } catch (error) {
    console.error('Manager dashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch manager dashboard.' });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, role, department } = req.query;
    const offset = (page - 1) * limit;

    let where = {};
    if (role) where.role = role;
    if (department) where.department = department;

    const { count, rows } = await User.findAndCountAll({
      where,
      attributes: { exclude: ['password'] },
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset),
    });

    res.json({
      users: rows,
      total: count,
      page: parseInt(page),
      totalPages: Math.ceil(count / limit),
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Failed to fetch users.' });
  }
};

const updateUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const { name, role, department, is_active } = req.body;

    if (name) user.name = name;
    if (role) user.role = role;
    if (department !== undefined) user.department = department;
    if (is_active !== undefined) user.is_active = is_active;

    await user.save();

    const userData = user.toJSON();
    delete userData.password;

    res.json({ message: 'User updated.', user: userData });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: 'Failed to update user.' });
  }
};

const deleteUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    if (user.id === req.user.id) {
      return res.status(400).json({ error: 'Cannot delete your own account.' });
    }

    await user.destroy();
    res.json({ message: 'User deleted.' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Failed to delete user.' });
  }
};

const createUser = async (req, res) => {
  try {
    const { name, email, password, role, department } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(409).json({ error: 'Email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: role || 'contributor',
      department: department || null,
    });

    const userData = user.toJSON();
    delete userData.password;

    res.status(201).json({ message: 'User created.', user: userData });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ error: 'Failed to create user.' });
  }
};

module.exports = {
  getDashboardStats,
  getManagerDashboard,
  getAllUsers,
  updateUser,
  deleteUser,
  createUser,
};
