import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { prepareExportData, exportToCSV, exportToXLSX } from '../../utils/export';
import { Download, FileText, Table, Check } from 'lucide-react';

export function ExportTab() {
  const { state } = useApp();
  const [selectedScenarios, setSelectedScenarios] = useState<string[]>([]);
  const [exportFormat, setExportFormat] = useState<'csv' | 'xlsx'>('xlsx');
  const [isExporting, setIsExporting] = useState(false);

  const handleScenarioToggle = (scenarioId: string) => {
    setSelectedScenarios(prev => 
      prev.includes(scenarioId)
        ? prev.filter(id => id !== scenarioId)
        : [...prev, scenarioId]
    );
  };

  const handleSelectAll = () => {
    if (selectedScenarios.length === state.scenarios.length) {
      setSelectedScenarios([]);
    } else {
      setSelectedScenarios(state.scenarios.map(s => s.id));
    }
  };

  const handleExport = async () => {
    if (selectedScenarios.length === 0) {
      alert('Please select at least one scenario to export');
      return;
    }

    setIsExporting(true);
    
    try {
      const scenariosToExport = state.scenarios.filter(s => 
        selectedScenarios.includes(s.id)
      );
      
      const exportData = prepareExportData(scenariosToExport, state.items);
      
      if (exportFormat === 'csv') {
        exportToCSV(exportData, `travel-budget-${new Date().toISOString().split('T')[0]}.csv`);
      } else {
        exportToXLSX(
          exportData, 
          scenariosToExport, 
          state.items, 
          `travel-budget-${new Date().toISOString().split('T')[0]}.xlsx`
        );
      }
      
      // Reset selection after export
      setSelectedScenarios([]);
    } catch (error) {
      console.error('Export failed:', error);
      alert('Export failed. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  if (state.scenarios.length === 0) {
    return (
      <div className="text-center py-12">
        <Download className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No data to export</h3>
        <p className="text-gray-500">
          Create some scenarios first to export your travel budget data
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3">
        <Download className="h-6 w-6 text-gray-600" />
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Export Data</h2>
          <p className="text-sm text-gray-500">
            Export your travel scenarios to spreadsheet formats
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Export Settings */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Export Settings</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Export Format
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setExportFormat('xlsx')}
                  className={`flex items-center space-x-3 p-3 rounded-lg border-2 transition-all ${
                    exportFormat === 'xlsx'
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Table className="h-5 w-5" />
                  <div className="text-left">
                    <p className="font-medium">Excel (.xlsx)</p>
                    <p className="text-xs">With active hyperlinks</p>
                  </div>
                </button>
                
                <button
                  onClick={() => setExportFormat('csv')}
                  className={`flex items-center space-x-3 p-3 rounded-lg border-2 transition-all ${
                    exportFormat === 'csv'
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <FileText className="h-5 w-5" />
                  <div className="text-left">
                    <p className="font-medium">CSV (.csv)</p>
                    <p className="text-xs">Simple text format</p>
                  </div>
                </button>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700">
                  Select Scenarios to Export
                </label>
                <button
                  onClick={handleSelectAll}
                  className="text-sm text-blue-600 hover:text-blue-700 transition-colors"
                >
                  {selectedScenarios.length === state.scenarios.length ? 'Deselect All' : 'Select All'}
                </button>
              </div>
              
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {state.scenarios.map(scenario => (
                  <label
                    key={scenario.id}
                    className="flex items-center space-x-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedScenarios.includes(scenario.id)}
                      onChange={() => handleScenarioToggle(scenario.id)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{scenario.name}</p>
                      <p className="text-sm text-gray-500">
                        {scenario.items.length} items • {scenario.createdAt.toLocaleDateString('id-ID')}
                      </p>
                    </div>
                    {selectedScenarios.includes(scenario.id) && (
                      <Check className="h-4 w-4 text-green-600" />
                    )}
                  </label>
                ))}
              </div>
            </div>

            <button
              onClick={handleExport}
              disabled={selectedScenarios.length === 0 || isExporting}
              className="w-full flex items-center justify-center space-x-2 bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              <Download className="h-4 w-4" />
              <span>
                {isExporting ? 'Exporting...' : `Export ${selectedScenarios.length} Scenario${selectedScenarios.length !== 1 ? 's' : ''}`}
              </span>
            </button>
          </div>
        </div>

        {/* Export Preview */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Export Preview</h3>
          
          {selectedScenarios.length > 0 ? (
            <div className="space-y-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-2">Export Contents:</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Scenario names and descriptions</li>
                  <li>• Item details (name, type, price, quantity)</li>
                  <li>• Total costs per item and scenario</li>
                  <li>• Currency information</li>
                  <li>• Booking links (clickable in Excel)</li>
                  <li>• Notes and tags</li>
                </ul>
              </div>

              <div className="border-t border-gray-200 pt-4">
                <h4 className="font-medium text-gray-900 mb-2">Selected Scenarios:</h4>
                <div className="space-y-2">
                  {state.scenarios
                    .filter(s => selectedScenarios.includes(s.id))
                    .map(scenario => (
                      <div key={scenario.id} className="flex items-center justify-between text-sm">
                        <span className="text-gray-900">{scenario.name}</span>
                        <span className="text-gray-500">{scenario.items.length} items</span>
                      </div>
                    ))}
                </div>
              </div>

              {exportFormat === 'xlsx' && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <p className="text-blue-800 text-sm">
                    <strong>Excel Features:</strong> The exported file will include multiple sheets 
                    (Summary & Details) with active hyperlinks to booking sites.
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <p>Select scenarios to see export preview</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}