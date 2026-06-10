import { useState, useEffect, useMemo } from 'react';
import { 
  Landmark, 
  HelpCircle, 
  Settings, 
  BarChart3, 
  Receipt, 
  Calendar, 
  RotateCcw,
  CheckCircle2,
  ListTodo,
  Users,
  LogOut,
  Shield,
  AlertTriangle
} from 'lucide-react';
import { 
  Transaction, 
  AccountGroup, 
  Category, 
  LedgerBalance,
  BankAccount,
  DebtRecord,
  Person,
  User
} from './types';
import {
  getAccountGroups,
  saveAccountGroup,
  deleteAccountGroup,
  getCategories,
  saveCategory,
  deleteCategory,
  getTransactions,
  saveTransaction,
  deleteTransaction,
  calculateLedgerBalances,
  initializeDatabase,
  getBankAccounts,
  saveBankAccount,
  deleteBankAccount,
  getDebts,
  saveDebt,
  deleteDebt,
  getPeople,
  savePerson,
  deletePerson,
  getCurrentUser,
  setCurrentUser,
} from './utils/db';
import { LedgerSummaryCard } from './components/LedgerSummaryCard';
import { TransactionForm } from './components/TransactionForm';
import { TransactionHistoryTable } from './components/TransactionHistoryTable';
import { ExpenseAnalytics } from './components/ExpenseAnalytics';
import { SettingsManager } from './components/SettingsManager';
import { DebtRegistry } from './components/DebtRegistry';
import { LoginPage } from './components/LoginPage';

