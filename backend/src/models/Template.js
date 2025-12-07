const mongoose = require('mongoose');

const templateSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Template name is required'],
    trim: true,
    maxlength: [100, 'Template name cannot exceed 100 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['logo', 'banner', 'poster', 'flyer', 'business-card', 'social-media', 'presentation', 'other'],
    default: 'other'
  },
  subcategory: {
    type: String,
    trim: true,
    maxlength: [50, 'Subcategory cannot exceed 50 characters']
  },
  thumbnail: {
    type: String,
    required: [true, 'Thumbnail URL is required']
  },
  previewImage: {
    type: String,
    required: [true, 'Preview image URL is required']
  },
  templateData: {
    type: mongoose.Schema.Types.Mixed,
    required: [true, 'Template data is required']
  },
  dimensions: {
    width: {
      type: Number,
      required: [true, 'Width is required'],
      min: [1, 'Width must be positive']
    },
    height: {
      type: Number,
      required: [true, 'Height is required'],
      min: [1, 'Height must be positive']
    },
    unit: {
      type: String,
      enum: ['px', 'mm', 'cm', 'in'],
      default: 'px'
    }
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: [30, 'Tag cannot exceed 30 characters']
  }],
  isPremium: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  popularity: {
    type: Number,
    default: 0,
    min: 0
  },
  usageCount: {
    type: Number,
    default: 0,
    min: 0
  },
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner'
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  colors: [{
    type: String,
    match: [/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, 'Invalid color format']
  }],
  fonts: [{
    type: String,
    trim: true
  }]
}, {
  timestamps: true
});

// Indexes for efficient querying
templateSchema.index({ category: 1, isActive: 1 });
templateSchema.index({ tags: 1 });
templateSchema.index({ isPremium: 1 });
templateSchema.index({ popularity: -1 });
templateSchema.index({ createdAt: -1 });
templateSchema.index({ name: 'text', description: 'text', tags: 'text' });

// Virtual for template URL
templateSchema.virtual('url').get(function() {
  return `/templates/${this._id}`;
});

// Method to increment usage count
templateSchema.methods.incrementUsage = async function() {
  this.usageCount += 1;
  this.popularity = this.usageCount; // Simple popularity calculation
  return this.save();
};

// Transform output
templateSchema.methods.toJSON = function() {
  const templateObject = this.toObject();
  // Optionally exclude templateData for list views to reduce payload size
  return templateObject;
};

// Static method to get popular templates
templateSchema.statics.getPopular = function(limit = 10) {
  return this.find({ isActive: true })
    .sort({ popularity: -1, createdAt: -1 })
    .limit(limit)
    .select('-templateData');
};

// Static method to get templates by category
templateSchema.statics.getByCategory = function(category, options = {}) {
  const { limit = 20, skip = 0, includePremium = true } = options;
  const filter = { category, isActive: true };
  
  if (!includePremium) {
    filter.isPremium = false;
  }
  
  return this.find(filter)
    .sort({ popularity: -1, createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .select('-templateData');
};

module.exports = mongoose.model('Template', templateSchema);