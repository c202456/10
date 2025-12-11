import React from 'react';
import { EXCHANGE_RATE_CNY_TO_TWD } from '../types';
import { formatCurrency } from '../utils';

interface CurrencyDisplayProps {
  amountCNY: number;
  highlight?: boolean;
}

const CurrencyDisplay: React.FC<CurrencyDisplayProps> = ({ amountCNY, highlight = false }) => {
  const amountTWD = amountCNY * EXCHANGE_RATE_CNY_TO_TWD;

  return (
    <div className={`flex items-baseline gap-2 ${highlight ? 'text-lg font-bold' : 'text-sm'}`}>
      <span className="text-blue-600">{formatCurrency(amountCNY, 'CNY')}</span>
      <span className="text-gray-500 text-sm font-normal">
        ({formatCurrency(amountTWD, 'TWD')})
      </span>
    </div>
  );
};

export default CurrencyDisplay;