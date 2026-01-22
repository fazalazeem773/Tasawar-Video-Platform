import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { getFeed } from '../features/video/videoSlice';
import { getSubscriptions } from '../features/channel/channelSlice';
import VideoGrid from '../components/video/VideoGrid';
import Avatar from '../components/common/Avatar';
import Loader from '../components/common/Loader';

const Subscriptions = () => {
  const dispatch = useDispatch();
  const { feed, loading: videosLoading, pagination } = useSelector(state => state.video);
  const { subscriptions, loading: subsLoading } = useSelector(state => state.channel);

  useEffect(() => {
    dispatch(getFeed({}));
    dispatch(getSubscriptions());
  }, [dispatch]);

  if (subsLoading) {
    return <Loader />;
  }

  if (subscriptions.length === 0) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold mb-4">Subscriptions</h1>
        <p className="text-gray-400 mb-6">
          You haven't subscribed to any channels yet.
        </p>
        <Link
          to="/"
          className="text-primary-500 hover:underline"
        >
          Browse videos to find channels to subscribe to
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Subscriptions</h1>

      {/* Subscribed channels */}
      <div className="flex gap-4 mb-8 overflow-x-auto pb-2">
        {subscriptions.map((channel) => (
          <Link
            key={channel._id}
            to={`/channel/${channel.username}`}
            className="flex flex-col items-center gap-2 min-w-[80px]"
          >
            <Avatar
              src={channel.avatar}
              name={channel.channelName}
              size="large"
            />
            <span className="text-sm text-center line-clamp-1">
              {channel.channelName}
            </span>
          </Link>
        ))}
      </div>

      {/* Videos from subscriptions */}
      <h2 className="text-lg font-semibold mb-4">Latest videos</h2>
      <VideoGrid videos={feed} loading={videosLoading} />

      {feed.length === 0 && !videosLoading && (
        <p className="text-center text-gray-400 py-8">
          No new videos from your subscriptions
        </p>
      )}

      {pagination && pagination.page < pagination.pages && (
        <div className="flex justify-center mt-8">
          <button
            onClick={() => dispatch(getFeed({ page: pagination.page + 1 }))}
            className="px-6 py-2 bg-dark-100 hover:bg-dark-200 rounded-lg transition-colors"
          >
            Load more
          </button>
        </div>
      )}
    </div>
  );
};

export default Subscriptions;
