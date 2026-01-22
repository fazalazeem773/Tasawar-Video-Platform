const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/videoController');
const { addComment, getComments } = require('../controllers/commentController');
const { reportVideo } = require('../controllers/reportController');
const { protect, optionalAuth } = require('../middleware/auth');
const { uploadVideo: uploadVideoMiddleware, uploadThumbnail } = require('../middleware/upload');

// Public routes
router.get('/', getVideos);
router.get('/trending', getTrending);

// Protected routes
router.get('/feed', protect, getSubscriptionFeed);
router.get('/my-videos', protect, getMyVideos);
router.post('/upload', protect, uploadVideoMiddleware.single('video'), uploadVideo);

// Single video routes
router.get('/:id', optionalAuth, getVideo);
router.put('/:id', protect, updateVideo);
router.delete('/:id', protect, deleteVideo);
router.post('/:id/view', optionalAuth, incrementView);
router.post('/:id/like', protect, likeVideo);
router.post('/:id/dislike', protect, dislikeVideo);
router.get('/:id/related', getRelatedVideos);
router.put('/:id/thumbnail', protect, uploadThumbnail.single('thumbnail'), updateThumbnail);

// Comments
router.post('/:videoId/comments', protect, addComment);
router.get('/:videoId/comments', getComments);

// Report
router.post('/:videoId/report', protect, reportVideo);

module.exports = router;
