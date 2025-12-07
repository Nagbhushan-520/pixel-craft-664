const express = require('express');
const { 
  getAllTemplates, 
  getPopularTemplates, 
  getTemplatesByCategory 
} = require('../controllers/templateController');

const router = express.Router();

// GET /api/templates - Get all templates with filtering and pagination
router.get('/', getAllTemplates);

// GET /api/templates/popular - Get popular templates
router.get('/popular', getPopularTemplates);

// GET /api/templates/category/:category - Get templates by category
router.get('/category/:category', getTemplatesByCategory);

module.exports = router;