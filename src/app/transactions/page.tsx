'use client';

import { useState, useEffect, useMemo } from 'react';
import Topbar from '@/components/layout/Topbar';
import TransactionFilters from '@/components/transactions/TransactionFilters';
import TransactionTable from '@/components/transactions/TransactionTable';
import TransactionForm from '@/components/transactions/TransactionForm';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { Transaction, Storage, Customer } from '@/types';

interface Filters {
  dateFrom: string;
  dateTo: string;
  city: string;
  fuelType: string;
  customerId: string;
}

const EMPTY_FILTERS: Filters = { dateFrom: '', dateTo: '', city: '', fuelType: '', customerId: '' };

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [storages, setStorages] = useState<Storage[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [addOpen, setAddOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/transactions').then((r) => r.json()),
      fetch('/api/storages').then((r) => r.json()),
      fetch('/api/customers').then((r) => r.json()),
    ]).then(([txs, stgs, custs]) => {
      setTransactions(txs);
      setStorages(stgs);
      setCustomers(custs);
    }).finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return transactions.filter((tx) => {
      if (filters.dateFrom && tx.date < filters.dateFrom) return false;
      if (filters.dateTo && tx.date > filters.dateTo) return false;
      if (filters.city && tx.storage?.city !== filters.city) return false;
      if (filters.fuelType && tx.fuel_type !== filters.fuelType) return false;
      if (filters.customerId && tx.customer_id !== filters.customerId) return false;
      return true;
    });
  }, [transactions, filters]);

  const exportParams = [
    filters.dateFrom && `date_from=${filters.dateFrom}`,
    filters.dateTo && `date_to=${filters.dateTo}`,
    filters.fuelType && `fuel_type=${filters.fuelType}`,
    filters.customerId && `customer_id=${filters.customerId}`,
  ].filter(Boolean).join('&');

  const handleAdded = (tx: Transaction) => {
    setTransactions((prev) => [tx, ...prev]);
    setAddOpen(false);
  };

  const handleUpdated = (tx: Transaction) => {
    setTransactions((prev) => prev.map((t) => (t.id === tx.id ? tx : t)));
  };

  const handleDeleted = (id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <div>
      <Topbar
        title="Transactions"
        subtitle={`${filtered.length} record${filtered.length !== 1 ? 's' : ''}`}
        exportParams={exportParams}
      />
      <div className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <TransactionFilters filters={filters} onChange={setFilters} customers={customers} />
          <Button onClick={() => setAddOpen(true)} className="ml-4 gap-2 shrink-0">
            <Plus className="w-4 h-4" />
            Add Transaction
          </Button>
        </div>

        {loading ? (
          <div className="bg-white rounded-xl border p-16 text-center text-slate-400 text-sm">Loading...</div>
        ) : (
          <TransactionTable
            transactions={filtered}
            storages={storages}
            customers={customers}
            onUpdated={handleUpdated}
            onDeleted={handleDeleted}
          />
        )}
      </div>

      <TransactionForm
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSaved={handleAdded}
        storages={storages}
        customers={customers}
      />
    </div>
  );
}
