import type { BudgetLevel } from '../types';

export const currencySymbols: Record<string, string> = { USD: '$', TZS: 'TSh ', EUR: '€' };
export const rates: Record<string, number> = { USD: 1, TZS: 2600, EUR: 0.92 };

export function formatMoney(usd: number, currency: string): string {
  const value = usd * (rates[currency] ?? 1);
  return `${currencySymbols[currency] ?? '$'}${value.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
}

export const budgetColors: Record<BudgetLevel, string> = {
  low: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  mid: 'bg-ocean-100 text-ocean-800 border-ocean-200',
  high: 'bg-amber-100 text-amber-800 border-amber-200',
};

export const categoryColors: Record<string, string> = {
  safari: 'bg-amber-100 text-amber-800',
  beach: 'bg-cyan-100 text-cyan-800',
  mountain: 'bg-slate-100 text-slate-800',
  culture: 'bg-rose-100 text-rose-800',
  hidden: 'bg-violet-100 text-violet-800',
};

export function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}

/** Format bytes to human-readable (B / KB / MB / GB) */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}