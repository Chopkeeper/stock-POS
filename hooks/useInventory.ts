import { useState, useCallback } from 'react';
import type { Product, DepartmentName, Transaction } from '../types';

const initialProducts: Product[] = [
  { id: '1', name: 'กระดาษ A4 Double A', barcode: '8851959130002', quantity: 150, imageUrl: 'https://picsum.photos/seed/paper/400/400', category: 'อุปกรณ์สิ้นเปลือง' },
  { id: '2', name: 'เมาส์ Logitech M185', barcode: '097855088362', quantity: 80, imageUrl: 'https://picsum.photos/seed/mouse/400/400', category: 'วัสดุคอมพิวเตอร์' },
  { id: '3', name: 'คีย์บอร์ด Dell KB216', barcode: '5397063760334', quantity: 120, imageUrl: 'https://picsum.photos/seed/keyboard/400/400', category: 'วัสดุคอมพิวเตอร์' },
  { id: '4', name: 'เครื่องปริ้นเตอร์ HP Ink Tank 315', barcode: '190781845814', quantity: 15, imageUrl: 'https://picsum.photos/seed/printer/400/400', category: 'ปริ้นเตอร์' },
  { id: '5', name: 'หมึกพิมพ์ HP 682 Black', barcode: '194850811903', quantity: 60, imageUrl: 'https://picsum.photos/seed/ink/400/400', category: 'อุปกรณ์สิ้นเปลือง' },
  { id: '6', name: 'สาย HDMI 2m', barcode: '8850026000257', quantity: 200, imageUrl: 'https://picsum.photos/seed/hdmi/400/400', category: 'วัสดุคอมพิวเตอร์' },
];

export const useInventory = () => {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const findProductByBarcode = useCallback((barcode: string): Product | undefined => {
    return products.find(p => p.barcode === barcode);
  }, [products]);
  
  const getProductById = useCallback((id: string): Product | undefined => {
    return products.find(p => p.id === id);
  }, [products]);

  const logTransaction = useCallback((product: Product, type: 'add' | 'withdraw' | 'delete', quantity: number, reason?: string, department?: DepartmentName) => {
    const newTransaction: Transaction = {
        id: String(Date.now() + Math.random()),
        productId: product.id,
        productName: product.name,
        type,
        quantity,
        reason,
        department,
        timestamp: new Date().toISOString(),
    };
    setTransactions(prev => [...prev, newTransaction]);
    console.log(`Transaction Logged:`, newTransaction);
  }, []);


  const updateStock = useCallback((productId: string, change: number, reason?: string, department?: DepartmentName) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const type = change > 0 ? 'add' : 'withdraw';
    const quantity = Math.abs(change);

    logTransaction(product, type, quantity, reason, department);

    setProducts(prevProducts =>
      prevProducts.map(p =>
        p.id === productId ? { ...p, quantity: Math.max(0, p.quantity + change) } : p
      )
    );
  }, [products, logTransaction]);

  const addProduct = useCallback((newProductData: Omit<Product, 'id'>) => {
      const newProduct: Product = {
          id: String(Date.now() + Math.random()),
          ...newProductData,
      };
      setProducts(prevProducts => [...prevProducts, newProduct]);
      logTransaction(newProduct, 'add', newProduct.quantity);
      console.log('เพิ่มสินค้าใหม่:', newProduct);
  }, [logTransaction]);

  const deleteProduct = useCallback((productId: string, reason: string) => {
    const productToDelete = products.find(p => p.id === productId);
    if (!productToDelete) return;

    logTransaction(productToDelete, 'delete', productToDelete.quantity, reason);
    setProducts(prevProducts => prevProducts.filter(p => p.id !== productId));
    console.log(`ลบสินค้า: ${productToDelete.name} ด้วยเหตุผล: ${reason}`);
  }, [products, logTransaction]);

  return { products, transactions, findProductByBarcode, updateStock, getProductById, addProduct, deleteProduct };
};