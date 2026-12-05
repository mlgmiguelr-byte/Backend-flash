import { Router } from 'express';
import { listCustomers, createCustomer, deleteCustomer } from '../controllers/customerController.js';
const router = Router();
router.get('/', listCustomers);
router.post('/', createCustomer);
router.delete('/:id', deleteCustomer);
export default router;
