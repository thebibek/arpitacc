import React, { useState } from 'react';
import { Search, Trash2, Edit3, ArrowUpDown, Filter, ChevronLeft, ChevronRight } from 'lucide-react';
import { Transaction, AccountGroup, Category, BankAccount } from '../types';

interface TransactionHistoryTableProps {
  transactions: Transaction[];
  groups: AccountGroup[];
  categories: Category[];
  onDelete: (id: string) => void;
  onEdit: (transaction: Transaction) => void;
  bankAccounts?: BankAccount[];
}

export const TransactionHistoryTable: React.FC<TransactionHistoryTableProps> = ({
  transactions,
  groups,
  categories,
  onDelete,
  onEdit,
  bankAccounts = [],
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [ledgerFilter, setLedgerFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense' | 'transfer'>('all');
  const [groupFilter, setGroupFilter] = useState<string>('all');
  const [sortField, setSortField] = useState<'date' | 'amount'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Formatting utilities
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(val);
  };

  const getGroupName = (gId: string) => {
    const grp = groups.find((g) => g.id === gId);
    return grp ? grp.name : 'Unknown Group';
  };

  const getCategoryName = (cId: string) => {
    const cat = categories.find((c) => c.id === cId);
    return cat ? cat.name : 'Unknown Category';
  };

  const getBehaviorBadge = (groupId: string) => {
    const grp = groups.find((g) => g.id === groupId);
    if (!grp) return null;

    let styles = "";
    let label = "";

    switch (grp.behavior) {
      case 'essential':
        styles = 'bg-blue-50 text-blue-700 border-blue-100';
        label = 'Essential';
        break;
      case 'study':
        styles = 'bg-yellow-50 text-yellow-800 border-yellow-250';
        label = 'Study';
        break;
      case 'unnecessary':
        styles = 'bg-amber-50 text-amber-700 border-amber-200';
        label = 'Unnecessary';
        break;
      case 'income':
        styles = 'bg-emerald-50 text-emerald-700 border-emerald-150';
        label = 'Income Ledger';
        break;
      case 'asset':
        styles = 'bg-indigo-50 text-indigo-700 border-indigo-100';
        label = 'Asset Class';
        break;
      case 'liability':
        styles = 'bg-rose-50 text-rose-700 border-rose-100';
        label = 'Liability Class';
        break;
    }

    return (
      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono border ${styles}`}>
        {label}
      </span>
    );
  };

  // Trigger sort toggle
  const toggleSort = (field: 'date' | 'amount') => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
    setCurrentPage(1);
  };

  // Helper to resolve a ledger label
  const getLedgerLabel = (ledgerId: string) => {
    if (ledgerId === 'cash') return 'Petty Cash';
    const acc = bankAccounts.find((b) => b.id === ledgerId);
    return acc ? acc.name : ledgerId;
  };

  // Apply search and filter logic
  const filteredTransactions = transactions.filter((t) => {
    // Search
    const descMatch = t.description.toLowerCase().includes(searchTerm.toLowerCase());
    const classMatch = t.type !== 'transfer' && (
      getCategoryName(t.categoryId).toLowerCase().includes(searchTerm.toLowerCase()) ||
      getGroupName(t.groupId).toLowerCase().includes(searchTerm.toLowerCase())
    );
    const ledgerNameMatch = 
      getLedgerLabel(t.ledger).toLowerCase().includes(searchTerm.toLowerCase()) ||
      (t.type === 'transfer' && t.targetLedger && getLedgerLabel(t.targetLedger).toLowerCase().includes(searchTerm.toLowerCase()));

    const searchMatch = descMatch || classMatch || ledgerNameMatch || (t.type === 'transfer' && 'transfer'.includes(searchTerm.toLowerCase()));

    // Ledger Match supporting Source and Target accounts
    let ledgerMatch = false;
    if (ledgerFilter === 'all') {
      ledgerMatch = true;
    } else if (ledgerFilter === 'bank') {
      ledgerMatch = t.ledger !== 'cash' || (t.type === 'transfer' && t.targetLedger !== 'cash');
    } else {
      ledgerMatch = t.ledger === ledgerFilter || (t.type === 'transfer' && t.targetLedger === ledgerFilter);
    }

    // Type
    const typeMatch = typeFilter === 'all' || t.type === typeFilter;

    // Account Group
    const groupMatch = groupFilter === 'all' || t.groupId === groupFilter;

    return searchMatch && ledgerMatch && typeMatch && groupMatch;
  });

  // Sort
  const sortedTransactions = [...filteredTransactions].sort((a, b) => {
    let check = 0;
    if (sortField === 'date') {
      check = a.date.localeCompare(b.date);
    } else {
      check = a.amount - b.amount;
    }
    return sortOrder === 'asc' ? check : -check;
  });

  // Pagination calculation
  const totalItems = sortedTransactions.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedTransactions = sortedTransactions.slice(startIndex, startIndex + itemsPerPage);

  const handlePrevPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  return (
    <div id="transaction-history-panel" className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col h-full">
      {/* Table Header Controls */}
      <div className="p-6 border-b border-slate-200">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-4">
          <div>
            <h3 id="table-heading" className="text-base font-bold text-slate-900 tracking-tight">Ledger Statement & Vouchers</h3>
            <p className="text-xs text-slate-500 font-sans mt-0.5">Dynamic query registry of physical cash and credit bank records</p>
          </div>
          
          {/* Main search bar */}
          <div className="relative max-w-sm w-full xl:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            <input
              id="ledger-search-input"
              type="text"
              placeholder="Search description, tag, category..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full bg-slate-50/50 border border-slate-200 rounded-lg pl-9 pr-4 py-1.5 text-sm outline-none focus:bg-white focus:ring-1 focus:ring-indigo-500 transition-all font-sans"
            />
          </div>
        </div>

        {/* Dense filter ribbon */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
          <div>
            <label className="block text-[10px] font-mono font-bold text-slate-400 mb-1">LEDGER ACCOUNT</label>
            <select
              id="filter-ledger-select"
              value={ledgerFilter}
              onChange={(e) => {
                setLedgerFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full bg-slate-50/50 border border-slate-200 py-1.5 px-2.5 rounded-lg text-slate-700 outline-none focus:bg-white focus:ring-1 focus:ring-indigo-500 font-sans"
            >
              <option value="all">📁 All Accounts</option>
              <option value="cash">💵 Petty Cash Only</option>
              <option value="bank">🏦 All Bank Ledgers</option>
              {bankAccounts.map((b) => (
                <option key={b.id} value={b.id}>
                  🏦 {b.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-mono font-bold text-slate-400 mb-1">VOUCHER TYPE</label>
            <select
              id="filter-type-select"
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value as any);
                setCurrentPage(1);
              }}
              className="w-full bg-slate-50/50 border border-slate-200 py-1.5 px-2.5 rounded-lg text-slate-700 outline-none focus:bg-white focus:ring-1 focus:ring-indigo-500 font-sans"
            >
              <option value="all">⚖️ All Vouchers</option>
              <option value="expense">📉 Expense Debit</option>
              <option value="income">📈 Income Credit</option>
              <option value="transfer">💸 Ledger Transfer</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-mono font-bold text-slate-400 mb-1">ACCOUNT GROUP</label>
            <select
              id="filter-group-select"
              value={groupFilter}
              onChange={(e) => {
                setGroupFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full bg-slate-50/50 border border-slate-200 py-1.5 px-2.5 rounded-lg text-slate-700 outline-none focus:bg-white focus:ring-1 focus:ring-indigo-500 font-sans"
            >
              <option value="all">📂 All Groups</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end justify-between gap-1">
            <button
              id="sort-date-toggle"
              onClick={() => toggleSort('date')}
              className={`flex-1 py-1.5 px-2 rounded-lg border font-medium flex items-center justify-center gap-1 transition-colors text-xs cursor-pointer ${
                sortField === 'date'
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-650'
                  : 'bg-slate-50/50 border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              Date
              <ArrowUpDown className="w-3 h-3" />
            </button>
            <button
              id="sort-amount-toggle"
              onClick={() => toggleSort('amount')}
              className={`flex-1 py-1.5 px-2 rounded-lg border font-medium flex items-center justify-center gap-1 transition-colors text-xs cursor-pointer ${
                sortField === 'amount'
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-650'
                  : 'bg-slate-50/50 border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              Amnt
              <ArrowUpDown className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Actual Data Table */}
      <div className="overflow-x-auto flex-1">
        <table id="ledgers-data-table" className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold">
              <th className="py-3 px-6 select-none cursor-pointer hover:bg-slate-100" onClick={() => toggleSort('date')}>
                Posting Date
              </th>
              <th className="py-3 px-6 whitespace-nowrap">Classification Tag</th>
              <th className="py-3 px-6">Description / Narration</th>
              <th className="py-3 px-6">Ledger Account</th>
              <th className="py-3 px-6 text-right select-none cursor-pointer hover:bg-slate-100" onClick={() => toggleSort('amount')}>
                Sum Amount ($)
              </th>
              <th className="py-3 px-6 text-center">Voucher Controls</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {paginatedTransactions.map((v) => (
              <tr key={v.id} id={`transaction-row-${v.id}`} className="hover:bg-slate-50/50 transition-colors">
                <td className="py-3.5 px-6 font-mono text-xs text-slate-500">
                  {v.date}
                </td>
                <td className="py-3.5 px-6 space-y-1">
                  {v.type === 'transfer' ? (
                    <>
                      <span className="block text-xs font-bold text-indigo-600 tracking-tight uppercase">
                        🔄 Balance Transfer
                      </span>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono border bg-slate-50 text-slate-550 border-slate-200">
                        Asset Reallocation
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="block text-xs font-semibold text-slate-900 tracking-tight">
                        {getCategoryName(v.categoryId)}
                      </span>
                      <div className="flex gap-1.5 items-center">
                        <span className="text-[10px] text-slate-400 font-mono font-medium">
                          {getGroupName(v.groupId)}
                        </span>
                        {getBehaviorBadge(v.groupId)}
                      </div>
                    </>
                  )}
                </td>
                <td className="py-3.5 px-6 max-w-[200px] truncate text-slate-600 font-sans" title={v.description}>
                  {v.description}
                </td>
                <td className="py-3.5 px-6">
                  {v.type === 'transfer' ? (
                    <div className="flex flex-wrap items-center gap-1 text-[11px] text-slate-400 font-medium">
                      <span className="font-bold text-red-650 font-sans text-[10px] bg-red-50/80 px-1.5 py-0.5 rounded leading-none" title="Source ledger account">
                        {getLedgerLabel(v.ledger)}
                      </span>
                      <span className="text-slate-400">➔</span>
                      <span className="font-bold text-emerald-650 font-sans text-[10px] bg-emerald-50/80 px-1.5 py-0.5 rounded leading-none" title="Target ledger account">
                        {getLedgerLabel(v.targetLedger || '')}
                      </span>
                    </div>
                  ) : (
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      v.ledger === 'cash' 
                        ? 'text-emerald-600 bg-emerald-50' 
                        : 'text-indigo-600 bg-indigo-50'
                    }`}>
                      {getLedgerLabel(v.ledger)}
                    </span>
                  )}
                </td>
                <td className={`py-3.5 px-6 text-right font-mono font-bold whitespace-nowrap ${
                  v.type === 'income' ? 'text-emerald-600' : v.type === 'transfer' ? 'text-indigo-600' : 'text-slate-905'
                }`}>
                  {v.type === 'income' ? '+' : v.type === 'transfer' ? '⇆ ' : '-'}{formatCurrency(v.amount)}
                </td>
                <td className="py-3.5 px-6">
                  <div className="flex items-center justify-center gap-1.5">
                    <button
                      id={`edit-transaction-${v.id}`}
                      onClick={() => onEdit(v)}
                      className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-150 rounded-lg transition-all cursor-pointer"
                      title="Edit transaction record"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      id={`delete-transaction-${v.id}`}
                      onClick={() => onDelete(v.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-150 rounded-lg transition-all cursor-pointer"
                      title="Revoke / Delete voucher"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {filteredTransactions.length === 0 && (
              <tr>
                <td colSpan={6} className="py-12 text-center">
                  <div className="max-w-[240px] mx-auto text-slate-400 space-y-2">
                    <div className="inline-block p-3 bg-slate-50 text-slate-350 rounded-full">
                      <Filter className="w-8 h-8" />
                    </div>
                    <p className="font-semibold text-sm text-slate-700">No Registry Records Found</p>
                    <p className="text-xs">Adjust your active date filters, search queries, or post a new transaction voucher.</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div className="p-4 bg-slate-50 border-t border-slate-200 rounded-b-2xl flex items-center justify-between text-xs font-mono text-slate-550">
          <span>
            Showing <strong className="text-slate-800">{startIndex + 1}</strong> to{' '}
            <strong className="text-slate-800">{Math.min(startIndex + itemsPerPage, totalItems)}</strong> of{' '}
            <strong className="text-slate-800">{totalItems}</strong> entries
          </span>
          <div className="flex items-center gap-1">
            <button
              id="prev-page-btn"
              onClick={handlePrevPage}
              disabled={currentPage === 1}
              className="p-1 border border-slate-200 rounded bg-white text-slate-500 hover:bg-slate-100 disabled:opacity-40 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2">
              Page <strong className="text-slate-800">{currentPage}</strong> of <strong className="text-slate-800">{totalPages}</strong>
            </span>
            <button
              id="next-page-btn"
              onClick={handleNextPage}
              disabled={currentPage === totalPages}
              className="p-1 border border-slate-200 rounded bg-white text-slate-500 hover:bg-slate-100 disabled:opacity-40 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
