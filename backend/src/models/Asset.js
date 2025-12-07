const mongoose = require('mongoose');

const assetSchema = new mongoose.Schema({
  fileName: {
    type: String,
    required: [true, 'File name is required'],
    trim: true,
    maxlength: [255, 'File name cannot exceed 255 characters']
  },
  originalName: {
    type: String,
    required: [true, 'Original file name is required'],
    trim: true,
    maxlength: [255, 'Original file name cannot exceed 255 characters']
  },
  mimeType: {
    type: String,
    required: [true, 'MIME type is required'],
    enum: {
      values: [
        'image/jpeg',
        'image/jpg', 
        'image/png',
        'image/gif',
        'image/webp',
        'image/svg+xml',
        'application/pdf',
        'video/mp4',
        'video/webm',
        'audio/mpeg',
        'audio/wav',
        'font/woff',
        'font/woff2',
        'application/font-woff',
        'application/font-woff2'
      ],
      message: 'Invalid file type'
    }
  },
  size: {
    type: Number,
    required: [true, 'File size is required'],
    min: [1, 'File size must be greater than 0']
  },
  url: {
    type: String,
    required: [true, 'File URL is required']
  },
  thumbnailUrl: {
    type: String,
    default: null
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    index: true
  },
  category: {
    type: String,
    enum: ['image', 'video', 'audio', 'font', 'document', 'other'],
    required: [true, 'Category is required']
  },
  subcategory: {
    type: String,
    trim: true,
    maxlength: [50, 'Subcategory cannot exceed 50 characters']
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: [30, 'Tag cannot exceed 30 characters']
  }],
  metadata: {
    dimensions: {
      width: {
        type: Number,
        min: 0
      },
      height: {
        type: Number,
        min: 0
      }
    },
    duration: {
      type: Number,
      min: 0
    },
    colorProfile: {
      type: String
    },
    dpi: {
      type: Number,
      min: 0
    },
    compression: {
      type: String
    }
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['uploading', 'processing', 'ready', 'failed'],
    default: 'uploading'
  },
  storageProvider: {
    type: String,
    enum: ['local', 'aws-s3', 'cloudinary', 'google-cloud'],
    default: 'local'
  },
  storageKey: {
    type: String,
    required: [true, 'Storage key is required']
  },
  usageCount: {
    type: Number,
    default: 0,
    min: 0
  },
  lastUsed: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Indexes for efficient querying
assetSchema.index({ userId: 1, createdAt: -1 });
assetSchema.index({ userId: 1, category: 1 });
assetSchema.index({ userId: 1, mimeType: 1 });
assetSchema.index({ tags: 1 });
assetSchema.index({ status: 1 });

// Virtual for file extension
assetSchema.virtual('extension').get(function() {
  return this.fileName.split('.').pop();
});

// Virtual for human readable file size
assetSchema.virtual('humanReadableSize').get(function() {
  const bytes = this.size;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  if (bytes === 0) return '0 Bytes';
  const i = parseInt(Math.floor(Math.log(bytes) / Math.log(1024)));
  return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
});

// Method to increment usage count
assetSchema.methods.incrementUsage = async function() {
  this.usageCount += 1;
  this.lastUsed = new Date();
  return this.save();
};

// Method to determine category from mime type
assetSchema.statics.getCategoryFromMimeType = function(mimeType) {
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType.startsWith('video/')) return 'video';
  if (mimeType.startsWith('audio/')) return 'audio';
  if (mimeType.includes('font') || mimeType.startsWith('application/font')) return 'font';
  if (mimeType === 'application/pdf') return 'document';
  return 'other';
};

// Static method to get user's storage usage
assetSchema.statics.getUserStorageUsage = async function(userId) {
  const result = await this.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId) } },
    { $group: { _id: null, totalSize: { $sum: '$size' }, count: { $sum: 1 } } }
  ]);
  
  return result[0] || { totalSize: 0, count: 0 };
};

// Transform output
assetSchema.methods.toJSON = function() {
  const assetObject = this.toObject({ virtuals: true });
  return assetObject;
};

module.exports = mongoose.model('Asset', assetSchema);