'use client';

import { Download, FileSpreadsheet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface TopbarProps {
  title: string;
  subtitle?: string;
  exportParams?: string;
}

export default function Topbar({ title, subtitle, exportParams = '' }: TopbarProps) {
  const handleExport = (format: 'xlsx' | 'csv') => {
    const params = exportParams ? `${exportParams}&format=${format}` : `format=${format}`;
    window.location.href = `/api/export?${params}`;
  };

  return (
    <header className="bg-white border-b px-6 py-4 flex items-center justify-between sticky top-0 z-10">
      <div>
        <h1 className="text-xl font-bold text-slate-900">{title}</h1>
        {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <button className="inline-flex items-center gap-2 rounded-md border border-input bg-background px-3 py-1.5 text-sm font-medium shadow-xs hover:bg-accent hover:text-accent-foreground transition-colors">
              <Download className="w-4 h-4" />
              Export
            </button>
          }
        />
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => handleExport('xlsx')} className="gap-2">
            <FileSpreadsheet className="w-4 h-4" />
            Export as Excel (.xlsx)
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleExport('csv')} className="gap-2">
            <FileSpreadsheet className="w-4 h-4" />
            Export as CSV
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
