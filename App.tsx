import React, { useState, useMemo, useEffect } from 'react';
import { Search, Globe, FilterX } from 'lucide-react';
import { parseRawData } from './utils';
import { Plan, GroupedPlans } from './types';
import PlanCard from './components/PlanCard';

function App() {
  const [searchTerm, setSearchTerm] = useState('');
  const [allPlans, setAllPlans] = useState<Plan[]>([]);
  
  // Load data on mount
  useEffect(() => {
    const data = parseRawData();
    setAllPlans(data);
  }, []);

  // Filter plans based on search
  const filteredPlans = useMemo(() => {
    if (!searchTerm.trim()) return [];
    
    const lowerTerm = searchTerm.toLowerCase();
    
    return allPlans.filter(plan => {
      // Check region/category name
      if (plan.country.toLowerCase().includes(lowerTerm)) return true;
      // Check plan name
      if (plan.name.toLowerCase().includes(lowerTerm)) return true;
      // Check supported countries list
      if (plan.supportedCountries.some(c => c.toLowerCase().includes(lowerTerm))) return true;
      
      return false;
    });
  }, [searchTerm, allPlans]);

  // Group by country for the view
  const groupedByCountry = useMemo(() => {
    const groups: { [key: string]: GroupedPlans } = {};

    filteredPlans.forEach(plan => {
      // Use the plan's main 'country' field (Region/Category) as the group key
      if (!groups[plan.country]) {
        groups[plan.country] = { fixedPlans: [], dayPassPlans: [] };
      }
      if (plan.isDayPass) {
        groups[plan.country].dayPassPlans.push(plan);
      } else {
        groups[plan.country].fixedPlans.push(plan);
      }
    });

    return groups;
  }, [filteredPlans]);

  // Sort groups: Single countries (fewer supported countries) first
  const sortedCountryGroups = useMemo(() => {
    return Object.entries(groupedByCountry).sort(([countryA, groupA], [countryB, groupB]) => {
      // Get a representative plan from each group to check the supportedCountries count
      const planA = groupA.fixedPlans[0] || groupA.dayPassPlans[0];
      const planB = groupB.fixedPlans[0] || groupB.dayPassPlans[0];

      if (!planA || !planB) return 0;

      const countA = planA.supportedCountries.length;
      const countB = planB.supportedCountries.length;

      // Primary sort: Number of supported countries (Low to High)
      // This ensures single-country plans appear before multi-country/regional plans
      if (countA !== countB) {
        return countA - countB;
      }

      // Secondary sort: Alphabetical
      return countryA.localeCompare(countryB, 'zh-TW');
    });
  }, [groupedByCountry]);

  // Get distinct countries for suggestions (optional) or empty state
  const countryNames = useMemo(() => 
    Array.from(new Set(allPlans.map(p => p.country))).sort()
  , [allPlans]);

  // Helper to handle suggestion click
  const handleSuggestionClick = (country: string) => {
    setSearchTerm(country);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-gray-800">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-600 rounded-lg text-white">
                <Globe size={24} />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900">eSIM 成本與售價查詢</h1>
                <p className="text-xs text-slate-500">全球數據方案價格表</p>
              </div>
            </div>
            
            <div className="relative w-full md:w-96">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search size={18} className="text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="搜尋國家 (例如: 日本, 歐洲...)"
                className="w-full pl-10 pr-4 py-2 bg-slate-100 border-none rounded-lg focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all text-sm outline-none"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button 
                  onClick={() => setSearchTerm('')}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                >
                  <FilterX size={16} />
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 py-8">
        
        {/* Initial Empty State / Suggestions */}
        {!searchTerm && (
          <div className="text-center py-12">
            <h2 className="text-2xl font-semibold text-slate-800 mb-4">您計畫去哪裡旅行？</h2>
            <p className="text-slate-500 mb-8 max-w-lg mx-auto">
              瀏覽超過 100+ 個地區的 eSIM 價格。請在上方輸入國家名稱，或點擊下方熱門目的地。
            </p>
            <div className="flex flex-wrap justify-center gap-2 max-w-3xl mx-auto">
              {countryNames.slice(0, 15).map((country) => (
                <button
                  key={country}
                  onClick={() => handleSuggestionClick(country)}
                  className="px-4 py-2 bg-white border border-gray-200 rounded-full text-sm text-gray-600 hover:border-blue-300 hover:text-blue-600 hover:bg-blue-50 transition-all"
                >
                  {country}
                </button>
              ))}
               {countryNames.length > 15 && (
                  <span className="px-4 py-2 text-sm text-gray-400">...以及更多</span>
               )}
            </div>
          </div>
        )}

        {/* Results */}
        <div className="space-y-12">
          {sortedCountryGroups.map(([country, group]) => {
            const representativePlan = group.fixedPlans[0] || group.dayPassPlans[0];
            const countryCount = representativePlan?.supportedCountries.length || 1;
            
            return (
              <div key={country} className="animate-fade-in">
                <div className="flex items-center gap-2 mb-6 border-b border-gray-200 pb-2">
                   <h2 className="text-2xl font-bold text-slate-800">{country}</h2>
                   <span className="text-sm font-medium px-2 py-0.5 bg-slate-100 rounded text-slate-500">
                      {group.fixedPlans.length + group.dayPassPlans.length} 個方案
                   </span>
                   {countryCount > 1 && (
                     <span className="text-xs font-medium px-2 py-0.5 bg-blue-50 text-blue-600 border border-blue-100 rounded">
                       支援 {countryCount} 國
                     </span>
                   )}
                </div>
                
                {/* DayPass Section */}
                {group.dayPassPlans.length > 0 && (
                  <div className="mb-8">
                    <h3 className="text-lg font-semibold text-purple-700 mb-4 flex items-center gap-2">
                      <span className="w-2 h-6 bg-purple-500 rounded-full"></span>
                      每日計費方案 (DayPass/吃到飽)
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {group.dayPassPlans.map((plan) => (
                        <PlanCard key={plan.id} plan={plan} />
                      ))}
                    </div>
                  </div>
                )}

                {/* Fixed Plans Section */}
                {group.fixedPlans.length > 0 && (
                  <div>
                     <h3 className="text-lg font-semibold text-green-700 mb-4 flex items-center gap-2">
                      <span className="w-2 h-6 bg-green-500 rounded-full"></span>
                      固定流量方案
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {group.fixedPlans.map((plan) => (
                        <PlanCard key={plan.id} plan={plan} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
          
          {/* No Results */}
          {searchTerm && sortedCountryGroups.length === 0 && (
             <div className="text-center py-16 bg-white rounded-xl border border-dashed border-gray-300">
                <p className="text-gray-500 text-lg">找不到關於 "{searchTerm}" 的方案</p>
                <button 
                  onClick={() => setSearchTerm('')}
                  className="mt-4 text-blue-600 hover:underline"
                >
                  清除搜尋
                </button>
             </div>
          )}
        </div>
      </main>

       {/* Footer */}
       <footer className="max-w-5xl mx-auto px-4 py-8 mt-8 border-t border-gray-200 text-center">
        <p className="text-sm text-gray-400">
            匯率估算: 1 人民幣 ≈ 4.5 台幣。 售價公式：(人民幣成本無條件進位) x 10 = 台幣售價。
        </p>
       </footer>
    </div>
  );
}

export default App;