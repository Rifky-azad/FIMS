import { supabaseServer } from '@/lib/supabase/server';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import Topbar from '@/components/layout/Topbar';
import { CITIES, FUEL_BG, CITY_BG } from '@/lib/constants';
import { Storage } from '@/types';

async function getStorages(): Promise<Storage[]> {
  const { data } = await supabaseServer.from('storages').select('*').order('city').order('fuel_type');
  return data ?? [];
}

export default async function StoragesPage() {
  const storages = await getStorages();
  const grouped = CITIES.map((city) => ({
    city,
    storages: storages.filter((s) => s.city === city),
  }));

  return (
    <div>
      <Topbar title="Storages" subtitle="12 storage locations across 4 cities" />
      <div className="p-6 space-y-6">
        {grouped.map(({ city, storages: cityStorages }) => (
          <div key={city}>
            <div className="flex items-center gap-3 mb-3">
              <Badge className={`${CITY_BG[city]} text-sm px-3 py-1`}>{city}</Badge>
              <span className="text-sm text-slate-500">{cityStorages.length} storages</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {cityStorages.map((s) => (
                <Link
                  key={s.id}
                  href={`/storages/${s.id}`}
                  className="bg-white rounded-xl border shadow-sm p-5 hover:shadow-md hover:border-blue-200 transition-all group"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">{s.name}</p>
                      <p className="text-sm text-slate-500 mt-0.5">{s.city}</p>
                    </div>
                    <Badge className={`${FUEL_BG[s.fuel_type]} text-xs`}>{s.fuel_type}</Badge>
                  </div>
                  <p className="text-xs text-slate-400 mt-4">Click to view transactions →</p>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
