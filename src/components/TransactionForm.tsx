import React, { useState, useEffect } from 'react';
import { PlusCircle, Save, X, RefreshCw, Send } from 'lucide-react';
import { Transaction, AccountGroup, Category, TransactionType, LedgerType, BankAccount } from '../types';

interface TransactionFormProps {
  groups: AccountGroup[];
  categories: Category[];
  onSave: (transaction: Transaction) => void;
  editingTransaction: Transaction | null;
  onCancelEdit: () => void;
  bankAccounts?: BankAccount[];
}

export const TransactionForm: React.FC<TransactionFormProps> = ({
  groups,
  categories,
  onSave,
  editingTransaction,
  onCancelEdit,
  bankAccounts = [],
}) => {
  const [id, setId] = useState<string>('');
  const [date, setDate] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState<number>(0);
  const [ledger, setLedger] = useState<LedgerType>('bank-checking');
  const [targetLedger, setTargetLedger] = useState<LedgerType>('cash');
  const [groupId, setGroupId] = useState<string>('');
  const [categoryId, setCategoryId] = useState<string>('');

  // Combined options list of cash + defined banks
  const ledgerOptions = [
    { value: 'cash', label: '💵 Petty Cash Register' },
    ...bankAccounts.map((b) => ({ value: b.id, label: `🏦 ${b.name}` })),
  ];

  // Handle Editing State Load
  useEffect(() => {
    if (editingTransaction) {
      setId(editingTransaction.id);
      setDate(editingTransaction.date);
      setDescription(editingTransaction.description);
      setType(editingTransaction.type);
      setAmount(editingTransaction.amount);
      setLedger(editingTransaction.ledger);
      setTargetLedger(editingTransaction.targetLedger || '');
      setGroupId(editingTransaction.groupId);
      setCategoryId(editingTransaction.categoryId);
    } else {
      resetForm();
    }
  }, [editingTransaction, bankAccounts]);

  // Handle auto-filtering/selecting when group changes
  const filteredGroups = groups.filter((g) => g.type === type);
  
  // Set default group if type changes or current selected groupId is not in filtered list
  useEffect(() => {
    if (!editingTransaction) {
      if (filteredGroups.length > 0) {
        const alreadyIncluded = filteredGroups.some((g) => g.id === groupId);
        if (!alreadyIncluded) {
          setGroupId(filteredGroups[0].id);
        }
      } else {
        setGroupId('');
      }
    }
  }, [type, groups, groupId, editingTransaction]);

  // Handle auto-filtering/selecting categories based on current groupId
  const filteredCategories = categories.filter((c) => c.groupId === groupId);

  useEffect(() => {
    if (!editingTransaction) {
      if (filteredCategories.length > 0) {
        const alreadyIncluded = filteredCategories.some((c) => c.id === categoryId);
        if (!alreadyIncluded) {
          setCategoryId(filteredCategories[0].id);
        }
      } else {
        setCategoryId('');
      }
    }
  }, [groupId, categories, categoryId, editingTransaction]);

  const resetForm = () => {
    setId('');
    setDate('2026-06-10');
    setDescription('');
    setType('expense');
    setAmount(0);
    
    // Default to the first bank account or 'cash'
    if (bankAccounts.length > 0) {
      setLedger(bankAccounts[0].id);
      setTargetLedger('cash');
    } else {
      setLedger('cash');
      setTargetLedger('');
    }
    
    // Auto populate first matching group
    const initialGroups = groups.filter((g) => g.type === 'expense');
    if (initialGroups.length > 0) {
      setGroupId(initialGroups[0].id);
      const initialCats = categories.filter((c) => c.groupId === initialGroups[0].id);
      if (initialCats.length > 0) {
        setCategoryId(initialCats[0].id);
      } else {
        setCategoryId('');
      }
    } else {
      setGroupId('');
      setCategoryId('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!date) return alert('Please specify a valid transaction date.');
    if (!description.trim()) return alert('Please enter a description.');
    if (amount <= 0) return alert('Transaction amount must be greater than zero.');
    
    if (type === 'transfer') {
      if (!targetLedger) return alert('Please select a destination ledger account.');
      if (ledger === targetLedger) return alert('Source and Destination ledger accounts must be different.');
    } else {
      if (!groupId) return alert('Please select an Account Group.');
      if (!categoryId) return alert('Please select a Category.');
    }

    const newTransaction: Transaction = {
      id: id || `t-${Date.now()}`,
      date,
      description: description.trim(),
      type,
      amount,
      ledger,
      targetLedger: type === 'transfer' ? targetLedger : undefined,
      groupId: type === 'transfer' ? '' : groupId,
      categoryId: type === 'transfer' ? '' : categoryId,
    };

    onSave(newTransaction);
    resetForm();
  };

  return (
    <div id="transaction-form-panel" className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 id="form-heading" className="text-sm font-bold tracking-tight text-slate-900 flex items-center gap-2">
          {editingTransaction ? (
            <>
              <span className="flex h-2 w-2 rounded-full bg-amber-500"></span>
              Edit Transaction Record
            </>
          ) : (
            <>
              <span className="flex h-2 w-2 rounded-full bg-indigo-650"></span>
              Post Voucher / Transaction
            </>
          )}
        </h3>
        {editingTransaction && (
          <button
            id="cancel-edit-btn"
            onClick={onCancelEdit}
            className="text-xs font-medium flex items-center gap-1 bg-slate-100 text-slate-600 hover:bg-slate-200 py-1 px-2.5 rounded-md transition-colors"
          >
            <X className="w-3.5 h-3.5" />
            Cancel Edit
          </button>
        )}
      </div>

      <form id="transaction-submission-form" onSubmit={handleSubmit} className="space-y-4">
        {/* Type Toggle */}
        <div>
          <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-2">
            Voucher Type
          </label>
          <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-lg">
            <button
              id="type-expense-toggle"
              type="button"
              onClick={() => setType('expense')}
              className={`py-1.5 px-2 rounded-md text-xs font-semibold transition-all duration-150 flex items-center justify-center gap-1.5 cursor-pointer ${
                type === 'expense'
                  ? 'bg-white text-rose-600 shadow-sm font-bold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Debit (Exp)
            </button>
            <button
              id="type-income-toggle"
              type="button"
              onClick={() => setType('income')}
              className={`py-1.5 px-2 rounded-md text-xs font-semibold transition-all duration-150 flex items-center justify-center gap-1.5 cursor-pointer ${
                type === 'income'
                  ? 'bg-white text-emerald-600 shadow-sm font-bold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Credit (Inc)
            </button>
            <button
              id="type-transfer-toggle"
              type="button"
              onClick={() => setType('transfer')}
              className={`py-1.5 px-2 rounded-md text-xs font-semibold transition-all duration-150 flex items-center justify-center gap-1.5 cursor-pointer ${
                type === 'transfer'
                  ? 'bg-white text-indigo-650 shadow-sm font-bold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              💸 Transfer
            </button>
          </div>
        </div>

        {/* Ledger & Date */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-1.5">
              {type === 'transfer' ? 'Source Account' : 'Ledger Account'}
            </label>
            <select
              id="ledger-account-select"
              value={ledger}
              onChange={(e) => setLedger(e.target.value)}
              className="w-full bg-slate-50/50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 outline-none focus:bg-white focus:ring-1 focus:ring-indigo-500 transition-all font-sans"
            >
              {ledgerOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-1.5">
              Posting Date
            </label>
            <input
              id="posting-date-input"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-slate-50/50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 outline-none focus:bg-white focus:ring-1 focus:ring-indigo-500 transition-all font-sans"
            />
          </div>
        </div>

        {/* Transfer Destination or Account Group & Category Tag */}
        {type === 'transfer' ? (
          <div className="bg-indigo-50/30 p-3.5 rounded-xl border border-indigo-100/50">
            <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-1.5">
              Destination Account
            </label>
            <select
              id="target-ledger-select"
              value={targetLedger}
              onChange={(e) => setTargetLedger(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 outline-none focus:ring-1 focus:ring-indigo-500 transition-all font-sans"
            >
              {ledgerOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <span className="text-[10px] text-slate-400 font-sans mt-1.5 block leading-tight">
              * Internal transfers represent balance transfers. They affect individual asset balances without impacting revenue/expense totals.
            </span>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                Account Group
              </label>
              <select
                id="account-group-select"
                value={groupId}
                onChange={(e) => setGroupId(e.target.value)}
                className="w-full bg-slate-50/50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 outline-none focus:bg-white focus:ring-1 focus:ring-indigo-500 transition-all font-sans"
              >
                {filteredGroups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
                {filteredGroups.length === 0 && (
                  <option value="">-- No Groups --</option>
                )}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                Category Tag
              </label>
              <select
                id="category-tag-select"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full bg-slate-50/50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 outline-none focus:bg-white focus:ring-1 focus:ring-indigo-500 transition-all font-sans"
              >
                {filteredCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
                {filteredCategories.length === 0 && (
                  <option value="">-- No Category Tags --</option>
                )}
              </select>
            </div>
          </div>
        )}

        {/* Amount & Description */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-1">
            <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-1.5">
              Amount ($)
            </label>
            <input
              id="amount-input"
              type="number"
              step="0.01"
              min="0.01"
              required
              value={amount || ''}
              onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
              placeholder="0.00"
              className="w-full bg-slate-50/50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 outline-none focus:bg-white focus:ring-1 focus:ring-indigo-500 transition-all font-mono font-semibold"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-1.5">
              Narration / Description
            </label>
            <input
              id="description-input"
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Weekly Grocery Refill"
              className="w-full bg-slate-50/50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 outline-none focus:bg-white focus:ring-1 focus:ring-indigo-500 transition-all font-sans"
            />
          </div>
        </div>

        {/* Submit Button */}
        <button
          id="submit-transaction-btn"
          type="submit"
          className={`w-full py-2.5 px-4 rounded-lg text-sm font-medium text-white shadow-sm transition-colors duration-150 flex items-center justify-center gap-2 cursor-pointer ${
            editingTransaction
              ? 'bg-amber-600 hover:bg-amber-700 shadow-amber-100'
              : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-100'
          }`}
        >
          {editingTransaction ? (
            <>
              <Save className="w-4 h-4" />
              Update Entry Voucher
            </>
          ) : (
            <>
              <PlusCircle className="w-4 h-4" />
              Record Action Voucher
            </>
          )}
        </button>
      </form>
    </div>
  );
};
