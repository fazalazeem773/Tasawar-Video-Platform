const Report = require('../models/Report');
const Video = require('../models/Video');

// @desc    Report a video
// @route   POST /api/videos/:videoId/report
// @access  Private
const reportVideo = async (req, res, next) => {
  try {
    const { reason, description } = req.body;

    const video = await Video.findById(req.params.videoId);

    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    // Check if user already reported this video
    const existingReport = await Report.findOne({
      reporter: req.user._id,
      video: video._id,
      status: 'pending'
    });

    if (existingReport) {
      return res.status(400).json({
        success: false,
        message: 'You have already reported this video'
      });
    }

    const report = await Report.create({
      reporter: req.user._id,
      video: video._id,
      reason,
      description
    });

    res.status(201).json({
      success: true,
      message: 'Report submitted successfully',
      report
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  reportVideo
};
