import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { getChannel, getChannelVideos, toggleSubscribe } from '../features/channel/channelSlice';
import { formatSubscribers } from '../utils/helpers';
import VideoGrid from '../components/video/VideoGrid';
import Avatar from '../components/common/Avatar';
import Button from '../components/common/Button';
import Loader from '../components/common/Loader';

const Channel = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { currentChannel: channel, channelVideos, loading, pagination } = useSelector(state => state.channel);
  const { isAuthenticated, user } = useSelector(state => state.auth);
  const [activeTab, setActiveTab] = useState('videos');
  const [sortBy, setSortBy] = useState('latest');

  useEffect(() => {
    dispatch(getChannel(id));
    dispatch(getChannelVideos({ id, params: { sort: sortBy } }));
  }, [id, dispatch, sortBy]);

  const handleSubscribe = () => {
    if (!isAuthenticated) {
      toast.info('Please sign in to subscribe');
      return;
    }
    dispatch(toggleSubscribe(channel.id));
  };

  if (loading || !channel) {
    return <Loader />;
  }

  const isOwnChannel = user?.id === channel.id || user?.username === channel.username;

  return (
    <div>
      {/* Banner */}
      <div className="h-32 sm:h-48 bg-dark-100 rounded-xl overflow-hidden">
        {channel.banner ? (
          <img
            src={channel.banner}
            alt="Channel banner"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-r from-primary-900 to-primary-700" />
        )}
      </div>

      {/* Channel info */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mt-4 px-4">
        <Avatar
          src={channel.avatar}
          name={channel.channelName}
          size="xlarge"
        />
        <div className="flex-1">
          <h1 className="text-2xl font-bold">{channel.channelName}</h1>
          <p className="text-gray-400">
            @{channel.username} • {formatSubscribers(channel.subscriberCount)} • {channel.videoCount} videos
          </p>
          {channel.channelDescription && (
            <p className="text-gray-400 mt-2 line-clamp-2">{channel.channelDescription}</p>
          )}
        </div>
        {isOwnChannel ? (
          <Link to="/studio">
            <Button variant="secondary">Manage channel</Button>
          </Link>
        ) : (
          <Button
            onClick={handleSubscribe}
            variant={channel.isSubscribed ? 'secondary' : 'primary'}
          >
            {channel.isSubscribed ? 'Subscribed' : 'Subscribe'}
          </Button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-6 mt-6 border-b border-gray-200 dark:border-gray-700">
        <button
          onClick={() => setActiveTab('videos')}
          className={`pb-3 px-2 font-medium transition-colors ${
            activeTab === 'videos'
              ? 'text-gray-900 dark:text-white border-b-2 border-gray-900 dark:border-white'
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          Videos
        </button>
        <button
          onClick={() => setActiveTab('about')}
          className={`pb-3 px-2 font-medium transition-colors ${
            activeTab === 'about'
              ? 'text-gray-900 dark:text-white border-b-2 border-gray-900 dark:border-white'
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          About
        </button>
      </div>

      {/* Tab content */}
      <div className="mt-6">
        {activeTab === 'videos' && (
          <>
            {/* Sort options */}
            <div className="flex gap-4 mb-4">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-2 bg-gray-100 dark:bg-dark-100 rounded-lg border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white focus:outline-none focus:border-primary-500 transition-colors"
              >
                <option value="latest">Latest</option>
                <option value="popular">Popular</option>
                <option value="oldest">Oldest</option>
              </select>
            </div>

            <VideoGrid videos={channelVideos} loading={loading} />

            {pagination && pagination.page < pagination.pages && (
              <div className="flex justify-center mt-8">
                <Button
                  variant="secondary"
                  onClick={() => dispatch(getChannelVideos({
                    id,
                    params: { sort: sortBy, page: pagination.page + 1 }
                  }))}
                >
                  Load more
                </Button>
              </div>
            )}
          </>
        )}

        {activeTab === 'about' && (
          <div className="max-w-2xl">
            <h2 className="text-lg font-semibold mb-4">About</h2>
            <p className="whitespace-pre-wrap text-gray-600 dark:text-gray-300">
              {channel.channelDescription || 'No description provided.'}
            </p>
            <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
              <p className="text-gray-500 dark:text-gray-400">
                Joined {new Date(channel.createdAt).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Channel;
