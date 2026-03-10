const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const { ShareLink, Document } = require('../models');
const { logAction } = require('../utils/auditLogger');

const createShareLink = async (req, res) => {
  try {
    const { document_id, password, expires_in_hours = 48, allow_download = true } = req.body;

    if (!document_id) {
      return res.status(400).json({ error: 'Document ID is required.' });
    }

    const document = await Document.findByPk(document_id);
    if (!document) {
      return res.status(404).json({ error: 'Document not found.' });
    }

    // Check ownership or admin
    if (document.owner_id !== req.user.id && req.user.role !== 'admin' && req.user.role !== 'manager') {
      return res.status(403).json({ error: 'Access denied.' });
    }

    const token = uuidv4();
    const hashedPassword = password ? await bcrypt.hash(password, 10) : null;
    const expiresAt = new Date(Date.now() + expires_in_hours * 60 * 60 * 1000);

    const shareLink = await ShareLink.create({
      document_id,
      created_by: req.user.id,
      token,
      password: hashedPassword,
      expires_at: expiresAt,
      allow_download,
    });

    await logAction(req.user.id, 'SHARE', 'document', document_id, {
      token,
      expires_at: expiresAt,
      password_protected: !!password,
    }, req.ip);

    const shareUrl = `${process.env.FRONTEND_URL}/shared/${token}`;

    res.status(201).json({
      message: 'Share link created.',
      share_url: shareUrl,
      token,
      expires_at: expiresAt,
      password_protected: !!password,
    });
  } catch (error) {
    console.error('Create share link error:', error);
    res.status(500).json({ error: 'Failed to create share link.' });
  }
};

const accessSharedDocument = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    const shareLink = await ShareLink.findOne({
      where: { token },
      include: [{ model: Document, as: 'document' }],
    });

    if (!shareLink) {
      return res.status(404).json({ error: 'Share link not found or invalid.' });
    }

    // Check expiry
    if (new Date() > shareLink.expires_at) {
      return res.status(410).json({ error: 'Share link has expired.' });
    }

    // Check password
    if (shareLink.password) {
      if (!password) {
        return res.status(401).json({ error: 'Password required.', password_required: true });
      }
      const isMatch = await bcrypt.compare(password, shareLink.password);
      if (!isMatch) {
        return res.status(401).json({ error: 'Invalid password.' });
      }
    }

    // Increment access count
    shareLink.access_count += 1;
    await shareLink.save();

    res.json({
      document: {
        id: shareLink.document.id,
        filename: shareLink.document.original_name,
        mimetype: shareLink.document.mimetype,
        file_size: shareLink.document.file_size,
        description: shareLink.document.description,
        tags: shareLink.document.tags,
      },
      allow_download: shareLink.allow_download,
    });
  } catch (error) {
    console.error('Access shared doc error:', error);
    res.status(500).json({ error: 'Failed to access shared document.' });
  }
};

const downloadSharedDocument = async (req, res) => {
  try {
    const { token } = req.params;

    const shareLink = await ShareLink.findOne({
      where: { token },
      include: [{ model: Document, as: 'document' }],
    });

    if (!shareLink) {
      return res.status(404).json({ error: 'Share link not found.' });
    }

    if (new Date() > shareLink.expires_at) {
      return res.status(410).json({ error: 'Share link has expired.' });
    }

    if (!shareLink.allow_download) {
      return res.status(403).json({ error: 'Download not permitted for this share link.' });
    }

    if (!fs.existsSync(shareLink.document.filepath)) {
      return res.status(404).json({ error: 'File not found on server.' });
    }

    res.download(shareLink.document.filepath, shareLink.document.original_name);
  } catch (error) {
    console.error('Download shared doc error:', error);
    res.status(500).json({ error: 'Download failed.' });
  }
};

module.exports = { createShareLink, accessSharedDocument, downloadSharedDocument };
