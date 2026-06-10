import { Transaction, AccountGroup, Category, LedgerBalance, BankAccount, DebtRecord, Person, User, UserRole } from '../types';

const STORAGE_KEYS = {
  TRANSACTIONS: 'ledger_expense_tracker_transactions',
  GROUPS: 'ledger_expense_tracker_groups',
  CATEGORIES: 'ledger_expense_tracker_categories',
  BANK_ACCOUNTS: 'ledger_expense_tracker_bank_accounts',
  DEBTS: 'ledger_expense_tracker_debts',
  PEOPLE: 'ledger_expense_tracker_people',
  USERS: 'ledger_expense_tracker_users',
  CURRENT_USER: 'ledger_expense_tracker_current_user',
};

const DEFAULT_USERS: User[] = [
  { id: 'u-admin', username: 'admin', password: 'admin123', fullName: 'Principal Administrator', role: 'admin' },
  { id: 'u-guest', username: 'guest', password: 'guest123', fullName: 'Guest Auditor', role: 'view_only' },
];

const DEFAULT_BANK_ACCOUNTS: BankAccount[] = [
  { id: 'bank-checking', name: 'Chase Checking Account', institutionName: 'Chase Bank', initialBalance: 8200 },
  { id: 'bank-savings', name: 'Ally High-Yield Savings', institutionName: 'Ally Bank', initialBalance: 3500 },
];

const DEFAULT_PEOPLE: Person[] = [
  { id: 'p-richard', name: 'Uncle Richard', phone: '+1-555-0199', email: 'richard.family@gmail.com' },
  { id: 'p-alex', name: 'Alex Green (Friend)', phone: '+1-555-0142', email: 'alex.green@student.edu' },
  { id: 'p-sister', name: 'Sister Julia', phone: '+1-555-0188' },
];

const DEFAULT_DEBTS: DebtRecord[] = [
  { id: 'debt-borrowed-1', personName: 'Uncle Richard', personId: 'p-richard', type: 'payable', amount: 500, date: '2026-06-01', description: 'Borrowed for laptop upgrade', status: 'outstanding' },
  { id: 'debt-lent-1', personName: 'Alex Green (Friend)', personId: 'p-alex', type: 'receivable', amount: 150, date: '2026-06-03', description: 'Leased textbook fees', status: 'outstanding' },
];

const DEFAULT_GROUPS: AccountGroup[] = [
  { id: 'g-essential', name: 'Essential Expenses', type: 'expense', behavior: 'essential' },
  { id: 'g-study', name: 'Study Expenses', type: 'expense', behavior: 'study' },
  { id: 'g-unnecessary', name: 'Unnecessary / Leisure', type: 'expense', behavior: 'unnecessary' },
  { id: 'g-income-prod', name: 'Primary Income Sources', type: 'income', behavior: 'income' },
  { id: 'g-income-sec', name: 'Secondary Income Sources', type: 'income', behavior: 'income' },
];

const DEFAULT_CATEGORIES: Category[] = [
  // Essential
  { id: 'c-grocery', name: 'Groceries & Foods', groupId: 'g-essential' },
  { id: 'c-rent', name: 'Rent & Utilities', groupId: 'g-essential' },
  { id: 'c-transit', name: 'Public Transport / Fuel', groupId: 'g-essential' },
  { id: 'c-health', name: 'Pharmacy & Wellness', groupId: 'g-essential' },

  // Study
  { id: 'c-textbooks', name: 'Textbooks & Software', groupId: 'g-study' },
  { id: 'c-courses', name: 'Online Courses & Certs', groupId: 'g-study' },
  { id: 'c-stationery', name: 'Stationery & Printing', groupId: 'g-study' },

  // Unnecessary
  { id: 'c-coffee', name: 'Cafes & Specialty Coffee', groupId: 'g-unnecessary' },
  { id: 'c-games', name: 'Video Games & Subscriptions', groupId: 'g-unnecessary' },
  { id: 'c-dining', name: 'Fine Dining & Takeout', groupId: 'g-unnecessary' },
  { id: 'c-gadget', name: 'Gimmick Electronics', groupId: 'g-unnecessary' },

  // Income
  { id: 'c-salary', name: 'Monthly Base Salary', groupId: 'g-income-prod' },
  { id: 'c-freelance', name: 'Freelance Design / Dev', groupId: 'g-income-prod' },
  { id: 'c-allowance', name: 'Parental Allowance / Gift', groupId: 'g-income-sec' },
  { id: 'c-interest', name: 'Staking & Dividends', groupId: 'g-income-sec' },
];

