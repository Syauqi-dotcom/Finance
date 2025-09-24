import { TripItem, Scenario, ScenarioItem, CategoryTotal, Recommendation } from '../types';

const EXCHANGE_RATES = {
  IDR: 1,
  SGD: 11500, // 1 SGD = 11,500 IDR (approximate)
  USD: 15000, // 1 USD = 15,000 IDR (approximate)
  EUR: 16500, // 1 EUR = 16,500 IDR (approximate)
};

export function convertToIDR(amount: number, currency: string): number {
  return amount * (EXCHANGE_RATES[currency as keyof typeof EXCHANGE_RATES] || 1);
}

export function formatCurrency(amount: number, currency: string): string {
  const formatters = {
    IDR: new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }),
    SGD: new Intl.NumberFormat('en-SG', { style: 'currency', currency: 'SGD' }),
    USD: new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }),
    EUR: new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }),
  };
  
  const formatter = formatters[currency as keyof typeof formatters];
  return formatter ? formatter.format(amount) : `${currency} ${amount.toLocaleString()}`;
}

export function calculateItemTotal(item: TripItem): number {
  return item.price * item.quantity;
}

export function calculateScenarioTotal(scenario: Scenario, allItems: TripItem[]): number {
  return scenario.items.reduce((total, scenarioItem) => {
    const item = allItems.find(i => i.id === scenarioItem.itemId);
    if (!item) return total;
    
    const price = scenarioItem.overridePrice ?? item.price;
    const itemTotal = price * scenarioItem.quantity;
    return total + convertToIDR(itemTotal, item.currency);
  }, 0);
}

export function calculateCategoryTotals(scenario: Scenario, allItems: TripItem[]): CategoryTotal[] {
  const categoryMap = new Map<string, { total: number; items: number; currency: string }>();
  
  scenario.items.forEach(scenarioItem => {
    const item = allItems.find(i => i.id === scenarioItem.itemId);
    if (!item) return;
    
    const price = scenarioItem.overridePrice ?? item.price;
    const itemTotal = price * scenarioItem.quantity;
    const totalInIDR = convertToIDR(itemTotal, item.currency);
    
    const existing = categoryMap.get(item.type) || { total: 0, items: 0, currency: 'IDR' };
    categoryMap.set(item.type, {
      total: existing.total + totalInIDR,
      items: existing.items + 1,
      currency: 'IDR',
    });
  });
  
  return Array.from(categoryMap.entries()).map(([type, data]) => ({
    type: type as TripItem['type'],
    total: data.total,
    currency: data.currency,
    items: data.items,
  }));
}

export function generateRecommendations(
  scenarios: Scenario[],
  allItems: TripItem[],
  userBudget?: number | null
): Recommendation[] {
  if (scenarios.length === 0) return [];
  
  const scenariosWithTotals = scenarios.map(scenario => ({
    scenario,
    total: calculateScenarioTotal(scenario, allItems),
  }));
  
  const recommendations: Recommendation[] = [];
  
  // Cheapest scenario
  const cheapest = scenariosWithTotals.reduce((min, current) =>
    current.total < min.total ? current : min
  );
  recommendations.push({
    scenario: cheapest.scenario,
    reason: `Opsi termurah dengan total ${formatCurrency(cheapest.total, 'IDR')}`,
    badge: 'cheapest',
  });
  
  // Best value (considering refundable/promo tags)
  const bestValue = scenariosWithTotals.reduce((best, current) => {
    const currentValueScore = calculateValueScore(current.scenario, allItems);
    const bestValueScore = calculateValueScore(best.scenario, allItems);
    return currentValueScore > bestValueScore ? current : best;
  });
  
  if (bestValue.scenario.id !== cheapest.scenario.id) {
    recommendations.push({
      scenario: bestValue.scenario,
      reason: 'Nilai terbaik dengan fitur premium dan fleksibilitas',
      badge: 'best-value',
    });
  }
  
  // Within budget
  if (userBudget) {
    const withinBudget = scenariosWithTotals
      .filter(s => s.total <= userBudget)
      .sort((a, b) => a.total - b.total)[0];
    
    if (withinBudget && withinBudget.scenario.id !== cheapest.scenario.id) {
      recommendations.push({
        scenario: withinBudget.scenario,
        reason: `Sesuai anggaran Anda ${formatCurrency(userBudget, 'IDR')}`,
        badge: 'within-budget',
      });
    }
  }
  
  return recommendations.slice(0, 3);
}

function calculateValueScore(scenario: Scenario, allItems: TripItem[]): number {
  let score = 0;
  scenario.items.forEach(scenarioItem => {
    const item = allItems.find(i => i.id === scenarioItem.itemId);
    if (!item) return;
    
    // Add points for valuable tags
    if (item.tags.includes('refundable')) score += 2;
    if (item.tags.includes('promo')) score += 1;
    if (item.tags.includes('premium')) score += 1;
  });
  return score;
}

export function validateItem(item: Partial<TripItem>): string[] {
  const errors: string[] = [];
  
  if (!item.title?.trim()) {
    errors.push('Nama item wajib diisi');
  }
  
  if (!item.bookingLink?.trim()) {
    errors.push('Link booking wajib diisi');
  } else {
    try {
      new URL(item.bookingLink);
    } catch {
      errors.push('Link booking harus berupa URL yang valid');
    }
  }
  
  if (typeof item.price !== 'number' || item.price < 0) {
    errors.push('Harga harus berupa angka positif');
  }
  
  if (typeof item.quantity !== 'number' || item.quantity < 1) {
    errors.push('Jumlah harus minimal 1');
  }
  
  return errors;
}