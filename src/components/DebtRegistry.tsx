import React, { useState } from 'react';
import { 
  PlusCircle, 
  Trash2, 
  Check, 
  RotateCcw, 
  Users, 
  UserPlus, 
  Phone, 
  Mail, 
  UserMinus, 
  DollarSign, 
  FileSpreadsheet, 
  ArrowRight,
  UserCheck,
  AlertTriangle,
  Calendar,
  Skull,
  Bell,
  CalendarClock
} from 'lucide-react';
import { DebtRecord, DebtType, Person } from '../types';

interface DebtRegistryProps {
  debts: DebtRecord[];
  people: Person[];
  onAddDebt: (debt: DebtRecord) => void;
  onDeleteDebt: (id: string) => void;
  onUpdateDebtStatus: (id: string, newStatus: 'outstanding' | 'settled' | 'bad_debt') => void;
  onAddPerson: (person: Person) => void;
  onDeletePerson: (id: string) => void;
}

export const DebtRegistry: React.FC<DebtRegistryProps> = ({
  debts,
  people,
  onAddDebt,
  onDeleteDebt,
  onUpdateDebtStatus,
  onAddPerson,
  onDeletePerson,
}) => {
  // Main view switcher for the registry: 'vouchers' | 'directory'
  const [activeSubTab, setActiveSubTab] = useState<'vouchers' | 'directory'>('vouchers');

  // Form states - Debts form
  const [selectedPersonId, setSelectedPersonId] = useState<string>('');
  const [personName, setPersonName] = useState('');
  const [type, setType] = useState<DebtType>('payable');
  const [amount, setAmount] = useState<number>(0);
  const [date, setDate] = useState('2026-06-10');
  const [targetDate, setTargetDate] = useState(''); // Target repayment date
  const [description, setDescription] = useState('');
  const [autoSaveToLedger, setAutoSaveToLedger] = useState(false);

  // Form states - People form
  const [newPersonName, setNewPersonName] = useState('');
  const [newPersonPhone, setNewPersonPhone] = useState('');
  const [newPersonEmail, setNewPersonEmail] = useState('');

  // Local active sub-filter for debts (outstanding vs settled vs bad debt)
  const [activeFilter, setActiveFilter] = useState<'outstanding' | 'settled' | 'bad_debt'>('outstanding');

  // Format currency helper
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(val);
  };

  // Compute stats
  const totalPayable = debts
    .filter((d) => d.type === 'payable' && d.status === 'outstanding')
    .reduce((sum, d) => sum + d.amount, 0);

  const totalReceivable = debts
    .filter((d) => d.type === 'receivable' && d.status === 'outstanding')
    .reduce((sum, d) => sum + d.amount, 0);

  // Time-Sensitive Alerts Calculations
  const todayString = '2026-06-10'; // Standardized local sandbox date

  // Today Due totals
  const todayPayablesList = debts.filter(
    (d) => d.type === 'payable' && d.status === 'outstanding' && d.targetDate === todayString
  );
  const todayPayableTotal = todayPayablesList.reduce((sum, d) => sum + d.amount, 0);

  const todayReceivablesList = debts.filter(
    (d) => d.type === 'receivable' && d.status === 'outstanding' && d.targetDate === todayString
  );
  const todayReceivableTotal = todayReceivablesList.reduce((sum, d) => sum + d.amount, 0);

  // Overdue totals (repayment target date is in the past, status is outstanding)
  const overduePayablesList = debts.filter(
    (d) => d.type === 'payable' && d.status === 'outstanding' && d.targetDate && d.targetDate < todayString
  );
  const overduePayableTotal = overduePayablesList.reduce((sum, d) => sum + d.amount, 0);

  const overdueReceivablesList = debts.filter(
    (d) => d.type === 'receivable' && d.status === 'outstanding' && d.targetDate && d.targetDate < todayString
  );
  const overdueReceivableTotal = overdueReceivablesList.reduce((sum, d) => sum + d.amount, 0);

  // Bad Debt totals (status is 'bad_debt')
  const badReceivableList = debts.filter((d) => d.type === 'receivable' && d.status === 'bad_debt');
  const badReceivableTotal = badReceivableList.reduce((sum, d) => sum + d.amount, 0);

  const badPayableList = debts.filter((d) => d.type === 'payable' && d.status === 'bad_debt');
  const badPayableTotal = badPayableList.reduce((sum, d) => sum + d.amount, 0);

  // Handle addition of person from directory inline
  const handleCreatePerson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPersonName.trim()) return alert('Please enter a valid name.');

    // Check duplicate
    const exists = people.some((p) => p.name.toLowerCase() === newPersonName.trim().toLowerCase());
    if (exists) {
      return alert('A person with this name already exists in your People Ledger.');
    }

    const newPerson: Person = {
      id: `p-custom-${Date.now()}`,
      name: newPersonName.trim(),
      phone: newPersonPhone.trim() || undefined,
      email: newPersonEmail.trim() || undefined,
    };

    onAddPerson(newPerson);
    setNewPersonName('');
    setNewPersonPhone('');
    setNewPersonEmail('');
    alert(`Added "${newPerson.name}" to your People Ledger!`);
  };

  // Handle creation of debt voucher entry
  const handleSubmitDebt = (e: React.FormEvent) => {
    e.preventDefault();
    
    let finalName = personName.trim();
    let finalPersonId = selectedPersonId;

    if (selectedPersonId && selectedPersonId !== 'custom') {
      const match = people.find((p) => p.id === selectedPersonId);
      if (match) {
        finalName = match.name;
        finalPersonId = match.id;
      }
    } else {
      // If typing a custom name
      if (!finalName) {
        return alert('Please specify a person’s name.');
      }
      
      // Auto-save person if checked
      if (autoSaveToLedger) {
        const dupe = people.some((p) => p.name.toLowerCase() === finalName.toLowerCase());
        if (!dupe) {
          const generatedId = `p-auto-${Date.now()}`;
          const newP: Person = {
            id: generatedId,
            name: finalName,
          };
          onAddPerson(newP);
          finalPersonId = generatedId;
        }
      }
    }

    if (amount <= 0) return alert('Please enter a valid loan/borrow amount.');

    const newDebt: DebtRecord = {
      id: `debt-custom-${Date.now()}`,
      personName: finalName,
      personId: finalPersonId || undefined,
      type,
      amount,
      date,
      targetDate: targetDate || undefined,
      description: description.trim() || `${type === 'payable' ? 'Borrowed money' : 'Lent money'}`,
      status: 'outstanding',
    };

    onAddDebt(newDebt);
    
    // Reset form states
    setPersonName('');
    setSelectedPersonId('');
    setAmount(0);
    setTargetDate('');
    setDescription('');
    setAutoSaveToLedger(false);
    alert(`Registered ${type === 'payable' ? 'payable' : 'receivable'} entry of ${formatCurrency(amount)} linked to ${newDebt.personName}`);
  };

  // Switch person from select dropdown
  const handleSelectPersonChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setSelectedPersonId(val);
    if (val && val !== 'custom') {
      const match = people.find((p) => p.id === val);
      if (match) {
        setPersonName(match.name);
      }
    } else {
      setPersonName('');
    }
  };

  // Calculate stats per person
  const getPersonDebtStats = (p: Person) => {
    // Match by ID or matching names exactly to preserve default values (Uncle Richard, etc.)
    const outstandingPersonDebts = debts.filter(
      (d) => d.status === 'outstanding' && 
      (d.personId === p.id || d.personName.toLowerCase() === p.name.toLowerCase())
    );

    const payable = outstandingPersonDebts
      .filter((d) => d.type === 'payable')
      .reduce((sum, d) => sum + d.amount, 0);

    const receivable = outstandingPersonDebts
      .filter((d) => d.type === 'receivable')
      .reduce((sum, d) => sum + d.amount, 0);

    const net = receivable - payable;

    return { payable, receivable, net };
  };

  const filteredDebts = debts.filter((d) => d.status === activeFilter);

  return (
    <div id="debt-registry-wrapper" className="space-y-6">
      
      {/* 2-way Sub-tab Navigation */}
      <div id="debt-sub-nav" className="flex border-b border-slate-200">
        <button
          id="tab-btn-vouchers"
          role="tab"
          onClick={() => setActiveSubTab('vouchers')}
          className={`pb-3 px-5 text-xs font-bold font-sans tracking-wide border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'vouchers'
              ? 'border-indigo-600 text-indigo-700 font-extrabold'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          <FileSpreadsheet className="w-4 h-4" />
          Borrow & Lend Entries (Vouchers)
        </button>
        <button
          id="tab-btn-directory"
          role="tab"
          onClick={() => setActiveSubTab('directory')}
          className={`pb-3 px-5 text-xs font-bold font-sans tracking-wide border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'directory'
              ? 'border-indigo-600 text-indigo-700 font-extrabold'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          <Users className="w-4 h-4" />
          People Directory / Ledger List ({people.length})
        </button>
      </div>

      {activeSubTab === 'vouchers' ? (
        <div className="space-y-6 animate-fade-in">
          {/* Debt Status Board */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Payable card */}
            <div className="bg-rose-50 border border-rose-100 rounded-2xl p-5 shadow-sm">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-mono leading-none tracking-widest uppercase font-extrabold text-rose-500">
                  Owed to Friends & Family (Payables)
                </span>
                <span className="font-mono text-xs font-bold text-rose-700 bg-rose-100/50 px-2 py-0.5 rounded">
                  Liability/Debt
                </span>
              </div>
              <p className="text-2xl font-extrabold tracking-tight text-rose-700 mt-2">
                {formatCurrency(totalPayable)}
              </p>
              <span className="text-[11px] text-rose-500 mt-1 block">
                * Loans received you must repay to keep accounting intact
              </span>
            </div>

            {/* Receivable card */}
            <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-5 shadow-sm">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-mono leading-none tracking-widest uppercase font-extrabold text-emerald-600">
                  Money Lent out to Friends (Receivables)
                </span>
                <span className="font-mono text-xs font-bold text-emerald-700 bg-emerald-100/50 px-2 py-0.5 rounded">
                  Temporary Asset
                </span>
              </div>
              <p className="text-2xl font-extrabold tracking-tight text-emerald-700 mt-2">
                {formatCurrency(totalReceivable)}
              </p>
              <span className="text-[11px] text-emerald-600 mt-1 block">
                * Outstanding loans lent out which are scheduled to return
              </span>
            </div>
          </div>

          {/* Time-Sensitive Timeline Alerts & Bad Debt Panel */}
          {(todayPayableTotal > 0 || todayReceivableTotal > 0 || overduePayableTotal > 0 || overdueReceivableTotal > 0 || badReceivableTotal > 0 || badPayableTotal > 0) && (
            <div id="debt-timeline-alerts" className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2 text-slate-800">
                <Bell className="w-4 h-4 text-indigo-600 animate-bounce" />
                <h4 className="text-xs font-bold uppercase font-mono tracking-wider">
                  Timeline Action Alerts
                </h4>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* 1. Today's Due Alerts */}
                {(todayPayableTotal > 0 || todayReceivableTotal > 0) ? (
                  <div className="bg-amber-50/75 border border-amber-200 rounded-xl p-4 space-y-2">
                    <div className="flex items-center gap-1.5 text-amber-800">
                      <CalendarClock className="w-4 h-4 text-amber-600" />
                      <span className="font-extrabold text-xs uppercase tracking-tight font-mono">Due Today (2026-06-10)</span>
                    </div>
                    <div className="space-y-1.5 text-xs">
                      {todayPayableTotal > 0 && (
                        <div className="text-amber-900 font-medium">
                          💸 Today Payable: <span className="font-mono font-extrabold text-amber-700 bg-amber-100/50 px-1.5 py-0.2 rounded">{formatCurrency(todayPayableTotal)}</span>
                        </div>
                      )}
                      {todayReceivableTotal > 0 && (
                        <div className="text-emerald-950 font-medium">
                          📥 Today Receivable: <span className="font-mono font-extrabold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded">{formatCurrency(todayReceivableTotal)}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="bg-slate-100/60 border border-slate-200 rounded-xl p-4 flex flex-col justify-center items-center text-center text-slate-400 min-h-[90px]">
                    <Check className="w-4 h-4 text-slate-400 mb-1" />
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider">No repayments due today</span>
                  </div>
                )}

                {/* 2. Overdue Alerts */}
                {(overduePayableTotal > 0 || overdueReceivableTotal > 0) ? (
                  <div className="bg-rose-50/75 border border-rose-200 rounded-xl p-4 space-y-2">
                    <div className="flex items-center gap-1.5 text-rose-800">
                      <AlertTriangle className="w-4 h-4 text-rose-600 animate-pulse" />
                      <span className="font-extrabold text-xs uppercase tracking-tight font-mono">Late / Overdue</span>
                    </div>
                    <div className="space-y-1.5 text-xs">
                      {overduePayableTotal > 0 && (
                        <div className="text-rose-950 font-medium">
                          🚨 Overdue Payable: <span className="font-mono font-extrabold text-rose-700 bg-rose-100/70 px-1.5 py-0.2 rounded">{formatCurrency(overduePayableTotal)}</span>
                        </div>
                      )}
                      {overdueReceivableTotal > 0 && (
                        <div className="text-rose-950 font-medium">
                          📈 Overdue Receivable: <span className="font-mono font-extrabold text-rose-700 bg-rose-100/70 px-1.5 py-0.2 rounded">{formatCurrency(overdueReceivableTotal)}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="bg-slate-100/60 border border-slate-200 rounded-xl p-4 flex flex-col justify-center items-center text-center text-slate-400 min-h-[90px]">
                    <Check className="w-4 h-4 text-slate-400 mb-1" />
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider">No late/overdue payments</span>
                  </div>
                )}

                {/* 3. Bad Debt Pool */}
                {(badReceivableTotal > 0 || badPayableTotal > 0) ? (
                  <div className="bg-[#f8fafc] border border-slate-300 rounded-xl p-4 space-y-2">
                    <div className="flex items-center gap-1.5 text-slate-850">
                      <Skull className="w-4 h-4 text-slate-600" />
                      <span className="font-extrabold text-xs uppercase tracking-tight font-mono">Bad Debt pool</span>
                    </div>
                    <div className="space-y-1.5 text-xs">
                      {badReceivableTotal > 0 && (
                        <div className="text-slate-700 font-medium">
                          💀 Unrecoverable: <span className="font-mono font-extrabold text-slate-705 bg-slate-200 px-1.5 py-0.2 rounded">{formatCurrency(badReceivableTotal)}</span>
                        </div>
                      )}
                      {badPayableTotal > 0 && (
                        <div className="text-slate-705 font-medium">
                          ⚠️ Written-off: <span className="font-mono font-extrabold text-slate-705 bg-slate-200 px-1.5 py-0.2 rounded">{formatCurrency(badPayableTotal)}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="bg-slate-100/60 border border-slate-200 rounded-xl p-4 flex flex-col justify-center items-center text-center text-slate-400 min-h-[90px]">
                    <Check className="w-4 h-4 text-slate-400 mb-1" />
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider">No active Bad Debts</span>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Loan form - left column */}
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <h4 className="text-sm font-bold text-slate-900 tracking-tight flex items-center gap-2 mb-4">
                <DollarSign className="w-4 h-4 text-indigo-600" />
                Post Borrow / Lend Voucher
              </h4>

              <form onSubmit={handleSubmitDebt} className="space-y-4">
                {/* Voucher Type selection */}
                <div>
                  <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                    Select Transaction Type
                  </label>
                  <div className="grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded-lg text-xs">
                    <button
                      type="button"
                      onClick={() => setType('payable')}
                      className={`py-1.5 rounded-md font-bold transition-all text-center cursor-pointer ${
                        type === 'payable'
                          ? 'bg-white text-rose-600 shadow-sm'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      📉 You Borrowed (Payable)
                    </button>
                    <button
                      type="button"
                      onClick={() => setType('receivable')}
                      className={`py-1.5 rounded-md font-bold transition-all text-center cursor-pointer ${
                        type === 'receivable'
                          ? 'bg-white text-emerald-600 shadow-sm'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      📈 You Lent (Receivable)
                    </button>
                  </div>
                </div>

                {/* People Ledger lookup */}
                <div>
                  <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                    Link with Registered Person
                  </label>
                  <select
                    id="link-person-select"
                    value={selectedPersonId}
                    onChange={handleSelectPersonChange}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 text-xs text-slate-850 outline-none focus:bg-white focus:ring-1 focus:ring-indigo-505 transition-all font-sans"
                  >
                    <option value="">-- Click to choose registered person --</option>
                    {people.map((p) => (
                      <option key={p.id} value={p.id}>👤 {p.name}</option>
                    ))}
                    <option value="custom">✍️ Unregistered Person (Type freely below)</option>
                  </select>
                </div>

                {/* Name spelling input */}
                <div>
                  <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                    Contact Name Detail
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. Aunt Sarah or Brandon Lee"
                    value={personName}
                    disabled={selectedPersonId !== '' && selectedPersonId !== 'custom'}
                    onChange={(e) => setPersonName(e.target.value)}
                    className={`w-full border rounded-lg px-3 py-2 text-sm text-slate-800 outline-none focus:bg-white focus:ring-1 focus:ring-indigo-500 transition-all font-sans ${
                      selectedPersonId && selectedPersonId !== 'custom' 
                        ? 'bg-slate-100 text-slate-500 border-slate-200 font-semibold cursor-not-allowed'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  />
                  
                  {(!selectedPersonId || selectedPersonId === 'custom') && (
                    <div className="mt-1.5 flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="auto-save-checkbox"
                        checked={autoSaveToLedger}
                        onChange={(e) => setAutoSaveToLedger(e.target.checked)}
                        className="rounded border-slate-200 text-indigo-600 focus:ring-indigo-500"
                      />
                      <label htmlFor="auto-save-checkbox" className="text-[10px] font-medium text-slate-500 cursor-pointer">
                        Save this person to the People Ledger list automatically
                      </label>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {/* Amount */}
                  <div>
                    <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                      Voucher Sum ($)
                    </label>
                    <input
                      required
                      type="number"
                      step="0.01"
                      min="0.01"
                      placeholder="0.00"
                      value={amount || ''}
                      onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 outline-none focus:bg-white focus:ring-1 focus:ring-indigo-505 transition-all font-mono font-bold"
                    />
                  </div>

                  {/* Date */}
                  <div>
                    <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                      Voucher Date
                    </label>
                    <input
                      required
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 outline-none focus:bg-white focus:ring-1 focus:ring-indigo-505 transition-all font-sans"
                    />
                  </div>
                </div>

                {/* Target Date for Repayment */}
                <div>
                  <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                    <span>Repayment Target Date (Optional)</span>
                    <span className="text-[9px] text-indigo-600 font-bold font-sans">For tracking late entries</span>
                  </label>
                  <input
                    type="date"
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 outline-none focus:bg-white focus:ring-1 focus:ring-indigo-500 transition-all font-sans"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                    Narration / Memo
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Partial help for student tuition fees"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 outline-none focus:bg-white focus:ring-1 focus:ring-indigo-500 transition-all font-sans"
                  />
                </div>

                <button
                  id="submit-debt-voucher-btn"
                  type="submit"
                  className="w-full py-2 bg-indigo-650 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg flex items-center justify-center gap-1.5 cursor-pointer shadow-sm transition-colors"
                >
                  <PlusCircle className="w-4 h-4" />
                  Post Debt Ledger Entry
                </button>
              </form>
            </div>

            {/* Vouchers logs list - right column */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                <h4 className="text-xs font-bold text-slate-900 uppercase font-mono tracking-wider">
                  Postings Journal
                </h4>

                {/* Outstanding / Settled / Bad Debt Tabs */}
                <div className="bg-slate-100 p-0.5 rounded-lg flex flex-wrap gap-1 text-[11px] self-start">
                  <button
                    type="button"
                    onClick={() => setActiveFilter('outstanding')}
                    className={`px-3 py-1 rounded-md font-bold transition-all cursor-pointer ${
                      activeFilter === 'outstanding'
                        ? 'bg-white text-slate-800 shadow-sm'
                        : 'text-slate-500 hover:text-slate-850'
                    }`}
                  >
                    Outstanding ({debts.filter((d) => d.status === 'outstanding').length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveFilter('settled')}
                    className={`px-3 py-1 rounded-md font-bold transition-all cursor-pointer ${
                      activeFilter === 'settled'
                        ? 'bg-white text-slate-800 shadow-sm'
                        : 'text-slate-500 hover:text-slate-850'
                    }`}
                  >
                    Settled ({debts.filter((d) => d.status === 'settled').length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveFilter('bad_debt')}
                    className={`px-3 py-1 rounded-md font-bold transition-all flex items-center gap-1 cursor-pointer ${
                      activeFilter === 'bad_debt'
                        ? 'bg-rose-100 text-rose-700 shadow-sm'
                        : 'text-slate-500 hover:text-slate-850'
                    }`}
                  >
                    <Skull className="w-3 h-3 text-rose-500" />
                    Bad Debt ({debts.filter((d) => d.status === 'bad_debt').length})
                  </button>
                </div>
              </div>

              <div id="debts-vouchers-list" className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                {filteredDebts.map((d) => {
                  const isPayable = d.type === 'payable';
                  const isBadDebt = d.status === 'bad_debt';
                  const isOverdue = d.status === 'outstanding' && d.targetDate && d.targetDate < todayString;
                  const isDueToday = d.status === 'outstanding' && d.targetDate && d.targetDate === todayString;

                  return (
                    <div
                      key={d.id}
                      className={`border rounded-xl p-4 flex flex-col sm:flex-row justify-between sm:items-start gap-4 text-xs transition-colors hover:bg-slate-50/50 ${
                        isBadDebt
                          ? 'border-slate-300 bg-slate-100/40 opacity-80'
                          : isPayable
                            ? isOverdue
                              ? 'border-rose-300 bg-rose-50/20'
                              : 'border-rose-100 bg-rose-50/10'
                            : isOverdue
                              ? 'border-rose-300 bg-rose-50/20'
                              : 'border-emerald-100 bg-emerald-50/10'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-bold text-slate-900 text-sm">{d.personName}</span>
                          <span
                            className={`text-[9px] font-mono tracking-wider font-extrabold uppercase px-1.5 py-0.5 rounded leading-none ${
                              isPayable ? 'bg-rose-100/70 text-rose-800' : 'bg-emerald-100/70 text-emerald-800'
                            }`}
                          >
                            {isPayable ? 'Payable (Borrowed)' : 'Receivable (Lent)'}
                          </span>
                          
                          {isBadDebt && (
                            <span className="text-[9px] font-mono tracking-wider font-extrabold uppercase px-1.5 py-0.5 rounded leading-none bg-red-100 text-red-700 flex items-center gap-0.5">
                              <Skull className="w-2.5 h-2.5" /> Bad Debt
                            </span>
                          )}

                          {isOverdue && (
                            <span className="text-[9px] font-mono tracking-wider font-extrabold uppercase px-1.5 py-0.5 rounded leading-none bg-rose-600 text-white animate-pulse flex items-center gap-0.5">
                              <AlertTriangle className="w-2.5 h-2.5" /> Overdue
                            </span>
                          )}

                          {isDueToday && (
                            <span className="text-[9px] font-mono tracking-wider font-extrabold uppercase px-1.5 py-0.5 rounded leading-none bg-amber-500 text-white animate-pulse flex items-center gap-0.5">
                              <CalendarClock className="w-2.5 h-2.5" /> Due Today
                            </span>
                          )}

                          {d.personId && (
                            <span className="text-[9px] text-slate-400 bg-slate-100 px-1 py-0.2 rounded font-mono">
                              Linked Card
                            </span>
                          )}
                        </div>
                        <p className={`text-slate-650 leading-tight font-sans ${isBadDebt ? 'line-through text-slate-400' : ''}`}>
                          {d.description}
                        </p>
                        
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-400 font-mono italic pt-1">
                          <span>Statement Day: {d.date}</span>
                          {d.targetDate && (
                            <span className={`font-bold flex items-center gap-1 ${
                              isOverdue 
                                ? 'text-rose-600' 
                                : isDueToday 
                                  ? 'text-amber-600' 
                                  : 'text-indigo-650'
                            }`}>
                              🎯 Repay Target: {d.targetDate}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex sm:flex-col items-end justify-between sm:justify-start gap-3 shrink-0">
                        <span
                          className={`font-mono font-extrabold text-sm ${
                            isBadDebt
                              ? 'text-slate-400 line-through'
                              : isPayable
                                ? 'text-rose-600'
                                : 'text-emerald-600'
                          }`}
                        >
                          {formatCurrency(d.amount)}
                        </span>

                        <div className="flex items-center gap-1.5">
                          {/* Settle button */}
                          <button
                            onClick={() => onUpdateDebtStatus(d.id, d.status === 'settled' ? 'outstanding' : 'settled')}
                            className={`p-1.5 border rounded-lg transition-colors cursor-pointer bg-white ${
                              d.status === 'settled'
                                ? 'border-amber-200 text-amber-600 hover:bg-slate-50'
                                : 'border-slate-205 text-slate-600 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-650'
                            }`}
                            title={d.status === 'settled' ? 'Mark as active outstanding' : 'Mark as fully Settled'}
                          >
                            {d.status === 'settled' ? (
                              <RotateCcw className="w-3.5 h-3.5" />
                            ) : (
                              <Check className="w-3.5 h-3.5" />
                            )}
                          </button>

                          {/* Bad Debt Toggle button */}
                          {d.status !== 'settled' && (
                            <button
                              onClick={() => onUpdateDebtStatus(d.id, d.status === 'bad_debt' ? 'outstanding' : 'bad_debt')}
                              className={`p-1.5 border rounded-lg transition-colors cursor-pointer ${
                                d.status === 'bad_debt'
                                  ? 'border-red-300 bg-red-50 text-red-600 hover:bg-red-100'
                                  : 'border-slate-205 bg-white text-slate-400 hover:bg-slate-100 hover:text-red-500 hover:border-red-200'
                              }`}
                              title={d.status === 'bad_debt' ? 'Restore bad debt to outstanding' : 'Mark as BAD DEBT / Unrecoverable'}
                            >
                              <Skull className="w-3.5 h-3.5" />
                            </button>
                          )}

                          <button
                            onClick={() => {
                              if (confirm(`Delete the record with "${d.personName}" for ${formatCurrency(d.amount)} permanently?`)) {
                                onDeleteDebt(d.id);
                              }
                            }}
                            className="p-1.5 border border-slate-205 bg-white text-slate-400 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-600 rounded-lg transition-colors cursor-pointer"
                            title="Delete entry"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {filteredDebts.length === 0 && (
                  <div className="text-center py-16 text-slate-400 border border-dashed border-slate-200 rounded-xl space-y-1.5">
                    <FileSpreadsheet className="w-8 h-8 text-slate-300 mx-auto" />
                    <p className="text-xs font-bold text-slate-600">No postings recorded under this category filter.</p>
                    <p className="text-[10px] text-slate-400">Add active loan ledgers on the left panel or mark items under this status.</p>
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
      ) : (
        /* DIRECTORY VIEW */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-fade-in text-slate-800">
          
          {/* Add contact to ledger - left column */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
            <h4 className="text-xs font-bold text-slate-900 uppercase font-mono tracking-wider flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-indigo-600" />
              Add Ledger Contact Card
            </h4>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Register contacts to track active payable liabilities and receivable asset pools accurately.
            </p>

            <form onSubmit={handleCreatePerson} className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase mb-1">
                  Full Contact Name
                </label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Richard Hendricks"
                  value={newPersonName}
                  onChange={(e) => setNewPersonName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 outline-none focus:bg-white focus:ring-1 focus:ring-indigo-500 transition-all font-sans text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase mb-1">
                  Phone (Optional)
                </label>
                <input
                  type="tel"
                  placeholder="e.g. +1 (555) 0120"
                  value={newPersonPhone}
                  onChange={(e) => setNewPersonPhone(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 outline-none focus:bg-white focus:ring-1 focus:ring-indigo-500 transition-all font-sans text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase mb-1">
                  Email Address (Optional)
                </label>
                <input
                  type="email"
                  placeholder="e.g. richard@piedpiper.com"
                  value={newPersonEmail}
                  onChange={(e) => setNewPersonEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 outline-none focus:bg-white focus:ring-1 focus:ring-indigo-500 transition-all font-sans text-xs"
                />
              </div>

              <button
                id="create-person-submit"
                type="submit"
                className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg flex items-center justify-center gap-1.5 cursor-pointer transition-colors mt-2"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                Add Person Card
              </button>
            </form>
          </div>

          {/* Directory list of contacts - right column */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
            <h4 className="text-xs font-bold text-slate-900 uppercase font-mono tracking-wider flex items-center justify-between">
              <span>ACTIVE CONTACTS DIRECTORY</span>
              <span className="text-[10px] font-medium text-slate-400 lowercase">{people.length} contacts found</span>
            </h4>

            <div id="people-ledger-grid" className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[480px] overflow-y-auto pr-1">
              {people.map((p) => {
                const { payable, receivable, net } = getPersonDebtStats(p);
                return (
                  <div
                    key={p.id}
                    className="border border-slate-200 hover:border-slate-300 rounded-xl p-4 flex flex-col justify-between space-y-3 bg-slate-50/15 text-xs transition-shadow"
                  >
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-start">
                        <span className="font-bold text-slate-900 text-sm truncate max-w-[170px]" title={p.name}>
                          {p.name}
                        </span>
                        
                        <button
                          onClick={() => {
                            if (confirm(`Remove "${p.name}" from your contacts permanently?`)) {
                              onDeletePerson(p.id);
                            }
                          }}
                          className="text-slate-400 hover:text-rose-600 p-0.5"
                          title="Delete contact"
                        >
                          <UserMinus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Contact metadata */}
                      <div className="space-y-1 text-slate-450 text-[10px]">
                        {p.phone && (
                          <div className="flex items-center gap-1">
                            <Phone className="w-3 h-3 block" />
                            <span>{p.phone}</span>
                          </div>
                        )}
                        {p.email && (
                          <div className="flex items-center gap-1">
                            <Mail className="w-3 h-3 block" />
                            <span className="truncate max-w-[200px]" title={p.email}>{p.email}</span>
                          </div>
                        )}
                        {!p.phone && !p.email && (
                          <span className="text-slate-400 italic">No contact details registered</span>
                        )}
                      </div>
                    </div>

                    {/* Financial balance with person */}
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[10px] text-slate-400">Statement:</span>
                      
                      {net > 0 && (
                        <span className="font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                          Owes you {formatCurrency(net)}
                        </span>
                      )}
                      
                      {net < 0 && (
                        <span className="font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded border border-rose-100">
                          You owe {formatCurrency(Math.abs(net))}
                        </span>
                      )}

                      {net === 0 && (
                        <span className="font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                          Fully Settled
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}

              {people.length === 0 && (
                <div className="col-span-full text-center py-16 text-slate-400 border border-dashed border-slate-200 rounded-xl space-y-1.5">
                  <Users className="w-8 h-8 text-slate-300 mx-auto" />
                  <p className="text-xs font-bold text-slate-600">Your People Ledger directory is empty.</p>
                  <p className="text-[10px] text-slate-405">Add contacts using the left form to keep your debt records intact.</p>
                </div>
              )}
            </div>
          </div>

        </div>
      )}

    </div>
  );
};
