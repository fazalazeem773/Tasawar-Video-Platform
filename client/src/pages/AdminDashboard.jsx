import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  FiUsers,
  FiVideo,
  FiClock,
  FiAlertCircle,
  FiCheck,
  FiX,
  FiEye
} from 'react-icons/fi';
import { adminAPI } from '../services/api';
import { formatDate } from '../utils/helpers';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import Loader from '../components/common/Loader';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [pendingVideos, setPendingVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, pendingRes] = await Promise.all([
        adminAPI.getStats(),
        adminAPI.getPendingVideos({ limit: 10 })
      ]);
      setStats(statsRes.data.stats);
      setPendingVideos(pendingRes.data.videos);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (videoId) => {
    setProcessing(true);
    try {
      await adminAPI.approveVideo(videoId);
      setPendingVideos(pendingVideos.filter(v => v._id !== videoId));
      setStats({ ...stats, pendingVideos: stats.pendingVideos - 1 });
      toast.success('Video approved');
    } catch (error) {
      toast.error('Failed to approve video');
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!selectedVideo || !rejectReason.trim()) return;

    setProcessing(true);
    try {
      await adminAPI.rejectVideo(selectedVideo._id, rejectReason);
      setPendingVideos(pendingVideos.filter(v => v._id !== selectedVideo._id));
      setStats({ ...stats, pendingVideos: stats.pendingVideos - 1 });
      setSelectedVideo(null);
      setRejectReason('');
      toast.success('Video rejected');
    } catch (error) {
      toast.error('Failed to reject video');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Admin Dashboard</h1>

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          icon={FiUsers}
          label="Total Users"
          value={stats?.totalUsers || 0}
          subtext={`${stats?.usersToday || 0} today`}
        />
        <StatCard
          icon={FiVideo}
          label="Total Videos"
          value={stats?.totalVideos || 0}
          subtext={`${stats?.videosToday || 0} today`}
        />
        <StatCard
          icon={FiClock}
          label="Pending Review"
          value={stats?.pendingVideos || 0}
          color="text-yellow-500"
        />
        <StatCard
          icon={FiAlertCircle}
          label="Pending Reports"
          value={stats?.pendingReports || 0}
          color="text-red-500"
        />
      </div>

      {/* Pending videos */}
      <div className="bg-white dark:bg-dark-200 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-transparent">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Pending Videos</h2>
          <Link to="/admin/pending" className="text-primary-500 hover:underline text-sm">
            View all
          </Link>
        </div>

        {pendingVideos.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400 text-center py-8">No pending videos</p>
        ) : (
          <div className="space-y-4">
            {pendingVideos.map((video) => (
              <div
                key={video._id}
                className="flex items-center gap-4 p-4 bg-gray-100 dark:bg-dark-100 rounded-lg"
              >
                <div className="w-32 h-20 bg-gray-200 dark:bg-dark-300 rounded overflow-hidden flex-shrink-0">
                  {video.thumbnailUrl ? (
                    <img
                      src={video.thumbnailUrl}
                      alt={video.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-600 text-xs">
                      No Thumbnail
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="font-medium line-clamp-1">{video.title}</h3>
                  <p className="text-sm text-gray-400">
                    by {video.uploader?.channelName} • {formatDate(video.createdAt)}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={video.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 hover:bg-gray-200 dark:hover:bg-dark-200 rounded-lg transition-colors"
                    title="Preview"
                  >
                    <FiEye size={18} />
                  </a>
                  <button
                    onClick={() => handleApprove(video._id)}
                    disabled={processing}
                    className="p-2 hover:bg-green-500/20 text-green-500 rounded-lg transition-colors"
                    title="Approve"
                  >
                    <FiCheck size={18} />
                  </button>
                  <button
                    onClick={() => setSelectedVideo(video)}
                    disabled={processing}
                    className="p-2 hover:bg-red-500/20 text-red-500 rounded-lg transition-colors"
                    title="Reject"
                  >
                    <FiX size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Reject modal */}
      <Modal
        isOpen={!!selectedVideo}
        onClose={() => {
          setSelectedVideo(null);
          setRejectReason('');
        }}
        title="Reject Video"
      >
        <p className="mb-4">
          Rejecting: <strong>{selectedVideo?.title}</strong>
        </p>
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Reason for rejection</label>
          <textarea
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="Explain why this video is being rejected..."
            rows={4}
            className="w-full px-4 py-2 bg-gray-100 dark:bg-dark-100 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:border-primary-500 resize-none transition-colors"
            required
          />
        </div>
        <div className="flex justify-end gap-2">
          <Button
            variant="secondary"
            onClick={() => {
              setSelectedVideo(null);
              setRejectReason('');
            }}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={handleReject}
            loading={processing}
            disabled={!rejectReason.trim()}
          >
            Reject Video
          </Button>
        </div>
      </Modal>
    </div>
  );
};

const StatCard = ({ icon: Icon, label, value, subtext, color = 'text-primary-500' }) => (
  <div className="bg-white dark:bg-dark-200 rounded-xl p-4 shadow-sm border border-gray-200 dark:border-transparent">
    <div className="flex items-center gap-3">
      <div className={`p-2 rounded-lg bg-gray-100 dark:bg-dark-100 ${color}`}>
        <Icon size={20} />
      </div>
      <div>
        <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
        <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
        {subtext && <p className="text-xs text-gray-500">{subtext}</p>}
      </div>
    </div>
  </div>
);

export default AdminDashboard;
