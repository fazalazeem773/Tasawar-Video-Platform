const express = require('express');
const router = express.Router();
const {
  getPendingVideos,
  approveVideo,
  rejectVideo,
  getReports,
  reviewReport,
  getDashboardStats,
  getUsers,
  updateUserRole
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

// All routes require admin or moderator role
router.use(protect);
router.use(authorize('admin', 'moderator'));

router.get('/stats', getDashboardStats);
router.get('/pending', getPendingVideos);
router.put('/videos/:id/approve', approveVideo);
router.put('/videos/:id/reject', rejectVideo);
router.get('/reports', getReports);
router.put('/reports/:id', reviewReport);

// Admin only routes
router.get('/users', authorize('admin'), getUsers);
router.put('/users/:id/role', authorize('admin'), updateUserRole);

module.exports = router;
