import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getTrending } from '../features/video/videoSlice';
import VideoGrid from '../components/video/VideoGrid';

const Trending = () => {
  const dispatch = useDispatch();
  const { trending, loading } = useSelector(state => state.video);

  useEffect(() => {
    dispatch(getTrending(30));
  }, [dispatch]);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Trending</h1>
      <p className="text-gray-400 mb-6">
        Most viewed videos from the past week
      </p>
      <VideoGrid videos={trending} loading={loading} />
    </div>
  );
};

export default Trending;
