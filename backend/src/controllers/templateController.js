const Template = require('../models/Template');
const mongoose = require('mongoose');

const getAllTemplates = async (req, res) => {
  try {
    // Extract query parameters for filtering and pagination
    const {
      page = 1,
      limit = 20,
      category,
      subcategory,
      isPremium,
      search,
      tags,
      sortBy = 'popularity',
      sortOrder = 'desc',
      includePremium = 'true'
    } = req.query;

    // Build filter object
    const filter = { isActive: true };
    
    if (category) {
      filter.category = category;
    }
    
    if (subcategory) {
      filter.subcategory = subcategory;
    }
    
    if (isPremium !== undefined) {
      filter.isPremium = isPremium === 'true';
    } else if (includePremium === 'false') {
      filter.isPremium = false;
    }
    
    if (search) {
      filter.$text = { $search: search };
    }
    
    if (tags) {
      const tagArray = tags.split(',').map(tag => tag.trim());
      filter.tags = { $in: tagArray };
    }

    // Build sort object
    const sort = {};
    if (search) {
      sort.score = { $meta: 'textScore' };
    }
    
    const validSortFields = ['popularity', 'createdAt', 'name', 'usageCount'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'popularity';
    sort[sortField] = sortOrder === 'asc' ? 1 : -1;

    // Calculate pagination
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit))); // Max 50 items per page
    const skip = (pageNum - 1) * limitNum;

    // Execute query with pagination
    const [templates, totalCount] = await Promise.all([
      Template.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limitNum)
        .select('-templateData') // Exclude large templateData field for list view
        .populate('createdBy', 'firstName lastName email')
        .lean(),
      Template.countDocuments(filter)
    ]);

    // Calculate pagination metadata
    const totalPages = Math.ceil(totalCount / limitNum);
    const hasNext = pageNum < totalPages;
    const hasPrev = pageNum > 1;

    // Get categories and stats for additional metadata
    const [categories, popularTags] = await Promise.all([
      Template.distinct('category', { isActive: true }),
      Template.aggregate([
        { $match: { isActive: true } },
        { $unwind: '$tags' },
        { $group: { _id: '$tags', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 20 }
      ])
    ]);

    // Return success response
    res.status(200).json({
      success: true,
      message: 'Templates retrieved successfully',
      data: {
        templates,
        pagination: {
          currentPage: pageNum,
          totalPages,
          totalCount,
          limit: limitNum,
          hasNext,
          hasPrev
        },
        metadata: {
          categories,
          popularTags: popularTags.map(tag => ({ name: tag._id, count: tag.count }))
        }
      }
    });

  } catch (error) {
    console.error('Get templates error:', error);

    // Handle specific errors
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid query parameters'
      });
    }

    // Handle text search errors
    if (error.code === 27) {
      return res.status(400).json({
        success: false,
        message: 'Invalid search query'
      });
    }

    // Handle other errors
    res.status(500).json({
      success: false,
      message: 'Internal server error occurred while fetching templates'
    });
  }
};

const getPopularTemplates = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const limitNum = Math.min(20, Math.max(1, parseInt(limit)));

    const popularTemplates = await Template.getPopular(limitNum);

    res.status(200).json({
      success: true,
      message: 'Popular templates retrieved successfully',
      data: {
        templates: popularTemplates
      }
    });

  } catch (error) {
    console.error('Get popular templates error:', error);
    
    res.status(500).json({
      success: false,
      message: 'Internal server error occurred while fetching popular templates'
    });
  }
};

const getTemplatesByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const { limit = 20, page = 1, includePremium = 'true' } = req.query;

    const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
    const pageNum = Math.max(1, parseInt(page));
    const skip = (pageNum - 1) * limitNum;

    const templates = await Template.getByCategory(category, {
      limit: limitNum,
      skip,
      includePremium: includePremium === 'true'
    });

    const totalCount = await Template.countDocuments({
      category,
      isActive: true,
      ...(includePremium === 'false' ? { isPremium: false } : {})
    });

    const totalPages = Math.ceil(totalCount / limitNum);

    res.status(200).json({
      success: true,
      message: `Templates for category '${category}' retrieved successfully`,
      data: {
        templates,
        pagination: {
          currentPage: pageNum,
          totalPages,
          totalCount,
          limit: limitNum,
          hasNext: pageNum < totalPages,
          hasPrev: pageNum > 1
        }
      }
    });

  } catch (error) {
    console.error('Get templates by category error:', error);
    
    res.status(500).json({
      success: false,
      message: 'Internal server error occurred while fetching templates by category'
    });
  }
};

module.exports = {
  getAllTemplates,
  getPopularTemplates,
  getTemplatesByCategory
};