import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiBell, FiCheck, FiTrash2, FiVideo, FiMessageSquare, FiUserPlus } from 'react-icons/fi';
import { notificationAPI } from '../services/api';
import { formatDate } from '../utils/helpers';
import Avatar from '../components/common/Avatar';
import Button from '../components/common/Button';
import Loader from '../components/common/Loader';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await notificationAPI.getNotifications();
      setNotifications(response.data.notifications || []);
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await notificationAPI.markAsRead(id);
      setNotifications(notifications.map(n =>
        n._id === id ? { ...n, isRead: true } : n
      ));
    } catch (error) {
      toast.error('Failed to mark as read');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationAPI.markAllAsRead();
      setNotifications(notifications.map(n => ({ ...n, isRead: true })));
      toast.success('All notifications marked as read');
    } catch (error) {
      toast.error('Failed to mark all as read');
    }
  };

  const handleDelete = async (id) => {
    try {
      await notificationAPI.delete(id);
      setNotifications(notifications.filter(n => n._id !== id));
      toast.success('Notification deleted');
    } catch (error) {
      toast.error('Failed to delete notification');
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'new_video':
        return <FiVideo className="text-primary-500" />;
      case 'comment':
        return <FiMessageSquare className="text-blue-500" />;
      case 'subscriber':
        return <FiUserPlus className="text-green-500" />;
      default:
        return <FiBell className="text-gray-500" />;
    }
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Notifications</h1>
        {notifications.length > 0 && notifications.some(n => !n.isRead) && (
          <Button variant="secondary" onClick={handleMarkAllAsRead}>
            <FiCheck size={16} />
            Mark all as read
          </Button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="text-center py-12 bg-gray-100 dark:bg-dark-200 rounded-xl border border-gray-200 dark:border-transparent">
          <FiBell size={48} className="mx-auto mb-4 text-gray-400 dark:text-gray-600" />
          <p className="text-gray-600 dark:text-gray-400">No notifications yet</p>
          <p className="text-sm text-gray-500 mt-2">
            You'll see notifications here when someone interacts with your content
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((notification) => (
            <div
              key={notification._id}
              className={`flex items-start gap-4 p-4 rounded-xl transition-colors ${
                notification.isRead
                  ? 'bg-gray-100 dark:bg-dark-200'
                  : 'bg-white dark:bg-dark-100 border-l-4 border-primary-500 shadow-sm'
              }`}
            >
              <div className="p-2 bg-gray-200 dark:bg-dark-300 rounded-full">
                {getNotificationIcon(notification.type)}
              </div>

              <div className="flex-1 min-w-0">
                <p className={notification.isRead ? 'text-gray-600 dark:text-gray-300' : 'text-gray-900 dark:text-white'}>
                  {notification.message}
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  {formatDate(notification.createdAt)}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {!notification.isRead && (
                  <button
                    onClick={() => handleMarkAsRead(notification._id)}
                    className="p-2 hover:bg-gray-200 dark:hover:bg-dark-200 rounded-lg transition-colors"
                    title="Mark as read"
                  >
                    <FiCheck size={16} />
                  </button>
                )}
                <button
                  onClick={() => handleDelete(notification._id)}
                  className="p-2 hover:bg-red-100 dark:hover:bg-dark-200 rounded-lg transition-colors text-red-500"
                  title="Delete"
                >
                  <FiTrash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Notifications;
