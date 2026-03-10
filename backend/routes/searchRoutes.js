const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth');
const { searchDocuments } = require('../controllers/searchController');

router.get('/', authenticate, searchDocuments);

module.exports = router;
