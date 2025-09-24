export interface TripItem {
  id: string;
  title: string;
  type: 'flight' | 'accommodation' | 'meal' | 'transport' | 'activity' | 'other';
  price: number;
  unit: string;
  quantity: number;
  currency: 'IDR' | 'SGD' | 'USD' | 'EUR';
  total: number;
  bookingLink: string;
  notes?: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Scenario {
  id: string;
  name: string;
  description?: string;
  items: ScenarioItem[];
  totalCost: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ScenarioItem {
  itemId: string;
  quantity: number;
  overridePrice?: number;
  notes?: string;
}

export interface CategoryTotal {
  type: TripItem['type'];
  total: number;
  currency: string;
  items: number;
}

export interface Recommendation {
  scenario: Scenario;
  reason: string;
  badge: 'cheapest' | 'best-value' | 'within-budget';
}

export interface ExportData {
  scenarioName: string;
  itemId: string;
  itemTitle: string;
  type: string;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
  currency: string;
  category: string;
  notes: string;
  bookingLink: string;
}