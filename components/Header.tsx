import React from 'react';
import { BoxIcon, GitHubIcon } from './Icon';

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
        <a 
          href="#github-repo" // TODO: Replace with your actual GitHub repository URL
          target="_blank" 
          rel="noopener noreferrer"
          className="text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white transition-colors"
          aria-label="View source on GitHub"
        >
          <GitHubIcon className="h-7 w-7" />
        </a>
      </div>
    </header>
  );
};

export default Header;
