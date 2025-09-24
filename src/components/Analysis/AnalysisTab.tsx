import React from 'react';
import { useApp } from '../../context/AppContext';
import { ScenarioComparison } from './ScenarioComparison';
import { CategoryBreakdown } from './CategoryBreakdown';
import { Recommendations } from './Recommendations';
import { BarChart3, TrendingUp, Award } from 'lucide-react';

export function AnalysisTab() {
  const { state } = useApp();
  const selectedScenario = state.scenarios.find(s => s.id === state.selectedScenario);

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3">
        <BarChart3 className="h-6 w-6 text-gray-600" />
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Financial Analysis</h2>
          <p className="text-sm text-gray-500">
            Compare scenarios and analyze spending patterns
          </p>
        </div>
      </div>

      {state.scenarios.length === 0 ? (
        <div className="text-center py-12">
          <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No data to analyze</h3>
          <p className="text-gray-500">
            Create some scenarios first to see detailed analysis and comparisons
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Recommendations */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center space-x-2 mb-4">
              <Award className="h-5 w-5 text-emerald-600" />
              <h3 className="text-lg font-semibold text-gray-900">Smart Recommendations</h3>
            </div>
            <Recommendations />
          </div>

          {/* Scenario Comparison */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Scenario Comparison</h3>
            <ScenarioComparison />
          </div>

          {/* Category Breakdown */}
          {selectedScenario && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Category Breakdown: {selectedScenario.name}
              </h3>
              <CategoryBreakdown scenario={selectedScenario} />
            </div>
          )}

          {!selectedScenario && state.scenarios.length > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-blue-800">
                Select a scenario from the Scenarios tab to see detailed category breakdown.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}