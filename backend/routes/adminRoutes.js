const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/rbac');
const {
  getDashboardStats,
  getManagerDashboard,
  getAllUsers,
  updateUser,
  deleteUser,
  createUser,
} = require('../controllers/adminController');

router.use(authenticate);

// Admin dashboard
router.get('/dashboard', authorize('admin'), getDashboardStats);
router.get('/manager-dashboard', authorize('admin', 'manager'), getManagerDashboard);

// User management
router.get('/users', authorize('admin', 'manager', 'contributor'), getAllUsers);
router.post('/users', authorize('admin'), createUser);
router.put('/users/:id', authorize('admin'), updateUser);
router.delete('/users/:id', authorize('admin'), deleteUser);

module.exports = router;
