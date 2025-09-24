import React, { useState } from 'react';
import { AppProvider } from './context/AppContext';
import { Header } from './components/Header';
import { Navigation } from './components/Navigation';
import { ItemLibrary } from './components/ItemLibrary/ItemLibrary';
import { ScenariosTab } from './components/Scenarios/ScenariosTab';
import { AnalysisTab } from './components/Analysis/AnalysisTab';
import { ExportTab } from './components/Export/ExportTab';

function AppContent() {
  const [activeTab, setActiveTab] = useState('items');

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'items':
        return <ItemLibrary />;
      case 'scenarios':
        return <ScenariosTab />;
      case 'analysis':
        return <AnalysisTab />;
      case 'export':
        return <ExportTab />;
      default:
        return <ItemLibrary />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />

      <main className="flex-grow container mx-auto px-4 py-6">
        {renderActiveTab()}
      </main>

      <footer className="bg-white border-t border-gray-200 fixed bottom-0 w-full">
        <div className="container mx-auto px-4 py-6">
          <div className="text-center text-sm text-gray-500">
            <p>&copy; 2025 Semangat Quantum guys. Made with ❤️ for smart travelers.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;