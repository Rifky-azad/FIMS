import { NextRequest, NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;

  let query = supabaseServer
    .from('transactions')
    .select('*, storage:storages(*), customer:customers(*)')
    .order('date', { ascending: false })
    .order('created_at', { ascending: false });

  const storageId = searchParams.get('storage_id');
  const fuelType = searchParams.get('fuel_type');
  const customerId = searchParams.get('customer_id');
  const dateFrom = searchParams.get('date_from');
  const dateTo = searchParams.get('date_to');
  const city = searchParams.get('city');
  const limit = searchParams.get('limit');

  if (storageId) query = query.eq('storage_id', storageId);
  if (fuelType) query = query.eq('fuel_type', fuelType);
  if (customerId) query = query.eq('customer_id', customerId);
  if (dateFrom) query = query.gte('date', dateFrom);
  if (dateTo) query = query.lte('date', dateTo);
  if (limit) query = query.limit(parseInt(limit));

  // City filter requires join — filter via storage city
  if (city) {
    const { data: storages } = await supabaseServer
      .from('storages')
      .select('id')
      .eq('city', city);
    const ids = (storages ?? []).map((s: { id: number }) => s.id);
    query = query.in('storage_id', ids.length > 0 ? ids : [-1]);
  }

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { date, storage_id, customer_id, fuel_type, opening_stock, order_qty, upload_qty, notes } = body;

  if (!date || !storage_id || !fuel_type) {
    return NextResponse.json({ error: 'date, storage_id, and fuel_type are required' }, { status: 400 });
  }

  const { data, error } = await supabaseServer
    .from('transactions')
    .insert({
      date,
      storage_id: Number(storage_id),
      customer_id: customer_id || null,
      fuel_type,
      opening_stock: Number(opening_stock) || 0,
      order_qty: Number(order_qty) || 0,
      upload_qty: Number(upload_qty) || 0,
      notes: notes?.trim() || null,
    })
    .select('*, storage:storages(*), customer:customers(*)')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data, { status: 201 });
}
