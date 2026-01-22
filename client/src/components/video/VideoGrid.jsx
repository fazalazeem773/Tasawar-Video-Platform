import VideoCard from './VideoCard';

const VideoGrid = ({ videos, loading, layout = 'grid', columns = 'auto' }) => {
  // Loading skeleton
  if (loading) {
    return (
      <div className={layout === 'horizontal' ? 'space-y-4' : getGridClasses(columns)}>
        {[...Array(8)].map((_, i) => (
          <VideoSkeleton key={i} layout={layout} />
        ))}
      </div>
    );
  }

  // Empty state
  if (!videos || videos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 md:py-24 text-center">
        <div className="w-24 h-24 md:w-32 md:h-32 bg-gray-200 dark:bg-dark-200 rounded-full flex items-center justify-center mb-6">
          <svg
            className="w-12 h-12 md:w-16 md:h-16 text-gray-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
            />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">No videos found</h3>
        <p className="text-gray-500 dark:text-gray-500 max-w-md">
          There are no videos to display at the moment. Check back later or try a different search.
        </p>
      </div>
    );
  }

  // Horizontal layout
  if (layout === 'horizontal') {
    return (
      <div className="space-y-3 md:space-y-4">
        {videos.map((video) => (
          <VideoCard key={video._id} video={video} layout="horizontal" />
        ))}
      </div>
    );
  }

  // Grid layout
  return (
    <div className={getGridClasses(columns)}>
      {videos.map((video) => (
        <VideoCard key={video._id} video={video} />
      ))}
    </div>
  );
};

// Helper function for grid classes
const getGridClasses = (columns) => {
  const baseClasses = 'grid gap-x-4 gap-y-6';

  switch (columns) {
    case 1:
      return `${baseClasses} grid-cols-1`;
    case 2:
      return `${baseClasses} grid-cols-1 sm:grid-cols-2`;
    case 3:
      return `${baseClasses} grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`;
    case 4:
      return `${baseClasses} grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4`;
    case 'auto':
    default:
      return `${baseClasses} grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4`;
  }
};

// Video skeleton component
const VideoSkeleton = ({ layout }) => {
  if (layout === 'horizontal') {
    return (
      <div className="flex gap-3 md:gap-4 animate-pulse">
        {/* Thumbnail skeleton */}
        <div className="w-40 xs:w-44 sm:w-64 aspect-video bg-gray-200 dark:bg-dark-200 rounded-xl skeleton" />

        {/* Info skeleton */}
        <div className="flex-1 py-1">
          <div className="h-4 bg-gray-200 dark:bg-dark-200 rounded-lg w-full skeleton mb-2" />
          <div className="h-4 bg-gray-200 dark:bg-dark-200 rounded-lg w-3/4 skeleton mb-3" />
          <div className="h-3 bg-gray-200 dark:bg-dark-200 rounded-lg w-1/2 skeleton mb-2" />
          <div className="flex items-center gap-2 mt-3">
            <div className="w-6 h-6 bg-gray-200 dark:bg-dark-200 rounded-full skeleton" />
            <div className="h-3 bg-gray-200 dark:bg-dark-200 rounded-lg w-24 skeleton" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-pulse">
      {/* Thumbnail skeleton */}
      <div className="aspect-video bg-gray-200 dark:bg-dark-200 rounded-xl skeleton" />

      {/* Info skeleton */}
      <div className="flex gap-3 mt-3">
        <div className="w-10 h-10 bg-gray-200 dark:bg-dark-200 rounded-full flex-shrink-0 skeleton" />
        <div className="flex-1">
          <div className="h-4 bg-gray-200 dark:bg-dark-200 rounded-lg w-full skeleton mb-2" />
          <div className="h-3 bg-gray-200 dark:bg-dark-200 rounded-lg w-3/4 skeleton mb-2" />
          <div className="h-3 bg-gray-200 dark:bg-dark-200 rounded-lg w-1/2 skeleton" />
        </div>
      </div>
    </div>
  );
};

export default VideoGrid;
