import { Link } from 'react-router-dom';
import { FiPlay, FiClock, FiMoreVertical } from 'react-icons/fi';
import { formatViews, formatDate, formatDuration } from '../../utils/helpers';
import Avatar from '../common/Avatar';

const VideoCard = ({ video, layout = 'grid' }) => {
  if (layout === 'horizontal') {
    return (
      <Link
        to={`/watch/${video._id}`}
        className="flex gap-3 md:gap-4 group p-2 -mx-2 rounded-xl
                 hover:bg-gray-100 dark:hover:bg-dark-200/50 transition-all duration-200"
      >
        {/* Thumbnail */}
        <div className="relative flex-shrink-0 w-40 xs:w-44 sm:w-64 aspect-video
                      bg-gray-200 dark:bg-dark-200 rounded-xl overflow-hidden">
          {video.thumbnailUrl ? (
            <img
              src={video.thumbnailUrl}
              alt={video.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-200 to-gray-300 dark:from-dark-200 dark:to-dark-300">
              <FiPlay size={24} className="text-gray-500 dark:text-gray-600" />
            </div>
          )}

          {/* Duration Badge */}
          {video.duration > 0 && (
            <span className="absolute bottom-2 right-2 px-1.5 py-0.5 bg-black/80 backdrop-blur-sm
                           text-white text-xs font-medium rounded-md">
              {formatDuration(video.duration)}
            </span>
          )}

          {/* Hover Overlay */}
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100
                        transition-opacity duration-300 flex items-center justify-center">
            <div className="w-12 h-12 bg-primary-600/90 rounded-full flex items-center justify-center
                          transform scale-75 group-hover:scale-100 transition-transform duration-300">
              <FiPlay size={20} className="text-white ml-1" />
            </div>
          </div>
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0 py-1">
          <h3 className="font-semibold text-sm sm:text-base line-clamp-2
                       group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors duration-200">
            {video.title}
          </h3>

          <div className="flex items-center gap-2 mt-1.5 text-xs sm:text-sm text-gray-500 dark:text-gray-400">
            <span>{formatViews(video.views)} views</span>
            <span className="w-1 h-1 bg-gray-400 dark:bg-gray-600 rounded-full"></span>
            <span>{formatDate(video.createdAt)}</span>
          </div>

          <Link
            to={`/channel/${video.uploader?.username}`}
            className="flex items-center gap-2 mt-2 group/channel"
            onClick={(e) => e.stopPropagation()}
          >
            <Avatar src={video.uploader?.avatar} name={video.uploader?.channelName} size="xs" />
            <span className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 group-hover/channel:text-gray-900 dark:group-hover/channel:text-white transition-colors">
              {video.uploader?.channelName}
            </span>
          </Link>

          <p className="text-xs sm:text-sm text-gray-500 mt-2 line-clamp-2 hidden sm:block">
            {video.description}
          </p>
        </div>
      </Link>
    );
  }

  // Grid layout (default)
  return (
    <div className="group animate-fade-in">
      {/* Thumbnail */}
      <Link
        to={`/watch/${video._id}`}
        className="block relative aspect-video bg-gray-200 dark:bg-dark-200 rounded-xl overflow-hidden
                 shadow-card group-hover:shadow-card-hover transition-all duration-300"
      >
        {video.thumbnailUrl ? (
          <img
            src={video.thumbnailUrl}
            alt={video.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-200 to-gray-300 dark:from-dark-200 dark:to-dark-300">
            <FiPlay size={32} className="text-gray-500 dark:text-gray-600" />
          </div>
        )}

        {/* Duration Badge */}
        {video.duration > 0 && (
          <span className="absolute bottom-2 right-2 px-2 py-0.5 bg-black/80 backdrop-blur-sm
                         text-white text-xs font-medium rounded-md flex items-center gap-1">
            <FiClock size={10} />
            {formatDuration(video.duration)}
          </span>
        )}

        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent
                      opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          {/* Play Button */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-14 h-14 bg-primary-600/90 rounded-full flex items-center justify-center
                          transform scale-75 group-hover:scale-100 transition-all duration-300
                          shadow-glow">
              <FiPlay size={24} className="text-white ml-1" />
            </div>
          </div>

          {/* Watch Later / Add to Playlist */}
          <div className="absolute top-2 right-2 flex gap-1">
            <button
              className="p-2 bg-black/60 hover:bg-black/80 rounded-lg transition-colors"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
            >
              <FiMoreVertical size={16} className="text-white" />
            </button>
          </div>
        </div>
      </Link>

      {/* Info */}
      <div className="flex gap-3 mt-3">
        <Link
          to={`/channel/${video.uploader?.username}`}
          className="flex-shrink-0 hover:scale-105 transition-transform duration-200"
        >
          <Avatar src={video.uploader?.avatar} name={video.uploader?.channelName} size="medium" />
        </Link>

        <div className="flex-1 min-w-0">
          <Link to={`/watch/${video._id}`}>
            <h3 className="font-medium text-sm line-clamp-2
                         group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors duration-200
                         leading-snug">
              {video.title}
            </h3>
          </Link>

          <Link
            to={`/channel/${video.uploader?.username}`}
            className="block text-sm text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors mt-1"
          >
            {video.uploader?.channelName}
          </Link>

          <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-0.5">
            <span>{formatViews(video.views)} views</span>
            <span className="w-1 h-1 bg-gray-400 dark:bg-gray-600 rounded-full"></span>
            <span>{formatDate(video.createdAt)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoCard;
