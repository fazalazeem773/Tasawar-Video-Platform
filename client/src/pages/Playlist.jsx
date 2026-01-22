import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiPlay, FiLock, FiGlobe } from 'react-icons/fi';
import { playlistAPI } from '../services/api';
import { formatViews, formatDate } from '../utils/helpers';
import VideoCard from '../components/video/VideoCard';
import Avatar from '../components/common/Avatar';
import Loader from '../components/common/Loader';

const Playlist = () => {
  const { id } = useParams();
  const [playlist, setPlaylist] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPlaylist();
  }, [id]);

  const fetchPlaylist = async () => {
    try {
      const response = await playlistAPI.getPlaylist(id);
      setPlaylist(response.data.playlist);
    } catch (error) {
      console.error('Failed to fetch playlist:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader />;
  }

  if (!playlist) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold mb-4">Playlist not found</h1>
        <p className="text-gray-400">This playlist may be private or doesn't exist.</p>
      </div>
    );
  }

  const videos = playlist.videos?.map(v => v.video).filter(Boolean) || [];

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      {/* Playlist info sidebar */}
      <div className="lg:w-80 flex-shrink-0">
        <div className="bg-dark-200 rounded-xl p-4 sticky top-20">
          <div className="aspect-video bg-dark-100 rounded-lg overflow-hidden mb-4">
            {playlist.thumbnail ? (
              <img
                src={playlist.thumbnail}
                alt={playlist.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-600">
                No Videos
              </div>
            )}
          </div>

          <h1 className="text-xl font-bold">{playlist.name}</h1>

          <Link
            to={`/channel/${playlist.owner?.username}`}
            className="flex items-center gap-2 mt-3 text-sm text-gray-400 hover:text-white"
          >
            <Avatar
              src={playlist.owner?.avatar}
              name={playlist.owner?.channelName}
              size="small"
            />
            <span>{playlist.owner?.channelName}</span>
          </Link>

          <div className="flex items-center gap-2 mt-3 text-sm text-gray-400">
            {playlist.isPublic ? (
              <>
                <FiGlobe size={14} />
                <span>Public</span>
              </>
            ) : (
              <>
                <FiLock size={14} />
                <span>Private</span>
              </>
            )}
            <span>•</span>
            <span>{playlist.videoCount} videos</span>
          </div>

          {playlist.description && (
            <p className="mt-3 text-sm text-gray-400">
              {playlist.description}
            </p>
          )}

          {videos.length > 0 && (
            <Link
              to={`/watch/${videos[0]._id}?list=${playlist._id}`}
              className="flex items-center justify-center gap-2 mt-4 w-full py-2 bg-white text-black rounded-full font-medium hover:bg-gray-200 transition-colors"
            >
              <FiPlay size={18} />
              Play all
            </Link>
          )}
        </div>
      </div>

      {/* Videos list */}
      <div className="flex-1">
        {videos.length > 0 ? (
          <div className="space-y-3">
            {videos.map((video, index) => (
              <div key={video._id} className="flex gap-3 group">
                <span className="text-gray-500 w-6 text-center pt-2">
                  {index + 1}
                </span>
                <div className="flex-1">
                  <VideoCard video={video} layout="horizontal" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-400">
            <p>This playlist has no videos yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Playlist;
