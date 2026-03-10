const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/rbac');
const { getAuditLogs } = require('../controllers/auditController');

router.get('/', authenticate, authorize('admin'), getAuditLogs);

module.exports = router;
