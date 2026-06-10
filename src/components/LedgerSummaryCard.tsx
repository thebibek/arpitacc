import React from 'react';
import { CreditCard, Wallet, Landmark, ArrowUpRight, ArrowDownLeft, ArrowDownRight, Users, Scale } from 'lucide-react';
import { LedgerBalance, Transaction, BankAccount, DebtRecord } from '../types';

interface LedgerSummaryCardProps {
  balances: LedgerBalance;
  transactions: Transaction[];
  bankAccounts?: BankAccount[];
  debts?: DebtRecord[];
}

export const LedgerSummaryCard: React.FC<LedgerSummaryCardProps> = ({ 
  balances, 
  transactions, 
  bankAccounts = [],
  debts = []
}) => {
  // Calculate total income and total expense in the current visible list
  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  // Compute Outstanding debts (outstanding only)
  const totalPayable = debts
    .filter((d) => d.type === 'payable' && d.status === 'outstanding')
    .reduce((sum, d) => sum + d.amount, 0);

  const totalReceivable = debts
    .filter((d) => d.type === 'receivable' && d.status === 'outstanding')
    .reduce((sum, d) => sum + d.amount, 0);

  // Overdue context (outstanding & targetDate in past)
  const todayString = '2026-06-10';
  const overdueDebtTotal = debts
    .filter((d) => d.status === 'outstanding' && d.targetDate && d.targetDate < todayString)
    .reduce((sum, d) => sum + d.amount, 0);

  const badDebtItemsCount = debts.filter((d) => d.status === 'bad_debt').length;

  // Net Accounting value
  // Formula: Bank + Cash + Receivables - Payables
  const netAccountingValue = balances.bank + balances.cash + totalReceivable - totalPayable;

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(val);
  };

  return (
    <div id="ledger-summary" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
      
      {/* 1. BANK LEDGER CARD */}
      <div id="bank-card" className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
              <CreditCard className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">Bank Ledger Total</span>
          </div>
          <div className="space-y-1">
            <h3 id="bank-balance-value" className="text-2xl font-extrabold text-slate-900 tracking-tight">
              {formatCurrency(balances.bank)}
            </h3>
            <p className="text-[11px] text-slate-400 font-sans flex items-center gap-1">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-indigo-600"></span>
              Active Electronic Balances
            </p>
          </div>
        </div>

        {/* Individual Bank Ledgers Details */}
        {bankAccounts.length > 0 && (
          <div className="mt-3 pt-3 border-t border-slate-100 space-y-1.5">
            {bankAccounts.slice(0, 3).map((acc) => {
              const bal = balances.bankBalances?.[acc.id] !== undefined 
                ? balances.bankBalances[acc.id] 
                : acc.initialBalance;
              return (
                <div key={acc.id} className="flex justify-between items-center text-[11px]">
                  <span className="text-slate-500 font-medium truncate max-w-[110px]" title={acc.name}>
                    {acc.name}
                  </span>
                  <span className="font-mono font-bold text-slate-700">
                    {formatCurrency(bal)}
                  </span>
                </div>
              );
            })}
            {bankAccounts.length > 3 && (
              <div className="text-[9px] text-slate-400 text-right font-semibold">
                + {bankAccounts.length - 3} more bank ledgers
              </div>
            )}
          </div>
        )}
      </div>

      {/* 2. CASH REGISTER CARD */}
      <div id="cash-card" className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between">
        <div className="flex flex-col justify-between h-full">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
                <Wallet className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">Cash Register</span>
            </div>
            <div className="space-y-1">
              <h3 id="cash-balance-value" className="text-2xl font-extrabold text-slate-900 tracking-tight">
                {formatCurrency(balances.cash)}
              </h3>
              <p className="text-[11px] text-slate-400 font-sans flex items-center gap-1">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                Physical Cash Reserve
              </p>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
            <span>Primary Wallet Pool</span>
            <span className="font-mono font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.2 rounded">Petty Register</span>
          </div>
        </div>
      </div>

      {/* 3. BORROWED & LENT (DEBTS LOG) CARD */}
      <div id="debt-summary-card" className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-purple-50 text-purple-600 rounded-xl">
              <Users className="w-5 h-5" />
            </div>
            <div className="flex flex-col items-end">
              <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">Payables & Receivables</span>
              {overdueDebtTotal > 0 && (
                <span className="text-[8px] bg-rose-600 text-white font-mono rounded px-1 animate-pulse mt-0.5">
                  LATE ALERT
                </span>
              )}
            </div>
          </div>
          
          <div className="space-y-1">
            <h3 className="text-xl font-bold text-slate-900 tracking-tight flex items-baseline gap-1.5">
              <span>{formatCurrency(totalReceivable - totalPayable)}</span>
              <span className="text-[10px] text-slate-405 font-medium">Net Debt</span>
            </h3>
            <div className="flex flex-wrap gap-1 text-[9px] font-mono font-semibold">
              <span className="text-slate-400">Status Indicators:</span>
              {overdueDebtTotal > 0 && <span className="text-rose-600">🚨 Overdue</span>}
              {badDebtItemsCount > 0 && <span className="text-slate-500">💀 {badDebtItemsCount} Bad Debt</span>}
              {overdueDebtTotal === 0 && badDebtItemsCount === 0 && <span className="text-emerald-600">✓ On Time</span>}
            </div>
          </div>
        </div>

        <div className="mt-3 pt-3 border-t border-slate-100 space-y-1.5 text-[11px]">
          <div className="flex justify-between items-center text-emerald-650">
            <span className="font-medium">📈 Lent (Receivable)</span>
            <span className="font-mono font-bold">{formatCurrency(totalReceivable)}</span>
          </div>
          <div className="flex justify-between items-center text-rose-550">
            <span className="font-medium">📉 Borrowed (Payable)</span>
            <span className="font-mono font-bold">{formatCurrency(totalPayable)}</span>
          </div>
        </div>
      </div>

      {/* 4. NET ACCOUNTING / TOTAL ASSET BASE CARD */}
      <div id="net-assets-card" className="bg-gradient-to-br from-indigo-650 to-indigo-750 text-white rounded-2xl p-5 shadow-sm shadow-indigo-150 relative overflow-hidden flex flex-col justify-between">
        <div className="absolute right-0 bottom-0 translate-x-4 translate-y-4 opacity-10 pointer-events-none">
          <Landmark className="w-24 h-24" />
        </div>
        <div className="flex items-center justify-between mb-3 relative z-10">
          <div className="p-2 bg-white/10 text-white rounded-xl">
            <Scale className="w-5 h-5" />
          </div>
          <span className="text-[10px] font-mono font-semibold text-indigo-100 uppercase tracking-wider">Net Accounting Assets</span>
        </div>
        <div className="space-y-2 relative z-10">
          <div>
            <h3 id="total-balance-value" className="text-2xl font-extrabold tracking-tight">
              {formatCurrency(netAccountingValue)}
            </h3>
            <p className="text-[10px] text-indigo-100/80 font-sans">
              Liquidity + Receivables - Payables
            </p>
          </div>
          
          <div className="grid grid-cols-2 gap-1 pt-2 border-t border-white/20 text-[10px]">
            <div className="flex items-center gap-1.5 text-emerald-300">
              <ArrowUpRight className="w-3 h-3 shrink-0" />
              <div className="truncate">
                <span className="text-indigo-100 text-[8px] uppercase block font-mono">Inflow</span>
                <span className="font-bold">{formatCurrency(totalIncome)}</span>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-rose-300">
              <ArrowDownLeft className="w-3 h-3 shrink-0" />
              <div className="truncate">
                <span className="text-indigo-100 text-[8px] uppercase block font-mono">Outflow</span>
                <span className="font-bold">{formatCurrency(totalExpense)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};
