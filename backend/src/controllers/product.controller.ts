import { Request, Response } from 'express';
import pool from '../config/database';
import { v4 as uuidv4 } from 'uuid';

// Helper function to log transactions
const logTransaction = async (
    connection: any, // Pass the connection or pool
    productId: string, 
    productName: string, 
    type: 'add' | 'withdraw' | 'delete', 
    quantity: number, 
    reason?: string, 
    department?: string
) => {
    const transactionId = uuidv4();
    const query = 'INSERT INTO transactions (id, productId, productName, type, quantity, reason, department, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?, NOW())';
    await connection.query(query, [transactionId, productId, productName, type, quantity, reason || null, department || null]);
};

export const getProducts = async (req: Request, res: Response) => {
    try {
        const [rows] = await pool.query('SELECT * FROM products ORDER BY name ASC');
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error fetching products' });
    }
};

export const getTransactions = async (req: Request, res: Response) => {
    try {
        const [rows] = await pool.query('SELECT * FROM transactions ORDER BY timestamp DESC');
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error fetching transactions' });
    }
};

export const addProduct = async (req: Request, res: Response) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        const { name, barcode, quantity, category, imageUrl } = req.body;
        const newProduct = { id: uuidv4(), name, barcode, quantity: Number(quantity), category, imageUrl };

        await connection.query('INSERT INTO products SET ?', newProduct);
        await logTransaction(connection, newProduct.id, newProduct.name, 'add', newProduct.quantity);

        await connection.commit();
        res.status(201).json(newProduct);
    } catch (error) {
        await connection.rollback();
        console.error(error);
        res.status(500).json({ message: 'Error adding product' });
    } finally {
        connection.release();
    }
};

export const updateStock = async (req: Request, res: Response) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        const { id } = req.params;
        const { change, reason, department } = req.body; // change can be positive (add) or negative (withdraw)

        const [products]: any = await connection.query('SELECT * FROM products WHERE id = ? FOR UPDATE', [id]);
        if (products.length === 0) {
            return res.status(404).json({ message: 'Product not found' });
        }
        const product = products[0];
        const newQuantity = product.quantity + change;

        if (newQuantity < 0) {
            return res.status(400).json({ message: 'Insufficient stock' });
        }

        await connection.query('UPDATE products SET quantity = ? WHERE id = ?', [newQuantity, id]);

        const type = change > 0 ? 'add' : 'withdraw';
        await logTransaction(connection, product.id, product.name, type, Math.abs(change), reason, department);
        
        await connection.commit();
        res.json({ ...product, quantity: newQuantity });
    } catch (error) {
        await connection.rollback();
        console.error(error);
        res.status(500).json({ message: 'Error updating stock' });
    } finally {
        connection.release();
    }
};

export const deleteProduct = async (req: Request, res: Response) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        const { id } = req.params;
        const { reason } = req.body;

        const [products]: any = await connection.query('SELECT * FROM products WHERE id = ?', [id]);
        if (products.length === 0) {
            return res.status(404).json({ message: 'Product not found' });
        }
        const product = products[0];

        // We log the deletion first
        await logTransaction(connection, product.id, product.name, 'delete', product.quantity, reason);
        
        // Then delete the product
        await connection.query('DELETE FROM products WHERE id = ?', [id]);

        await connection.commit();
        res.status(204).send(); // No Content
    } catch (error) {
        await connection.rollback();
        console.error(error);
        res.status(500).json({ message: 'Error deleting product' });
    } finally {
        connection.release();
    }
};
