import React, { useState, useEffect } from 'react';
import { Scenario, TripItem, ScenarioItem } from '../../types';
import { formatCurrency, calculateItemTotal } from '../../utils/calculations';
import { X, Plus, Minus, Search } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

interface ScenarioFormProps {
  scenario?: Scenario | null;
  allItems: TripItem[];
  onSubmit: (scenario: Scenario) => void;
  onCancel: () => void;
}

export function ScenarioForm({ scenario, allItems, onSubmit, onCancel }: ScenarioFormProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedItems, setSelectedItems] = useState<ScenarioItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showItemList, setShowItemList] = useState(false);

  useEffect(() => {
    if (scenario) {
      setName(scenario.name);
      setDescription(scenario.description || '');
      setSelectedItems([...scenario.items]);
    }
  }, [scenario]);

  const filteredItems = allItems.filter(item =>
    item.title.toLowerCase().includes(searchTerm.toLowerCase()) &&
    !selectedItems.find(si => si.itemId === item.id)
  );

  const handleAddItem = (item: TripItem) => {
    const newScenarioItem: ScenarioItem = {
      itemId: item.id,
      quantity: 1,
      notes: '',
    };
    setSelectedItems(prev => [...prev, newScenarioItem]);
    setSearchTerm('');
    setShowItemList(false);
  };

  const handleUpdateItem = (itemId: string, updates: Partial<ScenarioItem>) => {
    setSelectedItems(prev =>
      prev.map(item => item.itemId === itemId ? { ...item, ...updates } : item)
    );
  };

  const handleRemoveItem = (itemId: string) => {
    setSelectedItems(prev => prev.filter(item => item.itemId !== itemId));
  };

  const calculateTotal = () => {
    return selectedItems.reduce((total, scenarioItem) => {
      const item = allItems.find(i => i.id === scenarioItem.itemId);
      if (!item) return total;
      const price = scenarioItem.overridePrice ?? item.price;
      return total + (price * scenarioItem.quantity);
    }, 0);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) {
      alert('Scenario name is required');
      return;
    }
    
    if (selectedItems.length === 0) {
      alert('Please add at least one item to the scenario');
      return;
    }

    const now = new Date();
    const newScenario: Scenario = {
      id: scenario?.id || uuidv4(),
      name: name.trim(),
      description: description.trim(),
      items: selectedItems,
      totalCost: calculateTotal(),
      createdAt: scenario?.createdAt || now,
      updatedAt: now,
    };

    onSubmit(newScenario);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-lg font-semibold">
            {scenario ? 'Edit Scenario' : 'Create New Scenario'}
          </h2>
          <button
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Scenario Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., Budget Trip, Luxury Experience"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={2}
                placeholder="Describe this scenario..."
              />
            </div>
          </div>

          {/* Add Items Section */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium text-gray-900">Items in Scenario</h3>
              <button
                type="button"
                onClick={() => setShowItemList(!showItemList)}
                className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 transition-colors"
              >
                <Plus className="h-4 w-4" />
                <span>Add Item</span>
              </button>
            </div>

            {showItemList && (
              <div className="mb-4 p-3 border border-gray-200 rounded-md bg-gray-50">
                <div className="relative mb-3">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <input
                    type="text"
                    placeholder="Search items to add..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="max-h-48 overflow-y-auto space-y-2">
                  {filteredItems.map(item => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-2 bg-white rounded border hover:bg-gray-50 cursor-pointer"
                      onClick={() => handleAddItem(item)}
                    >
                      <div>
                        <p className="font-medium text-sm">{item.title}</p>
                        <p className="text-xs text-gray-500 capitalize">{item.type}</p>
                      </div>
                      <p className="text-sm font-medium">
                        {formatCurrency(item.price, item.currency)}
                      </p>
                    </div>
                  ))}
                  {filteredItems.length === 0 && (
                    <p className="text-sm text-gray-500 text-center py-4">
                      {searchTerm ? 'No items match your search' : 'All items already added'}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Selected Items */}
            <div className="space-y-3">
              {selectedItems.map(scenarioItem => {
                const item = allItems.find(i => i.id === scenarioItem.itemId);
                if (!item) return null;

                const currentPrice = scenarioItem.overridePrice ?? item.price;
                const itemTotal = currentPrice * scenarioItem.quantity;

                return (
                  <div key={scenarioItem.itemId} className="border border-gray-200 rounded-md p-3">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h4 className="font-medium text-sm">{item.title}</h4>
                        <p className="text-xs text-gray-500 capitalize">{item.type}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(scenarioItem.itemId)}
                        className="text-red-400 hover:text-red-600 transition-colors"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Quantity
                        </label>
                        <div className="flex items-center space-x-2">
                          <button
                            type="button"
                            onClick={() => handleUpdateItem(scenarioItem.itemId, {
                              quantity: Math.max(1, scenarioItem.quantity - 1)
                            })}
                            className="p-1 text-gray-400 hover:text-gray-600"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="font-medium">{scenarioItem.quantity}</span>
                          <button
                            type="button"
                            onClick={() => handleUpdateItem(scenarioItem.itemId, {
                              quantity: scenarioItem.quantity + 1
                            })}
                            className="p-1 text-gray-400 hover:text-gray-600"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Override Price ({item.currency})
                        </label>
                        <input
                          type="number"
                          value={scenarioItem.overridePrice || ''}
                          onChange={(e) => handleUpdateItem(scenarioItem.itemId, {
                            overridePrice: e.target.value ? Number(e.target.value) : undefined
                          })}
                          className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                          placeholder={item.price.toString()}
                        />
                      </div>
                    </div>

                    <div className="mt-2 text-right">
                      <span className="text-sm font-medium">
                        Total: {formatCurrency(itemTotal, item.currency)}
                      </span>
                    </div>
                  </div>
                );
              })}

              {selectedItems.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <p>No items selected yet</p>
                  <p className="text-sm">Click "Add Item" to get started</p>
                </div>
              )}
            </div>
          </div>

          {selectedItems.length > 0 && (
            <div className="bg-gray-50 p-4 rounded-md mb-6">
              <div className="flex items-center justify-between">
                <span className="font-medium">Scenario Total:</span>
                <span className="text-lg font-bold">
                  {formatCurrency(calculateTotal(), 'IDR')}
                </span>
              </div>
            </div>
          )}

          <div className="flex space-x-3">
            <button
              type="submit"
              className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors font-medium"
            >
              {scenario ? 'Update Scenario' : 'Create Scenario'}
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-400 transition-colors font-medium"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}