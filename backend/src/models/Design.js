const mongoose = require('mongoose');

const designSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    index: true
  },
  designData: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  thumbnail: {
    type: String,
    default: null
  },
  category: {
    type: String,
    enum: ['logo', 'banner', 'poster', 'flyer', 'business-card', 'other'],
    default: 'other'
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft'
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: [30, 'Tag cannot exceed 30 characters']
  }],
  dimensions: {
    width: {
      type: Number,
      default: 800
    },
    height: {
      type: Number,
      default: 600
    }
  },
  lastModified: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for efficient querying
designSchema.index({ userId: 1, createdAt: -1 });
designSchema.index({ userId: 1, status: 1 });
designSchema.index({ userId: 1, category: 1 });

// Update lastModified on save
designSchema.pre('save', function(next) {
  if (this.isModified() && !this.isNew) {
    this.lastModified = new Date();
  }
  next();
});

// Virtual for design URL (if needed)
designSchema.virtual('url').get(function() {
  return `/designs/${this._id}`;
});

// Transform output
designSchema.methods.toJSON = function() {
  const designObject = this.toObject();
  return designObject;
};

module.exports = mongoose.model('Design', designSchema);