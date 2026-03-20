import { NextRequest, NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase/server';

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const { data, error } = await supabaseServer
    .from('transactions')
    .select('*, storage:storages(*), customer:customers(*)')
    .eq('id', id)
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 404 });
  return NextResponse.json(data);
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const { date, storage_id, customer_id, fuel_type, opening_stock, order_qty, upload_qty, notes } = body;

  const { data, error } = await supabaseServer
    .from('transactions')
    .update({
      date,
      storage_id: Number(storage_id),
      customer_id: customer_id || null,
      fuel_type,
      opening_stock: Number(opening_stock) || 0,
      order_qty: Number(order_qty) || 0,
      upload_qty: Number(upload_qty) || 0,
      notes: notes?.trim() || null,
    })
    .eq('id', id)
    .select('*, storage:storages(*), customer:customers(*)')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data);
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const { error } = await supabaseServer
    .from('transactions')
    .delete()
    .eq('id', id);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ success: true });
}
