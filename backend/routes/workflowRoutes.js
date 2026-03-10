const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/rbac');
const {
  startWorkflow,
  approveWorkflow,
  rejectWorkflow,
  getWorkflows,
} = require('../controllers/workflowController');

router.use(authenticate);

router.post('/start', authorize('admin', 'manager', 'contributor'), startWorkflow);
router.post('/approve', authorize('admin', 'manager', 'senior_approver'), approveWorkflow);
router.post('/reject', authorize('admin', 'manager', 'senior_approver'), rejectWorkflow);
router.get('/', getWorkflows);

module.exports = router;
