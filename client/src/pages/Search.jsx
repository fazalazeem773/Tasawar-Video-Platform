import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { videoAPI } from '../services/api';
import { CATEGORIES } from '../utils/helpers';
import VideoGrid from '../components/video/VideoGrid';
import Loader from '../components/common/Loader';

const Search = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: '',
    sort: 'relevance'
  });

  useEffect(() => {
    if (query) {
      fetchResults();
    }
  }, [query, filters]);

  const fetchResults = async () => {
    setLoading(true);
    try {
      const response = await videoAPI.getVideos({
        search: query,
        category: filters.category || undefined,
        sort: filters.sort
      });
      setVideos(response.data.videos);
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <h1 className="text-xl">
          Search results for: <span className="font-semibold">"{query}"</span>
        </h1>

        <div className="flex gap-4">
          <select
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            className="px-4 py-2 bg-dark-100 rounded-lg border border-gray-700 focus:outline-none focus:border-primary-500"
          >
            <option value="">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          <select
            value={filters.sort}
            onChange={(e) => setFilters({ ...filters, sort: e.target.value })}
            className="px-4 py-2 bg-dark-100 rounded-lg border border-gray-700 focus:outline-none focus:border-primary-500"
          >
            <option value="relevance">Relevance</option>
            <option value="views">Most viewed</option>
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
          </select>
        </div>
      </div>

      {loading ? (
        <Loader />
      ) : videos.length > 0 ? (
        <VideoGrid videos={videos} layout="horizontal" />
      ) : (
        <div className="text-center py-12 text-gray-400">
          <p className="text-lg">No results found for "{query}"</p>
          <p className="mt-2">Try different keywords or check your spelling</p>
        </div>
      )}
    </div>
  );
};

export default Search;
