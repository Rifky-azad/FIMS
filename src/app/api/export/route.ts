import { NextRequest, NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase/server';
import { buildExcelWorkbook, buildCsvString } from '@/lib/export';
import { Transaction } from '@/types';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const format = searchParams.get('format') ?? 'xlsx';

  let query = supabaseServer
    .from('transactions')
    .select('*, storage:storages(*), customer:customers(*)')
    .order('date', { ascending: false });

  const storageId = searchParams.get('storage_id');
  const fuelType = searchParams.get('fuel_type');
  const customerId = searchParams.get('customer_id');
  const dateFrom = searchParams.get('date_from');
  const dateTo = searchParams.get('date_to');

  if (storageId) query = query.eq('storage_id', storageId);
  if (fuelType) query = query.eq('fuel_type', fuelType);
  if (customerId) query = query.eq('customer_id', customerId);
  if (dateFrom) query = query.gte('date', dateFrom);
  if (dateTo) query = query.lte('date', dateTo);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const transactions = (data ?? []) as Transaction[];
  const filename = `fims-export-${new Date().toISOString().split('T')[0]}`;

  if (format === 'csv') {
    const csv = buildCsvString(transactions);
    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="${filename}.csv"`,
      },
    });
  }

  const buffer = buildExcelWorkbook(transactions);
  return new NextResponse(buffer as unknown as BodyInit, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="${filename}.xlsx"`,
    },
  });
}