export default function App() {
  // Initialize virtual database on mount
  useEffect(() => {
    initializeDatabase();
  }, []);

  // Auth User Session State
  const [currentUser, setLocalCurrentUser] = useState<User | null>(() => getCurrentUser());

  // UI state management
  const [transactions, setTransactions] = useState<Transaction[]>(() => getTransactions());
  const [groups, setGroups] = useState<AccountGroup[]>(() => getAccountGroups());
  const [categories, setCategories] = useState<Category[]>(() => getCategories());
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>(() => getBankAccounts());
  const [debts, setDebts] = useState<DebtRecord[]>(() => getDebts());
  const [people, setPeople] = useState<Person[]>(() => getPeople());
  
  // Transaction editing placeholder
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  // Active section inside the dashboard right-hand card
  const [activeTab, setActiveTab] = useState<'statement' | 'analytics' | 'debts' | 'config'>('statement');

  // Reporting Date Range Filter states
  const [dateFilterPreset, setDateFilterPreset] = useState<'all' | 'june' | 'may' | 'custom'>('all');
  const [customStartDate, setCustomStartDate] = useState('2026-06-01');
  const [customEndDate, setCustomEndDate] = useState('2026-06-10');

  // Sync state modifications
  const refreshUIState = () => {
    setTransactions(getTransactions());
    setGroups(getAccountGroups());
    setCategories(getCategories());
    setBankAccounts(getBankAccounts());
    setDebts(getDebts());
    setPeople(getPeople());
  };

  // Permission Verification Helper
  const checkWritePermission = (): boolean => {
    if (currentUser?.role === 'view_only') {
      alert('Permission Denied: Your account role is "View Only". You are not authorized to create, update, or delete records in this ledger journal.');
      return false;
    }
    return true;
  };

  // Transaction Actions (CRUD)
  const handleSaveTransaction = (newT: Transaction) => {
    if (!checkWritePermission()) return;
    saveTransaction(newT);
    refreshUIState();
    setEditingTransaction(null);
  };

  const handleDeleteTransaction = (id: string) => {
    if (!checkWritePermission()) return;
    deleteTransaction(id);
    refreshUIState();
    // Clear editing if deleted
    if (editingTransaction?.id === id) {
      setEditingTransaction(null);
    }
  };

  const handleStartEditTransaction = (t: Transaction) => {
    if (currentUser?.role === 'view_only') {
      alert('Auditor Mode: Viewing record parameters. Note that editing and saving is locked for read-only profiles.');
    }
    setEditingTransaction(t);
    // Smooth scroll user up to the entry form
    const formElement = document.getElementById('transaction-form-panel');
    if (formElement) {
      formElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Bank Account Actions
  const handleAddBankAccount = (acc: BankAccount) => {
    if (!checkWritePermission()) return;
    saveBankAccount(acc);
    refreshUIState();
  };

  const handleDeleteBankAccount = (id: string) => {
    if (!checkWritePermission()) return;
    deleteBankAccount(id);
    refreshUIState();
  };

  // Debt Actions
  const handleAddDebt = (debt: DebtRecord) => {
    if (!checkWritePermission()) return;
    saveDebt(debt);
    refreshUIState();
  };

  const handleDeleteDebt = (id: string) => {
    if (!checkWritePermission()) return;
    deleteDebt(id);
    refreshUIState();
  };

  const handleUpdateDebtStatus = (id: string, newStatus: 'outstanding' | 'settled' | 'bad_debt') => {
    if (!checkWritePermission()) return;
    const list = getDebts();
    const found = list.find((d) => d.id === id);
    if (found) {
      found.status = newStatus;
      saveDebt(found);
      refreshUIState();
    }
  };

  // People Actions
  const handleAddPerson = (person: Person) => {
    if (!checkWritePermission()) return;
    savePerson(person);
    refreshUIState();
  };

  const handleDeletePerson = (id: string) => {
    if (!checkWritePermission()) return;
    deletePerson(id);
    refreshUIState();
  };

  // Account Group Actions
  const handleAddGroup = (grp: AccountGroup) => {
    if (!checkWritePermission()) return;
    saveAccountGroup(grp);
    refreshUIState();
  };

  const handleDeleteGroup = (id: string) => {
    if (!checkWritePermission()) return;
    deleteAccountGroup(id);
    refreshUIState();
  };

  // Category Actions
  const handleAddCategory = (cat: Category) => {
    if (!checkWritePermission()) return;
    saveCategory(cat);
    refreshUIState();
  };

  const handleDeleteCategory = (id: string) => {
    if (!checkWritePermission()) return;
    deleteCategory(id);
    refreshUIState();
  };

  // Total Reset
  const handleResetDatabase = () => {
    if (!checkWritePermission()) return;
    
    // Preserve user setups so we do not log the current admin session out
    const preUsers = localStorage.getItem('ledger_expense_tracker_users');
    const preCurUser = localStorage.getItem('ledger_expense_tracker_current_user');
    
    localStorage.clear();
    
    if (preUsers) localStorage.setItem('ledger_expense_tracker_users', preUsers);
    if (preCurUser) localStorage.setItem('ledger_expense_tracker_current_user', preCurUser);
    
    initializeDatabase();
    refreshUIState();
    setEditingTransaction(null);
    setDateFilterPreset('all');
  };

  // Compute Balances based on all actual records (independent of active filter ranges)
  const totalBalances = useMemo(() => {
    return calculateLedgerBalances(transactions, bankAccounts);
  }, [transactions, bankAccounts]);

  // Compute Filtered Transactions using the Active Date Range
  const filteredTransactionsByDate = useMemo(() => {
    return transactions.filter((t) => {
      if (dateFilterPreset === 'all') return true;
      if (dateFilterPreset === 'may') {
        return t.date >= '2026-05-01' && t.date <= '2026-05-31';
      }
      if (dateFilterPreset === 'june') {
        return t.date >= '2026-06-01' && t.date <= '2026-06-30';
      }
      if (dateFilterPreset === 'custom') {
        const start = customStartDate || '1970-01-01';
        const end = customEndDate || '2999-12-31';
        return t.date >= start && t.date <= end;
      }
      return true;
    });
  }, [transactions, dateFilterPreset, customStartDate, customEndDate]);

  const handleLoginSuccess = (user: User) => {
    setLocalCurrentUser(user);
    refreshUIState();
  };

  const handleLogout = () => {
    if (confirm('Are you sure you want to sign out of the active accounting session?')) {
      setCurrentUser(null);
      setLocalCurrentUser(null);
    }
  };

  if (!currentUser) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 antialiased selection:bg-indigo-100 selection:text-indigo-900 pb-12 font-sans">
      {/* Dynamic Navigation Bar (Single layout header, strictly human literal, no branding slop) */}
      <header id="app-header" className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-600 text-white rounded-xl">
              <Landmark className="w-5 h-5" />
            </div>
            <div>
              <h1 id="app-title" className="text-base font-extrabold tracking-tight text-slate-900">
                Personal Ledger & Expense Tracker
              </h1>
              <p className="text-[10px] font-bold text-slate-400 font-sans leading-none uppercase tracking-wider mt-1">
                Bank & Cash Accounting Ledger
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="text-xs text-slate-500 font-mono hidden lg:flex items-center gap-1.5 font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Reporting Standard: GAAP Sandbox (June 2026)
            </div>

            <div className="flex items-center gap-3.5 pl-4 border-l border-slate-200">
              <div className="text-right">
                <span className="block text-xs font-bold text-slate-800">
                   {currentUser.fullName}
                </span>
                <span className={`inline-block px-1.5 py-0.5 rounded text-[8.5px] font-mono leading-none border uppercase font-bold tracking-wider ${
                  currentUser.role === 'admin' 
                    ? 'bg-indigo-50 text-indigo-705 border-indigo-200' 
                    : 'bg-rose-50 text-rose-705 border-rose-200'
                }`}>
                  {currentUser.role === 'admin' ? '🛡 admin' : '👁 view only'}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="p-1.5 text-slate-400 hover:text-rose-600 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg cursor-pointer transition-colors"
                title="Sign Out Session"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        
        {/* Dynamic Global Ledger Balance Row */}
        <LedgerSummaryCard 
          balances={totalBalances} 
          transactions={filteredTransactionsByDate} 
          bankAccounts={bankAccounts}
          debts={debts}
        />

        {/* Global Date Range Reporting Filter Ribbon */}
        <div id="reporting-filter-ribbon" className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              Active Accounting Period
            </h3>
            <p className="text-sm font-semibold text-slate-900">
              {dateFilterPreset === 'all' && 'All Historical Ledger Logs'}
              {dateFilterPreset === 'may' && 'May 2026 Accounting Statement'}
              {dateFilterPreset === 'june' && 'June 2026 Accounting Statement'}
              {dateFilterPreset === 'custom' && `Custom range: ${customStartDate} to ${customEndDate}`}
            </p>
          </div>

          {/* Quick toggle presets */}
          <div className="flex flex-wrap gap-2 items-center text-xs w-full md:w-auto">
            <button
              id="preset-all-btn"
              onClick={() => setDateFilterPreset('all')}
              className={`py-1.5 px-3 rounded-lg border font-semibold text-xs cursor-pointer ${
                dateFilterPreset === 'all'
                  ? 'bg-indigo-600 text-white border-indigo-650 shadow-sm'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              All Records
            </button>
            <button
              id="preset-june-btn"
              onClick={() => setDateFilterPreset('june')}
              className={`py-1.5 px-3 rounded-lg border font-semibold text-xs cursor-pointer ${
                dateFilterPreset === 'june'
                  ? 'bg-indigo-600 text-white border-indigo-650 shadow-sm'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              June 2026
            </button>
            <button
              id="preset-may-btn"
              onClick={() => setDateFilterPreset('may')}
              className={`py-1.5 px-3 rounded-lg border font-semibold text-xs cursor-pointer ${
                dateFilterPreset === 'may'
                  ? 'bg-indigo-600 text-white border-indigo-650 shadow-sm'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              May 2026
            </button>
            <button
              id="preset-custom-btn"
              onClick={() => setDateFilterPreset('custom')}
              className={`py-1.5 px-3 rounded-lg border font-semibold text-xs cursor-pointer ${
                dateFilterPreset === 'custom'
                  ? 'bg-indigo-600 text-white border-indigo-650 shadow-sm'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              Custom Range...
            </button>
          </div>

          {/* Custom Date Picker Inputs */}
          {dateFilterPreset === 'custom' && (
            <div id="custom-date-pickers" className="flex items-center gap-2 text-xs w-full md:w-auto bg-slate-50 p-2 rounded-xl border border-slate-200">
              <input
                id="custom-start-date"
                type="date"
                value={customStartDate}
                onChange={(e) => setCustomStartDate(e.target.value)}
                className="bg-white border border-slate-200 px-2.5 py-1 rounded-lg text-slate-700 outline-none focus:ring-1 focus:ring-indigo-505 font-sans"
              />
              <span className="text-slate-400 font-mono">to</span>
              <input
                id="custom-end-date"
                type="date"
                value={customEndDate}
                onChange={(e) => setCustomEndDate(e.target.value)}
                className="bg-white border border-slate-200 px-2.5 py-1 rounded-lg text-slate-700 outline-none focus:ring-1 focus:ring-indigo-505 font-sans"
              />
            </div>
          )}
        </div>

        {/* Dynamic Bento Box Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* LEFT SIDEBAR SECTION: VOUCHER POSTING */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Quick entry transaction form */}
            <TransactionForm
              groups={groups}
              categories={categories}
              onSave={handleSaveTransaction}
              editingTransaction={editingTransaction}
              onCancelEdit={() => setEditingTransaction(null)}
              bankAccounts={bankAccounts}
            />

            {/* Quick Ledger Info list */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <h4 className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                Ledger Directives
              </h4>
              <ul className="text-xs text-slate-600 space-y-3 font-sans">
                <li className="flex items-start gap-2.5">
                  <span className="flex h-1.5 w-1.5 rounded-full bg-indigo-650 mt-1.5 shrink-0"></span>
                  <p><strong>Bank Ledger</strong> mimics double-entry bank wires, transfers, and electronic monthly income.</p>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0"></span>
                  <p><strong>Cash Pool</strong> tracks small paper money transactions, pocket funds, and petty physical changes.</p>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="flex h-1.5 w-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0"></span>
                  <p><strong>Account Groups</strong> classify categories into essential survival, learning tools, and unnecessary leisure.</p>
                </li>
              </ul>
              <div className="pt-3 border-t border-slate-100 flex justify-between items-center text-[10px] font-mono text-slate-400">
                <span>Database state: Durable local</span>
                <span>v1.0.4 rdy</span>
              </div>
            </div>
          </div>

          {/* RIGHT MAIN PLATFORM SECTION: INTERACTIVE REGISTRY & REPORTING */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Workspace Tab Header */}
            <div className="flex bg-slate-100 rounded-xl p-1 border border-slate-200">
              <button
                id="workspace-statement-tab"
                onClick={() => setActiveTab('statement')}
                className={`flex-1 py-1.5 px-3 rounded-lg font-sans text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  activeTab === 'statement'
                    ? 'bg-white text-indigo-650 shadow-sm border border-slate-200/50'
                    : 'text-slate-505 hover:text-slate-800'
                }`}
              >
                <Receipt className="w-4 h-4" />
                Ledger Registry Log
              </button>
              <button
                id="workspace-analytics-tab"
                onClick={() => setActiveTab('analytics')}
                className={`flex-1 py-1.5 px-3 rounded-lg font-sans text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  activeTab === 'analytics'
                    ? 'bg-white text-indigo-650 shadow-sm border border-slate-200/50'
                    : 'text-slate-505 hover:text-slate-800'
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                Visual Reports UI
              </button>
              <button
                id="workspace-debts-tab"
                onClick={() => setActiveTab('debts')}
                className={`flex-1 py-1.5 px-3 rounded-lg font-sans text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  activeTab === 'debts'
                    ? 'bg-white text-indigo-650 shadow-sm border border-slate-200/50'
                    : 'text-slate-505 hover:text-slate-800'
                }`}
              >
                <Users className="w-4 h-4" />
                Borrow & Lend [Debts]
              </button>
              <button
                id="workspace-config-tab"
                onClick={() => setActiveTab('config')}
                className={`flex-1 py-1.5 px-3 rounded-lg font-sans text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  activeTab === 'config'
                    ? 'bg-white text-indigo-650 shadow-sm border border-slate-200/50'
                    : 'text-slate-505 hover:text-slate-800'
                }`}
              >
                <Settings className="w-4 h-4" />
                Groups & Classifications
              </button>
            </div>

            {/* Render selected workspace view */}
            <div className="transition-all duration-200">
              {activeTab === 'statement' && (
                <TransactionHistoryTable
                  transactions={filteredTransactionsByDate}
                  groups={groups}
                  categories={categories}
                  onDelete={handleDeleteTransaction}
                  onEdit={handleStartEditTransaction}
                  bankAccounts={bankAccounts}
                />
              )}

              {activeTab === 'analytics' && (
                <ExpenseAnalytics
                  transactions={filteredTransactionsByDate}
                  groups={groups}
                  categories={categories}
                />
              )}

              {activeTab === 'debts' && (
                <DebtRegistry
                  debts={debts}
                  people={people}
                  onAddDebt={handleAddDebt}
                  onDeleteDebt={handleDeleteDebt}
                  onUpdateDebtStatus={handleUpdateDebtStatus}
                  onAddPerson={handleAddPerson}
                  onDeletePerson={handleDeletePerson}
                />
              )}

              {activeTab === 'config' && (
                <SettingsManager
                  groups={groups}
                  categories={categories}
                  bankAccounts={bankAccounts}
                  currentUser={currentUser}
                  onAddGroup={handleAddGroup}
                  onDeleteGroup={handleDeleteGroup}
                  onAddCategory={handleAddCategory}
                  onDeleteCategory={handleDeleteCategory}
                  onAddBankAccount={handleAddBankAccount}
                  onDeleteBankAccount={handleDeleteBankAccount}
                  onResetDatabase={handleResetDatabase}
                  onImportSuccess={refreshUIState}
                />
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
