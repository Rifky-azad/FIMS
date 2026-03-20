'use client';

import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { X } from 'lucide-react';
import { CITIES, FUEL_TYPES } from '@/lib/constants';
import { Customer } from '@/types';

interface Filters {
  dateFrom: string;
  dateTo: string;
  city: string;
  fuelType: string;
  customerId: string;
}

interface TransactionFiltersProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
  customers: Customer[];
}

const EMPTY: Filters = { dateFrom: '', dateTo: '', city: '', fuelType: '', customerId: '' };

export default function TransactionFilters({ filters, onChange, customers }: TransactionFiltersProps) {
  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <div className="bg-white rounded-xl border shadow-sm p-4">
      <div className="flex flex-wrap gap-3 items-end">
        <div className="space-y-1 min-w-[140px]">
          <Label className="text-xs text-slate-500">From Date</Label>
          <Input
            type="date"
            value={filters.dateFrom}
            onChange={(e) => onChange({ ...filters, dateFrom: e.target.value })}
            className="h-8 text-sm"
          />
        </div>
        <div className="space-y-1 min-w-[140px]">
          <Label className="text-xs text-slate-500">To Date</Label>
          <Input
            type="date"
            value={filters.dateTo}
            onChange={(e) => onChange({ ...filters, dateTo: e.target.value })}
            className="h-8 text-sm"
          />
        </div>
        <div className="space-y-1 min-w-[130px]">
          <Label className="text-xs text-slate-500">City</Label>
          <Select value={filters.city || '__all__'} onValueChange={(v) => onChange({ ...filters, city: (v ?? '') === '__all__' ? '' : (v ?? '') })}>
            <SelectTrigger className="h-8 text-sm">
              <SelectValue placeholder="All cities" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__all__">All cities</SelectItem>
              {CITIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1 min-w-[130px]">
          <Label className="text-xs text-slate-500">Fuel Type</Label>
          <Select value={filters.fuelType || '__all__'} onValueChange={(v) => onChange({ ...filters, fuelType: (v ?? '') === '__all__' ? '' : (v ?? '') })}>
            <SelectTrigger className="h-8 text-sm">
              <SelectValue placeholder="All fuels" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__all__">All fuels</SelectItem>
              {FUEL_TYPES.map((ft) => <SelectItem key={ft} value={ft}>{ft}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1 min-w-[160px]">
          <Label className="text-xs text-slate-500">Customer</Label>
          <Select value={filters.customerId || '__all__'} onValueChange={(v) => onChange({ ...filters, customerId: (v ?? '') === '__all__' ? '' : (v ?? '') })}>
            <SelectTrigger className="h-8 text-sm">
              <SelectValue placeholder="All customers" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__all__">All customers</SelectItem>
              {customers.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={() => onChange(EMPTY)} className="gap-1 h-8 text-slate-500">
            <X className="w-3.5 h-3.5" />
            Clear
          </Button>
        )}
      </div>
    </div>
  );
}
