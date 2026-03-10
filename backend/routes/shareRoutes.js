const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/rbac');
const {
  createShareLink,
  accessSharedDocument,
  downloadSharedDocument,
} = require('../controllers/shareController');

router.post('/', authenticate, authorize('admin', 'manager', 'contributor'), createShareLink);
router.post('/:token', accessSharedDocument); // Public - no auth needed
router.get('/:token/download', downloadSharedDocument); // Public - no auth needed

module.exports = router;
