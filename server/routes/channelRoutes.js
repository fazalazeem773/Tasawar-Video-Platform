const express = require('express');
const router = express.Router();
const {
  getChannel,
  getChannelVideos,
  subscribeChannel,
  getSubscriptions
} = require('../controllers/channelController');
const { getChannelPlaylists } = require('../controllers/playlistController');
const { protect, optionalAuth } = require('../middleware/auth');

router.get('/subscriptions', protect, getSubscriptions);
router.get('/:id', optionalAuth, getChannel);
router.get('/:id/videos', getChannelVideos);
router.get('/:id/playlists', getChannelPlaylists);
router.post('/:id/subscribe', protect, subscribeChannel);

module.exports = router;
