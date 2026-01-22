// Format view count
export const formatViews = (views) => {
  if (views >= 1000000) {
    return `${(views / 1000000).toFixed(1)}M`;
  }
  if (views >= 1000) {
    return `${(views / 1000).toFixed(1)}K`;
  }
  return views.toString();
};

// Format duration (seconds to MM:SS or HH:MM:SS)
export const formatDuration = (seconds) => {
  if (!seconds) return '0:00';

  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  if (hrs > 0) {
    return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

// Format date (relative time)
export const formatDate = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  const diffWeeks = Math.floor(diffDays / 7);
  const diffMonths = Math.floor(diffDays / 30);
  const diffYears = Math.floor(diffDays / 365);

  if (diffSecs < 60) return 'Just now';
  if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  if (diffWeeks < 4) return `${diffWeeks} week${diffWeeks > 1 ? 's' : ''} ago`;
  if (diffMonths < 12) return `${diffMonths} month${diffMonths > 1 ? 's' : ''} ago`;
  return `${diffYears} year${diffYears > 1 ? 's' : ''} ago`;
};

// Format subscriber count
export const formatSubscribers = (count) => {
  if (count >= 1000000) {
    return `${(count / 1000000).toFixed(2)}M subscribers`;
  }
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}K subscribers`;
  }
  return `${count} subscriber${count !== 1 ? 's' : ''}`;
};

// Truncate text
export const truncateText = (text, maxLength) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

// Get initials from name
export const getInitials = (name) => {
  if (!name) return '?';
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .substring(0, 2);
};

// Islamic Categories list
export const CATEGORIES = [
  'Quran Recitation',
  'Islamic Lectures',
  'Nasheeds',
  'Islamic History',
  'Hadith & Sunnah',
  'Fiqh & Rulings',
  'Dawah',
  'Family & Parenting',
  'Youth & Education',
  'Ramadan & Eid',
  'Hajj & Umrah',
  'Islamic Reminders',
  'Converts & New Muslims',
  'Other'
];

// Report reasons
export const REPORT_REASONS = [
  { value: 'immodest_content', label: 'Immodest Content' },
  { value: 'inappropriate_language', label: 'Inappropriate Language' },
  { value: 'violence', label: 'Violence' },
  { value: 'spam', label: 'Spam or Misleading' },
  { value: 'misleading', label: 'Misleading Information' },
  { value: 'copyright', label: 'Copyright Violation' },
  { value: 'other', label: 'Other' }
];
