
import React from 'react';
import type { Product } from '../types';
import ProductItem from './ProductItem';

interface ProductListProps {
  products: Product[];
  onProductSelect: (product: Product) => void;
}

const ProductList: React.FC<ProductListProps> = ({ products, onProductSelect }) => {
  if (products.length === 0) {
    return <p className="text-center text-gray-500 dark:text-gray-400">ไม่พบสินค้าในสต็อก</p>;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
      {products.map(product => (
        <ProductItem key={product.id} product={product} onSelect={onProductSelect} />
      ))}
    </div>
  );
};

export default ProductList;
