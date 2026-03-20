'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Customer } from '@/types';

interface CustomerFormProps {
  open: boolean;
  onClose: () => void;
  onSaved: (c: Customer) => void;
  customer?: Customer | null;
}

export default function CustomerForm({ open, onClose, onSaved, customer }: CustomerFormProps) {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (customer) {
      setName(customer.name);
      setContact(customer.contact ?? '');
    } else {
      setName('');
      setContact('');
    }
  }, [customer, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { toast.error('Name is required'); return; }
    setLoading(true);
    try {
      const url = customer ? `/api/customers/${customer.id}` : '/api/customers';
      const method = customer ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), contact: contact.trim() || null }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Failed to save');
      toast.success(customer ? 'Customer updated' : 'Customer added');
      onSaved(data);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Error saving customer');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>{customer ? 'Edit Customer' : 'Add Customer'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="cname">Name *</Label>
            <Input id="cname" value={name} onChange={(e) => setName(e.target.value)} placeholder="Customer name" required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ccontact">Contact</Label>
            <Input id="ccontact" value={contact} onChange={(e) => setContact(e.target.value)} placeholder="Phone, email, etc." />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>Cancel</Button>
            <Button type="submit" disabled={loading}>{loading ? 'Saving...' : 'Save'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
