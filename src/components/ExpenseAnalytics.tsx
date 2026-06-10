import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  CartesianGrid,
} from 'recharts';
import { Award, AlertTriangle, HelpCircle, Landmark, Sparkles } from 'lucide-react';
import { Transaction, AccountGroup, Category } from '../types';

interface ExpenseAnalyticsProps {
  transactions: Transaction[];
  groups: AccountGroup[];
  categories: Category[];
}

const COLORS = {
  essential: ['#2563eb', '#3b82f6', '#60a5fa', '#93c5fd'], // Blues
  study: ['#ca8a04', '#eab308', '#facc15', '#fef08a'],     // Yellows
  unnecessary: ['#ea580c', '#f97316', '#fb923c', '#ffedd5'], // Oranges
  income: ['#16a34a', '#22c55e', '#4ade80', '#bbf7d0'],   // Greens
};

export const ExpenseAnalytics: React.FC<ExpenseAnalyticsProps> = ({
  transactions,
  groups,
  categories,
}) => {
  // 1. Separate expenses only for expense analysis
  const expenses = transactions.filter((t) => t.type === 'expense');
  const incomes = transactions.filter((t) => t.type === 'income');

  const totalExpense = expenses.reduce((sum, t) => sum + t.amount, 0);
  const totalIncome = incomes.reduce((sum, t) => sum + t.amount, 0);

  // 2. Prepare Data for Pie Chart: Outflows by Category Behavior (Essential, Study, Unnecessary, Asset, Liability)
  const behaviorBreakdownMap: Record<string, number> = {
    essential: 0,
    study: 0,
    unnecessary: 0,
    asset: 0,
    liability: 0,
  };

  expenses.forEach((t) => {
    const group = groups.find((g) => g.id === t.groupId);
    if (group) {
      const b = group.behavior;
      if (b in behaviorBreakdownMap) {
        behaviorBreakdownMap[b] += t.amount;
      }
    }
  });

  const pieData = [
    { name: '📖 Study Expenses', value: parseFloat(behaviorBreakdownMap.study.toFixed(2)), color: '#eab308', behavior: 'study' },
    { name: '🏡 Essential Expenses', value: parseFloat(behaviorBreakdownMap.essential.toFixed(2)), color: '#3b82f6', behavior: 'essential' },
    { name: '🍿 Unnecessary Expenses', value: parseFloat(behaviorBreakdownMap.unnecessary.toFixed(2)), color: '#f97316', behavior: 'unnecessary' },
    { name: '📦 Asset Allocations', value: parseFloat(behaviorBreakdownMap.asset?.toFixed(2) || '0'), color: '#6366f1', behavior: 'asset' },
    { name: '💸 Debt/Liability Paid', value: parseFloat(behaviorBreakdownMap.liability?.toFixed(2) || '0'), color: '#f43f5e', behavior: 'liability' },
  ].filter((item) => item.value > 0);

  // 3. Prepare Data for Bar Chart: Expenses over time (grouped by date)
  const dateMap: Record<string, number> = {};
  expenses.forEach((t) => {
    dateMap[t.date] = (dateMap[t.date] || 0) + t.amount;
  });

  // Sort dates chronologically and take last 10 entries to avoid visual overcrowding
  const sortedDates = Object.keys(dateMap).sort();
  const barData = sortedDates.map((date) => ({
    date: date.substring(5), // clean 'MM-DD'
    amount: parseFloat(dateMap[date].toFixed(2)),
  })).slice(-10);

  // 4. Sub-category detailed distribution cards
  const categoryMap: Record<string, { name: string; amount: number; behavior: string }> = {};
  expenses.forEach((t) => {
    const cat = categories.find((c) => c.id === t.categoryId);
    const grp = groups.find((g) => g.id === t.groupId);
    if (cat && grp) {
      if (!categoryMap[t.categoryId]) {
        categoryMap[t.categoryId] = {
          name: cat.name,
          amount: 0,
          behavior: grp.behavior,
        };
      }
      categoryMap[t.categoryId].amount += t.amount;
    }
  });

  const sortedSubCategories = Object.values(categoryMap).sort((a, b) => b.amount - a.amount);

  // 5. Intelligent Financial Indicators
  const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0;
  
  const getSavingsAdvice = () => {
    if (totalIncome === 0) return 'Add your income credits to evaluate savings margins.';
    if (savingsRate < 0) return 'Warning: Outflows exceed liquid income credits.';
    if (savingsRate < 10) return 'Consider pruning unnecessary expenses to target 15% savings.';
    if (savingsRate < 30) return 'Consistent margins! Funds are healthy for learning & reserve pools.';
    return 'Outstanding! High savings buffer detected.';
  };

  const getSubcategoryColorClass = (behavior: string) => {
    switch (behavior) {
      case 'essential':
        return 'text-blue-600 bg-blue-50';
      case 'study':
        return 'text-yellow-700 bg-yellow-50';
      case 'unnecessary':
        return 'text-orange-600 bg-orange-50';
      case 'asset':
        return 'text-indigo-650 bg-indigo-50';
      case 'liability':
        return 'text-rose-600 bg-rose-50';
      default:
        return 'text-slate-655 bg-slate-50';
    }
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(val);
  };

  return (
    <div id="expense-analytics-container" className="grid grid-cols-1 xl:grid-cols-2 gap-6">
      {/* Chart Panel 1: Expenditure by Category Behaviors (Pie Chart) */}
      <div id="pie-chart-card" className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col h-[340px]">
        <div>
          <h4 className="text-sm font-bold text-slate-900 tracking-tight flex items-center gap-1.5">
            <span className="w-1.5 h-3 bg-indigo-600 rounded-xs"></span>
            Category Shares (Ratio)
          </h4>
          <p className="text-[11px] text-slate-400 font-sans mt-0.5">Ratio of essential, study, and unnecessary budget buckets</p>
        </div>
        
        <div className="flex-1 min-h-0 flex items-center justify-center relative mt-2">
          {pieData.length > 0 ? (
            <div className="w-full h-full flex flex-row items-center justify-between">
              <div className="w-1/2 h-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={85}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [`$${value}`, 'Amount']} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="w-1/2 text-xs space-y-3 font-sans pl-2">
                {pieData.map((item, index) => {
                  const pct = totalExpense > 0 ? ((item.value / totalExpense) * 100).toFixed(1) : '0';
                  return (
                    <div key={index} className="flex items-start gap-1.5">
                      <span className="block w-3 h-3 rounded-md mt-0.5 shrink-0" style={{ backgroundColor: item.color }} />
                      <div>
                        <span className="font-semibold text-slate-800 block leading-none">{item.name}</span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {formatCurrency(item.value)} &bull; {pct}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="text-center text-slate-400 py-10 space-y-2">
              <HelpCircle className="w-8 h-8 mx-auto opacity-50 text-slate-300" />
              <p className="text-xs font-semibold text-slate-600">No Expense Shares Available</p>
              <p className="text-[10px] max-w-[200px] mx-auto text-slate-400">Please add items under Essential, Study, or Unnecessary categories.</p>
            </div>
          )}
        </div>
      </div>

      {/* Chart Panel 2: Expenditure Over Time (Bar Chart) */}
      <div id="bar-chart-card" className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col h-[340px]">
        <div>
          <h4 className="text-sm font-bold text-slate-900 tracking-tight flex items-center gap-1.5">
            <span className="w-1.5 h-3 bg-indigo-600 rounded-xs"></span>
            Chronological Outflows
          </h4>
          <p className="text-[11px] text-slate-400 font-sans mt-0.5">Chronological bars tracing back standard expense trends ($)</p>
        </div>

        <div className="flex-1 min-h-0 mt-4">
          {barData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 10, right: 10, left: -25, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} fontStyle="italic" />
                <YAxis stroke="#94a3b8" fontSize={10} />
                <Tooltip formatter={(value) => [`$${value}`, 'Debit']} />
                <Bar dataKey="amount" fill="#4f46e5" radius={[4, 4, 0, 0]} maxBarSize={32} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center text-slate-400 h-full flex flex-col justify-center items-center space-y-2">
              <HelpCircle className="w-8 h-8 opacity-50 text-slate-300" />
              <p className="text-xs font-semibold text-slate-600">No Expense Chronology Yet</p>
              <p className="text-[10px] max-w-[200px] text-slate-400">Spendings will form historical bars dynamically here.</p>
            </div>
          )}
        </div>
      </div>

      {/* Highlights & Financial Insights Banner */}
      <div id="financial-insights-card" className="bg-slate-50 border border-slate-200 rounded-2xl p-6 xl:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1 text-[10px] uppercase font-mono font-bold tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100">
            📊 Core Ledger Health
          </span>
          <h4 className="text-base font-bold text-slate-900 tracking-tight">Savings Performance</h4>
          <p className="text-xs text-slate-500 font-sans">Calculating balance ratios from your ledger credits & debits.</p>
        </div>

        {/* Savings Metric Gauge */}
        <div id="savings-gauge" className="bg-white p-4 rounded-xl border border-slate-205 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-[10px] font-mono font-bold text-slate-450 uppercase">SAVINGS RATE</span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className={`text-2xl font-extrabold font-mono ${savingsRate >= 15 ? 'text-emerald-600' : 'text-slate-800'}`}>
                {savingsRate.toFixed(1)}%
              </span>
              <span className="text-xs text-slate-400">rate</span>
            </div>
          </div>
          <div className="p-2.5 rounded-lg bg-indigo-50 text-indigo-600 shrink-0">
            {savingsRate >= 20 ? <Sparkles className="w-5 h-5 animate-bounce" /> : <Award className="w-5 h-5" />}
          </div>
        </div>

        {/* Dynamic Financial Coach tip */}
        <div id="savings-tip-bubble" className="bg-white/80 p-4 rounded-xl border border-slate-200 font-sans text-xs text-slate-650 self-stretch flex items-center">
          <div className="space-y-1">
            <span className="text-[10px] font-mono font-bold text-indigo-600 uppercase block">Automated Feedback</span>
            <p className="leading-relaxed italic">
              &ldquo;{getSavingsAdvice()}&rdquo;
            </p>
          </div>
        </div>
      </div>

      {/* Sub-categories Breakdown Registry */}
      <div id="subcategories-registry-card" className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm xl:col-span-2">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h4 className="text-sm font-bold text-slate-900 tracking-tight flex items-center gap-1.5">
              <span className="w-1.5 h-3 bg-indigo-600 rounded-xs"></span>
              Itemized Sub-category Expenditure
            </h4>
            <p className="text-[11px] text-slate-400 font-sans mt-0.5">Comprehensive drilldown analysis sorted by volumetric amount</p>
          </div>
          <span className="text-[10px] font-mono py-1 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-500">
            {sortedSubCategories.length} Categories Used
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {sortedSubCategories.map((sub, idx) => {
            const progressPct = totalExpense > 0 ? (sub.amount / totalExpense) * 100 : 0;
            return (
              <div key={idx} className="border border-slate-200 rounded-xl p-3.5 bg-slate-50/50 shadow-xs hover:border-slate-300 hover:bg-white transition-all duration-200">
                <div className="flex items-center justify-between mb-2 gap-2 text-xs">
                  <span className="font-bold text-slate-800 truncate">{sub.name}</span>
                  <span className={`inline-block text-[9px] font-mono font-bold px-2 py-0.5 rounded-full capitalize ${getSubcategoryColorClass(sub.behavior)}`}>
                    {sub.behavior}
                  </span>
                </div>
                <div className="flex items-baseline justify-between mb-1.5">
                  <span className="text-10px font-mono text-slate-400 font-medium">Total Charged</span>
                  <span className="text-xs font-mono font-bold text-slate-800">{formatCurrency(sub.amount)}</span>
                </div>
                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-300 ${
                      sub.behavior === 'essential' ? 'bg-blue-600' :
                      sub.behavior === 'study' ? 'bg-yellow-500' :
                      sub.behavior === 'asset' ? 'bg-indigo-600' :
                      sub.behavior === 'liability' ? 'bg-rose-500' : 'bg-orange-500'
                    }`}
                    style={{ width: `${Math.min(progressPct, 100)}%` }}
                  />
                </div>
                <div className="text-[9px] font-mono text-slate-400 text-right mt-1">
                  {progressPct.toFixed(1)}% of expenses
                </div>
              </div>
            );
          })}

          {sortedSubCategories.length === 0 && (
            <div className="col-span-full text-center text-xs text-slate-400 py-6">
              Establish and post expense vouchers to see classification distributions.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
