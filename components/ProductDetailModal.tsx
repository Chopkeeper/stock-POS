import React, { useState } from 'react';
import type { Product, DepartmentName } from '../types';
import { XIcon, PlusCircleIcon, MinusCircleIcon, TrashIcon } from './Icon';
import DeleteConfirmationModal from './DeleteConfirmationModal';

interface ProductDetailModalProps {
  product: Product;
  onClose: () => void;
  onUpdateStock: (productId: string, quantity: number, reason?: string, department?: DepartmentName) => void;
  onDeleteProduct: (productId: string, reason: string) => void;
}

const departmentNames: DepartmentName[] = [
    'กลุ่มงานทางการแพทย์',
    'กลุ่มการพยาบาล',
    'กลุ่มงานเทคนิคการแพทย์',
    'กลุ่มงานประกันสุขภาพยุทธศาสตร์ฯ',
    'กลุ่มงานบริหาร',
    'กลุ่มงานทันตกรรม',
    'กลุ่มงานเภสัชกรรม',
    'กลุ่มงานจิตเวชและยาเสพติด',
    'กลุ่มงานอุบัติเหตุและนิติเวช',
    'กลุ่มงานด้านปฐมภูมิและองค์รวม PCU',
    'กลุ่มงานบริการผู้ป่วยนอก OPD',
    'กลุ่มงานบริการผู้ป่วยใน IPD',
    'กลุ่มงานแพทย์แผนไทย',
];

