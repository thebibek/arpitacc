export type TransactionType = 'income' | 'expense' | 'transfer';
export type LedgerType = string; // 'cash' or dynamic bank account ID
export type CategoryBehavior = 'essential' | 'study' | 'unnecessary' | 'income' | 'asset' | 'liability';

export interface BankAccount {
  id: string;
  name: string;
  institutionName?: string;
  initialBalance: number;
}

export interface Person {
  id: string;
  name: string;
  phone?: string;
  email?: string;
}

export type DebtType = 'payable' | 'receivable'; // payable = borrowed from, receivable = lent to

export interface DebtRecord {
  id: string;
  personName: string;
  personId?: string; // Reference to People Ledger list
  type: DebtType;
  amount: number;
  date: string;
  targetDate?: string; // Target repayment date
  description: string;
  status: 'outstanding' | 'settled' | 'bad_debt';
}

export interface AccountGroup {
  id: string;
  name: string;
  type: TransactionType;
  behavior: CategoryBehavior;
}

export interface Category {
  id: string;
  name: string;
  groupId: string;
}

export interface Transaction {
  id: string;
  date: string;
  description: string;
  type: TransactionType;
  amount: number;
  ledger: LedgerType;
  targetLedger?: LedgerType; // Used if type === 'transfer'
  groupId: string;
  categoryId: string;
}

export interface LedgerBalance {
  bank: number;
  cash: number;
  total: number;
  bankBalances?: Record<string, number>;
}

export type UserRole = 'admin' | 'view_only';

export interface User {
  id: string;
  username: string;
  fullName: string;
  role: UserRole;
  password?: string; // stored credentials
}

