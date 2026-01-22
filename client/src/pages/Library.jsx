import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { FiPlus } from 'react-icons/fi';
import { playlistAPI } from '../services/api';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import Input from '../components/common/Input';
import Loader from '../components/common/Loader';
import { toast } from 'react-toastify';

const Library = () => {
  const [searchParams] = useSearchParams();
  const tab = searchParams.get('tab') || 'playlists';
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newPlaylist, setNewPlaylist] = useState({ name: '', description: '', isPublic: true });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetchPlaylists();
  }, []);

  const fetchPlaylists = async () => {
    try {
      const response = await playlistAPI.getMyPlaylists();
      setPlaylists(response.data.playlists);
    } catch (error) {
      console.error('Failed to fetch playlists:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePlaylist = async (e) => {
    e.preventDefault();
    if (!newPlaylist.name.trim()) return;

    setCreating(true);
    try {
      const response = await playlistAPI.create(newPlaylist);
      setPlaylists([response.data.playlist, ...playlists]);
      setShowCreateModal(false);
      setNewPlaylist({ name: '', description: '', isPublic: true });
      toast.success('Playlist created');
    } catch (error) {
      toast.error('Failed to create playlist');
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Library</h1>
        <Button onClick={() => setShowCreateModal(true)}>
          <FiPlus size={18} />
          New Playlist
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex gap-6 mb-6 border-b border-gray-200 dark:border-gray-700">
        {['playlists', 'history', 'liked'].map((t) => (
          <Link
            key={t}
            to={`/library${t !== 'playlists' ? `?tab=${t}` : ''}`}
            className={`pb-3 px-2 font-medium capitalize transition-colors ${
              tab === t
                ? 'text-gray-900 dark:text-white border-b-2 border-gray-900 dark:border-white'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            {t}
          </Link>
        ))}
      </div>

      {tab === 'playlists' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {playlists.map((playlist) => (
            <Link
              key={playlist._id}
              to={`/playlist/${playlist._id}`}
              className="bg-white dark:bg-dark-200 rounded-xl overflow-hidden hover:bg-gray-50 dark:hover:bg-dark-100 transition-colors shadow-sm border border-gray-200 dark:border-transparent"
            >
              <div className="aspect-video bg-gray-200 dark:bg-dark-100 relative">
                {playlist.thumbnail ? (
                  <img
                    src={playlist.thumbnail}
                    alt={playlist.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-500 dark:text-gray-600">
                    Empty Playlist
                  </div>
                )}
                <div className="absolute bottom-0 right-0 bg-black/80 text-white text-sm px-2 py-1">
                  {playlist.videoCount} videos
                </div>
              </div>
              <div className="p-3">
                <h3 className="font-medium line-clamp-1 text-gray-900 dark:text-white">{playlist.name}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {playlist.isPublic ? 'Public' : 'Private'}
                  {playlist.isDefault && ' • Default'}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}

      {tab === 'history' && (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          <p>Watch history feature coming soon</p>
        </div>
      )}

      {tab === 'liked' && (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          <p>Liked videos feature coming soon</p>
        </div>
      )}

      {/* Create playlist modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create Playlist"
      >
        <form onSubmit={handleCreatePlaylist} className="space-y-4">
          <Input
            label="Name"
            value={newPlaylist.name}
            onChange={(e) => setNewPlaylist({ ...newPlaylist, name: e.target.value })}
            placeholder="Enter playlist name"
            required
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
            <textarea
              value={newPlaylist.description}
              onChange={(e) => setNewPlaylist({ ...newPlaylist, description: e.target.value })}
              placeholder="Describe your playlist..."
              rows={3}
              className="w-full px-4 py-2 bg-gray-100 dark:bg-dark-100 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:border-primary-500 resize-none transition-colors"
            />
          </div>
          <label className="flex items-center gap-2 cursor-pointer text-gray-700 dark:text-gray-300">
            <input
              type="checkbox"
              checked={newPlaylist.isPublic}
              onChange={(e) => setNewPlaylist({ ...newPlaylist, isPublic: e.target.checked })}
              className="w-4 h-4 accent-primary-500"
            />
            <span>Make playlist public</span>
          </label>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setShowCreateModal(false)}
            >
              Cancel
            </Button>
            <Button type="submit" loading={creating}>
              Create
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Library;
