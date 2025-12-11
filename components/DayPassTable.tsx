import React, { useState } from 'react';
import { Plan, EXCHANGE_RATE_CNY_TO_TWD } from '../types';
import { Calculator, ChevronDown, ChevronUp } from 'lucide-react';
import { formatCurrency, calculateSellingPriceTWD } from '../utils';

interface DayPassTableProps {
  plan: Plan;
}

const DayPassTable: React.FC<DayPassTableProps> = ({ plan }) => {
  const [isOpen, setIsOpen] = useState(false);

  // Generate array [1...30]
  const days = Array.from({ length: 30 }, (_, i) => i + 1);

  return (
    <div className="mt-4 border-t pt-4">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800 transition-colors w-full justify-between group"
      >
        <div className="flex items-center gap-2">
           <Calculator size={16} />
           <span className="font-medium">計算 1-30 天 成本與售價表</span>
        </div>
        {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>

      {isOpen && (
        <div className="mt-3 overflow-hidden rounded-lg border border-gray-100 shadow-inner bg-gray-50">
          <div className="max-h-60 overflow-y-auto custom-scrollbar">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-gray-500 uppercase bg-gray-100 sticky top-0">
                <tr>
                  <th className="px-4 py-2">天數</th>
                  <th className="px-4 py-2 text-gray-600">成本 (RMB)</th>
                  <th className="px-4 py-2 text-gray-600">成本 (TWD)</th>
                  <th className="px-4 py-2 text-red-600">售價 (TWD)</th>
                </tr>
              </thead>
              <tbody>
                {days.map((day) => {
                  const totalCNY = plan.priceCNY * day;
                  const totalTWD = totalCNY * EXCHANGE_RATE_CNY_TO_TWD;
                  const sellingPriceTWD = calculateSellingPriceTWD(totalCNY);
                  
                  return (
                    <tr key={day} className="border-b border-gray-100 hover:bg-blue-50 transition-colors">
                      <td className="px-4 py-2 font-medium text-gray-700">{day} 天</td>
                      <td className="px-4 py-2 text-blue-600">{formatCurrency(totalCNY, 'CNY')}</td>
                      <td className="px-4 py-2 text-gray-500">{formatCurrency(totalTWD, 'TWD')}</td>
                      <td className="px-4 py-2 text-red-600 font-bold bg-red-50/30">{formatCurrency(sellingPriceTWD, 'TWD')}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default DayPassTable;