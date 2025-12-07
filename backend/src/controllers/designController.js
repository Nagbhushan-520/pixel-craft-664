const Design = require('../models/Design');
const mongoose = require('mongoose');

const getAllDesigns = async (req, res) => {
  try {
    // Get user ID from authenticated user (assuming middleware sets req.user)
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

    // Extract query parameters for filtering and pagination
    const {
      page = 1,
      limit = 10,
      status,
      category,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter object
    const filter = { userId: new mongoose.Types.ObjectId(userId) };
    
    if (status) {
      filter.status = status;
    }
    
    if (category) {
      filter.category = category;
    }
    
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    // Calculate pagination
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit))); // Max 50 items per page
    const skip = (pageNum - 1) * limitNum;

    // Execute query with pagination
    const [designs, totalCount] = await Promise.all([
      Design.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limitNum)
        .select('-designData') // Exclude large designData field for list view
        .lean(),
      Design.countDocuments(filter)
    ]);

    // Calculate pagination metadata
    const totalPages = Math.ceil(totalCount / limitNum);
    const hasNext = pageNum < totalPages;
    const hasPrev = pageNum > 1;

    // Return success response
    res.status(200).json({
      success: true,
      message: 'Designs retrieved successfully',
      data: {
        designs,
        pagination: {
          currentPage: pageNum,
          totalPages,
          totalCount,
          limit: limitNum,
          hasNext,
          hasPrev
        }
      }
    });

  } catch (error) {
    console.error('Get designs error:', error);

    // Handle specific errors
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid query parameters'
      });
    }

    // Handle other errors
    res.status(500).json({
      success: false,
      message: 'Internal server error occurred while fetching designs'
    });
  }
};

const createDesign = async (req, res) => {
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

    // Extract design data from request body
    const {
      title,
      description,
      designData,
      thumbnail,
      category,
      status,
      isPublic,
      tags,
      dimensions
    } = req.body;

    // Validate required fields
    if (!title) {
      return res.status(400).json({
        success: false,
        message: 'Title is required'
      });
    }

    // Validate category if provided
    const validCategories = ['logo', 'banner', 'poster', 'flyer', 'business-card', 'other'];
    if (category && !validCategories.includes(category)) {
      return res.status(400).json({
        success: false,
        message: `Invalid category. Must be one of: ${validCategories.join(', ')}`
      });
    }

    // Validate status if provided
    const validStatuses = ['draft', 'published', 'archived'];
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
      });
    }

    // Validate dimensions if provided
    if (dimensions) {
      if (dimensions.width && (typeof dimensions.width !== 'number' || dimensions.width <= 0)) {
        return res.status(400).json({
          success: false,
          message: 'Width must be a positive number'
        });
      }
      if (dimensions.height && (typeof dimensions.height !== 'number' || dimensions.height <= 0)) {
        return res.status(400).json({
          success: false,
          message: 'Height must be a positive number'
        });
      }
    }

    // Create new design object
    const newDesign = new Design({
      title: title.trim(),
      description: description?.trim() || '',
      userId: new mongoose.Types.ObjectId(userId),
      designData: designData || {},
      thumbnail: thumbnail || null,
      category: category || 'other',
      status: status || 'draft',
      isPublic: isPublic || false,
      tags: tags || [],
      dimensions: dimensions || { width: 800, height: 600 }
    });

    // Save design to database
    const savedDesign = await newDesign.save();

    // Return success response
    res.status(201).json({
      success: true,
      message: 'Design created successfully',
      data: {
        design: savedDesign
      }
    });

  } catch (error) {
    console.error('Create design error:', error);

    // Handle validation errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validationErrors
      });
    }

    // Handle cast errors
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid data format'
      });
    }

    // Handle other errors
    res.status(500).json({
      success: false,
      message: 'Internal server error occurred while creating design'
    });
  }
};

module.exports = {
  getAllDesigns,
  createDesign
};