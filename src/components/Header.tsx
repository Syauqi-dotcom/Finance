import React from 'react';
import { Plane, Calculator, MapPin } from 'lucide-react';

export function Header() {
  return (
    <header className="bg-gradient-to-r from-blue-600 to-emerald-600 text-white shadow-lg">
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2">
              <MapPin className="h-8 w-8" />
              <Plane className="h-6 w-6" />
              <MapPin className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Travel Budget Planner</h1>
              <p className="text-blue-100 text-sm">Yogyakarta → Singapore</p>
            </div>
          </div>
          <div className="hidden md:flex items-center space-x-2 bg-white/10 rounded-lg px-4 py-2">
            <Calculator className="h-5 w-5" />
            <span className="text-sm font-medium">Smart Financial Planning</span>
          </div>
        </div>
      </div>
    </header>
  );
}