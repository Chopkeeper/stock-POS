import { Router } from 'express';
import { getProducts, getTransactions, addProduct, updateStock, deleteProduct } from '../controllers/product.controller';

const router = Router();

// Product routes
router.get('/products', getProducts);
router.post('/products', addProduct);
router.patch('/products/:id/stock', updateStock);
router.post('/products/:id/delete', deleteProduct);

// Transaction routes
router.get('/transactions', getTransactions);


export default router;
