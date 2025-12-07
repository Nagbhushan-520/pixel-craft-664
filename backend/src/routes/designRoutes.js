const express = require('express');
const { getAllDesigns, createDesign } = require('../controllers/designController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// GET /api/designs - Get all designs for authenticated user
router.get('/', authMiddleware, getAllDesigns);

// POST /api/designs - Create a new design
router.post('/', authMiddleware, createDesign);

module.exports = router;