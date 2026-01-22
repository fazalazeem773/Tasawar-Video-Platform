const Playlist = require('../models/Playlist');
const Video = require('../models/Video');

// @desc    Create playlist
// @route   POST /api/playlists
// @access  Private
const createPlaylist = async (req, res, next) => {
  try {
    const { name, description, isPublic } = req.body;

    const playlist = await Playlist.create({
      name,
      description,
      isPublic: isPublic !== false,
      owner: req.user._id
    });

    res.status(201).json({
      success: true,
      playlist
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's playlists
// @route   GET /api/playlists
// @access  Private
const getMyPlaylists = async (req, res, next) => {
  try {
    const playlists = await Playlist.find({ owner: req.user._id })
      .sort({ isDefault: -1, createdAt: -1 });

    res.json({
      success: true,
      playlists
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get playlist by ID
// @route   GET /api/playlists/:id
// @access  Public/Private
const getPlaylist = async (req, res, next) => {
  try {
    const playlist = await Playlist.findById(req.params.id)
      .populate('owner', 'username channelName avatar')
      .populate({
        path: 'videos.video',
        select: 'title thumbnailUrl duration views uploader createdAt status',
        populate: {
          path: 'uploader',
          select: 'username channelName'
        }
      });

    if (!playlist) {
      return res.status(404).json({
        success: false,
        message: 'Playlist not found'
      });
    }

    // Check access
    if (!playlist.isPublic) {
      if (!req.user || playlist.owner._id.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'This playlist is private'
        });
      }
    }

    // Filter out non-approved videos for non-owners
    let videos = playlist.videos;
    if (!req.user || playlist.owner._id.toString() !== req.user._id.toString()) {
      videos = videos.filter(v => v.video && v.video.status === 'approved');
    }

    res.json({
      success: true,
      playlist: {
        ...playlist.toObject(),
        videos
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update playlist
// @route   PUT /api/playlists/:id
// @access  Private
const updatePlaylist = async (req, res, next) => {
  try {
    let playlist = await Playlist.findById(req.params.id);

    if (!playlist) {
      return res.status(404).json({
        success: false,
        message: 'Playlist not found'
      });
    }

    if (playlist.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    if (playlist.isDefault) {
      return res.status(400).json({
        success: false,
        message: 'Cannot modify default playlist'
      });
    }

    const { name, description, isPublic } = req.body;

    if (name) playlist.name = name;
    if (description !== undefined) playlist.description = description;
    if (isPublic !== undefined) playlist.isPublic = isPublic;

    await playlist.save();

    res.json({
      success: true,
      playlist
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete playlist
// @route   DELETE /api/playlists/:id
// @access  Private
const deletePlaylist = async (req, res, next) => {
  try {
    const playlist = await Playlist.findById(req.params.id);

    if (!playlist) {
      return res.status(404).json({
        success: false,
        message: 'Playlist not found'
      });
    }

    if (playlist.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    if (playlist.isDefault) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete default playlist'
      });
    }

    await Playlist.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Playlist deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add video to playlist
// @route   POST /api/playlists/:id/videos
// @access  Private
const addVideoToPlaylist = async (req, res, next) => {
  try {
    const { videoId } = req.body;

    const playlist = await Playlist.findById(req.params.id);

    if (!playlist) {
      return res.status(404).json({
        success: false,
        message: 'Playlist not found'
      });
    }

    if (playlist.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    const video = await Video.findById(videoId);

    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    // Check if video already in playlist
    const videoExists = playlist.videos.some(
      v => v.video.toString() === videoId
    );

    if (videoExists) {
      return res.status(400).json({
        success: false,
        message: 'Video already in playlist'
      });
    }

    playlist.videos.push({ video: videoId });

    // Update thumbnail to first video if not set
    if (!playlist.thumbnail && video.thumbnailUrl) {
      playlist.thumbnail = video.thumbnailUrl;
    }

    await playlist.save();

    res.json({
      success: true,
      message: 'Video added to playlist'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove video from playlist
// @route   DELETE /api/playlists/:id/videos/:videoId
// @access  Private
const removeVideoFromPlaylist = async (req, res, next) => {
  try {
    const playlist = await Playlist.findById(req.params.id);

    if (!playlist) {
      return res.status(404).json({
        success: false,
        message: 'Playlist not found'
      });
    }

    if (playlist.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    playlist.videos = playlist.videos.filter(
      v => v.video.toString() !== req.params.videoId
    );

    await playlist.save();

    res.json({
      success: true,
      message: 'Video removed from playlist'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get channel's public playlists
// @route   GET /api/channels/:channelId/playlists
// @access  Public
const getChannelPlaylists = async (req, res, next) => {
  try {
    const playlists = await Playlist.find({
      owner: req.params.channelId,
      isPublic: true,
      isDefault: false
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      playlists
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createPlaylist,
  getMyPlaylists,
  getPlaylist,
  updatePlaylist,
  deletePlaylist,
  addVideoToPlaylist,
  removeVideoFromPlaylist,
  getChannelPlaylists
};
