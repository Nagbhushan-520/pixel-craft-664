const express = require('express');
const { getSettings, updateSettings, resetSettings } = require('../controllers/settingsController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// GET /api/settings - Get user settings
router.get('/', authMiddleware, getSettings);

// PUT /api/settings - Update user settings
router.put('/', authMiddleware, updateSettings);

// POST /api/settings/reset - Reset settings to defaults
router.post('/reset', authMiddleware, resetSettings);

module.exports = router;