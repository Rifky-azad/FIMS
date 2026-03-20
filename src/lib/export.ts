import * as XLSX from 'xlsx';
import { Transaction } from '@/types';
import { format } from 'date-fns';

export function buildExcelWorkbook(transactions: Transaction[]): Buffer {
  const wb = XLSX.utils.book_new();

  // Sheet 1: Transactions
  const txData = transactions.map((t) => ({
    Date: t.date,
    Storage: t.storage?.name ?? t.storage_id,
    City: t.storage?.city ?? '',
    Customer: t.customer?.name ?? 'N/A',
    'Fuel Type': t.fuel_type,
    'Opening Stock': t.opening_stock,
    'Order Qty': t.order_qty,
    'Upload Qty': t.upload_qty,
    Balance: t.balance,
    Notes: t.notes ?? '',
  }));

  const ws1 = XLSX.utils.json_to_sheet(txData);
  ws1['!cols'] = [
    { wch: 12 }, { wch: 18 }, { wch: 12 }, { wch: 20 },
    { wch: 12 }, { wch: 15 }, { wch: 12 }, { wch: 12 }, { wch: 12 }, { wch: 25 },
  ];
  XLSX.utils.book_append_sheet(wb, ws1, 'Transactions');

  // Sheet 2: Summary by Storage
  const summaryMap: Record<string, { city: string; fuel_type: string; total_balance: number; count: number }> = {};
  for (const t of transactions) {
    const key = t.storage?.name ?? String(t.storage_id);
    if (!summaryMap[key]) {
      summaryMap[key] = {
        city: t.storage?.city ?? '',
        fuel_type: t.storage?.fuel_type ?? t.fuel_type,
        total_balance: 0,
        count: 0,
      };
    }
    summaryMap[key].total_balance += t.balance;
    summaryMap[key].count += 1;
  }

  const summaryData = Object.entries(summaryMap).map(([name, v]) => ({
    Storage: name,
    City: v.city,
    'Fuel Type': v.fuel_type,
    'Total Balance': v.total_balance,
    Transactions: v.count,
  }));

  const ws2 = XLSX.utils.json_to_sheet(summaryData);
  ws2['!cols'] = [{ wch: 18 }, { wch: 12 }, { wch: 12 }, { wch: 15 }, { wch: 14 }];
  XLSX.utils.book_append_sheet(wb, ws2, 'Summary');

  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
}

export function buildCsvString(transactions: Transaction[]): string {
  const headers = ['Date', 'Storage', 'City', 'Customer', 'Fuel Type', 'Opening Stock', 'Order Qty', 'Upload Qty', 'Balance', 'Notes'];
  const rows = transactions.map((t) => [
    t.date,
    t.storage?.name ?? t.storage_id,
    t.storage?.city ?? '',
    t.customer?.name ?? 'N/A',
    t.fuel_type,
    t.opening_stock,
    t.order_qty,
    t.upload_qty,
    t.balance,
    t.notes ?? '',
  ]);
  return [headers, ...rows].map((r) => r.map((v) => `"${v}"`).join(',')).join('\n');
}

export function todayString(): string {
  return format(new Date(), 'yyyy-MM-dd');
}
