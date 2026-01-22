const mongoose = require('mongoose');

const videoSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    default: '',
    maxlength: 5000
  },
  uploader: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  videoUrl: {
    type: String,
    required: true
  },
  thumbnailUrl: {
    type: String,
    default: ''
  },
  duration: {
    type: Number,
    default: 0
  },
  qualities: [{
    quality: String,
    url: String
  }],
  tags: [{
    type: String,
    trim: true
  }],
  category: {
    type: String,
    enum: [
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
    ],
    default: 'Other'
  },
  views: {
    type: Number,
    default: 0
  },
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  dislikes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  status: {
    type: String,
    enum: ['processing', 'pending', 'approved', 'rejected'],
    default: 'processing'
  },
  moderationNotes: {
    type: String,
    default: ''
  },
  moderationFlags: [{
    type: {
      type: String,
      enum: ['modesty', 'content', 'audio', 'other']
    },
    confidence: Number,
    description: String
  }],
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  reviewedAt: {
    type: Date
  },
  isPublic: {
    type: Boolean,
    default: true
  },
  allowComments: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for search
videoSchema.index({ title: 'text', description: 'text', tags: 'text' });

// Index for queries
videoSchema.index({ uploader: 1, createdAt: -1 });
videoSchema.index({ status: 1, createdAt: -1 });
videoSchema.index({ category: 1, createdAt: -1 });

// Virtual for like count
videoSchema.virtual('likeCount').get(function() {
  return this.likes.length;
});

videoSchema.virtual('dislikeCount').get(function() {
  return this.dislikes.length;
});

videoSchema.set('toJSON', { virtuals: true });
videoSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Video', videoSchema);
