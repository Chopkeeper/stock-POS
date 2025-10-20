import React, { useState, useMemo } from 'react';
import type { Transaction } from '../types';
import { ExportIcon } from './Icon';

interface DashboardProps {
  transactions: Transaction[];
}

type Timeframe = 'daily' | 'monthly' | 'yearly';

const StatCard: React.FC<{ title: string; value: number | string; color: string }> = ({ title, value, color }) => (
  <div className={`bg-white dark:bg-gray-800 p-4 rounded-lg shadow`}>
    <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">{title}</h3>
    <p className={`mt-1 text-3xl font-semibold ${color}`}>{value}</p>
  </div>
);

const Dashboard: React.FC<DashboardProps> = ({ transactions }) => {
  const [timeframe, setTimeframe] = useState<Timeframe>('daily');

  const filteredTransactions = useMemo(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    if (timeframe === 'daily') {
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      return transactions.filter(t => new Date(t.timestamp) >= today && new Date(t.timestamp) < tomorrow);
    }
    if (timeframe === 'monthly') {
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      return transactions.filter(t => new Date(t.timestamp) >= startOfMonth);
    }
    if (timeframe === 'yearly') {
      const startOfYear = new Date(now.getFullYear(), 0, 1);
      return transactions.filter(t => new Date(t.timestamp) >= startOfYear);
    }
    return [];
  }, [transactions, timeframe]);

  const stats = useMemo(() => {
    const totalAdded = filteredTransactions.filter(t => t.type === 'add').reduce((sum, t) => sum + t.quantity, 0);
    const totalWithdrawn = filteredTransactions.filter(t => t.type === 'withdraw').reduce((sum, t) => sum + t.quantity, 0);

    const productMovements = filteredTransactions.reduce((acc, t) => {
      acc[t.productName] = (acc[t.productName] || 0) + t.quantity;
      return acc;
    }, {} as Record<string, number>);

    const topProducts = Object.entries(productMovements)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([name, count]) => ({ name, count }));

    const withdrawalReasons = filteredTransactions
      .filter(t => t.type === 'withdraw' && t.reason)
      .reduce((acc, t) => {
        const reason = t.reason!.trim();
        acc[reason] = (acc[reason] || 0) + t.quantity;
        return acc;
      }, {} as Record<string, number>);

    const topReasons = Object.entries(withdrawalReasons)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([name, count]) => ({ name, count }));

    const departmentWithdrawals = filteredTransactions
      .filter(t => t.type === 'withdraw' && t.department)
      .reduce((acc, t) => {
        const dept = t.department!;
        acc[dept] = (acc[dept] || 0) + t.quantity;
        return acc;
      }, {} as Record<string, number>);

    const topDepartments = Object.entries(departmentWithdrawals)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([name, count]) => ({ name, count }));


    return { totalAdded, totalWithdrawn, topProducts, topReasons, topDepartments };
  }, [filteredTransactions]);

  const handleExport = () => {
    const dataToExport = filteredTransactions.length > 0 ? filteredTransactions : transactions;
    
    const tableRows = dataToExport.map(item => `
        <tr>
            <td>${new Date(item.timestamp).toLocaleString('th-TH')}</td>
            <td>${item.productName}</td>
            <td>${item.type === 'add' ? 'เพิ่ม' : item.type === 'withdraw' ? 'เบิก' : 'ลบ'}</td>
            <td>${item.quantity}</td>
            <td>${item.reason || ''}</td>
            <td>${item.department || ''}</td>
        </tr>
    `).join('');

    const template = `
        <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
        <head>
            <meta charset="UTF-8">
            <!--[if gte mso 9]>
            <xml>
            <x:ExcelWorkbook>
                <x:ExcelWorksheets>
                <x:ExcelWorksheet>
                    <x:Name>Report</x:Name>
                    <x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions>
                </x:ExcelWorksheet>
                </x:ExcelWorksheets>
            </x:ExcelWorkbook>
            </xml>
            <![endif]-->
        </head>
        <body>
            <table>
            <thead>
                <tr>
                <th>วัน-เวลา</th>
                <th>ชื่อสินค้า</th>
                <th>ประเภท</th>
                <th>จำนวน</th>
                <th>เหตุผล</th>
                <th>จุดเบิก</th>
                </tr>
            </thead>
            <tbody>
                ${tableRows}
            </tbody>
            </table>
        </body>
        </html>
    `;

    const blob = new Blob([template], { type: 'application/vnd.ms-excel' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `inventory_report_${timeframe}_${new Date().toLocaleDateString('th-TH')}.xls`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };


  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div className="flex bg-gray-200 dark:bg-gray-700 rounded-lg p-1">
          {(['daily', 'monthly', 'yearly'] as Timeframe[]).map(tf => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`w-full px-4 py-2 text-sm font-semibold rounded-md transition ${
                timeframe === tf
                  ? 'bg-white dark:bg-gray-900 text-indigo-600 dark:text-indigo-400 shadow'
                  : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600'
              }`}
            >
              {tf === 'daily' ? 'รายวัน' : tf === 'monthly' ? 'รายเดือน' : 'รายปี'}
            </button>
          ))}
        </div>
        <button
            onClick={handleExport}
            className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-white font-semibold transition-transform transform hover:scale-105 bg-green-600 hover:bg-green-700"
        >
            <ExportIcon />
            Export to XLS
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <StatCard title="จำนวนที่เพิ่ม" value={stats.totalAdded} color="text-green-500" />
        <StatCard title="จำนวนที่เบิก" value={stats.totalWithdrawn} color="text-red-500" />
      </div>
      
      <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
          <h4 className="font-semibold text-gray-800 dark:text-white mb-3">สินค้าเคลื่อนไหวสูงสุด 5 อันดับ</h4>
          {stats.topProducts.length > 0 ? (
            <ul className="space-y-2">
              {stats.topProducts.map(p => (
                <li key={p.name} className="flex justify-between items-center text-sm">
                  <span className="text-gray-600 dark:text-gray-300 truncate pr-4">{p.name}</span>
                  <span className="font-bold bg-indigo-100 dark:bg-indigo-900/50 text-indigo-800 dark:text-indigo-200 px-2 py-1 rounded-full">{p.count} ชิ้น</span>
                </li>
              ))}
            </ul>
          ) : <p className="text-center text-gray-400 py-4">ไม่มีข้อมูล</p>}
        </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
          <h4 className="font-semibold text-gray-800 dark:text-white mb-3">เหตุผลการเบิกสูงสุด 5 อันดับ</h4>
           {stats.topReasons.length > 0 ? (
            <ul className="space-y-2">
              {stats.topReasons.map(r => (
                <li key={r.name} className="flex justify-between items-center text-sm">
                  <span className="text-gray-600 dark:text-gray-300 truncate pr-4">{r.name}</span>
                  <span className="font-bold bg-red-100 dark:bg-red-900/50 text-red-800 dark:text-red-200 px-2 py-1 rounded-full">{r.count} ชิ้น</span>
                </li>
              ))}
            </ul>
          ) : <p className="text-center text-gray-400 py-4">ไม่มีข้อมูล</p>}
        </div>
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
          <h4 className="font-semibold text-gray-800 dark:text-white mb-3">จุดเบิกที่มีการใช้งานสูงสุด 5 อันดับ</h4>
           {stats.topDepartments.length > 0 ? (
            <ul className="space-y-2">
              {stats.topDepartments.map(d => (
                <li key={d.name} className="flex justify-between items-center text-sm">
                  <span className="text-gray-600 dark:text-gray-300 truncate pr-4">{d.name}</span>
                  <span className="font-bold bg-sky-100 dark:bg-sky-900/50 text-sky-800 dark:text-sky-200 px-2 py-1 rounded-full">{d.count} ชิ้น</span>
                </li>
              ))}
            </ul>
          ) : <p className="text-center text-gray-400 py-4">ไม่มีข้อมูล</p>}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;