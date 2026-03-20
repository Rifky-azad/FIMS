'use client';

import { useState, useEffect } from 'react';
import Topbar from '@/components/layout/Topbar';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2, Plus } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Customer } from '@/types';
import CustomerForm from '@/components/customers/CustomerForm';
import { toast } from 'sonner';
import { format, parseISO } from 'date-fns';

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [editCustomer, setEditCustomer] = useState<Customer | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetch('/api/customers').then((r) => r.json()).then(setCustomers).finally(() => setLoading(false));
  }, []);

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/customers/${deleteId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');
      setCustomers((prev) => prev.filter((c) => c.id !== deleteId));
      toast.success('Customer deleted');
      setDeleteId(null);
    } catch {
      toast.error('Error deleting customer');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <Topbar title="Customers" subtitle={`${customers.length} customers`} />
      <div className="p-6 space-y-4">
        <div className="flex justify-end">
          <Button onClick={() => setAddOpen(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            Add Customer
          </Button>
        </div>

        {loading ? (
          <div className="bg-white rounded-xl border p-16 text-center text-slate-400 text-sm">Loading...</div>
        ) : customers.length === 0 ? (
          <div className="bg-white rounded-xl border p-16 text-center text-slate-400 text-sm">No customers yet.</div>
        ) : (
          <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead className="text-xs font-semibold text-slate-600">Name</TableHead>
                  <TableHead className="text-xs font-semibold text-slate-600">Contact</TableHead>
                  <TableHead className="text-xs font-semibold text-slate-600">Added</TableHead>
                  <TableHead className="w-20" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {customers.map((c) => (
                  <TableRow key={c.id} className="hover:bg-slate-50">
                    <TableCell className="font-medium text-slate-900">{c.name}</TableCell>
                    <TableCell className="text-slate-600">{c.contact ?? <span className="text-slate-400">—</span>}</TableCell>
                    <TableCell className="text-slate-500 text-sm">{format(parseISO(c.created_at), 'dd MMM yyyy')}</TableCell>
                    <TableCell>
                      <div className="flex gap-1 justify-end">
                        <Button variant="ghost" size="icon" className="w-7 h-7" onClick={() => setEditCustomer(c)}>
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="w-7 h-7 text-red-500 hover:text-red-700 hover:bg-red-50" onClick={() => setDeleteId(c.id)}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      <CustomerForm
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSaved={(c) => { setCustomers((prev) => [...prev, c]); setAddOpen(false); }}
      />
      <CustomerForm
        open={!!editCustomer}
        onClose={() => setEditCustomer(null)}
        onSaved={(c) => { setCustomers((prev) => prev.map((x) => (x.id === c.id ? c : x))); setEditCustomer(null); }}
        customer={editCustomer}
      />

      <Dialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Delete Customer</DialogTitle></DialogHeader>
          <p className="text-sm text-slate-600">Are you sure? This cannot be undone.</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)} disabled={deleting}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
              {deleting ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
