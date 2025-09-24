import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useApp } from '../../context/AppContext';
import { calculateScenarioTotal, formatCurrency } from '../../utils/calculations';

export function ScenarioComparison() {
  const { state } = useApp();

  const chartData = state.scenarios.map(scenario => {
    const total = calculateScenarioTotal(scenario, state.items);
    return {
      name: scenario.name.length > 15 ? scenario.name.substring(0, 15) + '...' : scenario.name,
      fullName: scenario.name,
      total: total / 1000000, // Convert to millions for better readability
      totalFormatted: formatCurrency(total, 'IDR'),
    };
  });

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium text-gray-900">{data.fullName}</p>
          <p className="text-blue-600">
            <span className="font-medium">Total: {data.totalFormatted}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  if (state.scenarios.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>No scenarios to compare</p>
      </div>
    );
  }

  return (
    <div className="h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
          <XAxis 
            dataKey="name" 
            tick={{ fontSize: 12 }}
            angle={-45}
            textAnchor="end"
            height={80}
          />
          <YAxis 
            tick={{ fontSize: 12 }}
            label={{ value: 'Cost (Million IDR)', angle: -90, position: 'insideLeft' }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar 
            dataKey="total" 
            fill="#3B82F6"
            radius={[4, 4, 0, 0]}
            className="hover:opacity-80 transition-opacity"
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}