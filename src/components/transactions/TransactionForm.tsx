'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Transaction, Storage, Customer, FuelType } from '@/types';
import { FUEL_TYPES, CITIES } from '@/lib/constants';

interface TransactionFormProps {
  open: boolean;
  onClose: () => void;
  onSaved: (tx: Transaction) => void;
  transaction?: Transaction | null;
  storages: Storage[];
  customers: Customer[];
  defaultStorageId?: number;
}

const EMPTY = { date: '', storage_id: '', customer_id: '', fuel_type: '', opening_stock: '', order_qty: '', upload_qty: '', notes: '' };

export default function TransactionForm({
  open, onClose, onSaved, transaction, storages, customers, defaultStorageId
}: TransactionFormProps) {
  const [form, setForm] = useState({ ...EMPTY });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (transaction) {
      setForm({
        date: transaction.date,
        storage_id: String(transaction.storage_id),
        customer_id: transaction.customer_id ?? '',
        fuel_type: transaction.fuel_type,
        opening_stock: String(transaction.opening_stock),
        order_qty: String(transaction.order_qty),
        upload_qty: String(transaction.upload_qty),
        notes: transaction.notes ?? '',
      });
    } else {
      setForm({
        ...EMPTY,
        date: new Date().toISOString().split('T')[0],
        storage_id: defaultStorageId ? String(defaultStorageId) : '',
      });
    }
  }, [transaction, defaultStorageId, open]);

  const balancePreview =
    (parseFloat(form.opening_stock) || 0) +
    (parseFloat(form.upload_qty) || 0) -
    (parseFloat(form.order_qty) || 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.date || !form.storage_id || !form.fuel_type) {
      toast.error('Date, storage and fuel type are required');
      return;
    }
    setLoading(true);
    try {
      const url = transaction ? `/api/transactions/${transaction.id}` : '/api/transactions';
      const method = transaction ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          storage_id: Number(form.storage_id),
          customer_id: form.customer_id || null,
          opening_stock: parseFloat(form.opening_stock) || 0,
          order_qty: parseFloat(form.order_qty) || 0,
          upload_qty: parseFloat(form.upload_qty) || 0,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Failed to save');
      toast.success(transaction ? 'Transaction updated' : 'Transaction added');
      onSaved(data);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Error saving transaction');
    } finally {
      setLoading(false);
    }
  };

  const grouped = CITIES.map((city) => ({
    city,
    storages: storages.filter((s) => s.city === city),
  }));

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{transaction ? 'Edit Transaction' : 'New Transaction'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="date">Date *</Label>
              <Input
                id="date"
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Fuel Type *</Label>
              <Select value={form.fuel_type} onValueChange={(v) => setForm({ ...form, fuel_type: v as FuelType })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select fuel" />
                </SelectTrigger>
                <SelectContent>
                  {FUEL_TYPES.map((ft) => (
                    <SelectItem key={ft} value={ft}>{ft}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Storage *</Label>
            <Select value={form.storage_id} onValueChange={(v) => setForm({ ...form, storage_id: v ?? '' })}>
              <SelectTrigger>
                <SelectValue placeholder="Select storage" />
              </SelectTrigger>
              <SelectContent>
                {grouped.map(({ city, storages: cityStorages }) => (
                  <div key={city}>
                    <div className="px-2 py-1 text-xs font-semibold text-slate-500 bg-slate-50">{city}</div>
                    {cityStorages.map((s) => (
                      <SelectItem key={s.id} value={String(s.id)}>{s.name}</SelectItem>
                    ))}
                  </div>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Customer</Label>
            <Select value={form.customer_id || '__none__'} onValueChange={(v) => setForm({ ...form, customer_id: (v ?? '') === '__none__' ? '' : (v ?? '') })}>
              <SelectTrigger>
                <SelectValue placeholder="Select customer (optional)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__none__">No customer</SelectItem>
                {customers.map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="opening_stock">Opening Stock</Label>
              <Input
                id="opening_stock"
                type="number"
                min="0"
                step="0.01"
                value={form.opening_stock}
                onChange={(e) => setForm({ ...form, opening_stock: e.target.value })}
                placeholder="0"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="order_qty">Order Qty</Label>
              <Input
                id="order_qty"
                type="number"
                min="0"
                step="0.01"
                value={form.order_qty}
                onChange={(e) => setForm({ ...form, order_qty: e.target.value })}
                placeholder="0"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="upload_qty">Upload Qty</Label>
              <Input
                id="upload_qty"
                type="number"
                min="0"
                step="0.01"
                value={form.upload_qty}
                onChange={(e) => setForm({ ...form, upload_qty: e.target.value })}
                placeholder="0"
              />
            </div>
          </div>

          <div className="bg-slate-50 rounded-lg p-3 flex items-center justify-between">
            <span className="text-sm text-slate-600 font-medium">Balance Preview</span>
            <span className={`text-lg font-bold ${balancePreview < 0 ? 'text-red-600' : 'text-emerald-600'}`}>
              {balancePreview.toLocaleString()} L
            </span>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="notes">Notes</Label>
            <Input
              id="notes"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Optional notes..."
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>Cancel</Button>
            <Button type="submit" disabled={loading}>{loading ? 'Saving...' : 'Save Transaction'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
