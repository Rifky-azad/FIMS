'use client';

import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { CITIES, FUEL_BG, CITY_BG } from '@/lib/constants';
import { DashboardSummary } from '@/types';

interface StorageSummaryGridProps {
  summary: DashboardSummary[];
}

export default function StorageSummaryGrid({ summary }: StorageSummaryGridProps) {
  const grouped = CITIES.map((city) => ({
    city,
    storages: summary.filter((s) => s.storage.city === city),
  }));

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-slate-800">Storage Overview</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {grouped.map(({ city, storages }) => (
          <div key={city} className="bg-white rounded-xl border shadow-sm p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Badge className={CITY_BG[city]}>{city}</Badge>
            </div>
            <div className="space-y-2">
              {storages.map(({ storage, latest_balance }) => (
                <Link
                  key={storage.id}
                  href={`/storages/${storage.id}`}
                  className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 transition-colors group"
                >
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className={`text-xs ${FUEL_BG[storage.fuel_type]}`}>
                      {storage.fuel_type}
                    </Badge>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-slate-900 group-hover:text-blue-600">
                      {latest_balance.toLocaleString()}
                    </p>
                    <p className="text-xs text-slate-400">Litres</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
