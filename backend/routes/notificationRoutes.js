const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth');
const {
  getNotifications,
  markAsRead,
  markAllAsRead,
} = require('../controllers/notificationController');

router.use(authenticate);

router.put('/read-all', markAllAsRead);
router.get('/', getNotifications);
router.put('/:id/read', markAsRead);

module.exports = router;
