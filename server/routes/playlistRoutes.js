const express = require('express');
const router = express.Router();
const {
  createPlaylist,
  getMyPlaylists,
  getPlaylist,
  updatePlaylist,
  deletePlaylist,
  addVideoToPlaylist,
  removeVideoFromPlaylist
} = require('../controllers/playlistController');
const { protect, optionalAuth } = require('../middleware/auth');

router.post('/', protect, createPlaylist);
router.get('/', protect, getMyPlaylists);
router.get('/:id', optionalAuth, getPlaylist);
router.put('/:id', protect, updatePlaylist);
router.delete('/:id', protect, deletePlaylist);
router.post('/:id/videos', protect, addVideoToPlaylist);
router.delete('/:id/videos/:videoId', protect, removeVideoFromPlaylist);

module.exports = router;
