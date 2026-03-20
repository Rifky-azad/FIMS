'use client';

import { useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import { Transaction, Storage, Customer } from '@/types';
import { FUEL_BG, CITY_BG } from '@/lib/constants';
import TransactionForm from './TransactionForm';
import DeleteDialog from './DeleteDialog';
import { format, parseISO } from 'date-fns';

interface TransactionTableProps {
  transactions: Transaction[];
  storages: Storage[];
  customers: Customer[];
  onUpdated: (tx: Transaction) => void;
  onDeleted: (id: string) => void;
  defaultStorageId?: number;
}

const PAGE_SIZE = 15;

export default function TransactionTable({
  transactions, storages, customers, onUpdated, onDeleted, defaultStorageId
}: TransactionTableProps) {
  const [editTx, setEditTx] = useState<Transaction | null>(null);
  const [deleteTx, setDeleteTx] = useState<Transaction | null>(null);
  const [page, setPage] = useState(0);

  const total = transactions.length;
  const pages = Math.ceil(total / PAGE_SIZE);
  const slice = transactions.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  if (total === 0) {
    return (
      <div className="bg-white rounded-xl border text-center py-16 text-slate-400">
        <p className="text-sm">No transactions found.</p>
      </div>
    );
  }

  return (
    <>
      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50">
              <TableHead className="text-xs font-semibold text-slate-600">Date</TableHead>
              <TableHead className="text-xs font-semibold text-slate-600">Storage</TableHead>
              <TableHead className="text-xs font-semibold text-slate-600">Customer</TableHead>
              <TableHead className="text-xs font-semibold text-slate-600">Fuel</TableHead>
              <TableHead className="text-xs font-semibold text-slate-600 text-right">Opening</TableHead>
              <TableHead className="text-xs font-semibold text-slate-600 text-right">Order</TableHead>
              <TableHead className="text-xs font-semibold text-slate-600 text-right">Upload</TableHead>
              <TableHead className="text-xs font-semibold text-slate-600 text-right">Balance</TableHead>
              <TableHead className="w-20" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {slice.map((tx) => (
              <TableRow key={tx.id} className="hover:bg-slate-50">
                <TableCell className="text-sm text-slate-700 whitespace-nowrap">
                  {format(parseISO(tx.date), 'dd MMM yyyy')}
                </TableCell>
                <TableCell>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-medium text-slate-800">{tx.storage?.name ?? `Storage ${tx.storage_id}`}</span>
                    <Badge className={`text-xs w-fit ${CITY_BG[tx.storage?.city ?? 'Kabul']}`}>{tx.storage?.city}</Badge>
                  </div>
                </TableCell>
                <TableCell className="text-sm text-slate-600">{tx.customer?.name ?? <span className="text-slate-400">—</span>}</TableCell>
                <TableCell>
                  <Badge className={`text-xs ${FUEL_BG[tx.fuel_type]}`}>{tx.fuel_type}</Badge>
                </TableCell>
                <TableCell className="text-right text-sm text-slate-700">{tx.opening_stock.toLocaleString()}</TableCell>
                <TableCell className="text-right text-sm text-slate-700">{tx.order_qty.toLocaleString()}</TableCell>
                <TableCell className="text-right text-sm text-slate-700">{tx.upload_qty.toLocaleString()}</TableCell>
                <TableCell className={`text-right text-sm font-semibold ${tx.balance < 0 ? 'text-red-600' : 'text-emerald-700'}`}>
                  {tx.balance.toLocaleString()}
                </TableCell>
                <TableCell>
                  <div className="flex gap-1 justify-end">
                    <Button variant="ghost" size="icon" className="w-7 h-7" onClick={() => setEditTx(tx)}>
                      <Pencil className="w-3.5 h-3.5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="w-7 h-7 text-red-500 hover:text-red-700 hover:bg-red-50" onClick={() => setDeleteTx(tx)}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {pages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t text-sm text-slate-600">
            <span>{total} records</span>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" className="w-8 h-8" disabled={page === 0} onClick={() => setPage(p => p - 1)}>
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <span>Page {page + 1} of {pages}</span>
              <Button variant="outline" size="icon" className="w-8 h-8" disabled={page >= pages - 1} onClick={() => setPage(p => p + 1)}>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      <TransactionForm
        open={!!editTx}
        onClose={() => setEditTx(null)}
        onSaved={(tx) => { onUpdated(tx); setEditTx(null); }}
        transaction={editTx}
        storages={storages}
        customers={customers}
        defaultStorageId={defaultStorageId}
      />

      {deleteTx && (
        <DeleteDialog
          open={!!deleteTx}
          onClose={() => setDeleteTx(null)}
          onDeleted={(id) => { onDeleted(id); setDeleteTx(null); }}
          transactionId={deleteTx.id}
          label={`${deleteTx.storage?.name} - ${format(parseISO(deleteTx.date), 'dd MMM yyyy')}`}
        />
      )}
    </>
  );
}
