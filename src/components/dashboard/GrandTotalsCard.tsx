'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Droplets, Fuel, Wind, TrendingUp } from 'lucide-react';

interface GrandTotalsCardProps {
  totals: { Petrol: number; Diesel: number; LPG: number; total: number };
}

const items = [
  { key: 'Petrol' as const, label: 'Total Petrol', icon: Droplets, color: 'text-blue-600', bg: 'bg-blue-50' },
  { key: 'Diesel' as const, label: 'Total Diesel', icon: Fuel, color: 'text-amber-600', bg: 'bg-amber-50' },
  { key: 'LPG' as const, label: 'Total LPG', icon: Wind, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  { key: 'total' as const, label: 'Grand Total', icon: TrendingUp, color: 'text-violet-600', bg: 'bg-violet-50' },
];

export default function GrandTotalsCard({ totals }: GrandTotalsCardProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {items.map(({ key, label, icon: Icon, color, bg }) => (
        <Card key={key} className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">{label}</CardTitle>
            <div className={`${bg} p-2 rounded-lg`}>
              <Icon className={`w-4 h-4 ${color}`} />
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-slate-900">
              {totals[key].toLocaleString()} <span className="text-sm font-normal text-slate-500">L</span>
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
