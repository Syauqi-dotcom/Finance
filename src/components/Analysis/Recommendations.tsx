import React from 'react';
import { useApp } from '../../context/AppContext';
import { generateRecommendations, formatCurrency } from '../../utils/calculations';
import { Crown, DollarSign, Target, TrendingDown } from 'lucide-react';

const badgeStyles = {
  'cheapest': {
    icon: TrendingDown,
    bg: 'bg-green-100',
    text: 'text-green-800',
    border: 'border-green-200',
    label: 'Termurah',
  },
  'best-value': {
    icon: Crown,
    bg: 'bg-purple-100',
    text: 'text-purple-800',
    border: 'border-purple-200',
    label: 'Nilai Terbaik',
  },
  'within-budget': {
    icon: Target,
    bg: 'bg-blue-100',
    text: 'text-blue-800',
    border: 'border-blue-200',
    label: 'Sesuai Anggaran',
  },
};

export function Recommendations() {
  const { state } = useApp();
  const recommendations = generateRecommendations(
    state.scenarios,
    state.items,
    state.userBudget
  );

  if (recommendations.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <DollarSign className="h-12 w-12 text-gray-400 mx-auto mb-3" />
        <p>Create more scenarios to get personalized recommendations</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {recommendations.map((recommendation, index) => {
        const badgeStyle = badgeStyles[recommendation.badge];
        const Icon = badgeStyle.icon;
        
        return (
          <div
            key={index}
            className={`border-2 ${badgeStyle.border} ${badgeStyle.bg} rounded-lg p-4 transition-all hover:shadow-md`}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center space-x-2">
                <Icon className={`h-4 w-4 ${badgeStyle.text}`} />
                <span className={`text-xs font-medium ${badgeStyle.text} uppercase tracking-wide`}>
                  {badgeStyle.label}
                </span>
              </div>
            </div>
            
            <h4 className="font-semibold text-gray-900 mb-2">
              {recommendation.scenario.name}
            </h4>
            
            <p className="text-sm text-gray-600 mb-3">
              {recommendation.reason}
            </p>
            
            {recommendation.scenario.description && (
              <p className="text-xs text-gray-500 mb-3">
                {recommendation.scenario.description}
              </p>
            )}
            
            <div className="border-t border-gray-200 pt-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Total Cost:</span>
                <span className="font-bold text-gray-900">
                  {formatCurrency(recommendation.scenario.totalCost, 'IDR')}
                </span>
              </div>
              <div className="flex items-center justify-between mt-1">
                <span className="text-xs text-gray-500">Items:</span>
                <span className="text-xs text-gray-600">
                  {recommendation.scenario.items.length} items
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}