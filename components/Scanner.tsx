import React, { useMemo } from 'react';
import type { Product } from '../types';

interface ScannerProps {
  onScan: (barcode: string) => void;
  products: Product[];
}

const Scanner: React.FC<ScannerProps> = ({ onScan, products }) => {
  const productsToDisplay = useMemo(() => {
    // To make the scanner more relevant, we display up to 5 of the most recently added unique products.
    const reversedProducts = [...products].reverse();
    const uniqueProducts = [];
    const seenIds = new Set<string>();

    for (const product of reversedProducts) {
      if (!seenIds.has(product.id)) {
        uniqueProducts.push(product);
        seenIds.add(product.id);
      }
      if (uniqueProducts.length >= 5) {
        break;
      }
    }
    
    // Reverse again to show the oldest of the selection first, which is a more natural order.
    return uniqueProducts.reverse();
  }, [products]);

  const nonExistentBarcode = { name: 'สินค้าไม่มีในระบบ', code: '1234567890123' };

  return (
    <div className="flex flex-col items-center">
      <div className="w-full max-w-md bg-gray-900 rounded-lg overflow-hidden relative aspect-square">
        <div className="absolute inset-0 bg-black flex items-center justify-center">
          <p className="text-white text-lg">เปิดใช้งานกล้อง...</p>
        </div>
        {/* Viewfinder simulation */}
        <div className="absolute inset-0 p-8">
            <div className="w-full h-full border-4 border-dashed border-gray-400 rounded-lg flex items-center justify-center relative">
                 <div className="absolute top-1/2 left-0 w-full h-0.5 bg-red-500 animate-scan"></div>
            </div>
        </div>
      </div>
      <p className="text-center text-gray-500 dark:text-gray-400 mt-4">
        จำลองการสแกน: กดปุ่มด้านล่างเพื่อสแกนสินค้าที่มีในสต็อก
      </p>
      <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3 w-full max-w-md">
        {productsToDisplay.map(product => (
          <button
            key={product.id}
            onClick={() => onScan(product.barcode)}
            className="bg-indigo-100 dark:bg-indigo-900/50 text-indigo-800 dark:text-indigo-200 hover:bg-indigo-200 dark:hover:bg-indigo-900 font-semibold py-2 px-4 rounded-lg transition truncate"
            title={product.name}
          >
            {product.name}
          </button>
        ))}
        <button
          onClick={() => onScan(nonExistentBarcode.code)}
          className="bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-500 font-semibold py-2 px-4 rounded-lg transition"
        >
          {nonExistentBarcode.name}
        </button>
      </div>
      <style>{`
        @keyframes scan-line {
          0% { transform: translateY(-100px); }
          100% { transform: translateY(100px); }
        }
        .animate-scan {
          animation: scan-line 2s ease-in-out infinite alternate;
        }
      `}</style>
    </div>
  );
};

export default Scanner;