const DEFAULT_TRANSACTIONS: Transaction[] = [
  // May 2026 Transactions
  {
    id: 't-1',
    date: '2026-05-01',
    description: 'Tech Company Monthly Salary',
    type: 'income',
    amount: 3200,
    ledger: 'bank',
    groupId: 'g-income-prod',
    categoryId: 'c-salary',
  },
  {
    id: 't-2',
    date: '2026-05-02',
    description: 'Monthly Apartment Rent Payment',
    type: 'expense',
    amount: 950,
    ledger: 'bank',
    groupId: 'g-essential',
    categoryId: 'c-rent',
  },
  {
    id: 't-3',
    date: '2026-05-04',
    description: 'Weekly Organic Grocery Refill',
    type: 'expense',
    amount: 145,
    ledger: 'cash',
    groupId: 'g-essential',
    categoryId: 'c-grocery',
  },
  {
    id: 't-4',
    date: '2026-05-06',
    description: 'JavaScript Advanced Udemy Course',
    type: 'expense',
    amount: 39,
    ledger: 'bank',
    groupId: 'g-study',
    categoryId: 'c-courses',
  },
  {
    id: 't-5',
    date: '2026-05-08',
    description: 'Local Starbucks Vanilla Latte',
    type: 'expense',
    amount: 8.5,
    ledger: 'cash',
    groupId: 'g-unnecessary',
    categoryId: 'c-coffee',
  },
  {
    id: 't-6',
    date: '2026-05-12',
    description: 'Steam Deck Summer Sale Game Purchase',
    type: 'expense',
    amount: 59,
    ledger: 'bank',
    groupId: 'g-unnecessary',
    categoryId: 'c-games',
  },
  {
    id: 't-7',
    date: '2026-05-15',
    description: 'Web Design UI Freelance Milestone',
    type: 'income',
    amount: 650,
    ledger: 'bank',
    groupId: 'g-income-prod',
    categoryId: 'c-freelance',
  },
  {
    id: 't-8',
    date: '2026-05-18',
    description: 'University Reference Textbooks',
    type: 'expense',
    amount: 120,
    ledger: 'bank',
    groupId: 'g-study',
    categoryId: 'c-textbooks',
  },
  {
    id: 't-9',
    date: '2026-05-20',
    description: 'Sushi Night Out with Labmates',
    type: 'expense',
    amount: 72,
    ledger: 'cash',
    groupId: 'g-unnecessary',
    categoryId: 'c-dining',
  },
  {
    id: 't-10',
    date: '2026-05-25',
    description: 'Subway Bus Card Top-up',
    type: 'expense',
    amount: 50,
    ledger: 'cash',
    groupId: 'g-essential',
    categoryId: 'c-transit',
  },

  // June 2026 Transactions (current month up to June 10)
  {
    id: 't-11',
    date: '2026-06-01',
    description: 'Tech Company Monthly Salary',
    type: 'income',
    amount: 3200,
    ledger: 'bank',
    groupId: 'g-income-prod',
    categoryId: 'c-salary',
  },
  {
    id: 't-12',
    date: '2026-06-02',
    description: 'Rent & Internet Pack Bill',
    type: 'expense',
    amount: 980,
    ledger: 'bank',
    groupId: 'g-essential',
    categoryId: 'c-rent',
  },
  {
    id: 't-13',
    date: '2026-06-03',
    description: 'Whole Foods Fresh Produce & Meat',
    type: 'expense',
    amount: 165,
    ledger: 'cash',
    groupId: 'g-essential',
    categoryId: 'c-grocery',
  },
  {
    id: 't-14',
    date: '2026-06-05',
    description: 'Figma Pro Student Annual Access',
    type: 'expense',
    amount: 144,
    ledger: 'bank',
    groupId: 'g-study',
    categoryId: 'c-textbooks',
  },
  {
    id: 't-15',
    date: '2026-06-06',
    description: 'Mechanical RGB Cyberpunk Keyboard',
    type: 'expense',
    amount: 110,
    ledger: 'bank',
    groupId: 'g-unnecessary',
    categoryId: 'c-gadget',
  },
  {
    id: 't-16',
    date: '2026-06-08',
    description: 'Blue Bottle Pour-over & Croissant',
    type: 'expense',
    amount: 14,
    ledger: 'cash',
    groupId: 'g-unnecessary',
    categoryId: 'c-coffee',
  },
  {
    id: 't-17',
    date: '2026-06-09',
    description: 'Public Transport Smart Token Refill',
    type: 'expense',
    amount: 40,
    ledger: 'cash',
    groupId: 'g-essential',
    categoryId: 'c-transit',
  },
];

