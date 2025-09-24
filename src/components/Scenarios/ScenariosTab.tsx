import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Scenario } from '../../types';
import { ScenarioCard } from './ScenarioCard';
import { ScenarioForm } from './ScenarioForm';
import { Layers, Plus, Target } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { formatCurrency } from '../../utils/calculations';

export function ScenariosTab() {
  const { state, dispatch } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [editingScenario, setEditingScenario] = useState<Scenario | null>(null);
  const [userBudget, setUserBudget] = useState<string>(state.userBudget?.toString() || '');

  const handleSubmitScenario = (scenario: Scenario) => {
    if (editingScenario) {
      dispatch({ type: 'UPDATE_SCENARIO', payload: scenario });
    } else {
      dispatch({ type: 'ADD_SCENARIO', payload: scenario });
    }
    setShowForm(false);
    setEditingScenario(null);
  };

  const handleEditScenario = (scenario: Scenario) => {
    setEditingScenario(scenario);
    setShowForm(true);
  };

  const handleDuplicateScenario = (scenario: Scenario) => {
    const duplicatedScenario: Scenario = {
      ...scenario,
      id: uuidv4(),
      name: `${scenario.name} (Copy)`,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    dispatch({ type: 'ADD_SCENARIO', payload: duplicatedScenario });
  };

  const handleDeleteScenario = (id: string) => {
    if (confirm('Are you sure you want to delete this scenario?')) {
      dispatch({ type: 'DELETE_SCENARIO', payload: id });
    }
  };

  const handleSelectScenario = (id: string) => {
    dispatch({ 
      type: 'SELECT_SCENARIO', 
      payload: state.selectedScenario === id ? null : id 
    });
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingScenario(null);
  };

  const handleBudgetChange = (value: string) => {
    setUserBudget(value);
    const numericValue = value ? Number(value) : null;
    dispatch({ type: 'SET_BUDGET', payload: numericValue });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Layers className="h-6 w-6 text-gray-600" />
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Travel Scenarios</h2>
            <p className="text-sm text-gray-500">{state.scenarios.length} scenarios created</p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            <Target className="h-4 w-4 text-gray-500" />
            <label htmlFor="budget" className="text-sm font-medium text-gray-700">Budget:</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-sm">IDR</span>
              <input
                id="budget"
                type="number"
                value={userBudget}
                onChange={(e) => handleBudgetChange(e.target.value)}
                className="pl-12 pr-4 py-2 w-40 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Set budget..."
              />
            </div>
          </div>
          <button
            onClick={() => setShowForm(true)}
            disabled={state.items.length === 0}
            className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            <Plus className="h-4 w-4" />
            <span>Create Scenario</span>
          </button>
        </div>
      </div>

      {state.items.length === 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-blue-800">
            You need to add items to your library first before creating scenarios. 
            Go to the Item Library tab to get started.
          </p>
        </div>
      )}

      {state.userBudget && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <Target className="h-5 w-5 text-emerald-600" />
            <span className="font-medium text-emerald-800">
              Budget set: {formatCurrency(state.userBudget, 'IDR')}
            </span>
          </div>
        </div>
      )}

      {/* Scenarios Grid */}
      {state.scenarios.length === 0 ? (
        <div className="text-center py-12">
          <Layers className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No scenarios yet</h3>
          <p className="text-gray-500 mb-4">
            Create different travel scenarios to compare costs and options
          </p>
          {state.items.length > 0 && (
            <button
              onClick={() => setShowForm(true)}
              className="inline-flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>Create Your First Scenario</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {state.scenarios.map(scenario => (
            <ScenarioCard
              key={scenario.id}
              scenario={scenario}
              allItems={state.items}
              onEdit={handleEditScenario}
              onDuplicate={handleDuplicateScenario}
              onDelete={handleDeleteScenario}
              onSelect={handleSelectScenario}
              isSelected={state.selectedScenario === scenario.id}
            />
          ))}
        </div>
      )}

      {/* Scenario Form Modal */}
      {showForm && (
        <ScenarioForm
          scenario={editingScenario}
          allItems={state.items}
          onSubmit={handleSubmitScenario}
          onCancel={handleCloseForm}
        />
      )}
    </div>
  );
}