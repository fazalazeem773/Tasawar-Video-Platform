import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiEdit2, FiTrash2, FiEye, FiClock, FiCheckCircle, FiXCircle } from 'react-icons/fi';
import { videoAPI } from '../services/api';
import { formatViews, formatDate, formatDuration } from '../utils/helpers';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import Loader from '../components/common/Loader';

const Studio = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [deleteModal, setDeleteModal] = useState({ open: false, video: null });
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchVideos();
  }, [filter]);

  const fetchVideos = async () => {
    setLoading(true);
    try {
      const params = filter !== 'all' ? { status: filter } : {};
      const response = await videoAPI.getMyVideos(params);
      setVideos(response.data.videos);
    } catch (error) {
      toast.error('Failed to load videos');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteModal.video) return;

    setDeleting(true);
    try {
      await videoAPI.delete(deleteModal.video._id);
      setVideos(videos.filter(v => v._id !== deleteModal.video._id));
      toast.success('Video deleted');
      setDeleteModal({ open: false, video: null });
    } catch (error) {
      toast.error('Failed to delete video');
    } finally {
      setDeleting(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      processing: { icon: FiClock, color: 'text-yellow-500', label: 'Processing' },
      pending: { icon: FiClock, color: 'text-blue-500', label: 'Pending Review' },
      approved: { icon: FiCheckCircle, color: 'text-green-500', label: 'Published' },
      rejected: { icon: FiXCircle, color: 'text-red-500', label: 'Rejected' }
    };

    const badge = badges[status] || badges.pending;
    const Icon = badge.icon;

    return (
      <span className={`flex items-center gap-1 text-sm ${badge.color}`}>
        <Icon size={14} />
        {badge.label}
      </span>
    );
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Channel Studio</h1>
        <Link to="/upload">
          <Button>Upload Video</Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-6">
        {['all', 'approved', 'pending', 'rejected'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-lg capitalize transition-colors ${
              filter === f
                ? 'bg-gray-900 dark:bg-white text-white dark:text-black'
                : 'bg-gray-200 dark:bg-dark-100 hover:bg-gray-300 dark:hover:bg-dark-200 text-gray-700 dark:text-gray-300'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <Loader />
      ) : videos.length === 0 ? (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          <p className="mb-4">No videos found</p>
          <Link to="/upload">
            <Button>Upload your first video</Button>
          </Link>
        </div>
      ) : (
        <div className="bg-white dark:bg-dark-200 rounded-xl overflow-hidden shadow-sm border border-gray-200 dark:border-transparent">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-transparent">
                <th className="text-left p-4 font-medium text-gray-900 dark:text-white">Video</th>
                <th className="text-left p-4 font-medium text-gray-900 dark:text-white hidden md:table-cell">Status</th>
                <th className="text-left p-4 font-medium text-gray-900 dark:text-white hidden lg:table-cell">Date</th>
                <th className="text-left p-4 font-medium text-gray-900 dark:text-white hidden sm:table-cell">Views</th>
                <th className="text-right p-4 font-medium text-gray-900 dark:text-white">Actions</th>
              </tr>
            </thead>
            <tbody>
              {videos.map((video) => (
                <tr key={video._id} className="border-b border-gray-100 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-dark-100">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-24 h-14 bg-gray-200 dark:bg-dark-100 rounded overflow-hidden flex-shrink-0">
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
                      <div className="min-w-0">
                        <p className="font-medium line-clamp-1">{video.title}</p>
                        <p className="text-sm text-gray-400 line-clamp-1 md:hidden">
                          {getStatusBadge(video.status)}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 hidden md:table-cell">
                    {getStatusBadge(video.status)}
                    {video.status === 'rejected' && video.moderationNotes && (
                      <p className="text-xs text-gray-500 mt-1 line-clamp-1">
                        {video.moderationNotes}
                      </p>
                    )}
                  </td>
                  <td className="p-4 hidden lg:table-cell text-gray-400">
                    {formatDate(video.createdAt)}
                  </td>
                  <td className="p-4 hidden sm:table-cell text-gray-400">
                    {formatViews(video.views)}
                  </td>
                  <td className="p-4">
                    <div className="flex items-center justify-end gap-2">
                      {video.status === 'approved' && (
                        <Link
                          to={`/watch/${video._id}`}
                          className="p-2 hover:bg-gray-200 dark:hover:bg-dark-200 rounded-lg transition-colors"
                          title="View"
                        >
                          <FiEye size={18} />
                        </Link>
                      )}
                      <button
                        onClick={() => setDeleteModal({ open: true, video })}
                        className="p-2 hover:bg-red-100 dark:hover:bg-dark-200 rounded-lg transition-colors text-red-500"
                        title="Delete"
                      >
                        <FiTrash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete confirmation modal */}
      <Modal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, video: null })}
        title="Delete Video"
        size="small"
      >
        <p className="mb-6">
          Are you sure you want to delete "{deleteModal.video?.title}"? This action cannot be undone.
        </p>
        <div className="flex justify-end gap-2">
          <Button
            variant="secondary"
            onClick={() => setDeleteModal({ open: false, video: null })}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={handleDelete}
            loading={deleting}
          >
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default Studio;
