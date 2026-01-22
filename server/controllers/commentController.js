const Comment = require('../models/Comment');
const Video = require('../models/Video');
const Notification = require('../models/Notification');

// @desc    Add comment to video
// @route   POST /api/videos/:videoId/comments
// @access  Private
const addComment = async (req, res, next) => {
  try {
    const { text, parentComment } = req.body;

    const video = await Video.findById(req.params.videoId);

    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    if (!video.allowComments) {
      return res.status(403).json({
        success: false,
        message: 'Comments are disabled for this video'
      });
    }

    // If it's a reply, verify parent comment exists
    if (parentComment) {
      const parent = await Comment.findById(parentComment);
      if (!parent || parent.video.toString() !== video._id.toString()) {
        return res.status(404).json({
          success: false,
          message: 'Parent comment not found'
        });
      }
    }

    const comment = await Comment.create({
      text,
      video: video._id,
      user: req.user._id,
      parentComment: parentComment || null
    });

    await comment.populate('user', 'username avatar');

    // Send notification to video owner (if not commenting on own video)
    if (video.uploader.toString() !== req.user._id.toString()) {
      await Notification.create({
        recipient: video.uploader,
        sender: req.user._id,
        type: 'comment',
        message: `${req.user.username} commented on your video`,
        link: `/watch/${video._id}`,
        video: video._id
      });
    }

    // Send notification to parent comment owner (if it's a reply)
    if (parentComment) {
      const parent = await Comment.findById(parentComment);
      if (parent.user.toString() !== req.user._id.toString()) {
        await Notification.create({
          recipient: parent.user,
          sender: req.user._id,
          type: 'reply',
          message: `${req.user.username} replied to your comment`,
          link: `/watch/${video._id}`,
          video: video._id
        });
      }
    }

    res.status(201).json({
      success: true,
      comment
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get comments for video
// @route   GET /api/videos/:videoId/comments
// @access  Public
const getComments = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    // Get top-level comments only
    const comments = await Comment.find({
      video: req.params.videoId,
      parentComment: null
    })
      .populate('user', 'username avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // Get reply counts for each comment
    const commentsWithReplies = await Promise.all(
      comments.map(async (comment) => {
        const replyCount = await Comment.countDocuments({
          parentComment: comment._id
        });
        return {
          ...comment.toObject(),
          replyCount
        };
      })
    );

    const total = await Comment.countDocuments({
      video: req.params.videoId,
      parentComment: null
    });

    res.json({
      success: true,
      comments: commentsWithReplies,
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

// @desc    Get replies for a comment
// @route   GET /api/comments/:id/replies
// @access  Public
const getReplies = async (req, res, next) => {
  try {
    const replies = await Comment.find({
      parentComment: req.params.id
    })
      .populate('user', 'username avatar')
      .sort({ createdAt: 1 });

    res.json({
      success: true,
      replies
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update comment
// @route   PUT /api/comments/:id
// @access  Private
const updateComment = async (req, res, next) => {
  try {
    let comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    if (comment.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this comment'
      });
    }

    comment.text = req.body.text;
    comment.isEdited = true;
    await comment.save();

    await comment.populate('user', 'username avatar');

    res.json({
      success: true,
      comment
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete comment
// @route   DELETE /api/comments/:id
// @access  Private
const deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    // Allow deletion by comment owner or video owner
    const video = await Video.findById(comment.video);

    if (
      comment.user.toString() !== req.user._id.toString() &&
      video.uploader.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this comment'
      });
    }

    // Delete all replies
    await Comment.deleteMany({ parentComment: comment._id });

    await Comment.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Comment deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Like comment
// @route   POST /api/comments/:id/like
// @access  Private
const likeComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    const userId = req.user._id;
    const alreadyLiked = comment.likes.includes(userId);

    if (alreadyLiked) {
      comment.likes.pull(userId);
    } else {
      comment.likes.push(userId);
    }

    await comment.save();

    res.json({
      success: true,
      likes: comment.likes.length,
      userLiked: !alreadyLiked
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addComment,
  getComments,
  getReplies,
  updateComment,
  deleteComment,
  likeComment
};
