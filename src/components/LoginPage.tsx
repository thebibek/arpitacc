import React, { useState } from 'react';
import { Landmark, Lock, User, Shield, AlertCircle, KeyRound, Check } from 'lucide-react';
import { User as UserType } from '../types';
import { getUsers } from '../utils/db';

interface LoginPageProps {
  onLoginSuccess: (user: UserType) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!username.trim()) {
      setError('Username is required.');
      return;
    }

    const allUsers = getUsers();
    const matchedUser = allUsers.find(
      (u) => u.username.toLowerCase() === username.trim().toLowerCase()
    );

    if (!matchedUser) {
      setError('No user record matches this username.');
      return;
    }

    // Default accounts don't strictly require password if left blank, but validate if present
    if (matchedUser.password && matchedUser.password !== password) {
      setError('Incorrect password credentials.');
      return;
    }

    onLoginSuccess(matchedUser);
  };


  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 selection:bg-indigo-100 selection:text-indigo-900">
      <div className="w-full max-w-md bg-white border border-slate-200/80 rounded-2xl p-6 md:p-8 shadow-xl space-y-6">
        
        {/* App Greeting & Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3.5 bg-indigo-600 text-white rounded-2xl shadow-md mx-auto">
            <Landmark className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-extrabold tracking-tight text-slate-900 font-sans">
              Personal Ledger Gateway
            </h2>
            <p className="text-xs font-semibold text-slate-400 font-mono uppercase tracking-wider">
              Secure Bank & Cash accounting
            </p>
          </div>
        </div>

        {/* Security Role Notice */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2 text-xs">
          <span className="font-mono font-bold text-slate-500 uppercase tracking-widest text-[9px] flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-indigo-600" /> Security Access Levels
          </span>
          <div className="grid grid-cols-2 gap-2 text-[10px]">
            <div className="bg-white border border-slate-200/60 p-2 rounded-lg space-y-1">
              <span className="font-bold text-indigo-700 block">✓ Admin Role</span>
              <p className="text-slate-505 leading-normal">Full read-write capabilities to manage postings and bank ledgers.</p>
            </div>
            <div className="bg-white border border-slate-200/60 p-2 rounded-lg space-y-1">
              <span className="font-bold text-rose-700 block">ℹ View-Only Role</span>
              <p className="text-slate-505 leading-normal">Audit-only. Restricted from modifying transactions or resetting database.</p>
            </div>
          </div>
        </div>

        {/* Traditional Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
              Username
            </label>
            <div className="relative">
              <User className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. admin or guest"
                className="w-full bg-slate-50/50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-sm text-slate-800 outline-none focus:bg-white focus:ring-1 focus:ring-indigo-500 transition-all font-sans"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider flex justify-between">
              <span>Password (Passcode)</span>
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Leave blank for quick guest accounts"
                className="w-full bg-slate-50/50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-sm text-slate-800 outline-none focus:bg-white focus:ring-1 focus:ring-indigo-500 transition-all font-sans"
              />
            </div>
          </div>

          {error && (
            <div className="bg-red-55 px-3 py-2 rounded-lg text-xs text-red-650 font-medium flex items-center gap-2 border border-red-100">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-indigo-650 text-white rounded-lg py-2.5 text-xs font-bold font-sans hover:bg-indigo-700 active:bg-indigo-800 transition-all shadow-md cursor-pointer flex items-center justify-center gap-1.5"
          >
            <KeyRound className="w-4 h-4" /> Sign In to Personal Ledger
          </button>
        </form>


        <p className="text-center text-[9px] font-mono font-bold text-slate-400 uppercase tracking-wide pt-1">
          🔒 Private Journal Data Security Standard
        </p>

      </div>
    </div>
  );
};
