import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { TripItem, Scenario } from '../types';

interface AppState {
  items: TripItem[];
  scenarios: Scenario[];
  selectedScenario: string | null;
  userBudget: number | null;
}

type AppAction =
  | { type: 'ADD_ITEM'; payload: TripItem }
  | { type: 'UPDATE_ITEM'; payload: TripItem }
  | { type: 'DELETE_ITEM'; payload: string }
  | { type: 'ADD_SCENARIO'; payload: Scenario }
  | { type: 'UPDATE_SCENARIO'; payload: Scenario }
  | { type: 'DELETE_SCENARIO'; payload: string }
  | { type: 'SELECT_SCENARIO'; payload: string | null }
  | { type: 'SET_BUDGET'; payload: number | null }
  | { type: 'LOAD_DATA'; payload: Partial<AppState> };

const initialState: AppState = {
  items: [],
  scenarios: [],
  selectedScenario: null,
  userBudget: null,
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'ADD_ITEM':
      return { ...state, items: [...state.items, action.payload] };
    case 'UPDATE_ITEM':
      return {
        ...state,
        items: state.items.map(item =>
          item.id === action.payload.id ? action.payload : item
        ),
      };
    case 'DELETE_ITEM':
      return {
        ...state,
        items: state.items.filter(item => item.id !== action.payload),
      };
    case 'ADD_SCENARIO':
      return { ...state, scenarios: [...state.scenarios, action.payload] };
    case 'UPDATE_SCENARIO':
      return {
        ...state,
        scenarios: state.scenarios.map(scenario =>
          scenario.id === action.payload.id ? action.payload : scenario
        ),
      };
    case 'DELETE_SCENARIO':
      return {
        ...state,
        scenarios: state.scenarios.filter(scenario => scenario.id !== action.payload),
        selectedScenario: state.selectedScenario === action.payload ? null : state.selectedScenario,
      };
    case 'SELECT_SCENARIO':
      return { ...state, selectedScenario: action.payload };
    case 'SET_BUDGET':
      return { ...state, userBudget: action.payload };
    case 'LOAD_DATA':
      return { ...state, ...action.payload };
    default:
      return state;
  }
}

const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
} | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Load data from localStorage on mount
  React.useEffect(() => {
    const savedData = localStorage.getItem('travel-planner-data');
    if (savedData) {
      try {
        const parsedData = JSON.parse(savedData);
        // Convert date strings back to Date objects
        if (parsedData.items) {
          parsedData.items = parsedData.items.map((item: any) => ({
            ...item,
            createdAt: new Date(item.createdAt),
            updatedAt: new Date(item.updatedAt),
          }));
        }
        if (parsedData.scenarios) {
          parsedData.scenarios = parsedData.scenarios.map((scenario: any) => ({
            ...scenario,
            createdAt: new Date(scenario.createdAt),
            updatedAt: new Date(scenario.updatedAt),
          }));
        }
        dispatch({ type: 'LOAD_DATA', payload: parsedData });
      } catch (error) {
        console.error('Error loading saved data:', error);
      }
    }
  }, []);

  // Save data to localStorage whenever state changes
  React.useEffect(() => {
    localStorage.setItem('travel-planner-data', JSON.stringify(state));
  }, [state]);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}