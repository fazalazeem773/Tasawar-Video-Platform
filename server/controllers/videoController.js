const Video = require('../models/Video');
const User = require('../models/User');
const Notification = require('../models/Notification');
const path = require('path');
const fs = require('fs');

// @desc    Upload video
// @route   POST /api/videos/upload
// @access  Private
const uploadVideo = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a video file'
      });
    }

    const { title, description, tags, category } = req.body;

    const video = await Video.create({
      title,
      description,
      tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
      category: category || 'Other',
      uploader: req.user._id,
      videoUrl: `/uploads/videos/${req.file.filename}`,
      status: 'pending' // Goes to moderation queue
    });

    res.status(201).json({
      success: true,
      video
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all approved videos (browse)
// @route   GET /api/videos
// @access  Public
const getVideos = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;

    const query = { status: 'approved', isPublic: true };

    // Category filter
    if (req.query.category) {
      query.category = req.query.category;
    }

    // Search
    if (req.query.search) {
      query.$text = { $search: req.query.search };
    }

    // Sort options
    let sort = { createdAt: -1 };
    if (req.query.sort === 'views') {
      sort = { views: -1 };
    } else if (req.query.sort === 'oldest') {
      sort = { createdAt: 1 };
    }

    const videos = await Video.find(query)
      .populate('uploader', 'username channelName avatar')
      .sort(sort)
      .skip(skip)
      .limit(limit);

    const total = await Video.countDocuments(query);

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

// @desc    Get single video
// @route   GET /api/videos/:id
// @access  Public
const getVideo = async (req, res, next) => {
  try {
    const video = await Video.findById(req.params.id)
      .populate('uploader', 'username channelName avatar subscriberCount');

    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    // Only show approved videos to public, or own videos to uploader
    if (video.status !== 'approved') {
      if (!req.user || video.uploader._id.toString() !== req.user._id.toString()) {
        return res.status(404).json({
          success: false,
          message: 'Video not found'
        });
      }
    }

    // Check if current user liked/disliked
    let userLiked = false;
    let userDisliked = false;
    if (req.user) {
      userLiked = video.likes.includes(req.user._id);
      userDisliked = video.dislikes.includes(req.user._id);
    }

    res.json({
      success: true,
      video: {
        ...video.toObject(),
        userLiked,
        userDisliked
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update video
// @route   PUT /api/videos/:id
// @access  Private
const updateVideo = async (req, res, next) => {
  try {
    let video = await Video.findById(req.params.id);

    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    // Check ownership
    if (video.uploader.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this video'
      });
    }

    const { title, description, tags, category, isPublic, allowComments } = req.body;

    const updateData = {};
    if (title) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (tags) updateData.tags = tags.split(',').map(tag => tag.trim());
    if (category) updateData.category = category;
    if (isPublic !== undefined) updateData.isPublic = isPublic;
    if (allowComments !== undefined) updateData.allowComments = allowComments;

    video = await Video.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true
    }).populate('uploader', 'username channelName avatar');

    res.json({
      success: true,
      video
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete video
// @route   DELETE /api/videos/:id
// @access  Private
const deleteVideo = async (req, res, next) => {
  try {
    const video = await Video.findById(req.params.id);

    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    // Check ownership or admin
    if (video.uploader.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this video'
      });
    }

    // Delete video file
    const videoPath = path.join(__dirname, '../..', video.videoUrl);
    if (fs.existsSync(videoPath)) {
      fs.unlinkSync(videoPath);
    }

    // Delete thumbnail if exists
    if (video.thumbnailUrl) {
      const thumbPath = path.join(__dirname, '../..', video.thumbnailUrl);
      if (fs.existsSync(thumbPath)) {
        fs.unlinkSync(thumbPath);
      }
    }

    await Video.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Video deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Increment view count
// @route   POST /api/videos/:id/view
// @access  Public
const incrementView = async (req, res, next) => {
  try {
    const video = await Video.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true }
    );

    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    // Add to watch history if user is logged in
    if (req.user) {
      await User.findByIdAndUpdate(req.user._id, {
        $push: {
          watchHistory: {
            $each: [{ video: video._id, watchedAt: new Date() }],
            $position: 0,
            $slice: 100 // Keep last 100 videos
          }
        }
      });
    }

    res.json({
      success: true,
      views: video.views
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Like video
// @route   POST /api/videos/:id/like
// @access  Private
const likeVideo = async (req, res, next) => {
  try {
    const video = await Video.findById(req.params.id);

    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    const userId = req.user._id;
    const alreadyLiked = video.likes.includes(userId);
    const alreadyDisliked = video.dislikes.includes(userId);

    if (alreadyLiked) {
      // Remove like
      video.likes.pull(userId);
    } else {
      // Add like and remove dislike if exists
      video.likes.push(userId);
      if (alreadyDisliked) {
        video.dislikes.pull(userId);
      }
    }

    await video.save();

    res.json({
      success: true,
      likes: video.likes.length,
      dislikes: video.dislikes.length,
      userLiked: !alreadyLiked,
      userDisliked: false
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Dislike video
// @route   POST /api/videos/:id/dislike
// @access  Private
const dislikeVideo = async (req, res, next) => {
  try {
    const video = await Video.findById(req.params.id);

    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    const userId = req.user._id;
    const alreadyLiked = video.likes.includes(userId);
    const alreadyDisliked = video.dislikes.includes(userId);

    if (alreadyDisliked) {
      // Remove dislike
      video.dislikes.pull(userId);
    } else {
      // Add dislike and remove like if exists
      video.dislikes.push(userId);
      if (alreadyLiked) {
        video.likes.pull(userId);
      }
    }

    await video.save();

    res.json({
      success: true,
      likes: video.likes.length,
      dislikes: video.dislikes.length,
      userLiked: false,
      userDisliked: !alreadyDisliked
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get trending videos
// @route   GET /api/videos/trending
// @access  Public
const getTrending = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 20;

    // Get videos from last 7 days with most views
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const videos = await Video.find({
      status: 'approved',
      isPublic: true,
      createdAt: { $gte: weekAgo }
    })
      .populate('uploader', 'username channelName avatar')
      .sort({ views: -1, createdAt: -1 })
      .limit(limit);

    res.json({
      success: true,
      videos
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get subscription feed
// @route   GET /api/videos/feed
// @access  Private
const getSubscriptionFeed = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;

    const user = await User.findById(req.user._id);

    const videos = await Video.find({
      uploader: { $in: user.subscribedTo },
      status: 'approved',
      isPublic: true
    })
      .populate('uploader', 'username channelName avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Video.countDocuments({
      uploader: { $in: user.subscribedTo },
      status: 'approved',
      isPublic: true
    });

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

// @desc    Get related videos
// @route   GET /api/videos/:id/related
// @access  Public
const getRelatedVideos = async (req, res, next) => {
  try {
    const video = await Video.findById(req.params.id);

    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    const limit = parseInt(req.query.limit) || 10;

    // Find videos with same category or tags
    const related = await Video.find({
      _id: { $ne: video._id },
      status: 'approved',
      isPublic: true,
      $or: [
        { category: video.category },
        { tags: { $in: video.tags } }
      ]
    })
      .populate('uploader', 'username channelName avatar')
      .sort({ views: -1 })
      .limit(limit);

    res.json({
      success: true,
      videos: related
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update thumbnail
// @route   PUT /api/videos/:id/thumbnail
// @access  Private
const updateThumbnail = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload an image'
      });
    }

    const video = await Video.findById(req.params.id);

    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    if (video.uploader.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    // Delete old thumbnail if exists
    if (video.thumbnailUrl) {
      const oldPath = path.join(__dirname, '../..', video.thumbnailUrl);
      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }
    }

    video.thumbnailUrl = `/uploads/thumbnails/${req.file.filename}`;
    await video.save();

    res.json({
      success: true,
      thumbnailUrl: video.thumbnailUrl
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's own videos
// @route   GET /api/videos/my-videos
// @access  Private
const getMyVideos = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;

    const query = { uploader: req.user._id };

    // Filter by status
    if (req.query.status) {
      query.status = req.query.status;
    }

    const videos = await Video.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Video.countDocuments(query);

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

module.exports = {
  uploadVideo,
  getVideos,
  getVideo,
  updateVideo,
  deleteVideo,
  incrementView,
  likeVideo,
  dislikeVideo,
  getTrending,
  getSubscriptionFeed,
  getRelatedVideos,
  updateThumbnail,
  getMyVideos
};
