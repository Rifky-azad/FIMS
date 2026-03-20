import Topbar from '@/components/layout/Topbar';
import GrandTotalsCard from '@/components/dashboard/GrandTotalsCard';
import StorageSummaryGrid from '@/components/dashboard/StorageSummaryGrid';
import FuelStockChart from '@/components/dashboard/FuelStockChart';
import TrendChart from '@/components/dashboard/TrendChart';
import { supabaseServer } from '@/lib/supabase/server';

async function getDashboardData() {
  const { data: storages } = await supabaseServer
    .from('storages')
    .select('*')
    .order('city')
    .order('fuel_type');

  const { data: transactions } = await supabaseServer
    .from('transactions')
    .select('storage_id, balance, date, fuel_type, order_qty, upload_qty')
    .order('date', { ascending: false });

  const latestByStorage: Record<number, number> = {};
  for (const tx of (transactions ?? [])) {
    if (!(tx.storage_id in latestByStorage)) {
      latestByStorage[tx.storage_id] = tx.balance;
    }
  }

  const summary = (storages ?? []).map((s) => ({
    storage: s,
    latest_balance: latestByStorage[s.id] ?? 0,
  }));

  const grandTotals = { Petrol: 0, Diesel: 0, LPG: 0, total: 0 };
  for (const item of summary) {
    const ft = item.storage.fuel_type as keyof typeof grandTotals;
    if (ft in grandTotals) {
      (grandTotals[ft] as number) += item.latest_balance;
      grandTotals.total += item.latest_balance;
    }
  }

  const cityChart: Record<string, { city: string; Petrol: number; Diesel: number; LPG: number }> = {};
  for (const item of summary) {
    const city = item.storage.city;
    if (!cityChart[city]) cityChart[city] = { city, Petrol: 0, Diesel: 0, LPG: 0 };
    const ft = item.storage.fuel_type as 'Petrol' | 'Diesel' | 'LPG';
    cityChart[city][ft] = item.latest_balance;
  }

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const { data: recentTx } = await supabaseServer
    .from('transactions')
    .select('date, fuel_type, order_qty, upload_qty')
    .gte('date', thirtyDaysAgo.toISOString().split('T')[0])
    .order('date');

  const trendMap: Record<string, { date: string; Petrol: number; Diesel: number; LPG: number }> = {};
  for (const tx of (recentTx ?? [])) {
    if (!trendMap[tx.date]) trendMap[tx.date] = { date: tx.date, Petrol: 0, Diesel: 0, LPG: 0 };
    const ft = tx.fuel_type as 'Petrol' | 'Diesel' | 'LPG';
    trendMap[tx.date][ft] += tx.order_qty + tx.upload_qty;
  }

  return {
    summary,
    grandTotals,
    cityChart: Object.values(cityChart),
    trend: Object.values(trendMap),
  };
}

export default async function DashboardPage() {
  const data = await getDashboardData();

  return (
    <div>
      <Topbar title="Dashboard" subtitle="Fuel inventory overview across all storages" />
      <div className="p-6 space-y-6">
        <GrandTotalsCard totals={data.grandTotals} />
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <FuelStockChart data={data.cityChart} />
          <TrendChart data={data.trend} />
        </div>
        <StorageSummaryGrid summary={data.summary} />
      </div>
    </div>
  );
}
