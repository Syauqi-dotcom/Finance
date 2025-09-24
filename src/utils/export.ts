import * as XLSX from 'xlsx';
import Papa from 'papaparse';
import { Scenario, TripItem, ExportData } from '../types';
import { formatCurrency } from './calculations';

export function prepareExportData(scenarios: Scenario[], allItems: TripItem[]): ExportData[] {
  const exportData: ExportData[] = [];
  
  scenarios.forEach(scenario => {
    scenario.items.forEach(scenarioItem => {
      const item = allItems.find(i => i.id === scenarioItem.itemId);
      if (!item) return;
      
      const unitPrice = scenarioItem.overridePrice ?? item.price;
      const totalPrice = unitPrice * scenarioItem.quantity;
      
      exportData.push({
        scenarioName: scenario.name,
        itemId: item.id,
        itemTitle: item.title,
        type: item.type,
        unitPrice,
        quantity: scenarioItem.quantity,
        totalPrice,
        currency: item.currency,
        category: item.type,
        notes: scenarioItem.notes || item.notes || '',
        bookingLink: item.bookingLink,
      });
    });
  });
  
  return exportData;
}

export function exportToCSV(data: ExportData[], filename: string = 'travel-budget.csv'): void {
  const csv = Papa.unparse(data);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  downloadBlob(blob, filename);
}

export function exportToXLSX(data: ExportData[], scenarios: Scenario[], allItems: TripItem[], filename: string = 'travel-budget.xlsx'): void {
  const workbook = XLSX.utils.book_new();
  
  // Summary sheet
  const summaryData = scenarios.map(scenario => {
    const total = scenario.items.reduce((sum, scenarioItem) => {
      const item = allItems.find(i => i.id === scenarioItem.itemId);
      if (!item) return sum;
      const price = scenarioItem.overridePrice ?? item.price;
      return sum + (price * scenarioItem.quantity);
    }, 0);
    
    return {
      'Scenario Name': scenario.name,
      'Description': scenario.description || '',
      'Total Items': scenario.items.length,
      'Total Cost (IDR)': formatCurrency(total, 'IDR'),
      'Created': scenario.createdAt.toLocaleDateString('id-ID'),
    };
  });
  
  const summarySheet = XLSX.utils.json_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');
  
  // Detail sheet with hyperlinks
  const detailData = data.map(row => ({
    'Scenario': row.scenarioName,
    'Item': row.itemTitle,
    'Type': row.type,
    'Unit Price': row.unitPrice,
    'Currency': row.currency,
    'Quantity': row.quantity,
    'Total Price': row.totalPrice,
    'Notes': row.notes,
    'Booking Link': row.bookingLink,
  }));
  
  const detailSheet = XLSX.utils.json_to_sheet(detailData);
  
  // Add hyperlinks to booking links
  const range = XLSX.utils.decode_range(detailSheet['!ref'] || 'A1');
  for (let row = 1; row <= range.e.r; row++) {
    const cellAddress = XLSX.utils.encode_cell({ r: row, c: 8 }); // Column I (Booking Link)
    const cell = detailSheet[cellAddress];
    if (cell && cell.v && typeof cell.v === 'string' && cell.v.startsWith('http')) {
      cell.l = { Target: cell.v, Tooltip: 'Click to open booking link' };
    }
  }
  
  XLSX.utils.book_append_sheet(workbook, detailSheet, 'Details');
  
  // Write and download
  const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  downloadBlob(blob, filename);
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}