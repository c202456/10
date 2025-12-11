import React, { useState } from 'react';
import { Plan } from '../types';
import { Wifi, Clock, Globe2, ChevronDown, ChevronUp } from 'lucide-react';
import CurrencyDisplay from './CurrencyDisplay';
import DayPassTable from './DayPassTable';
import { calculateSellingPriceTWD, formatCurrency } from '../utils';

interface PlanCardProps {
  plan: Plan;
}

const PlanCard: React.FC<PlanCardProps> = ({ plan }) => {
  const sellingPriceTWD = calculateSellingPriceTWD(plan.priceCNY);
  const [showCountries, setShowCountries] = useState(false);

  // Determine if we should show the supported countries toggle
  // Only show if the list is different from just the country name itself (i.e. it's a multi-country plan)
  const isMultiCountry = plan.supportedCountries.length > 1;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow duration-200 flex flex-col h-full">
      <div className="flex justify-between items-start mb-3">
        <h3 className="font-semibold text-gray-800 text-lg leading-tight pr-2">
          {plan.name}
        </h3>
        {plan.isDayPass ? (
             <span className="bg-purple-100 text-purple-700 text-xs px-2 py-1 rounded-full font-medium whitespace-nowrap">
            每日計費 (DayPass)
          </span>
        ) : (
             <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full font-medium whitespace-nowrap">
            固定方案
          </span>
        )}
       
      </div>

      <div className="flex flex-col gap-2 mb-4 flex-grow">
        <div className="flex items-center gap-2 text-gray-600 text-sm">
          <Wifi size={16} className="text-gray-400" />
          <span>{plan.isDayPass ? '高速流量 / 吃到飽' : '總流量方案'}</span>
        </div>
        <div className="flex items-center gap-2 text-gray-600 text-sm">
           <Clock size={16} className="text-gray-400" />
           <span>{plan.isDayPass ? '1天效期 (可疊加)' : '固定效期'}</span>
        </div>
        
        {isMultiCountry && (
          <div className="mt-1">
            <button 
              onClick={() => setShowCountries(!showCountries)}
              className="flex items-center gap-2 text-xs text-blue-600 hover:text-blue-800 font-medium"
            >
              <Globe2 size={14} />
              <span>支援 {plan.supportedCountries.length} 個國家/地區</span>
              {showCountries ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            </button>
            
            {showCountries && (
              <div className="mt-2 text-xs text-gray-500 bg-gray-50 p-2 rounded border border-gray-100 leading-relaxed">
                {plan.supportedCountries.join(', ')}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="border-t border-dashed border-gray-200 pt-3 mt-auto">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-gray-500 mb-1 font-medium">成本 ({plan.isDayPass ? '每日' : '總計'})</p>
            <CurrencyDisplay amountCNY={plan.priceCNY} />
          </div>
          <div className="text-right border-l pl-4 border-gray-100">
            <p className="text-xs text-red-600 mb-1 font-bold">建議售價 (台幣)</p>
            <p className="text-xl font-bold text-red-600 leading-none">
              {formatCurrency(sellingPriceTWD, 'TWD')}
            </p>
          </div>
        </div>
      </div>

      {plan.isDayPass && (
        <DayPassTable plan={plan} />
      )}
    </div>
  );
};

export default PlanCard;