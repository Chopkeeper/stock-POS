
import React from 'react';
import type { Product } from '../types';

interface ProductItemProps {
  product: Product;
  onSelect: (product: Product) => void;
}

const ProductItem: React.FC<ProductItemProps> = ({ product, onSelect }) => {
  const stockColor = product.quantity > 20 ? 'text-green-500' : 'text-red-500';

  return (
    <div
      onClick={() => onSelect(product)}
      className="bg-gray-50 dark:bg-gray-700 rounded-lg shadow-md overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-xl hover:scale-105"
    >
      <img src={product.imageUrl} alt={product.name} className="w-full h-40 object-cover" />
      <div className="p-4">
        <h3 className="font-semibold text-md text-gray-800 dark:text-white truncate" title={product.name}>{product.name}</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">{product.category}</p>
        <div className="mt-3 flex justify-between items-center">
          <span className="text-sm font-medium text-gray-600 dark:text-gray-300">คงเหลือ:</span>
          <span className={`font-bold text-lg ${stockColor}`}>{product.quantity}</span>
        </div>
      </div>
    </div>
  );
};

export default ProductItem;
