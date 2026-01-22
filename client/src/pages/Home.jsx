import { useEffect, useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { getVideos } from '../features/video/videoSlice';
import VideoGrid from '../components/video/VideoGrid';
import { CATEGORIES } from '../utils/helpers';

const Home = () => {
  const dispatch = useDispatch();
  const { videos, loading, pagination } = useSelector(state => state.video);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);
  const categoryRef = useRef(null);

  useEffect(() => {
    dispatch(getVideos({ category: selectedCategory || undefined }));
  }, [dispatch, selectedCategory]);

  // Check scroll position to show/hide arrows
  const checkScrollPosition = () => {
    if (categoryRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = categoryRef.current;
      setShowLeftArrow(scrollLeft > 0);
      setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  useEffect(() => {
    checkScrollPosition();
    const ref = categoryRef.current;
    if (ref) {
      ref.addEventListener('scroll', checkScrollPosition);
      return () => ref.removeEventListener('scroll', checkScrollPosition);
    }
  }, []);

  const scrollCategories = (direction) => {
    if (categoryRef.current) {
      const scrollAmount = 200;
      categoryRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div>
      {/* Category filter - YouTube style */}
      <div className="bg-gray-100 dark:bg-dark-400/50 py-3 mb-6 -mx-4 md:-mx-6 lg:-mx-8 px-4 md:px-6 lg:px-8">
        <div className="relative">
          {/* Left Arrow - Only shows after scrolling */}
          {showLeftArrow && (
            <button
              onClick={() => scrollCategories('left')}
              className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-8 h-8 flex items-center justify-center bg-white dark:bg-dark-400 hover:bg-gray-200 dark:hover:bg-dark-200 rounded-full transition-colors shadow-md dark:shadow-none"
            >
              <FiChevronLeft size={24} className="text-gray-700 dark:text-white" />
            </button>
          )}

          {/* Categories */}
          <div
            ref={categoryRef}
            className="flex gap-3 overflow-x-auto scrollbar-hide pl-1 pr-10"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            <button
              onClick={() => setSelectedCategory('')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors border ${
                selectedCategory === ''
                  ? 'bg-gray-900 dark:bg-white text-white dark:text-black border-gray-900 dark:border-white'
                  : 'bg-white dark:bg-dark-300 hover:bg-gray-200 dark:hover:bg-dark-200 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-700'
              }`}
            >
              All
            </button>
            {CATEGORIES.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors border ${
                  selectedCategory === category
                    ? 'bg-gray-900 dark:bg-white text-white dark:text-black border-gray-900 dark:border-white'
                    : 'bg-white dark:bg-dark-300 hover:bg-gray-200 dark:hover:bg-dark-200 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-700'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Right Arrow - Always visible */}
          <button
            onClick={() => scrollCategories('right')}
            className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-8 h-8 flex items-center justify-center bg-white dark:bg-dark-400 hover:bg-gray-200 dark:hover:bg-dark-200 rounded-full transition-colors shadow-md dark:shadow-none"
          >
            <FiChevronRight size={24} className="text-gray-700 dark:text-white" />
          </button>
        </div>
      </div>

      {/* Videos grid */}
      <VideoGrid videos={videos} loading={loading} columns={4} />

      {/* Load more */}
      {pagination && pagination.page < pagination.pages && (
        <div className="flex justify-center mt-8">
          <button
            onClick={() => dispatch(getVideos({
              category: selectedCategory || undefined,
              page: pagination.page + 1
            }))}
            className="px-6 py-2 bg-gray-200 dark:bg-dark-100 hover:bg-gray-300 dark:hover:bg-dark-200 rounded-lg transition-colors"
          >
            Load more
          </button>
        </div>
      )}
    </div>
  );
};

export default Home;
