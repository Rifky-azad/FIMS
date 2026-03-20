'use client';

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { FUEL_COLORS } from '@/lib/constants';

interface ChartData {
  city: string;
  Petrol: number;
  Diesel: number;
  LPG: number;
}

interface FuelStockChartProps {
  data: ChartData[];
}

export default function FuelStockChart({ data }: FuelStockChartProps) {
  return (
    <div className="bg-white rounded-xl border shadow-sm p-6">
      <h3 className="text-base font-semibold text-slate-800 mb-4">Stock by City (Litres)</h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis dataKey="city" tick={{ fontSize: 12, fill: '#64748b' }} />
          <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
          <Tooltip
            contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}
            formatter={(value) => [`${Number(value ?? 0).toLocaleString()} L`]}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="Petrol" fill={FUEL_COLORS.Petrol} radius={[4, 4, 0, 0]} />
          <Bar dataKey="Diesel" fill={FUEL_COLORS.Diesel} radius={[4, 4, 0, 0]} />
          <Bar dataKey="LPG" fill={FUEL_COLORS.LPG} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
