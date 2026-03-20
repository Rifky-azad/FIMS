import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase/server';

export async function GET() {
  // Get all storages
  const { data: storages, error: storagesError } = await supabaseServer
    .from('storages')
    .select('*')
    .order('city')
    .order('fuel_type');

  if (storagesError) return NextResponse.json({ error: storagesError.message }, { status: 500 });

  // Get latest transaction balance per storage (most recent date)
  const { data: transactions, error: txError } = await supabaseServer
    .from('transactions')
    .select('storage_id, balance, date')
    .order('date', { ascending: false });

  if (txError) return NextResponse.json({ error: txError.message }, { status: 500 });

  // Map: pick the latest transaction per storage
  const latestByStorage: Record<number, number> = {};
  for (const tx of (transactions ?? [])) {
    if (!(tx.storage_id in latestByStorage)) {
      latestByStorage[tx.storage_id] = tx.balance;
    }
  }

  const summary = (storages ?? []).map((s: { id: number; city: string; fuel_type: string; name: string; created_at: string }) => ({
    storage: s,
    latest_balance: latestByStorage[s.id] ?? 0,
  }));

  // Grand totals by fuel type
  const grandTotals = { Petrol: 0, Diesel: 0, LPG: 0, total: 0 };
  for (const item of summary) {
    const ft = item.storage.fuel_type as keyof typeof grandTotals;
    if (ft in grandTotals) {
      (grandTotals[ft] as number) += item.latest_balance;
      grandTotals.total += item.latest_balance;
    }
  }

  // Chart data: group by city
  const cityChart: Record<string, { city: string; Petrol: number; Diesel: number; LPG: number }> = {};
  for (const item of summary) {
    const city = item.storage.city;
    if (!cityChart[city]) cityChart[city] = { city, Petrol: 0, Diesel: 0, LPG: 0 };
    const ft = item.storage.fuel_type as 'Petrol' | 'Diesel' | 'LPG';
    cityChart[city][ft] = item.latest_balance;
  }

  // Recent 30-day transaction trend
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const { data: recentTx } = await supabaseServer
    .from('transactions')
    .select('date, fuel_type, order_qty, upload_qty')
    .gte('date', thirtyDaysAgo.toISOString().split('T')[0])
    .order('date');

  // Group by date
  const trendMap: Record<string, { date: string; Petrol: number; Diesel: number; LPG: number }> = {};
  for (const tx of (recentTx ?? [])) {
    if (!trendMap[tx.date]) trendMap[tx.date] = { date: tx.date, Petrol: 0, Diesel: 0, LPG: 0 };
    const ft = tx.fuel_type as 'Petrol' | 'Diesel' | 'LPG';
    trendMap[tx.date][ft] += tx.order_qty + tx.upload_qty;
  }

  return NextResponse.json({
    summary,
    grandTotals,
    cityChart: Object.values(cityChart),
    trend: Object.values(trendMap),
  });
}
