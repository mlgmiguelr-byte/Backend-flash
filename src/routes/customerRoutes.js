import { allow } from '../auth.js';
import { Router } from 'express';
import { listCustomers, createCustomer, deleteCustomer } from '../controllers/customerController.js';
const router = Router();
router.get('/', allow('ADMIN','ATENDENTE'), listCustomers);
router.post('/', allow('ADMIN','ATENDENTE'), createCustomer);
router.delete('/:id', allow('ADMIN'), deleteCustomer);
export default router;