export const initializeDatabase = () => {
  if (!localStorage.getItem(STORAGE_KEYS.GROUPS)) {
    localStorage.setItem(STORAGE_KEYS.GROUPS, JSON.stringify(DEFAULT_GROUPS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.CATEGORIES)) {
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(DEFAULT_CATEGORIES));
  }
  if (!localStorage.getItem(STORAGE_KEYS.TRANSACTIONS)) {
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(DEFAULT_TRANSACTIONS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.BANK_ACCOUNTS)) {
    localStorage.setItem(STORAGE_KEYS.BANK_ACCOUNTS, JSON.stringify(DEFAULT_BANK_ACCOUNTS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.DEBTS)) {
    localStorage.setItem(STORAGE_KEYS.DEBTS, JSON.stringify(DEFAULT_DEBTS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.PEOPLE)) {
    localStorage.setItem(STORAGE_KEYS.PEOPLE, JSON.stringify(DEFAULT_PEOPLE));
  }
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(DEFAULT_USERS));
  }
};

export const getAccountGroups = (): AccountGroup[] => {
  initializeDatabase();
  const data = localStorage.getItem(STORAGE_KEYS.GROUPS);
  return data ? JSON.parse(data) : DEFAULT_GROUPS;
};

export const saveAccountGroup = (group: AccountGroup) => {
  const groups = getAccountGroups();
  const existingIndex = groups.findIndex((g) => g.id === group.id);
  if (existingIndex > -1) {
    groups[existingIndex] = group;
  } else {
    groups.push(group);
  }
  localStorage.setItem(STORAGE_KEYS.GROUPS, JSON.stringify(groups));
};

export const deleteAccountGroup = (id: string) => {
  const groups = getAccountGroups().filter((g) => g.id !== id);
  localStorage.setItem(STORAGE_KEYS.GROUPS, JSON.stringify(groups));
  
  // also delete categories in this group
  const categories = getCategories().filter((c) => c.groupId !== id);
  localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
};

export const getCategories = (): Category[] => {
  initializeDatabase();
  const data = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
  return data ? JSON.parse(data) : DEFAULT_CATEGORIES;
};

export const saveCategory = (category: Category) => {
  const categories = getCategories();
  const existingIndex = categories.findIndex((c) => c.id === category.id);
  if (existingIndex > -1) {
    categories[existingIndex] = category;
  } else {
    categories.push(category);
  }
  localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
};

export const deleteCategory = (id: string) => {
  const categories = getCategories().filter((c) => c.id !== id);
  localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
};

export const getTransactions = (): Transaction[] => {
  initializeDatabase();
  const data = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
  return data ? JSON.parse(data) : DEFAULT_TRANSACTIONS;
};

