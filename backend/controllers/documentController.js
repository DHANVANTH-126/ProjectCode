const path = require('path');
const fs = require('fs');
const { Op } = require('sequelize');
const { Document, User } = require('../models');
const { logAction } = require('../utils/auditLogger');

const uploadDocument = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded.' });
    }

    const { department, tags, description } = req.body;
    const parsedTags = tags ? (typeof tags === 'string' ? JSON.parse(tags) : tags) : [];

    const document = await Document.create({
      filename: req.file.filename,
      original_name: req.file.originalname,
      filepath: req.file.path,
      mimetype: req.file.mimetype,
      file_size: req.file.size,
      owner_id: req.user.id,
      department: department || req.user.department,
      tags: parsedTags,
      description: description || null,
      status: 'draft',
    });

    await logAction(req.user.id, 'UPLOAD', 'document', document.id, {
      filename: document.original_name,
    }, req.ip);

    res.status(201).json({ message: 'Document uploaded successfully.', document });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Upload failed.' });
  }
};

const getDocuments = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, department } = req.query;
    const offset = (page - 1) * limit;

    let where = {};

    // RBAC filtering
    if (req.user.role === 'admin') {
      // Admin sees all
    } else if (req.user.role === 'manager') {
      where.department = req.user.department;
    } else if (req.user.role === 'senior_approver') {
      where.department = req.user.department;
    } else if (req.user.role === 'viewer') {
      where.status = 'approved';
    } else {
      // contributor, external — own docs only
      where.owner_id = req.user.id;
    }

    if (status) where.status = status;
    if (department && req.user.role === 'admin') where.department = department;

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
    console.error('Get documents error:', error);
    res.status(500).json({ error: 'Failed to fetch documents.' });
  }
};

const getDocumentById = async (req, res) => {
  try {
    const document = await Document.findByPk(req.params.id, {
      include: [{ model: User, as: 'owner', attributes: ['id', 'name', 'email'] }],
    });

    if (!document) {
      return res.status(404).json({ error: 'Document not found.' });
    }

    // RBAC check
    if (req.user.role === 'admin') {
      // Admin can access all
    } else if (req.user.role === 'manager' || req.user.role === 'senior_approver') {
      if (document.department !== req.user.department) {
        return res.status(403).json({ error: 'Access denied.' });
      }
    } else if (req.user.role === 'viewer') {
      if (document.status !== 'approved') {
        return res.status(403).json({ error: 'Access denied.' });
      }
    } else {
      // contributor, external — own docs only
      if (document.owner_id !== req.user.id) {
        return res.status(403).json({ error: 'Access denied.' });
      }
    }

    res.json({ document });
  } catch (error) {
    console.error('Get document error:', error);
    res.status(500).json({ error: 'Failed to fetch document.' });
  }
};

const updateDocument = async (req, res) => {
  try {
    const document = await Document.findByPk(req.params.id);
    if (!document) {
      return res.status(404).json({ error: 'Document not found.' });
    }

    if (req.user.role !== 'admin' && document.owner_id !== req.user.id) {
      return res.status(403).json({ error: 'Access denied.' });
    }

    const { tags, description, department, status } = req.body;

    if (tags !== undefined) document.tags = typeof tags === 'string' ? JSON.parse(tags) : tags;
    if (description !== undefined) document.description = description;
    if (department !== undefined) document.department = department;
    if (status && req.user.role === 'admin') document.status = status;

    document.version += 1;
    await document.save();

    await logAction(req.user.id, 'EDIT', 'document', document.id, {
      filename: document.original_name,
      version: document.version,
    }, req.ip);

    res.json({ message: 'Document updated.', document });
  } catch (error) {
    console.error('Update document error:', error);
    res.status(500).json({ error: 'Update failed.' });
  }
};

const deleteDocument = async (req, res) => {
  try {
    const document = await Document.findByPk(req.params.id);
    if (!document) {
      return res.status(404).json({ error: 'Document not found.' });
    }

    if (req.user.role !== 'admin' && document.owner_id !== req.user.id) {
      return res.status(403).json({ error: 'Access denied.' });
    }

    // Delete physical file
    if (fs.existsSync(document.filepath)) {
      fs.unlinkSync(document.filepath);
    }

    await logAction(req.user.id, 'DELETE', 'document', document.id, {
      filename: document.original_name,
    }, req.ip);

    await document.destroy();

    res.json({ message: 'Document deleted.' });
  } catch (error) {
    console.error('Delete document error:', error);
    res.status(500).json({ error: 'Delete failed.' });
  }
};

const downloadDocument = async (req, res) => {
  try {
    const document = await Document.findByPk(req.params.id);
    if (!document) {
      return res.status(404).json({ error: 'Document not found.' });
    }

    if (!fs.existsSync(document.filepath)) {
      return res.status(404).json({ error: 'File not found on server.' });
    }

    await logAction(req.user.id, 'DOWNLOAD', 'document', document.id, {
      filename: document.original_name,
    }, req.ip);

    res.download(document.filepath, document.original_name);
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({ error: 'Download failed.' });
  }
};

module.exports = {
  uploadDocument,
  getDocuments,
  getDocumentById,
  updateDocument,
  deleteDocument,
  downloadDocument,
};
