import React, { useState, useCallback } from 'react';
import { useInventory } from './hooks/useInventory';
import type { Product, NewProductData, DepartmentName } from './types';
import Header from './components/Header';
import ProductList from './components/ProductList';
import ProductDetailModal from './components/ProductDetailModal';
import AddProductModal from './components/AddProductModal';
import Scanner from './components/Scanner';
import Dashboard from './components/Dashboard';
import { ScanIcon, ListIcon, PlusIcon, DashboardIcon, CheckCircleIcon } from './components/Icon';

type View = 'list' | 'scanner' | 'dashboard';

const App: React.FC = () => {
  const { products, transactions, findProductByBarcode, updateStock, getProductById, addProduct, deleteProduct } = useInventory();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [view, setView] = useState<View>('list');
  const [scanError, setScanError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleProductSelect = useCallback((product: Product) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
    setView('list'); 
  }, []);

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setSelectedProduct(null);
  }, []);

  const handleStockUpdate = useCallback((productId: string, quantity: number, reason?: string, department?: DepartmentName) => {
    updateStock(productId, quantity, reason, department);
    const updatedProduct = getProductById(productId);
    if (updatedProduct) {
      setSelectedProduct(updatedProduct);
    }
  }, [updateStock, getProductById]);

  const handleAddProduct = useCallback((newProductData: NewProductData) => {
    const productName = newProductData.name;
    addProduct({
        ...newProductData,
        imageUrl: newProductData.imageUrl || `https://picsum.photos/seed/${encodeURIComponent(newProductData.name)}/400/400`
    });
    setIsAddModalOpen(false);
    setSuccessMessage(`เพิ่มสินค้า '${productName}' เรียบร้อยแล้ว! ตอนนี้คุณสามารถสแกนบาร์โค้ดเพื่อจัดการสต็อกได้`);
    setTimeout(() => setSuccessMessage(null), 5000);
  }, [addProduct]);

  const handleDeleteProduct = useCallback((productId: string, reason: string) => {
    const productToDelete = getProductById(productId);
    if (productToDelete) {
        deleteProduct(productId, reason);
        setSuccessMessage(`ลบสินค้า '${productToDelete.name}' เรียบร้อยแล้ว`);
        setTimeout(() => setSuccessMessage(null), 5000);
    }
    handleCloseModal();
  }, [deleteProduct, getProductById, handleCloseModal]);

  const handleScan = useCallback((barcode: string) => {
    const product = findProductByBarcode(barcode);
    if (product) {
      handleProductSelect(product);
      setScanError(null);
    } else {
      setScanError(`ไม่พบสินค้าสำหรับบาร์โค้ด: ${barcode}`);
      setTimeout(() => setScanError(null), 3000);
    }
  }, [findProductByBarcode, handleProductSelect]);

  const getTitle = () => {
    switch (view) {
      case 'list': return 'รายการสินค้า';
      case 'scanner': return 'สแกนบาร์โค้ด';
      case 'dashboard': return 'แดชบอร์ด';
      default: return 'ระบบจัดการสต็อก';
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200">
      <Header />
      <main className="container mx-auto p-4 md:p-6 lg:p-8">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 md:p-6">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
              {getTitle()}
            </h1>
            <div className="flex items-center gap-2">
                <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-white font-semibold transition-transform transform hover:scale-105 bg-green-600 hover:bg-green-700"
                    aria-label="เพิ่มสินค้าใหม่"
                >
                    <PlusIcon className="w-5 h-5" />
                    <span className="hidden sm:inline">เพิ่มสินค้า</span>
                </button>
                <button
                    onClick={() => setView(view === 'scanner' ? 'list' : 'scanner')}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-white font-semibold transition-transform transform hover:scale-105 bg-indigo-600 hover:bg-indigo-700"
                    aria-label={view === 'scanner' ? 'แสดงรายการสินค้า' : 'เปิดสแกนเนอร์'}
                >
                    {view === 'scanner' ? <ListIcon /> : <ScanIcon />}
                    <span className="hidden sm:inline">{view === 'scanner' ? 'ดูรายการ' : 'สแกน'}</span>
                </button>
                 <button
                    onClick={() => setView('dashboard')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-transform transform hover:scale-105 ${view === 'dashboard' ? 'bg-amber-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600'}`}
                    aria-label="แดชบอร์ด"
                >
                    <DashboardIcon />
                    <span className="hidden sm:inline">แดชบอร์ด</span>
                </button>
            </div>
          </div>
          
          {scanError && (
             <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-4" role="alert">
                <strong className="font-bold">เกิดข้อผิดพลาด!</strong>
                <span className="block sm:inline ml-2">{scanError}</span>
             </div>
          )}

          {successMessage && (
            <div className="bg-green-100 border-l-4 border-green-500 text-green-800 p-4 rounded-lg relative mb-4 flex items-start" role="alert">
              <CheckCircleIcon className="w-6 h-6 mr-3 text-green-500 flex-shrink-0" />
              <p><strong className="font-bold">สำเร็จ!</strong> {successMessage}</p>
            </div>
          )}

          {view === 'list' && <ProductList products={products} onProductSelect={handleProductSelect} />}
          {view === 'scanner' && <Scanner onScan={handleScan} products={products} />}
          {view === 'dashboard' && <Dashboard transactions={transactions} />}

        </div>
      </main>
      
      {isAddModalOpen && (
        <AddProductModal 
            onClose={() => setIsAddModalOpen(false)}
            onAddProduct={handleAddProduct}
        />
      )}

      {isModalOpen && selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          onClose={handleCloseModal}
          onUpdateStock={handleStockUpdate}
          onDeleteProduct={handleDeleteProduct}
        />
      )}
    </div>
  );
};

export default App;