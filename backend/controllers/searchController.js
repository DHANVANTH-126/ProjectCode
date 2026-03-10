const { Op } = require('sequelize');
const { Document, User } = require('../models');

const searchDocuments = async (req, res) => {
  try {
    const { q, tags, department, status, from_date, to_date, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    let where = {};

    // RBAC filtering
    if (req.user.role === 'admin') {
      // Admin sees all
    } else if (req.user.role === 'manager' || req.user.role === 'senior_approver') {
      where.department = req.user.department;
    } else if (req.user.role === 'viewer') {
      where.status = 'approved';
    } else {
      // contributor, external — own docs only
      where.owner_id = req.user.id;
    }

    // Text search on filename, description
    if (q) {
      where[Op.or] = [
        { original_name: { [Op.iLike]: `%${q}%` } },
        { description: { [Op.iLike]: `%${q}%` } },
        { filename: { [Op.iLike]: `%${q}%` } },
      ];
    }

    // Tag filter
    if (tags) {
      const tagArray = tags.split(',').map(t => t.trim());
      where.tags = { [Op.overlap]: tagArray };
    }

    if (department) where.department = department;
    if (status) where.status = status;

    // Date range
    if (from_date || to_date) {
      where.created_at = {};
      if (from_date) where.created_at[Op.gte] = new Date(from_date);
      if (to_date) where.created_at[Op.lte] = new Date(to_date);
    }

    const { count, rows } = await Document.findAndCountAll({
      where,
      include: [{ model: User, as: 'owner', attributes: ['id', 'name', 'email'] }],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset),
    });

    res.json({
      documents: rows,
      total: count,
      page: parseInt(page),
      totalPages: Math.ceil(count / limit),
    });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Search failed.' });
  }
};

module.exports = { searchDocuments };
