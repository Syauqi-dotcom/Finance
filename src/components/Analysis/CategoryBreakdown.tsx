import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { useApp } from '../../context/AppContext';
import { calculateCategoryTotals, formatCurrency } from '../../utils/calculations';
import { Scenario } from '../../types';

const COLORS = {
  flight: '#3B82F6',
  accommodation: '#10B981',
  meal: '#F59E0B',
  transport: '#8B5CF6',
  activity: '#EF4444',
  other: '#6B7280',
};

interface CategoryBreakdownProps {
  scenario: Scenario;
}

export function CategoryBreakdown({ scenario }: CategoryBreakdownProps) {
  const { state } = useApp();
  const categoryTotals = calculateCategoryTotals(scenario, state.items);

  const chartData = categoryTotals.map(category => ({
    name: category.type.charAt(0).toUpperCase() + category.type.slice(1),
    value: category.total,
    color: COLORS[category.type],
    items: category.items,
  }));

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium text-gray-900">{data.name}</p>
          <p className="text-gray-600">
            <span className="font-medium">{formatCurrency(data.value, 'IDR')}</span>
          </p>
          <p className="text-sm text-gray-500">{data.items} items</p>
        </div>
      );
    }
    return null;
  };

  if (categoryTotals.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>No data available for this scenario</p>
      </div>
    );
  }

  const totalAmount = categoryTotals.reduce((sum, cat) => sum + cat.total, 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Pie Chart */}
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              outerRadius={100}
              fill="#8884d8"
              dataKey="value"
              label={false}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Legend and Details */}
      <div className="space-y-3">
        {chartData.map(category => {
          const percentage = ((category.value / totalAmount) * 100).toFixed(1);
          return (
            <div key={category.name} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div 
                  className="w-4 h-4 rounded-full"
                  style={{ backgroundColor: category.color }}
                />
                <div>
                  <p className="font-medium text-gray-900">{category.name}</p>
                  <p className="text-sm text-gray-500">{category.items} items</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-medium text-gray-900">
                  {formatCurrency(category.value, 'IDR')}
                </p>
                <p className="text-sm text-gray-500">{percentage}%</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}