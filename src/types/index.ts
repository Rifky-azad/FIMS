export type FuelType = 'Petrol' | 'Diesel' | 'LPG';
export type City = 'Kabul' | 'Hairaton' | 'Aqina' | 'Herat';

export interface Storage {
  id: number;
  city: City;
  fuel_type: FuelType;
  name: string;
  created_at: string;
}

export interface Customer {
  id: string;
  name: string;
  contact: string | null;
  created_at: string;
}

export interface Transaction {
  id: string;
  date: string;
  storage_id: number;
  customer_id: string | null;
  fuel_type: FuelType;
  opening_stock: number;
  order_qty: number;
  upload_qty: number;
  balance: number;
  notes: string | null;
  created_at: string;
  storage?: Storage;
  customer?: Customer;
}

export interface TransactionFilters {
  dateFrom?: string;
  dateTo?: string;
  city?: City;
  fuelType?: FuelType;
  customerId?: string;
  storageId?: number;
}

export interface DashboardSummary {
  storage: Storage;
  latest_balance: number;
  transaction_count?: number;
}
