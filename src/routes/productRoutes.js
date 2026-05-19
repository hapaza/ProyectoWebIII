import express from 'express';
import { getProducts, getProductById, getPopularProducts, getNovelties, getCategories, rateProduct } from '../controllers/productController.js';
import { verifyToken, verifyWritePermission } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getProducts);
router.get('/popular', getPopularProducts);
router.get('/novelties', getNovelties);
router.get('/categories', getCategories);
router.get('/:id', getProductById);
router.post('/:id/rate', verifyToken, verifyWritePermission, rateProduct);

export default router;