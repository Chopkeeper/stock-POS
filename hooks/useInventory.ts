import { useState, useCallback, useEffect } from 'react';
import type { Product, NewProductData, Transaction, DepartmentName, TransactionType } from '../types';
import { v4 as uuidv4 } from 'uuid';

const getInitialState = <T,>(key: string, defaultValue: T): T => {
    try {
        const storedValue = localStorage.getItem(key);
        if (storedValue) {
            return JSON.parse(storedValue);
        }
    } catch (error) {
        console.error(`Error reading from localStorage for key "${key}":`, error);
    }
    return defaultValue;
};

const defaultProducts: Product[] = [
    { id: '1', name: 'กระดาษ A4 Double A', barcode: '8851959130002', quantity: 150, category: 'อุปกรณ์สิ้นเปลือง', imageUrl: 'https://picsum.photos/seed/paper/400/400' },
    { id: '2', name: 'เมาส์ Logitech M185', barcode: '097855088362', quantity: 80, category: 'วัสดุคอมพิวเตอร์', imageUrl: 'https://picsum.photos/seed/mouse/400/400' },
    { id: '3', name: 'คีย์บอร์ด Dell KB216', barcode: '5397063760334', quantity: 120, category: 'วัสดุคอมพิวเตอร์', imageUrl: 'https://picsum.photos/seed/keyboard/400/400' },
];

export const useInventory = () => {
  const [products, setProducts] = useState<Product[]>(() => getInitialState('inventory_products', defaultProducts));
  const [transactions, setTransactions] = useState<Transaction[]>(() => getInitialState('inventory_transactions', []));

  useEffect(() => {
    try {
      localStorage.setItem('inventory_products', JSON.stringify(products));
    } catch (error) {
      console.error('Failed to save products to localStorage:', error);
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem('inventory_transactions', JSON.stringify(transactions));
    } catch (error) {
      console.error('Failed to save transactions to localStorage:', error);
    }
  }, [transactions]);
  
  const logTransaction = useCallback((
    productId: string, 
    productName: string, 
    type: TransactionType, 
    quantity: number, 
    reason?: string, 
    department?: DepartmentName
  ) => {
    const newTransaction: Transaction = {
      id: uuidv4(),
      productId,
      productName,
      type,
      quantity,
      reason,
      department,
      timestamp: new Date().toISOString(),
    };
    setTransactions(prev => [newTransaction, ...prev]);
  }, []);

  const findProductByBarcode = useCallback((barcode: string): Product | undefined => {
    return products.find(p => p.barcode === barcode);
  }, [products]);
  
  const getProductById = useCallback((id: string): Product | undefined => {
    return products.find(p => p.id === id);
  }, [products]);

  const updateStock = useCallback((productId: string, change: number, reason?: string, department?: DepartmentName) => {
    setProducts(prevProducts => {
        const productIndex = prevProducts.findIndex(p => p.id === productId);
        if (productIndex === -1) return prevProducts;

        const product = prevProducts[productIndex];
        const newQuantity = product.quantity + change;
        if (newQuantity < 0) {
            alert('Insufficient stock!');
            return prevProducts;
        }

        const updatedProduct = { ...product, quantity: newQuantity };
        const newProducts = [...prevProducts];
        newProducts[productIndex] = updatedProduct;

        const type = change > 0 ? 'add' : 'withdraw';
        logTransaction(productId, product.name, type, Math.abs(change), reason, department);

        return newProducts;
    });
  }, [logTransaction]);

  const addProduct = useCallback((newProductData: NewProductData) => {
    const newProduct: Product = {
      id: uuidv4(),
      ...newProductData,
      quantity: Number(newProductData.quantity) || 0,
      imageUrl: newProductData.imageUrl || `https://picsum.photos/seed/${encodeURIComponent(newProductData.name)}/400/400`,
    };
    setProducts(prev => [newProduct, ...prev]);
    logTransaction(newProduct.id, newProduct.name, 'add', newProduct.quantity);
  }, [logTransaction]);

  const deleteProduct = useCallback((productId: string, reason: string) => {
    const productToDelete = products.find(p => p.id === productId);
    if (productToDelete) {
        logTransaction(productId, productToDelete.name, 'delete', productToDelete.quantity, reason);
        setProducts(prev => prev.filter(p => p.id !== productId));
    }
  }, [products, logTransaction]);

  return { products, transactions, findProductByBarcode, updateStock, getProductById, addProduct, deleteProduct };
};