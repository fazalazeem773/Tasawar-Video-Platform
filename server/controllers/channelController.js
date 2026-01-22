const User = require('../models/User');
const Video = require('../models/Video');
const Notification = require('../models/Notification');

// @desc    Get channel by ID or username
// @route   GET /api/channels/:id
// @access  Public
const getChannel = async (req, res, next) => {
  try {
    let channel;

    // Try to find by ID first, then by username
    if (req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      channel = await User.findById(req.params.id);
    }

    if (!channel) {
      channel = await User.findOne({ username: req.params.id });
    }

    if (!channel) {
      return res.status(404).json({
        success: false,
        message: 'Channel not found'
      });
    }

    // Check if current user is subscribed
    let isSubscribed = false;
    if (req.user) {
      isSubscribed = channel.subscribers.includes(req.user._id);
    }

    // Get video count
    const videoCount = await Video.countDocuments({
      uploader: channel._id,
      status: 'approved',
      isPublic: true
    });

    res.json({
      success: true,
      channel: {
        id: channel._id,
        username: channel.username,
        channelName: channel.channelName,
        channelDescription: channel.channelDescription,
        avatar: channel.avatar,
        banner: channel.banner,
        subscriberCount: channel.subscriberCount,
        videoCount,
        isSubscribed,
        createdAt: channel.createdAt
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get channel videos
// @route   GET /api/channels/:id/videos
// @access  Public
const getChannelVideos = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;

    let channel;
    if (req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      channel = await User.findById(req.params.id);
    }
    if (!channel) {
      channel = await User.findOne({ username: req.params.id });
    }

    if (!channel) {
      return res.status(404).json({
        success: false,
        message: 'Channel not found'
      });
    }

    // Sort options
    let sort = { createdAt: -1 };
    if (req.query.sort === 'popular') {
      sort = { views: -1 };
    } else if (req.query.sort === 'oldest') {
      sort = { createdAt: 1 };
    }

    const videos = await Video.find({
      uploader: channel._id,
      status: 'approved',
      isPublic: true
    })
      .populate('uploader', 'username channelName avatar')
      .sort(sort)
      .skip(skip)
      .limit(limit);

    const total = await Video.countDocuments({
      uploader: channel._id,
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

// @desc    Subscribe to channel
// @route   POST /api/channels/:id/subscribe
// @access  Private
const subscribeChannel = async (req, res, next) => {
  try {
    const channelId = req.params.id;
    const userId = req.user._id;

    if (channelId === userId.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot subscribe to your own channel'
      });
    }

    const channel = await User.findById(channelId);

    if (!channel) {
      return res.status(404).json({
        success: false,
        message: 'Channel not found'
      });
    }

    const isSubscribed = channel.subscribers.includes(userId);

    if (isSubscribed) {
      // Unsubscribe
      channel.subscribers.pull(userId);
      await User.findByIdAndUpdate(userId, {
        $pull: { subscribedTo: channelId }
      });
    } else {
      // Subscribe
      channel.subscribers.push(userId);
      await User.findByIdAndUpdate(userId, {
        $push: { subscribedTo: channelId }
      });

      // Send notification
      await Notification.create({
        recipient: channelId,
        sender: userId,
        type: 'subscribe',
        message: `${req.user.username} subscribed to your channel`,
        link: `/channel/${req.user.username}`
      });
    }

    await channel.save();

    res.json({
      success: true,
      isSubscribed: !isSubscribed,
      subscriberCount: channel.subscribers.length
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's subscriptions
// @route   GET /api/channels/subscriptions
// @access  Private
const getSubscriptions = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('subscribedTo', 'username channelName avatar subscriberCount');

    res.json({
      success: true,
      subscriptions: user.subscribedTo
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getChannel,
  getChannelVideos,
  subscribeChannel,
  getSubscriptions
};
