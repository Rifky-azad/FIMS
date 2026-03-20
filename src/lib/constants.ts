import { City, FuelType } from '@/types';

export const CITIES: City[] = ['Kabul', 'Hairaton', 'Aqina', 'Herat'];
export const FUEL_TYPES: FuelType[] = ['Petrol', 'Diesel', 'LPG'];

export const FUEL_COLORS: Record<FuelType, string> = {
  Petrol: '#3b82f6',
  Diesel: '#f59e0b',
  LPG: '#10b981',
};

export const FUEL_BG: Record<FuelType, string> = {
  Petrol: 'bg-blue-100 text-blue-800',
  Diesel: 'bg-amber-100 text-amber-800',
  LPG: 'bg-emerald-100 text-emerald-800',
};

export const CITY_BG: Record<City, string> = {
  Kabul: 'bg-violet-100 text-violet-800',
  Hairaton: 'bg-sky-100 text-sky-800',
  Aqina: 'bg-rose-100 text-rose-800',
  Herat: 'bg-orange-100 text-orange-800',
};
