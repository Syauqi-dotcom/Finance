import React from 'react';
import { Scenario, TripItem } from '../../types';
import { calculateScenarioTotal, formatCurrency } from '../../utils/calculations';
import { Edit, Copy, Trash2, Calendar, DollarSign } from 'lucide-react';

interface ScenarioCardProps {
  scenario: Scenario;
  allItems: TripItem[];
  onEdit: (scenario: Scenario) => void;
  onDuplicate: (scenario: Scenario) => void;
  onDelete: (id: string) => void;
  onSelect: (id: string) => void;
  isSelected: boolean;
}

export function ScenarioCard({ 
  scenario, 
  allItems, 
  onEdit, 
  onDuplicate, 
  onDelete, 
  onSelect,
  isSelected 
}: ScenarioCardProps) {
  const totalCost = calculateScenarioTotal(scenario, allItems);
  
  return (
    <div 
      className={`bg-white rounded-lg shadow-sm border-2 transition-all cursor-pointer ${
        isSelected 
          ? 'border-blue-500 shadow-md' 
          : 'border-gray-200 hover:border-gray-300'
      }`}
      onClick={() => onSelect(scenario.id)}
    >
      <div className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 mb-1">{scenario.name}</h3>
            {scenario.description && (
              <p className="text-sm text-gray-600 mb-2">{scenario.description}</p>
            )}
          </div>
          <div className="text-right">
            <p className="font-bold text-lg text-gray-900">
              {formatCurrency(totalCost, 'IDR')}
            </p>
            <p className="text-xs text-gray-500">{scenario.items.length} items</p>
          </div>
        </div>
        
        <div className="flex items-center justify-between text-sm text-gray-500 mb-3">
          <div className="flex items-center space-x-1">
            <Calendar className="h-3 w-3" />
            <span>{scenario.createdAt.toLocaleDateString('id-ID')}</span>
          </div>
          <div className="flex items-center space-x-1">
            <DollarSign className="h-3 w-3" />
            <span>Updated {scenario.updatedAt.toLocaleDateString('id-ID')}</span>
          </div>
        </div>
        
        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          <div className="text-xs text-gray-500">
            {isSelected && <span className="text-blue-600 font-medium">Selected</span>}
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit(scenario);
              }}
              className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
              title="Edit scenario"
            >
              <Edit className="h-4 w-4" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDuplicate(scenario);
              }}
              className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
              title="Duplicate scenario"
            >
              <Copy className="h-4 w-4" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(scenario.id);
              }}
              className="p-1 text-gray-400 hover:text-red-600 transition-colors"
              title="Delete scenario"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}