const express = require('express');
const router = express.Router();
const { chat } = require('../controllers/aiController');

// AI chat is public (can be used without login too)
router.post('/chat', chat);

module.exports = router;
