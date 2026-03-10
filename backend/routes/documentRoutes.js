const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/rbac');
const upload = require('../middleware/upload');
const {
  uploadDocument,
  getDocuments,
  getDocumentById,
  updateDocument,
  deleteDocument,
  downloadDocument,
} = require('../controllers/documentController');

router.use(authenticate);

router.post('/upload', authorize('admin', 'manager', 'contributor'), upload.single('file'), uploadDocument);
router.get('/', getDocuments);
router.get('/:id', getDocumentById);
router.put('/:id', authorize('admin', 'manager', 'contributor'), updateDocument);
router.delete('/:id', authorize('admin', 'manager', 'contributor'), deleteDocument);
router.get('/:id/download', downloadDocument);

module.exports = router;
