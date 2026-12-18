const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure multer storage
const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'crop-' + uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// Public Routes
router.get('/', productController.getProducts);
router.get('/categories', productController.getCategories);
router.get('/:id', productController.getProductById);

// Farmer Protected Routes
router.post('/', authMiddleware, requireRole('farmer', 'admin'), productController.createProduct);
router.put('/:id', authMiddleware, requireRole('farmer', 'admin'), productController.updateProduct);
router.delete('/:id', authMiddleware, requireRole('farmer', 'admin'), productController.deleteProduct);

// Upload crop image endpoint
router.post('/upload-image', authMiddleware, requireRole('farmer', 'admin'), upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No file uploaded.' });
  }
  const fileUrl = `/uploads/${req.file.filename}`;
  return res.json({
    success: true,
    imageUrl: fileUrl,
    message: 'Crop image uploaded successfully.'
  });
});

module.exports = router;
