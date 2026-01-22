import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import {
  FiThumbsUp,
  FiThumbsDown,
  FiShare2,
  FiFlag,
  FiList
} from 'react-icons/fi';
import { getVideo, likeVideo, dislikeVideo } from '../features/video/videoSlice';
import { toggleSubscribe } from '../features/channel/channelSlice';
import { videoAPI } from '../services/api';
import { formatViews, formatDate, formatSubscribers } from '../utils/helpers';
import VideoPlayer from '../components/video/VideoPlayer';
import VideoCard from '../components/video/VideoCard';
import CommentSection from '../components/video/CommentSection';
import Avatar from '../components/common/Avatar';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import Loader from '../components/common/Loader';

const Watch = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { currentVideo: video, loading } = useSelector(state => state.video);
  const { isAuthenticated, user } = useSelector(state => state.auth);
  const [relatedVideos, setRelatedVideos] = useState([]);
  const [showReportModal, setShowReportModal] = useState(false);
  const [viewCounted, setViewCounted] = useState(false);

  useEffect(() => {
    dispatch(getVideo(id));
    fetchRelatedVideos();
    setViewCounted(false);
  }, [id, dispatch]);

  const fetchRelatedVideos = async () => {
    try {
      const response = await videoAPI.getRelated(id, 10);
      setRelatedVideos(response.data.videos);
    } catch (error) {
      console.error('Failed to fetch related videos:', error);
    }
  };

  const handleTimeUpdate = async (time) => {
    // Count view after 30 seconds of watching
    if (!viewCounted && time > 30) {
      try {
        await videoAPI.incrementView(id);
        setViewCounted(true);
      } catch (error) {
        console.error('Failed to increment view:', error);
      }
    }
  };

  const handleLike = () => {
    if (!isAuthenticated) {
      toast.info('Please sign in to like videos');
      return;
    }
    dispatch(likeVideo(id));
  };

  const handleDislike = () => {
    if (!isAuthenticated) {
      toast.info('Please sign in to dislike videos');
      return;
    }
    dispatch(dislikeVideo(id));
  };

  const handleSubscribe = () => {
    if (!isAuthenticated) {
      toast.info('Please sign in to subscribe');
      return;
    }
    dispatch(toggleSubscribe(video.uploader._id));
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard');
    } catch (error) {
      toast.error('Failed to copy link');
    }
  };

  if (loading || !video) {
    return <Loader />;
  }

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      {/* Main content */}
      <div className="flex-1">
        {/* Video player */}
        <VideoPlayer
          src={video.videoUrl}
          poster={video.thumbnailUrl}
          onTimeUpdate={handleTimeUpdate}
        />

        {/* Video info */}
        <div className="mt-4">
          <h1 className="text-xl font-semibold">{video.title}</h1>

          <div className="flex flex-wrap items-center justify-between gap-4 mt-4">
            {/* Channel info */}
            <div className="flex items-center gap-4">
              <Link to={`/channel/${video.uploader?.username}`}>
                <Avatar
                  src={video.uploader?.avatar}
                  name={video.uploader?.channelName}
                  size="large"
                />
              </Link>
              <div>
                <Link
                  to={`/channel/${video.uploader?.username}`}
                  className="font-medium hover:text-primary-500"
                >
                  {video.uploader?.channelName}
                </Link>
                <p className="text-sm text-gray-400">
                  {formatSubscribers(video.uploader?.subscriberCount || 0)}
                </p>
              </div>
              {user?._id !== video.uploader?._id && (
                <Button
                  onClick={handleSubscribe}
                  variant={video.uploader?.isSubscribed ? 'secondary' : 'primary'}
                >
                  {video.uploader?.isSubscribed ? 'Subscribed' : 'Subscribe'}
                </Button>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <div className="flex items-center bg-gray-100 dark:bg-dark-100 rounded-full">
                <button
                  onClick={handleLike}
                  className={`flex items-center gap-2 px-4 py-2 rounded-l-full hover:bg-gray-200 dark:hover:bg-dark-200 transition-colors ${
                    video.userLiked ? 'text-primary-500' : ''
                  }`}
                >
                  <FiThumbsUp size={20} />
                  {video.likeCount}
                </button>
                <div className="w-px h-6 bg-gray-300 dark:bg-gray-700"></div>
                <button
                  onClick={handleDislike}
                  className={`flex items-center gap-2 px-4 py-2 rounded-r-full hover:bg-gray-200 dark:hover:bg-dark-200 transition-colors ${
                    video.userDisliked ? 'text-red-500' : ''
                  }`}
                >
                  <FiThumbsDown size={20} />
                </button>
              </div>

              <button
                onClick={handleShare}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-dark-100 rounded-full hover:bg-gray-200 dark:hover:bg-dark-200 transition-colors"
              >
                <FiShare2 size={20} />
                Share
              </button>

              <button
                onClick={() => setShowReportModal(true)}
                className="p-2 bg-gray-100 dark:bg-dark-100 rounded-full hover:bg-gray-200 dark:hover:bg-dark-200 transition-colors"
              >
                <FiFlag size={20} />
              </button>
            </div>
          </div>

          {/* Description */}
          <div className="mt-4 p-4 bg-gray-100 dark:bg-dark-100 rounded-lg">
            <div className="flex items-center gap-2 text-sm text-gray-400 mb-2">
              <span>{formatViews(video.views)} views</span>
              <span>•</span>
              <span>{formatDate(video.createdAt)}</span>
            </div>
            <p className="whitespace-pre-wrap">{video.description}</p>
            {video.tags?.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {video.tags.map((tag, index) => (
                  <Link
                    key={index}
                    to={`/search?q=${encodeURIComponent(tag)}`}
                    className="text-primary-500 hover:underline"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Comments */}
          {video.allowComments && (
            <CommentSection videoId={id} />
          )}
        </div>
      </div>

      {/* Related videos sidebar */}
      <div className="lg:w-96">
        <h3 className="font-semibold mb-4">Related videos</h3>
        <div className="space-y-3">
          {relatedVideos.map((relatedVideo) => (
            <VideoCard
              key={relatedVideo._id}
              video={relatedVideo}
              layout="horizontal"
            />
          ))}
        </div>
      </div>

      {/* Report Modal */}
      <Modal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        title="Report Video"
      >
        <ReportForm
          videoId={id}
          onClose={() => setShowReportModal(false)}
        />
      </Modal>
    </div>
  );
};

// Report Form Component
const ReportForm = ({ videoId, onClose }) => {
  const [reason, setReason] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const reasons = [
    { value: 'immodest_content', label: 'Immodest Content' },
    { value: 'inappropriate_language', label: 'Inappropriate Language' },
    { value: 'violence', label: 'Violence' },
    { value: 'spam', label: 'Spam' },
    { value: 'misleading', label: 'Misleading' },
    { value: 'copyright', label: 'Copyright Violation' },
    { value: 'other', label: 'Other' }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await videoAPI.report(videoId, { reason, description });
      toast.success('Report submitted successfully');
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit report');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Reason</label>
        <select
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="w-full px-4 py-2 bg-gray-100 dark:bg-dark-100 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:border-primary-500"
          required
        >
          <option value="">Select a reason</option>
          {reasons.map((r) => (
            <option key={r.value} value={r.value}>{r.label}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Description (optional)</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full px-4 py-2 bg-gray-100 dark:bg-dark-100 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:border-primary-500 resize-none"
          rows={4}
          placeholder="Provide additional details..."
        />
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" loading={loading} disabled={!reason}>
          Submit Report
        </Button>
      </div>
    </form>
  );
};

export default Watch;
