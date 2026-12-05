import { Router } from 'express';
import { createOrder, getOrders, updateOrderStatus, deleteAllOrders, deleteOrder } from '../controllers/orderController.js';
const router = Router();
router.get('/', getOrders);
router.post('/', createOrder);
router.patch('/:id', updateOrderStatus);
router.delete('/:id', deleteOrder);
router.delete('/', deleteAllOrders);
export default router;
