const Asset = require('../models/Asset');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const mongoose = require('mongoose');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/assets';
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Generate unique filename
    const uniqueId = uuidv4();
    const ext = path.extname(file.originalname);
    const fileName = `${uniqueId}${ext}`;
    cb(null, fileName);
  }
});

// File filter function
const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = [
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
  ];

  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`File type ${file.mimetype} is not allowed`), false);
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit
    files: 10 // Maximum 10 files
  },
  fileFilter: fileFilter
});

// Helper function to extract metadata from file
const extractMetadata = (file, filePath) => {
  const metadata = {};
  
  // For images, you would typically use a library like sharp or jimp
  // For now, we'll just add basic metadata
  if (file.mimetype.startsWith('image/')) {
    // Placeholder for image metadata extraction
    // In production, use libraries like sharp:
    // const image = await sharp(filePath).metadata();
    // metadata.dimensions = { width: image.width, height: image.height };
    metadata.dimensions = { width: null, height: null };
  }
  
  if (file.mimetype.startsWith('video/')) {
    // Placeholder for video metadata extraction
    // In production, use libraries like ffprobe:
    metadata.duration = null;
    metadata.dimensions = { width: null, height: null };
  }
  
  if (file.mimetype.startsWith('audio/')) {
    // Placeholder for audio metadata extraction
    metadata.duration = null;
  }
  
  return metadata;
};

const uploadAsset = async (req, res) => {
  try {
    // Get user ID from authenticated user
    const userId = req.user?.userId || req.userId;
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    // Validate userId format
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID format'
      });
    }

    // Check if files were uploaded
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No files were uploaded'
      });
    }

    // Check user's storage quota (placeholder logic)
    const userStorageUsage = await Asset.getUserStorageUsage(userId);
    const maxStorageLimit = 1024 * 1024 * 1024; // 1GB limit
    const totalNewFileSize = req.files.reduce((sum, file) => sum + file.size, 0);
    
    if (userStorageUsage.totalSize + totalNewFileSize > maxStorageLimit) {
      // Clean up uploaded files
      req.files.forEach(file => {
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
      });
      
      return res.status(413).json({
        success: false,
        message: 'Storage quota exceeded. Please delete some files or upgrade your plan.'
      });
    }

    const uploadedAssets = [];
    const errors = [];

    // Process each uploaded file
    for (const file of req.files) {
      try {
        // Determine category from MIME type
        const category = Asset.getCategoryFromMimeType(file.mimetype);
        
        // Extract metadata
        const metadata = extractMetadata(file, file.path);
        
        // Generate file URL (in production, this would be your CDN/storage URL)
        const baseUrl = process.env.BASE_URL || `http://localhost:${process.env.PORT || 3000}`;
        const fileUrl = `${baseUrl}/uploads/assets/${file.filename}`;
        
        // Create asset record
        const newAsset = new Asset({
          fileName: file.filename,
          originalName: file.originalname,
          mimeType: file.mimetype,
          size: file.size,
          url: fileUrl,
          userId: new mongoose.Types.ObjectId(userId),
          category: category,
          metadata: metadata,
          status: 'ready',
          storageProvider: 'local',
          storageKey: file.filename,
          tags: req.body.tags ? req.body.tags.split(',').map(tag => tag.trim()) : []
        });

        // Save asset to database
        const savedAsset = await newAsset.save();
        uploadedAssets.push(savedAsset);

      } catch (error) {
        console.error('Error processing file:', file.originalname, error);
        errors.push({
          fileName: file.originalname,
          error: error.message
        });
        
        // Clean up file if database save failed
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
      }
    }

    // Return response
    if (uploadedAssets.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No files were successfully uploaded',
        errors: errors
      });
    }

    const responseData = {
      success: true,
      message: `${uploadedAssets.length} file(s) uploaded successfully`,
      data: {
        assets: uploadedAssets,
        uploadedCount: uploadedAssets.length,
        totalSize: uploadedAssets.reduce((sum, asset) => sum + asset.size, 0)
      }
    };

    if (errors.length > 0) {
      responseData.warnings = {
        message: `${errors.length} file(s) failed to upload`,
        errors: errors
      };
    }

    res.status(201).json(responseData);

  } catch (error) {
    console.error('Upload asset error:', error);

    // Clean up any uploaded files in case of error
    if (req.files) {
      req.files.forEach(file => {
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
      });
    }

    // Handle specific errors
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({
        success: false,
        message: 'File size too large. Maximum size is 50MB per file.'
      });
    }

    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(413).json({
        success: false,
        message: 'Too many files. Maximum 10 files per upload.'
      });
    }

    if (error.message && error.message.includes('File type')) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    // Handle validation errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validationErrors
      });
    }

    // Handle other errors
    res.status(500).json({
      success: false,
      message: 'Internal server error occurred during file upload'
    });
  }
};

module.exports = {
  upload,
  uploadAsset
};