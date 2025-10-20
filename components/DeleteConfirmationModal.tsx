import React, { useState } from 'react';
import { TrashIcon } from './Icon';

interface DeleteConfirmationModalProps {
  productName: string;
  onConfirm: (reason: string) => void;
  onCancel: () => void;
}

const DeleteConfirmationModal: React.FC<DeleteConfirmationModalProps> = ({ productName, onConfirm, onCancel }) => {
  const [reason, setReason] = useState('');

  const handleConfirm = () => {
    if (reason.trim()) {
      onConfirm(reason);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-[60] p-4"
      onClick={onCancel}
    >
      <div
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-sm p-6 transform transition-all duration-300 scale-95 animate-modal-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-center">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 dark:bg-red-900/50">
                <TrashIcon className="h-6 w-6 text-red-600 dark:text-red-400" />
            </div>
            <h3 className="mt-4 text-lg font-medium leading-6 text-gray-900 dark:text-white">
            ยืนยันการลบสินค้า
            </h3>
            <div className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            <p>คุณกำลังจะลบ <strong className="font-bold text-gray-800 dark:text-gray-200">{productName}</strong> ออกจากระบบอย่างถาวร</p>
            <p>การกระทำนี้ไม่สามารถย้อนกลับได้</p>
            </div>
        </div>

        <div className="mt-4">
            <label htmlFor="delete-reason" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                เหตุผลในการลบ (จำเป็น)
            </label>
            <textarea
                id="delete-reason"
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400"
                placeholder="เช่น: สินค้าหมดอายุ, ชำรุด, เลิกจำหน่าย"
            />
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            className="w-full inline-flex justify-center rounded-md border border-gray-300 dark:border-gray-600 shadow-sm px-4 py-2 bg-white dark:bg-gray-700 text-base font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            onClick={onCancel}
          >
            ยกเลิก
          </button>
          <button
            type="button"
            disabled={!reason.trim()}
            className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
            onClick={handleConfirm}
          >
            ยืนยันการลบ
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmationModal;