export const saveTransaction = (transaction: Transaction) => {
  const transactions = getTransactions();
  const existingIndex = transactions.findIndex((t) => t.id === transaction.id);
  if (existingIndex > -1) {
    transactions[existingIndex] = transaction;
  } else {
    transactions.push(transaction);
  }
  localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
};

export const deleteTransaction = (id: string) => {
  const transactions = getTransactions().filter((t) => t.id !== id);
  localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
};

export const getBankAccounts = (): BankAccount[] => {
  initializeDatabase();
  const data = localStorage.getItem(STORAGE_KEYS.BANK_ACCOUNTS);
  return data ? JSON.parse(data) : DEFAULT_BANK_ACCOUNTS;
};

export const saveBankAccount = (account: BankAccount) => {
  const accounts = getBankAccounts();
  const existingIndex = accounts.findIndex((a) => a.id === account.id);
  if (existingIndex > -1) {
    accounts[existingIndex] = account;
  } else {
    accounts.push(account);
  }
  localStorage.setItem(STORAGE_KEYS.BANK_ACCOUNTS, JSON.stringify(accounts));
};

export const deleteBankAccount = (id: string) => {
  const accounts = getBankAccounts().filter((a) => a.id !== id);
  localStorage.setItem(STORAGE_KEYS.BANK_ACCOUNTS, JSON.stringify(accounts));
};

export const getDebts = (): DebtRecord[] => {
  initializeDatabase();
  const data = localStorage.getItem(STORAGE_KEYS.DEBTS);
  return data ? JSON.parse(data) : DEFAULT_DEBTS;
};

export const saveDebt = (debt: DebtRecord) => {
  const debts = getDebts();
  const existingIndex = debts.findIndex((d) => d.id === debt.id);
  if (existingIndex > -1) {
    debts[existingIndex] = debt;
  } else {
    debts.push(debt);
  }
  localStorage.setItem(STORAGE_KEYS.DEBTS, JSON.stringify(debts));
};

export const deleteDebt = (id: string) => {
  const debts = getDebts().filter((d) => d.id !== id);
  localStorage.setItem(STORAGE_KEYS.DEBTS, JSON.stringify(debts));
};

export const getPeople = (): Person[] => {
  initializeDatabase();
  const data = localStorage.getItem(STORAGE_KEYS.PEOPLE);
  return data ? JSON.parse(data) : DEFAULT_PEOPLE;
};

export const savePerson = (person: Person) => {
  const people = getPeople();
  const existingIndex = people.findIndex((p) => p.id === person.id);
  if (existingIndex > -1) {
    people[existingIndex] = person;
  } else {
    people.push(person);
  }
  localStorage.setItem(STORAGE_KEYS.PEOPLE, JSON.stringify(people));
};

export const deletePerson = (id: string) => {
  const people = getPeople().filter((p) => p.id !== id);
  localStorage.setItem(STORAGE_KEYS.PEOPLE, JSON.stringify(people));
};

export const calculateLedgerBalances = (
  transactions: Transaction[],
  bankAccounts?: BankAccount[]
): LedgerBalance => {
  const accounts = bankAccounts || getBankAccounts();
  let cash = 1200; // Starting default cash pool
  const bankBalances: Record<string, number> = {};
  
  // Initialize each bank balance with its starting initialBalance
  accounts.forEach((acc) => {
    bankBalances[acc.id] = Number(acc.initialBalance) || 0;
  });

  // Apply transactions chronologically
  const sortedTrans = [...transactions].sort((a, b) => a.date.localeCompare(b.date));
  
  sortedTrans.forEach((t) => {
    const change = Number(t.amount) || 0;
    
    if (t.type === 'income') {
      if (t.ledger === 'cash') {
        cash += change;
      } else {
        bankBalances[t.ledger] = (bankBalances[t.ledger] || 0) + change;
      }
    } else if (t.type === 'expense') {
      if (t.ledger === 'cash') {
        cash -= change;
      } else {
        bankBalances[t.ledger] = (bankBalances[t.ledger] || 0) - change;
      }
    } else if (t.type === 'transfer') {
      // Outflow from source
      if (t.ledger === 'cash') {
        cash -= change;
      } else {
        bankBalances[t.ledger] = (bankBalances[t.ledger] || 0) - change;
      }
      
      // Inflow into target
      if (t.targetLedger === 'cash') {
        cash += change;
      } else if (t.targetLedger) {
        bankBalances[t.targetLedger] = (bankBalances[t.targetLedger] || 0) + change;
      }
    }
  });

  // Calculate sum of all bank accounts
  const bankTotal = Object.values(bankBalances).reduce((sum, val) => sum + val, 0);

  return {
    bank: bankTotal,
    cash,
    total: bankTotal + cash,
    bankBalances,
  };
};

