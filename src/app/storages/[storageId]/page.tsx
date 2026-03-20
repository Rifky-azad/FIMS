'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Topbar from '@/components/layout/Topbar';
import TransactionTable from '@/components/transactions/TransactionTable';
import TransactionForm from '@/components/transactions/TransactionForm';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { Transaction, Storage, Customer } from '@/types';
import { FUEL_BG, CITY_BG } from '@/lib/constants';

export default function StorageDetailPage() {
  const { storageId } = useParams<{ storageId: string }>();
  const [storage, setStorage] = useState<Storage | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [storages, setStorages] = useState<Storage[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [addOpen, setAddOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`/api/transactions?storage_id=${storageId}`).then((r) => r.json()),
      fetch('/api/storages').then((r) => r.json()),
      fetch('/api/customers').then((r) => r.json()),
    ]).then(([txs, stgs, custs]) => {
      setTransactions(txs);
      setStorages(stgs);
      setCustomers(custs);
      setStorage(stgs.find((s: Storage) => s.id === Number(storageId)) ?? null);
    }).finally(() => setLoading(false));
  }, [storageId]);

  const latestBalance = transactions[0]?.balance ?? 0;
  const exportParams = `storage_id=${storageId}`;

  return (
    <div>
      <Topbar
        title={storage?.name ?? 'Storage Detail'}
        subtitle={storage ? `${storage.city} · ${storage.fuel_type}` : ''}
        exportParams={exportParams}
      />
      <div className="p-6 space-y-6">
        {storage && (
          <div className="bg-white rounded-xl border shadow-sm p-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">{storage.name}</h2>
                <div className="flex gap-2 mt-1">
                  <Badge className={CITY_BG[storage.city]}>{storage.city}</Badge>
                  <Badge className={FUEL_BG[storage.fuel_type]}>{storage.fuel_type}</Badge>
                </div>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-slate-500">Current Balance</p>
              <p className={`text-3xl font-bold ${latestBalance < 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                {latestBalance.toLocaleString()} <span className="text-base font-normal text-slate-400">L</span>
              </p>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-800">Transaction History ({transactions.length})</h3>
          <Button onClick={() => setAddOpen(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            Add Transaction
          </Button>
        </div>

        {loading ? (
          <div className="bg-white rounded-xl border p-16 text-center text-slate-400 text-sm">Loading...</div>
        ) : (
          <TransactionTable
            transactions={transactions}
            storages={storages}
            customers={customers}
            onUpdated={(tx) => setTransactions((prev) => prev.map((t) => (t.id === tx.id ? tx : t)))}
            onDeleted={(id) => setTransactions((prev) => prev.filter((t) => t.id !== id))}
            defaultStorageId={Number(storageId)}
          />
        )}
      </div>

      <TransactionForm
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSaved={(tx) => { setTransactions((prev) => [tx, ...prev]); setAddOpen(false); }}
        storages={storages}
        customers={customers}
        defaultStorageId={Number(storageId)}
      />
    </div>
  );
}
