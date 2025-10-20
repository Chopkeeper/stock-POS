
import React from 'react';
import { BoxIcon } from './Icon';

const Header: React.FC = () => {
  return (
    <header className="bg-white dark:bg-gray-800 shadow-md">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <BoxIcon className="text-white h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-gray-800 dark:text-white">
            ระบบจัดการสต็อกสินค้า
          </h1>
        </div>
      </div>
    </header>
  );
};

export default Header;
