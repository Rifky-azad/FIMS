import Topbar from '@/components/layout/Topbar';
import GrandTotalsCard from '@/components/dashboard/GrandTotalsCard';
import StorageSummaryGrid from '@/components/dashboard/StorageSummaryGrid';
import FuelStockChart from '@/components/dashboard/FuelStockChart';
import TrendChart from '@/components/dashboard/TrendChart';

async function getDashboardData() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
  const res = await fetch(`${baseUrl}/api/dashboard`, { cache: 'no-store' });
  if (!res.ok) return null;
  return res.json();
}

export default async function DashboardPage() {
  const data = await getDashboardData();

  const grandTotals = data?.grandTotals ?? { Petrol: 0, Diesel: 0, LPG: 0, total: 0 };
  const summary = data?.summary ?? [];
  const cityChart = data?.cityChart ?? [];
  const trend = data?.trend ?? [];

  return (
    <div>
      <Topbar title="Dashboard" subtitle="Fuel inventory overview across all storages" />
      <div className="p-6 space-y-6">
        <GrandTotalsCard totals={grandTotals} />
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <FuelStockChart data={cityChart} />
          <TrendChart data={trend} />
        </div>
        <StorageSummaryGrid summary={summary} />
      </div>
    </div>
  );
}
