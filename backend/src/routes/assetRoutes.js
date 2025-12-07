const express = require('express');
const { upload, uploadAsset } = require('../controllers/assetController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// POST /api/assets/upload - Upload new assets
router.post('/upload', authMiddleware, upload.array('files', 10), uploadAsset);

module.exports = router;