export const exportDatabaseToJsonString = (): string => {
  const backup = {
    version: '1.0.1',
    timestamp: new Date().toISOString(),
    transactions: getTransactions(),
    groups: getAccountGroups(),
    categories: getCategories(),
    bankAccounts: getBankAccounts(),
    debts: getDebts(),
    people: getPeople(),
  };
  return JSON.stringify(backup, null, 2);
};

export const importDatabaseFromJsonString = (jsonStr: string): boolean => {
  try {
    const data = JSON.parse(jsonStr);
    if (!data || typeof data !== 'object') {
      throw new Error('Invalid JSON backup data template.');
    }

    // Validate structure lightly
    if (data.transactions && Array.isArray(data.transactions)) {
      localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(data.transactions));
    }
    if (data.groups && Array.isArray(data.groups)) {
      localStorage.setItem(STORAGE_KEYS.GROUPS, JSON.stringify(data.groups));
    }
    if (data.categories && Array.isArray(data.categories)) {
      localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(data.categories));
    }
    if (data.bankAccounts && Array.isArray(data.bankAccounts)) {
      localStorage.setItem(STORAGE_KEYS.BANK_ACCOUNTS, JSON.stringify(data.bankAccounts));
    }
    if (data.debts && Array.isArray(data.debts)) {
      localStorage.setItem(STORAGE_KEYS.DEBTS, JSON.stringify(data.debts));
    }
    if (data.people && Array.isArray(data.people)) {
      localStorage.setItem(STORAGE_KEYS.PEOPLE, JSON.stringify(data.people));
    }
    return true;
  } catch (error) {
    console.error('Failed to parse database backup JSON:', error);
    return false;
  }
};

export const getUsers = (): User[] => {
  initializeDatabase();
  const data = localStorage.getItem(STORAGE_KEYS.USERS);
  return data ? JSON.parse(data) : DEFAULT_USERS;
};

export const saveUser = (user: User) => {
  const users = getUsers();
  const existingIndex = users.findIndex((u) => u.id === user.id || u.username.toLowerCase() === user.username.toLowerCase());
  if (existingIndex > -1) {
    users[existingIndex] = { ...users[existingIndex], ...user };
  } else {
    users.push(user);
  }
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
};

export const deleteUser = (id: string) => {
  const users = getUsers().filter((u) => u.id !== id);
  // Avoid deleting the primary admin or primary guest to maintain default accounts
  const safeUsers = users.filter(u => u.username !== 'admin');
  const finalUsers = [...safeUsers, DEFAULT_USERS[0]]; // force admin
  if (!finalUsers.some(u => u.username === 'guest')) {
    finalUsers.push(DEFAULT_USERS[1]); // force guest
  }
  const filteredUsers = finalUsers.filter(u => u.id === id ? false : true);
  // Guarantee admin is there
  if (!filteredUsers.some(u => u.username === 'admin')) {
    filteredUsers.push(DEFAULT_USERS[0]);
  }
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(filteredUsers));
};

export const getCurrentUser = (): User | null => {
  initializeDatabase();
  const data = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
  return data ? JSON.parse(data) : null;
};

export const setCurrentUser = (user: User | null) => {
  if (user) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
  } else {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  }
};


