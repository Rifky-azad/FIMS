'use client';

import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { FUEL_COLORS } from '@/lib/constants';
import { format, parseISO } from 'date-fns';

interface TrendChartProps {
  data: { date: string; Petrol: number; Diesel: number; LPG: number }[];
}

export default function TrendChart({ data }: TrendChartProps) {
  const formatted = data.map((d) => ({
    ...d,
    dateLabel: format(parseISO(d.date), 'MMM d'),
  }));

  return (
    <div className="bg-white rounded-xl border shadow-sm p-6">
      <h3 className="text-base font-semibold text-slate-800 mb-4">Activity Trend (Last 30 Days)</h3>
      {formatted.length === 0 ? (
        <div className="h-[280px] flex items-center justify-center text-slate-400 text-sm">
          No transaction data in the last 30 days
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={formatted} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="dateLabel" tick={{ fontSize: 11, fill: '#64748b' }} />
            <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
            <Tooltip
              contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}
              formatter={(value) => [`${Number(value ?? 0).toLocaleString()} L`]}
            />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Line type="monotone" dataKey="Petrol" stroke={FUEL_COLORS.Petrol} strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="Diesel" stroke={FUEL_COLORS.Diesel} strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="LPG" stroke={FUEL_COLORS.LPG} strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
