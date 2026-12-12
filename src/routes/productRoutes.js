import { allow } from '../auth.js';
import { Router } from 'express';
import { listProducts, createProduct, updateProduct, deleteProduct } from '../controllers/productController.js';
const router = Router();
router.get('/', allow('ADMIN','ATENDENTE'), listProducts);
router.post('/', allow('ADMIN'), createProduct);
router.patch('/:id', allow('ADMIN'), updateProduct);
router.delete('/:id', allow('ADMIN'), deleteProduct);
export default router;
