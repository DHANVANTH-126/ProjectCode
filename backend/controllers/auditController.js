const { Op } = require('sequelize');
const { AuditLog, User } = require('../models');

const getAuditLogs = async (req, res) => {
  try {
    const { page = 1, limit = 50, action, user_id, from_date, to_date } = req.query;
    const offset = (page - 1) * limit;

    let where = {};

    if (action) where.action = action;
    if (user_id) where.user_id = user_id;

    if (from_date || to_date) {
      where.created_at = {};
      if (from_date) where.created_at[Op.gte] = new Date(from_date);
      if (to_date) where.created_at[Op.lte] = new Date(to_date);
    }

    const { count, rows } = await AuditLog.findAndCountAll({
      where,
      include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email', 'role'] }],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset),
    });

    res.json({
      audit_logs: rows,
      total: count,
      page: parseInt(page),
      totalPages: Math.ceil(count / limit),
    });
  } catch (error) {
    console.error('Get audit logs error:', error);
    res.status(500).json({ error: 'Failed to fetch audit logs.' });
  }
};

module.exports = { getAuditLogs };
