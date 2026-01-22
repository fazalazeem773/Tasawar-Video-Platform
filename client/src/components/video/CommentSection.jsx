import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiThumbsUp, FiMessageSquare, FiMoreVertical } from 'react-icons/fi';
import { commentAPI } from '../../services/api';
import { formatDate } from '../../utils/helpers';
import Avatar from '../common/Avatar';
import Button from '../common/Button';
import Loader from '../common/Loader';

const CommentSection = ({ videoId }) => {
  const { user, isAuthenticated } = useSelector(state => state.auth);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState('');

  useEffect(() => {
    fetchComments();
  }, [videoId]);

  const fetchComments = async () => {
    try {
      const response = await commentAPI.getComments(videoId);
      setComments(response.data.comments);
    } catch (error) {
      console.error('Failed to fetch comments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setSubmitting(true);
    try {
      const response = await commentAPI.addComment(videoId, { text: newComment });
      setComments([response.data.comment, ...comments]);
      setNewComment('');
      toast.success('Comment added');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add comment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReply = async (commentId) => {
    if (!replyText.trim()) return;

    try {
      const response = await commentAPI.addComment(videoId, {
        text: replyText,
        parentComment: commentId
      });

      // Update comment's reply count
      setComments(comments.map(c =>
        c._id === commentId
          ? { ...c, replyCount: (c.replyCount || 0) + 1 }
          : c
      ));

      setReplyingTo(null);
      setReplyText('');
      toast.success('Reply added');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add reply');
    }
  };

  const handleLike = async (commentId) => {
    if (!isAuthenticated) {
      toast.info('Please sign in to like comments');
      return;
    }

    try {
      const response = await commentAPI.likeComment(commentId);
      setComments(comments.map(c =>
        c._id === commentId
          ? { ...c, likeCount: response.data.likes, userLiked: response.data.userLiked }
          : c
      ));
    } catch (error) {
      toast.error('Failed to like comment');
    }
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="mt-6">
      <h3 className="text-lg font-semibold mb-4">
        {comments.length} Comments
      </h3>

      {/* Add comment form */}
      {isAuthenticated ? (
        <form onSubmit={handleSubmit} className="flex gap-4 mb-6">
          <Avatar src={user?.avatar} name={user?.channelName} />
          <div className="flex-1">
            <input
              type="text"
              placeholder="Add a comment..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              className="w-full px-0 py-2 bg-transparent border-b border-gray-300 dark:border-gray-700 focus:outline-none focus:border-gray-900 dark:focus:border-white text-gray-900 dark:text-white"
            />
            <div className="flex justify-end gap-2 mt-2">
              <Button
                type="button"
                variant="ghost"
                size="small"
                onClick={() => setNewComment('')}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="small"
                disabled={!newComment.trim()}
                loading={submitting}
              >
                Comment
              </Button>
            </div>
          </div>
        </form>
      ) : (
        <p className="text-gray-400 mb-6">
          <Link to="/login" className="text-primary-500 hover:underline">Sign in</Link> to add a comment
        </p>
      )}

      {/* Comments list */}
      <div className="space-y-4">
        {comments.map((comment) => (
          <div key={comment._id} className="flex gap-4">
            <Link to={`/channel/${comment.user?.username}`}>
              <Avatar src={comment.user?.avatar} name={comment.user?.username} />
            </Link>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <Link
                  to={`/channel/${comment.user?.username}`}
                  className="font-medium hover:text-primary-500"
                >
                  @{comment.user?.username}
                </Link>
                <span className="text-sm text-gray-500">
                  {formatDate(comment.createdAt)}
                  {comment.isEdited && ' (edited)'}
                </span>
              </div>
              <p className="mt-1 whitespace-pre-wrap">{comment.text}</p>

              <div className="flex items-center gap-4 mt-2">
                <button
                  onClick={() => handleLike(comment._id)}
                  className={`flex items-center gap-1 text-sm ${comment.userLiked ? 'text-primary-500' : 'text-gray-400'} hover:text-white`}
                >
                  <FiThumbsUp size={16} />
                  {comment.likeCount > 0 && comment.likeCount}
                </button>

                {isAuthenticated && (
                  <button
                    onClick={() => setReplyingTo(replyingTo === comment._id ? null : comment._id)}
                    className="flex items-center gap-1 text-sm text-gray-400 hover:text-white"
                  >
                    <FiMessageSquare size={16} />
                    Reply
                  </button>
                )}

                {comment.replyCount > 0 && (
                  <span className="text-sm text-gray-500">
                    {comment.replyCount} replies
                  </span>
                )}
              </div>

              {/* Reply form */}
              {replyingTo === comment._id && (
                <div className="flex gap-3 mt-3">
                  <Avatar src={user?.avatar} name={user?.channelName} size="small" />
                  <div className="flex-1">
                    <input
                      type="text"
                      placeholder="Add a reply..."
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      className="w-full px-0 py-1 bg-transparent border-b border-gray-300 dark:border-gray-700 focus:outline-none focus:border-gray-900 dark:focus:border-white text-sm text-gray-900 dark:text-white"
                      autoFocus
                    />
                    <div className="flex justify-end gap-2 mt-2">
                      <Button
                        variant="ghost"
                        size="small"
                        onClick={() => {
                          setReplyingTo(null);
                          setReplyText('');
                        }}
                      >
                        Cancel
                      </Button>
                      <Button
                        size="small"
                        disabled={!replyText.trim()}
                        onClick={() => handleReply(comment._id)}
                      >
                        Reply
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {comments.length === 0 && (
        <p className="text-center text-gray-400 py-8">
          No comments yet. Be the first to comment!
        </p>
      )}
    </div>
  );
};

export default CommentSection;