const ProductDetailModal: React.FC<ProductDetailModalProps> = ({ product, onClose, onUpdateStock, onDeleteProduct }) => {
  const [quantity, setQuantity] = useState<number>(1);
  const [reason, setReason] = useState<string>('');
  const [department, setDepartment] = useState<DepartmentName | ''>('');
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [confirmationDetails, setConfirmationDetails] = useState<{
    action: 'add' | 'withdraw';
    quantity: number;
    reason?: string;
    department?: DepartmentName;
  } | null>(null);

  const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10);
    setQuantity(isNaN(value) || value < 1 ? 1 : value);
  };

  const handleAddStock = () => {
    setConfirmationDetails({ action: 'add', quantity });
  };

  const handleRemoveStock = () => {
    if (!reason.trim()) {
      alert('กรุณาระบุเหตุผลในการเบิกสินค้า');
      return;
    }
    if (!department) {
      alert('กรุณาเลือกจุดเบิก');
      return;
    }
    setConfirmationDetails({ action: 'withdraw', quantity, reason, department });
  };
  
  const handleConfirmStockUpdate = () => {
    if (!confirmationDetails) return;

    const { action, quantity, reason, department } = confirmationDetails;
    const change = action === 'add' ? quantity : -quantity;
    
    onUpdateStock(product.id, change, reason, department);

    setConfirmationDetails(null);
    onClose();
  };
  
  const handleCancelStockUpdate = () => {
      setConfirmationDetails(null);
  };

  const handleDeleteConfirm = (deleteReason: string) => {
    onDeleteProduct(product.id, deleteReason);
    setIsConfirmingDelete(false);
    // onClose is called from App.tsx after deletion
  };

  return (
    <>
      <div
        className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4"
        onClick={onClose}
      >
        <div
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md transform transition-all duration-300 scale-95 animate-modal-enter"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="relative p-6">
            {confirmationDetails && (
              <div className="absolute inset-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm flex justify-center items-center z-10 rounded-2xl p-4">
                <div className="bg-white dark:bg-gray-700 p-6 rounded-lg shadow-xl text-center w-full max-w-xs animate-modal-enter">
                  <h3 className="text-lg font-bold mb-2 text-gray-900 dark:text-white">
                    {confirmationDetails.action === 'add' ? 'ยืนยันการเพิ่มสต็อก' : 'ยืนยันการเบิกสินค้า'}
                  </h3>
                  <p className="mb-6 text-sm text-gray-600 dark:text-gray-300">
                    คุณต้องการ{confirmationDetails.action === 'add' ? 'เพิ่ม' : 'เบิก'} <strong className="text-gray-800 dark:text-gray-100">{product.name}</strong><br />
                    จำนวน <span className="font-bold text-indigo-600 dark:text-indigo-400">{confirmationDetails.quantity}</span> ชิ้น ใช่หรือไม่?
                  </p>
                  <div className="flex justify-center gap-3">
                    <button 
                        onClick={handleCancelStockUpdate} 
                        className="px-4 py-2 w-full rounded-md text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400 dark:focus:ring-offset-gray-700"
                    >
                      ยกเลิก
                    </button>
                    <button 
                        onClick={handleConfirmStockUpdate} 
                        className={`px-4 py-2 w-full rounded-md text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-gray-700 ${
                            confirmationDetails.action === 'add' 
                            ? 'bg-green-600 hover:bg-green-700 focus:ring-green-500' 
                            : 'bg-red-600 hover:bg-red-700 focus:ring-red-500'
                        }`}
                    >
                      ยืนยัน
                    </button>
                  </div>
                </div>
              </div>
            )}

            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition"
              aria-label="Close"
            >
              <XIcon className="w-6 h-6" />
            </button>
            
            <div className="flex flex-col items-center">
              <img src={product.imageUrl} alt={product.name} className="w-32 h-32 object-cover rounded-full shadow-lg mb-4 border-4 border-gray-200 dark:border-gray-700" />
              <h2 className="text-2xl font-bold text-center text-gray-900 dark:text-white">{product.name}</h2>
              <p className="text-gray-500 dark:text-gray-400 mt-1">Barcode: {product.barcode}</p>
              <div className="mt-4 bg-indigo-100 dark:bg-indigo-900/50 text-indigo-800 dark:text-indigo-200 text-lg font-bold py-2 px-6 rounded-full">
                คงเหลือ: {product.quantity} ชิ้น
              </div>
            </div>

            <div className="mt-8 space-y-4">
              <div>
                  <label htmlFor="quantity" className="block text-sm font-medium text-gray-700 dark:text-gray-300 text-center mb-2">
                  จำนวน
                  </label>
                  <div className="flex items-center justify-center">
                      <button onClick={() => setQuantity(q => Math.max(1, q-1))} className="p-2 rounded-full text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700" aria-label="ลดจำนวน"><MinusCircleIcon /></button>
                      <input
                          type="number"
                          id="quantity"
                          value={quantity}
                          onChange={handleQuantityChange}
                          min="1"
                          className="w-24 text-center text-lg font-bold border-gray-300 dark:border-gray-600 dark:bg-gray-700 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 mx-2"
                      />
                      <button onClick={() => setQuantity(q => q+1)} className="p-2 rounded-full text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700" aria-label="เพิ่มจำนวน"><PlusCircleIcon /></button>
                  </div>
              </div>

              <div>
                  <label htmlFor="reason" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                      เหตุผลในการเบิกสินค้า (จำเป็นถ้าต้องการเบิก)
                  </label>
                  <textarea
                      id="reason"
                      rows={2}
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400"
                      placeholder="เช่น: สำหรับโครงการ X, เปลี่ยนของเก่าที่ชำรุด"
                  />
              </div>

              <div>
                  <label htmlFor="department" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                      จุดเบิก (จำเป็นถ้าต้องการเบิก)
                  </label>
                  <select
                      id="department"
                      name="department"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value as DepartmentName)}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600"
                  >
                      <option value="" disabled>-- เลือกจุดเบิก --</option>
                      {departmentNames.map(dept => (
                          <option key={dept} value={dept}>{dept}</option>
                      ))}
                  </select>
              </div>
            
              <div className="grid grid-cols-2 gap-4 pt-4">
                <button
                  onClick={handleAddStock}
                  className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-transform transform hover:scale-105"
                >
                  <PlusCircleIcon />
                  เพิ่มสต็อก
                </button>
                <button
                  onClick={handleRemoveStock}
                  disabled={product.quantity < quantity}
                  className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:bg-gray-400 disabled:cursor-not-allowed disabled:transform-none transition-transform transform hover:scale-105"
                >
                  <MinusCircleIcon />
                  เบิกสินค้า
                </button>
              </div>
              <div className="border-t border-gray-200 dark:border-gray-700 my-4"></div>
              <button
                onClick={() => setIsConfirmingDelete(true)}
                className="w-full flex justify-center items-center gap-2 py-2 px-4 border border-red-500 text-red-500 dark:border-red-500 dark:text-red-400 rounded-lg shadow-sm text-sm font-medium hover:bg-red-50 dark:hover:bg-red-500/10 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors"
              >
                  <TrashIcon />
                  ลบสินค้าออกจากระบบ
              </button>
            </div>
          </div>
        </div>
      </div>
      {isConfirmingDelete && (
        <DeleteConfirmationModal
          productName={product.name}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setIsConfirmingDelete(false)}
        />
      )}
      <style>{`
        @keyframes modal-enter {
          from { opacity: 0; transform: scale(0.9); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-modal-enter { animation: modal-enter 0.3s ease-out forwards; }
      `}</style>
    </>
  );
};

export default ProductDetailModal;
