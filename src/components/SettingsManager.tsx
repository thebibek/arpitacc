import React, { useState } from 'react';
import { PlusCircle, Trash2, FolderPlus, Tag, Database, RefreshCw, AlertCircle, Landmark, Download, Upload, Users, UserPlus, Shield, Lock } from 'lucide-react';
import { AccountGroup, Category, CategoryBehavior, TransactionType, BankAccount, User, UserRole } from '../types';
import { exportDatabaseToJsonString, importDatabaseFromJsonString, getUsers, saveUser, deleteUser } from '../utils/db';

interface SettingsManagerProps {
  groups: AccountGroup[];
  categories: Category[];
  bankAccounts: BankAccount[];
  currentUser: User | null;
  onAddGroup: (group: AccountGroup) => void;
  onDeleteGroup: (id: string) => void;
  onAddCategory: (category: Category) => void;
  onDeleteCategory: (id: string) => void;
  onAddBankAccount: (account: BankAccount) => void;
  onDeleteBankAccount: (id: string) => void;
  onResetDatabase: () => void;
  onImportSuccess?: () => void;
}

export const SettingsManager: React.FC<SettingsManagerProps> = ({
  groups,
  categories,
  bankAccounts,
  currentUser,
  onAddGroup,
  onDeleteGroup,
  onAddCategory,
  onDeleteCategory,
  onAddBankAccount,
  onDeleteBankAccount,
  onResetDatabase,
  onImportSuccess,
}) => {
  // Account Group Form States
  const [groupName, setGroupName] = useState('');
  const [groupType, setGroupType] = useState<TransactionType>('expense');
  const [groupBehavior, setGroupBehavior] = useState<CategoryBehavior>('essential');

  // Category Form States
  const [categoryName, setCategoryName] = useState('');
  const [categoryGroupId, setCategoryGroupId] = useState('');

  // Bank Account Form States
  const [bankName, setBankName] = useState('');
  const [bankInitialBalance, setBankInitialBalance] = useState<number>(0);

  // Active sub-tab inside settings
  const [activeTab, setActiveTab] = useState<'groups' | 'categories' | 'banks' | 'database' | 'users'>('groups');

  // Users state loaded dynamically
  const [userList, setUserList] = useState<User[]>(() => getUsers());
  const [newUsername, setNewUsername] = useState('');
  const [newFullName, setNewFullName] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState<'admin' | 'view_only'>('view_only');

  // Database Import/Export states
  const [dragActive, setDragActive] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState(false);

  const handleExportDatabase = () => {
    try {
      const dataStr = exportDatabaseToJsonString();
      const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
      
      const exportFileDefaultName = `wealth_ledger_backup_${new Date().toISOString().split('T')[0]}.json`;
      
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', exportFileDefaultName);
      linkElement.click();
    } catch (e) {
      alert('Failed to generate database export file.');
    }
  };

  const processFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        if (!text) {
          throw new Error('Could not read file details.');
        }
        const success = importDatabaseFromJsonString(text);
        if (success) {
          setImportSuccess(true);
          setImportError(null);
          alert('Database backup file loaded and restored successfully!');
          if (onImportSuccess) {
            onImportSuccess();
          }
        } else {
          setImportError('Malformed JSON. Please verify it is a valid wealth ledger backup file.');
          setImportSuccess(false);
        }
      } catch (err: any) {
        setImportError(err?.message || 'Failed to parse database backup.');
        setImportSuccess(false);
      }
    };
    reader.readAsText(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleCreateGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim()) return alert('Please specify a valid group name.');

    const newGroup: AccountGroup = {
      id: `g-custom-${Date.now()}`,
      name: groupName.trim(),
      type: groupType,
      behavior: groupBehavior,
    };

    onAddGroup(newGroup);
    setGroupName('');
    alert(`Account Group "${newGroup.name}" created!`);
  };

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryName.trim()) return alert('Please specify a category tag name.');
    if (!categoryGroupId) return alert('Select an Account Group for this category.');

    const newCategory: Category = {
      id: `c-custom-${Date.now()}`,
      name: categoryName.trim(),
      groupId: categoryGroupId,
    };

    onAddCategory(newCategory);
    setCategoryName('');
    alert(`Category Tag "${newCategory.name}" installed!`);
  };

  const handleCreateBankAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bankName.trim()) return alert('Please enter a valid bank account name.');

    const newAccount: BankAccount = {
      id: `bank-custom-${Date.now()}`,
      name: bankName.trim(),
      initialBalance: bankInitialBalance,
    };

    onAddBankAccount(newAccount);
    setBankName('');
    setBankInitialBalance(0);
    alert(`Bank Account "${newAccount.name}" created successfully!`);
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentUser?.role === 'view_only') {
      alert('Permission Denied: View-Only roles cannot register new users.');
      return;
    }
    if (!newUsername.trim()) return alert('Username is required.');
    if (!newFullName.trim()) return alert('Full name is required.');

    const usernameLower = newUsername.trim().toLowerCase().replace(/\s+/g, '');
    if (userList.some(u => u.username.toLowerCase() === usernameLower)) {
      return alert(`A user account with the username "${newUsername}" already exists.`);
    }

    const newUser: User = {
      id: `u-${Date.now()}`,
      username: usernameLower,
      fullName: newFullName.trim(),
      role: newRole,
      password: newPassword.trim() || undefined
    };

    saveUser(newUser);
    setUserList(getUsers());
    setNewUsername('');
    setNewFullName('');
    setNewPassword('');
    alert(`User "${newUser.fullName}" added successfully with "${newUser.role === 'admin' ? 'Administrator' : 'View-Only Auditor'}" credentials.`);
  };

  const handleDeleteUser = (id: string) => {
    if (currentUser?.role === 'view_only') {
      alert('Permission Denied: View-Only roles cannot delete users.');
      return;
    }
    const userToDelete = userList.find(u => u.id === id);
    if (!userToDelete) return;

    if (userToDelete.username === 'admin' || userToDelete.username === 'guest') {
      return alert('For security purposes, you are not permitted to delete default core system accounts.');
    }
    if (currentUser && currentUser.id === id) {
      return alert('You cannot delete your own active session account.');
    }

    deleteUser(id);
    setUserList(getUsers());
    alert(`Account for "${userToDelete.fullName}" has been deleted.`);
  };

  const getBehaviorColor = (behavior: CategoryBehavior) => {
    switch (behavior) {
      case 'essential':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'study':
        return 'bg-yellow-50 text-yellow-800 border-yellow-250';
      case 'unnecessary':
        return 'bg-amber-50 text-amber-700 border-amber-250';
      case 'income':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'asset':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'liability':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  return (
    <div id="settings-manager-panel" className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Tab controls */}
      <div className="flex border-b border-slate-200 bg-slate-50/50">
        <button
          id="tab-groups-btn"
          onClick={() => setActiveTab('groups')}
          className={`flex-1 py-3 px-4 font-sans text-xs font-semibold border-b-2 flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'groups'
              ? 'border-indigo-600 text-indigo-650 bg-white'
              : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'
          }`}
        >
          <FolderPlus className="w-3.5 h-3.5" />
          Account Groups
        </button>
        <button
          id="tab-categories-btn"
          onClick={() => {
            setActiveTab('categories');
            if (groups.length > 0 && !categoryGroupId) {
              setCategoryGroupId(groups[0].id);
            }
          }}
          className={`flex-1 py-3 px-4 font-sans text-xs font-semibold border-b-2 flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'categories'
              ? 'border-indigo-600 text-indigo-650 bg-white'
              : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Tag className="w-3.5 h-3.5" />
          Category Tags
        </button>
        <button
          id="tab-banks-btn"
          onClick={() => {
            setActiveTab('banks');
          }}
          className={`flex-1 py-3 px-4 font-sans text-xs font-semibold border-b-2 flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'banks'
              ? 'border-indigo-600 text-indigo-650 bg-white'
              : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Landmark className="w-3.5 h-3.5" />
          Bank Accounts
        </button>
        <button
          id="tab-database-btn"
          onClick={() => setActiveTab('database')}
          className={`flex-1 py-3 px-4 font-sans text-xs font-semibold border-b-2 flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'database'
              ? 'border-indigo-600 text-indigo-650 bg-white'
              : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Database className="w-3.5 h-3.5" />
          System Database
        </button>
        <button
          id="tab-users-btn"
          onClick={() => setActiveTab('users')}
          className={`flex-1 py-3 px-4 font-sans text-xs font-semibold border-b-2 flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'users'
              ? 'border-indigo-600 text-indigo-650 bg-white'
              : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          User Permissions
        </button>
      </div>

      <div className="p-6">
        {/* TAB 1: ACCOUNT GROUPS */}
        {activeTab === 'groups' && (
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-bold text-slate-900 tracking-tight">Configure Account Groups</h4>
              <p className="text-xs text-slate-400 mt-0.5">Define expense buckets (Essential, Learning, Leisure) and credit pools</p>
            </div>

            {/* Creation Form */}
            <form onSubmit={handleCreateGroup} className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex flex-col md:flex-row gap-3 items-end">
              <div className="flex-1 min-w-0 w-full">
                <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase mb-1.5">Group Name</label>
                <input
                  id="new-group-name"
                  type="text"
                  required
                  placeholder="e.g. Learning Materials, Fitness..."
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-850 outline-none focus:ring-1 focus:ring-indigo-505 focus:border-indigo-505"
                />
              </div>

              <div className="w-full md:w-40">
                <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase mb-1.5">Transaction Type</label>
                <select
                  id="new-group-type"
                  value={groupType}
                  onChange={(e) => {
                    const nextVal = e.target.value as TransactionType;
                    setGroupType(nextVal);
                    if (nextVal === 'income') {
                      setGroupBehavior('income');
                    } else if (nextVal === 'expense') {
                      setGroupBehavior('essential');
                    }
                  }}
                  className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-850 outline-none"
                >
                  <option value="expense">Debit (Expense)</option>
                  <option value="income">Credit (Income)</option>
                </select>
              </div>

              <div className="w-full md:w-44">
                <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase mb-1.5">Category Behavior</label>
                <select
                  id="new-group-behavior"
                  value={groupBehavior}
                  onChange={(e) => setGroupBehavior(e.target.value as CategoryBehavior)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-850 outline-none"
                >
                  <option value="essential">🏡 Essential Expense</option>
                  <option value="study">📖 Study Expense</option>
                  <option value="unnecessary">🍿 Unnecessary Expense</option>
                  <option value="income">📈 Direct Income Pool</option>
                  <option value="asset">📦 Asset Balance</option>
                  <option value="liability">💸 Liability / Obligation</option>
                </select>
              </div>

              <button
                id="create-group-submit-btn"
                type="submit"
                className="w-full md:w-auto bg-indigo-650 hover:bg-indigo-700 text-white rounded-lg px-4 py-1.5 text-xs font-semibold cursor-pointer shadow-sm shadow-indigo-100 transition-colors flex items-center justify-center gap-1 shrink-0"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                Add Group
              </button>
            </form>

            {/* List */}
            <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
              <div className="bg-slate-50/50 p-2.5 font-mono text-[9px] font-bold text-slate-400 tracking-wider">
                ACTIVE ACCOUNT GROUPS ({groups.length})
              </div>
              {groups.map((group) => {
                const isSystem = ['g-essential', 'g-study', 'g-unnecessary', 'g-income-prod', 'g-income-sec'].includes(group.id);
                return (
                  <div key={group.id} className="flex justify-between items-center p-3 hover:bg-slate-50/20 text-xs">
                    <div className="space-y-1">
                      <span className="font-bold text-slate-900 block">{group.name}</span>
                      <div className="flex gap-1.5 items-center">
                        <span className="text-[9px] uppercase font-semibold text-slate-400 tracking-wider">
                          {group.type}
                        </span>
                        <span className={`px-2 py-0.2 rounded-full border text-[9px] font-mono leading-none capitalize ${getBehaviorColor(group.behavior)}`}>
                          {group.behavior}
                        </span>
                      </div>
                    </div>
                    {isSystem ? (
                      <span className="text-[10px] text-slate-350 italic font-mono">System Preset</span>
                    ) : (
                      <button
                        id={`delete-group-${group.id}`}
                        onClick={() => {
                          if (confirm(`Deleting "${group.name}" will also cascade and delete any categories inside it. Proceed?`)) {
                            onDeleteGroup(group.id);
                          }
                        }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all border border-transparent hover:border-rose-150 cursor-pointer"
                        title="Delete custom group"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: CATEGORIES */}
        {activeTab === 'categories' && (
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-bold text-slate-900 tracking-tight">Install Category Classification Tags</h4>
              <p className="text-xs text-slate-400 mt-0.5">Categories filter and map transaction details in charts and statements</p>
            </div>

            {/* Creation Form */}
            <form onSubmit={handleCreateCategory} className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex flex-col md:flex-row gap-3 items-end">
              <div className="flex-1 min-w-0 w-full">
                <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase mb-1.5">Tag Name</label>
                <input
                  id="new-category-name"
                  type="text"
                  required
                  placeholder="e.g. Gym Pass, Notebooks, Gas Bill..."
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-850 outline-none focus:ring-1 focus:ring-indigo-505"
                />
              </div>

              <div className="w-full md:w-56 text-xs">
                <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase mb-1.5">Map to Account Group</label>
                <select
                  id="new-category-group"
                  value={categoryGroupId}
                  onChange={(e) => setCategoryGroupId(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-850 outline-none"
                >
                  {groups.map((group) => (
                    <option key={group.id} value={group.id}>
                      {group.name} ({group.type})
                    </option>
                  ))}
                  {groups.length === 0 && (
                    <option value="">-- Setup Groups First --</option>
                  )}
                </select>
              </div>

              <button
                id="create-category-submit-btn"
                type="submit"
                className="w-full md:w-auto bg-indigo-650 hover:bg-indigo-700 text-white rounded-lg px-4 py-1.5 text-xs font-semibold cursor-pointer shadow-sm shadow-indigo-100 transition-colors flex items-center justify-center gap-1 shrink-0"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                Add Tag
              </button>
            </form>

            {/* Grouped category representation */}
            <div className="space-y-4">
              <div className="bg-slate-50/50 p-2.5 font-mono text-[9px] font-bold text-slate-400 tracking-wider rounded-lg">
                CURRENT TAG TREES ({categories.length} Total Tags)
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {groups.map((grp) => {
                  const grpCats = categories.filter((c) => c.groupId === grp.id);
                  return (
                    <div key={grp.id} className="border border-slate-200 rounded-xl p-4 bg-white space-y-3">
                      <div className="flex justify-between items-center text-xs pb-1.5 border-b border-slate-100">
                        <span className="font-bold text-slate-900 leading-none">{grp.name}</span>
                        <span className={`px-2 py-0.2 rounded-full border text-[9px] font-mono leading-none capitalize ${getBehaviorColor(grp.behavior)}`}>
                          {grpCats.length} tags
                        </span>
                      </div>
                      
                      <div className="flex flex-wrap gap-1.5 min-h-[30px]">
                        {grpCats.map((cat) => {
                          const isSystem = ['c-grocery', 'c-rent', 'c-transit', 'c-health', 'c-textbooks', 'c-courses', 'c-stationery', 'c-coffee', 'c-games', 'c-dining', 'c-gadget', 'c-salary', 'c-freelance', 'c-allowance', 'c-interest'].includes(cat.id);
                          return (
                            <span 
                              key={cat.id} 
                              className={`inline-flex items-center gap-1 pl-2.5 pr-1.5 py-1 rounded border text-xs bg-slate-50/50 border-slate-200 text-slate-650 font-medium`}
                            >
                              <span>{cat.name}</span>
                              {!isSystem && (
                                <button
                                  id={`delete-category-${cat.id}`}
                                  onClick={() => {
                                    if (confirm(`Remove the custom tag "${cat.name}"?`)) {
                                      onDeleteCategory(cat.id);
                                    }
                                  }}
                                  className="text-slate-400 hover:text-rose-600 p-0.5 hover:bg-white rounded cursor-pointer"
                                  title="Remove category tag"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              )}
                            </span>
                          );
                        })}
                        {grpCats.length === 0 && (
                          <span className="text-[11px] text-slate-400 italic">No Tags Created</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2.5: BANK ACCOUNTS AND LEDGERS */}
        {activeTab === 'banks' && (
          <div className="space-y-6 animate-fade-in">
            <div>
              <h4 className="text-sm font-bold text-slate-900 tracking-tight">Enterprise Bank LEDGER Accounts</h4>
              <p className="text-xs text-slate-400 mt-0.5">Initialize external credit accounts, bank vaults, or secondary cash drawers and setup their opening balances.</p>
            </div>

            {/* Creation Form */}
            <form onSubmit={handleCreateBankAccount} className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex flex-col md:flex-row gap-3 items-end">
              <div className="flex-1 min-w-0 w-full">
                <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase mb-1.5">Bank Name / Ledger Label</label>
                <input
                  id="new-bank-name-input"
                  type="text"
                  required
                  placeholder="e.g. Wells Fargo Savings"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800 outline-none focus:ring-1 focus:ring-indigo-505 transition-all font-sans"
                />
              </div>

              <div className="w-full md:w-44">
                <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase mb-1.5">Opening / Initial Balance ($)</label>
                <input
                  id="new-bank-balance-input"
                  type="number"
                  step="0.01"
                  required
                  placeholder="0.00"
                  value={bankInitialBalance || ''}
                  onChange={(e) => setBankInitialBalance(parseFloat(e.target.value) || 0)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800 outline-none focus:ring-1 focus:ring-indigo-505 transition-all font-mono font-semibold"
                />
              </div>

              <button
                id="create-bank-btn"
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold h-[34px] px-4 rounded-lg text-xs flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                Initialize Ledger
              </button>
            </form>

            {/* Banks List Grid */}
            <div className="space-y-3">
              <span className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">Registered Ledger Accounts</span>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* Petty Cash (Special Ledger) */}
                <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 flex justify-between items-center text-xs">
                  <div className="space-y-1">
                    <span className="font-bold text-slate-950 flex items-center gap-1.5">
                      💵 Petty Cash Register
                      <span className="px-1.5 py-0.5 rounded text-[8px] font-mono font-extrabold uppercase bg-slate-200 text-slate-650 leading-none">System Core</span>
                    </span>
                    <span className="block text-[10px] text-slate-400 font-mono">ID: cash | Opening Balance: $0.00</span>
                  </div>
                </div>

                {/* Bank Accounts */}
                {bankAccounts.map((b) => {
                  const isSystem = b.id === 'bank-checking';
                  return (
                    <div key={b.id} className="border border-slate-200 rounded-xl p-4 bg-white flex justify-between items-center text-xs shadow-sm hover:shadow-md transition-shadow">
                      <div className="space-y-1">
                        <span className="font-bold text-slate-900 flex items-center gap-1.5">
                          🏦 {b.name}
                          {isSystem && (
                            <span className="px-1.5 py-0.5 rounded text-[8px] font-mono font-extrabold uppercase bg-indigo-50 text-indigo-600 leading-none">Primary</span>
                          )}
                        </span>
                        <span className="block text-[10px] text-slate-400 font-mono">
                          ID: {b.id} | Opening Balance: ${b.initialBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      </div>

                      {!isSystem && (
                        <button
                          id={`delete-bank-${b.id}`}
                          onClick={() => {
                            if (confirm(`Are you sure you want to deactivate and remove bank ledger "${b.name}"?\nWarning: Any transaction logged under this bank may lose its pool association.`)) {
                              onDeleteBankAccount(b.id);
                              alert(`Ledger "${b.name}" deactivated.`);
                            }
                          }}
                          className="text-slate-400 hover:text-rose-600 p-1.5 hover:bg-slate-50 rounded-lg cursor-pointer border border-transparent hover:border-slate-200 transition-colors"
                          title="Deactivate currency ledger"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: SYSTEM DATABASE RESET */}
        {activeTab === 'database' && (
          <div className="space-y-6 animate-fade-in text-slate-800">
            <div>
              <h4 className="text-sm font-bold text-slate-900 tracking-tight">Database Administration and Security</h4>
              <p className="text-xs text-slate-400 mt-0.5">Perform maintenance, backup your ledger archive, or reset the sandbox dataset cleanly.</p>
            </div>

            {/* Import / Export Card */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4 shadow-sm">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <h5 className="text-xs font-bold text-slate-800 uppercase font-mono tracking-wider">Secure Backup & Mitigation</h5>
                  <p className="text-[11px] text-slate-400 mt-0.5">Export all active states or import past archives in case of database hacks or emergency recovery.</p>
                </div>
                
                <button
                  id="export-database-btn"
                  type="button"
                  onClick={handleExportDatabase}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-4 h-9 rounded-lg text-xs flex items-center gap-1.5 cursor-pointer shadow-sm shadow-indigo-100 transition-all self-stretch sm:self-auto justify-center"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export Database Archive
                </button>
              </div>

              {/* Drag and Drop Zone */}
              <div
                id="database-dropzone"
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={() => document.getElementById('database-file-upload')?.click()}
                className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
                  dragActive 
                    ? 'border-indigo-500 bg-indigo-50/50' 
                    : importError 
                      ? 'border-rose-300 bg-rose-50/20 hover:border-rose-400 font-semibold' 
                      : importSuccess 
                        ? 'border-emerald-300 bg-emerald-50/20 hover:border-emerald-400 font-semibold' 
                        : 'border-slate-305 hover:border-indigo-400 hover:bg-slate-100/50'
                }`}
              >
                <input
                  id="database-file-upload"
                  type="file"
                  accept=".json"
                  className="hidden"
                  onChange={handleFileInput}
                />
                
                <div className="space-y-1.5 pointer-events-none">
                  <Upload className={`w-7 h-7 mx-auto ${dragActive ? 'text-indigo-600 animate-bounce' : 'text-slate-405'}`} />
                  <p className="text-xs font-bold text-slate-700">
                    Drag and drop your back-up `.json` file here, or <span className="text-indigo-600 underline cursor-pointer font-bold">browse local files</span>
                  </p>
                  <p className="text-[10px] text-slate-400">
                    Restores all transactions, account groups, custom categories, banks, and borrowing ledger logs instantly.
                  </p>
                </div>
              </div>

              {importError && (
                <p className="text-[11px] font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-lg p-2.5">
                  ⚠️ Error during recovery: {importError}
                </p>
              )}

              {importSuccess && (
                <p className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg p-2.5">
                  🎉 Mitigation Success: System dataset restored and refreshed and live!
                </p>
              )}
            </div>

            <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex gap-3 text-xs leading-relaxed text-rose-750">
              <AlertCircle className="w-5 h-5 shrink-0 text-rose-500 mt-0.5" />
              <div className="space-y-1">
                <span className="font-bold block text-rose-800">Destructive System Reset Action</span>
                <p>
                  Resetting the database clears all your custom posted transactions, custom category tag setups, and custom account groups. 
                  It repopulates the tracker back with pristine ledger transaction examples for May and June 2026. This action is irreversible.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                id="reset-database-btn"
                onClick={() => {
                  if (confirm('Are you absolutely sure you want to clear your local ledger database and re-install default mocks?')) {
                    onResetDatabase();
                    alert('System ledger database restored successfully!');
                  }
                }}
                className="bg-rose-600 hover:bg-rose-700 text-white font-semibold py-2 px-5 rounded-lg text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-sm shadow-rose-100 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5 animate-spin-reverse" />
                Restore System Preset Defaults
              </button>
            </div>
          </div>
        )}

        {/* TAB 4: USER MANAGER */}
        {activeTab === 'users' && (
          <div className="space-y-6 animate-fade-in text-slate-800">
            <div>
              <h4 className="text-sm font-bold text-slate-900 tracking-tight">User Account Permissions</h4>
              <p className="text-xs text-slate-400 mt-0.5">Define login credentials and security clearances. Set auditor views with read-only access safely.</p>
            </div>

            {/* Creation Form */}
            <form onSubmit={handleCreateUser} className="bg-slate-50 border border-slate-200 p-5 rounded-2xl space-y-4 shadow-sm">
              <span className="font-mono font-bold text-slate-500 uppercase tracking-widest text-[9.5px] flex items-center gap-1.5">
                <UserPlus className="w-4 h-4 text-indigo-650" /> Register New Account
              </span>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-mono font-bold text-slate-505 uppercase tracking-wider font-semibold">Username</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. janesmith"
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    disabled={currentUser?.role === 'view_only'}
                    className="w-full bg-white border border-slate-205 rounded-lg px-3 py-1.5 text-xs text-slate-800 outline-none focus:ring-1 focus:ring-indigo-505 disabled:bg-slate-100 disabled:text-slate-400"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-mono font-bold text-slate-505 uppercase tracking-wider font-semibold">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Jane Smith"
                    value={newFullName}
                    onChange={(e) => setNewFullName(e.target.value)}
                    disabled={currentUser?.role === 'view_only'}
                    className="w-full bg-white border border-slate-205 rounded-lg px-3 py-1.5 text-xs text-slate-800 outline-none focus:ring-1 focus:ring-indigo-505 disabled:bg-slate-100 disabled:text-slate-400"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-mono font-bold text-slate-505 uppercase tracking-wider font-semibold">Passcode (Password)</label>
                  <div className="relative">
                    <Lock className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
                    <input
                      type="password"
                      placeholder="e.g. jane123"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      disabled={currentUser?.role === 'view_only'}
                      className="w-full bg-white border border-slate-205 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-800 outline-none focus:ring-1 focus:ring-indigo-505 disabled:bg-slate-100 disabled:text-slate-400"
                    />
                  </div>
                </div>

                <div className="space-y-1 text-xs">
                  <label className="block text-[10px] font-mono font-bold text-slate-505 uppercase tracking-wider font-semibold">Clearance Level</label>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value as 'admin' | 'view_only')}
                    disabled={currentUser?.role === 'view_only'}
                    className="w-full bg-white border border-slate-205 rounded-lg px-2 py-1.5 text-xs text-slate-800 outline-none disabled:bg-slate-100 disabled:text-slate-400"
                  >
                    <option value="view_only">👁 View Only (Read-Only Auditor)</option>
                    <option value="admin">🛡 Admin (Full Read & Write)</option>
                  </select>
                </div>
              </div>

              {currentUser?.role === 'view_only' && (
                <div className="bg-amber-50 rounded-xl px-3 py-2 text-[10.5px] border border-amber-200 text-amber-800 font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>You are logged in with dynamic view-only permissions. Registering new users is locked.</span>
                </div>
              )}

              <button
                type="submit"
                disabled={currentUser?.role === 'view_only'}
                className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-semibold py-1.5 px-4 rounded-lg text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-sm shadow-indigo-100 transition-colors"
              >
                <UserPlus className="w-3.5 h-3.5" />
                Register User Account
              </button>
            </form>

            {/* Users list */}
            <div className="space-y-3">
              <span className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">Registered System Profiles</span>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {userList.map((u) => {
                  const isPreset = u.username === 'admin' || u.username === 'guest';
                  const isSelf = currentUser?.id === u.id;
                  
                  return (
                    <div key={u.id} className="border border-slate-205 rounded-2xl p-4 bg-white flex justify-between items-center text-xs shadow-sm">
                      <div className="space-y-1 min-w-0">
                        <span className="font-bold text-slate-950 flex items-center gap-2 truncate">
                          👤 {u.fullName}
                          {isSelf && (
                            <span className="px-1.5 py-0.5 rounded text-[8px] font-mono font-extrabold uppercase bg-emerald-50 text-emerald-800 leading-none">Your Session</span>
                          )}
                        </span>
                        <div className="flex flex-wrap gap-1.5 items-center">
                          <span className="text-[10px] font-mono text-slate-400">@{u.username}</span>
                          <span className={`px-2 py-0.2 rounded-full border text-[8.5px] font-mono leading-none font-bold capitalize ${
                            u.role === 'admin' 
                              ? 'bg-indigo-50 text-indigo-700 border-indigo-200' 
                              : 'bg-rose-50 text-rose-700 border-rose-200'
                          }`}>
                            {u.role === 'admin' ? '🛡 Admin (Full)' : '👁 View Only'}
                          </span>
                          {isPreset && (
                            <span className="px-1.5 py-0.2 rounded text-[8.5px] font-mono bg-slate-105 text-slate-500 font-bold leading-none border border-slate-200">System</span>
                          )}
                        </div>
                      </div>

                      {!isPreset && !isSelf && (
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm(`Remove the custom user profile "${u.fullName}" (@${u.username}) from access roster?`)) {
                              handleDeleteUser(u.id);
                            }
                          }}
                          disabled={currentUser?.role === 'view_only'}
                          className="text-slate-400 hover:text-rose-600 disabled:text-slate-250 disabled:cursor-not-allowed p-1.5 hover:bg-slate-50 rounded-lg cursor-pointer border border-transparent hover:border-slate-205 transition-colors shrink-0"
                          title="Remove user account"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
