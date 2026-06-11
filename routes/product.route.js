const express = require('express');
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/product.controller');
const { verifyToken, checkRole } = require('../middlewares/auth');
const upload = require('../middlewares/upload');

const router = express.Router();

router.get('/', verifyToken, getProducts);
router.get('/:id', verifyToken, getProductById);
router.post('/', verifyToken, checkRole(['admin']), upload.single('photo'), createProduct);
router.put('/:id', verifyToken, checkRole(['admin']), upload.single('photo'), updateProduct);
router.delete('/:id', verifyToken, checkRole(['admin']), deleteProduct);

module.exports = router;