const Video = require('../models/Video');
const Report = require('../models/Report');
const User = require('../models/User');
const Notification = require('../models/Notification');

// @desc    Get pending videos for moderation
// @route   GET /api/admin/pending
// @access  Private/Admin
const getPendingVideos = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const videos = await Video.find({ status: 'pending' })
      .populate('uploader', 'username channelName email')
      .sort({ createdAt: 1 }) // Oldest first
      .skip(skip)
      .limit(limit);

    const total = await Video.countDocuments({ status: 'pending' });

    res.json({
      success: true,
      videos,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve video
// @route   PUT /api/admin/videos/:id/approve
// @access  Private/Admin
const approveVideo = async (req, res, next) => {
  try {
    const video = await Video.findById(req.params.id);

    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    video.status = 'approved';
    video.reviewedBy = req.user._id;
    video.reviewedAt = new Date();
    video.moderationNotes = req.body.notes || '';

    await video.save();

    // Notify uploader
    await Notification.create({
      recipient: video.uploader,
      type: 'video_approved',
      message: `Your video "${video.title}" has been approved`,
      link: `/watch/${video._id}`,
      video: video._id
    });

    // Notify subscribers
    const uploader = await User.findById(video.uploader);
    if (uploader.subscribers.length > 0) {
      const notifications = uploader.subscribers.map(subscriberId => ({
        recipient: subscriberId,
        sender: video.uploader,
        type: 'new_video',
        message: `${uploader.channelName} uploaded a new video: ${video.title}`,
        link: `/watch/${video._id}`,
        video: video._id
      }));

      await Notification.insertMany(notifications);
    }

    res.json({
      success: true,
      message: 'Video approved',
      video
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reject video
// @route   PUT /api/admin/videos/:id/reject
// @access  Private/Admin
const rejectVideo = async (req, res, next) => {
  try {
    const { reason } = req.body;

    if (!reason) {
      return res.status(400).json({
        success: false,
        message: 'Rejection reason is required'
      });
    }

    const video = await Video.findById(req.params.id);

    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    video.status = 'rejected';
    video.reviewedBy = req.user._id;
    video.reviewedAt = new Date();
    video.moderationNotes = reason;

    await video.save();

    // Notify uploader
    await Notification.create({
      recipient: video.uploader,
      type: 'video_rejected',
      message: `Your video "${video.title}" was not approved. Reason: ${reason}`,
      link: `/studio/videos`,
      video: video._id
    });

    res.json({
      success: true,
      message: 'Video rejected',
      video
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get reports
// @route   GET /api/admin/reports
// @access  Private/Admin
const getReports = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const query = {};
    if (req.query.status) {
      query.status = req.query.status;
    }

    const reports = await Report.find(query)
      .populate('reporter', 'username')
      .populate('video', 'title thumbnailUrl uploader')
      .populate('reviewedBy', 'username')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Report.countDocuments(query);

    res.json({
      success: true,
      reports,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Review report
// @route   PUT /api/admin/reports/:id
// @access  Private/Admin
const reviewReport = async (req, res, next) => {
  try {
    const { status, notes } = req.body;

    if (!['reviewed', 'resolved', 'dismissed'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status'
      });
    }

    const report = await Report.findByIdAndUpdate(
      req.params.id,
      {
        status,
        reviewNotes: notes,
        reviewedBy: req.user._id,
        reviewedAt: new Date()
      },
      { new: true }
    );

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    res.json({
      success: true,
      report
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get dashboard stats
// @route   GET /api/admin/stats
// @access  Private/Admin
const getDashboardStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalVideos = await Video.countDocuments({ status: 'approved' });
    const pendingVideos = await Video.countDocuments({ status: 'pending' });
    const pendingReports = await Report.countDocuments({ status: 'pending' });

    // Videos uploaded today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const videosToday = await Video.countDocuments({
      createdAt: { $gte: today }
    });

    // Users registered today
    const usersToday = await User.countDocuments({
      createdAt: { $gte: today }
    });

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalVideos,
        pendingVideos,
        pendingReports,
        videosToday,
        usersToday
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
const getUsers = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const query = {};
    if (req.query.role) {
      query.role = req.query.role;
    }
    if (req.query.search) {
      query.$or = [
        { username: { $regex: req.query.search, $options: 'i' } },
        { email: { $regex: req.query.search, $options: 'i' } }
      ];
    }

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user role
// @route   PUT /api/admin/users/:id/role
// @access  Private/Admin
const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;

    if (!['user', 'moderator', 'admin'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role'
      });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      user
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPendingVideos,
  approveVideo,
  rejectVideo,
  getReports,
  reviewReport,
  getDashboardStats,
  getUsers,
  updateUserRole
};
