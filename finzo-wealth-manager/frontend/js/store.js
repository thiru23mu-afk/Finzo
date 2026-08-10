/**
 * FINZO - Wealth Manager Central Data Store
 * Clean Zero (0) initial state. Dynamically updates all metrics as user adds transactions.
 */

const STORAGE_KEY = 'CREST_WEALTH_STORE_V2';

const ZERO_DATA = {
  user: {
    name: 'Asha Sharma',
    email: 'asha.sharma@finzo.com',
    avatar: 'AS',
    currency: '₹',
    theme: 'dark',
    status: 'Ready to track',
    notifications: true
  },
  
  // Financial Summary State starting at 0
  summary: {
    totalBalance: 0,
    monthlyIncome: 0,
    monthlyExpenses: 0,
    savingsRate: 0,
    savingsAmount: 0
  },

  // Cash Flow History (Starts at 0)
  cashFlowHistory: [
    { month: 'Jan', income: 0, expense: 0 },
    { month: 'Feb', income: 0, expense: 0 },
    { month: 'Mar', income: 0, expense: 0 },
    { month: 'Apr', income: 0, expense: 0 },
    { month: 'May', income: 0, expense: 0 },
    { month: 'Jun', income: 0, expense: 0 },
    { month: 'Jul', income: 0, expense: 0 }
  ],

  // Net Worth Growth (Starts at 0)
  netWorthHistory: [
    { month: 'Jan', amount: 0 },
    { month: 'Feb', amount: 0 },
    { month: 'Mar', amount: 0 },
    { month: 'Apr', amount: 0 },
    { month: 'May', amount: 0 },
    { month: 'Jun', amount: 0 },
    { month: 'Jul', amount: 0 }
  ],

  // Transactions list starting empty
  transactions: [],

  // Standard Categories ready for user limits
  budgets: [
    { id: 'b-1', category: 'Food & Dining', allocated: 10000, spent: 0, color: 'amber', icon: 'utensils' },
    { id: 'b-2', category: 'Housing & Bills', allocated: 25000, spent: 0, color: 'blue', icon: 'home' },
    { id: 'b-3', category: 'Shopping', allocated: 8000, spent: 0, color: 'purple', icon: 'shopping-bag' },
    { id: 'b-4', category: 'Travel & Transport', allocated: 6000, spent: 0, color: 'emerald', icon: 'car' },
    { id: 'b-5', category: 'Entertainment', allocated: 5000, spent: 0, color: 'rose', icon: 'film' },
    { id: 'b-6', category: 'Health & Fitness', allocated: 4000, spent: 0, color: 'cyan', icon: 'heart-pulse' }
  ],

  // Savings Goals starting empty
  savingsGoals: [],

  // Investments Portfolio starting at 0
  investments: {
    portfolioValue: 0,
    investedAmount: 0,
    totalReturns: 0,
    returnPercentage: 0,
    dayGain: 0,
    dayGainPercentage: 0,
    allocation: [
      { type: 'Indian Equities / Stocks', amount: 0, percentage: 0, color: '#3B82F6' },
      { type: 'Equity Mutual Funds (SIP)', amount: 0, percentage: 0, color: '#F5C518' },
      { type: 'Digital & Sovereign Gold', amount: 0, percentage: 0, color: '#10B981' },
      { type: 'Fixed Deposits & Bonds', amount: 0, percentage: 0, color: '#A855F7' }
    ],
    holdings: []
  },

  // Bills starting empty
  bills: []
};

class Store {
  constructor() {
    this.listeners = [];
    this.currentUserId = localStorage.getItem('FINZO_CURRENT_USER_ID') || 'default_user';
    this.data = this.loadData();
    this.recalculate();
  }

  getStorageKey() {
    return `FINZO_STORE_V3_${this.currentUserId}`;
  }

  loadUserData(userId, userEmail, userName) {
    if (userId) {
      this.currentUserId = userId;
      localStorage.setItem('FINZO_CURRENT_USER_ID', userId);
    }
    this.data = this.loadData();
    if (userEmail) this.data.user.email = userEmail;
    if (userName) {
      this.data.user.name = userName;
      this.data.user.avatar = userName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'US';
    }
    this.recalculate();
    this.saveData();
  }

  loadData() {
    try {
      const stored = localStorage.getItem(this.getStorageKey());
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.warn('Failed to parse localStorage, initializing clean zero state:', e);
    }
    return JSON.parse(JSON.stringify(ZERO_DATA));
  }

  saveData() {
    try {
      localStorage.setItem(this.getStorageKey(), JSON.stringify(this.data));
    } catch (e) {
      console.error('Failed to save to localStorage:', e);
    }
    this.notify();
  }

  resetToZero() {
    this.data = JSON.parse(JSON.stringify(ZERO_DATA));
    this.recalculate();
    this.saveData();
  }

  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  notify() {
    this.listeners.forEach(listener => listener(this.data));
  }

  // Dynamic recalculations when transactions or budgets change
  recalculate() {
    let incomeSum = 0;
    let expenseSum = 0;

    // Calculate totals from current transactions
    this.data.transactions.forEach(tx => {
      const val = parseFloat(tx.amount) || 0;
      if (tx.type === 'income') {
        incomeSum += val;
      } else if (tx.type === 'expense') {
        expenseSum += val;
      }
    });

    this.data.summary.monthlyIncome = incomeSum;
    this.data.summary.monthlyExpenses = expenseSum;
    this.data.summary.totalBalance = incomeSum - expenseSum;

    if (incomeSum > 0) {
      const netSavings = incomeSum - expenseSum;
      const rate = netSavings > 0 ? (netSavings / incomeSum) * 100 : 0;
      this.data.summary.savingsRate = parseFloat(rate.toFixed(1));
    } else {
      this.data.summary.savingsRate = 0;
    }

    // Update Category Budget Spends based on transactions
    const catSpends = {};
    this.data.transactions.forEach(tx => {
      if (tx.type === 'expense') {
        catSpends[tx.category] = (catSpends[tx.category] || 0) + (parseFloat(tx.amount) || 0);
      }
    });

    this.data.budgets.forEach(b => {
      b.spent = catSpends[b.category] || 0;
    });

    // Update current month Cash Flow history
    if (this.data.cashFlowHistory.length > 0) {
      const lastMonth = this.data.cashFlowHistory[this.data.cashFlowHistory.length - 1];
      lastMonth.income = incomeSum;
      lastMonth.expense = expenseSum;
    }

    // Update current month Net Worth history
    if (this.data.netWorthHistory.length > 0) {
      const lastMonth = this.data.netWorthHistory[this.data.netWorthHistory.length - 1];
      lastMonth.amount = parseFloat((this.data.summary.totalBalance / 100000).toFixed(2));
    }
  }

  // Transaction Operations
  addTransaction(tx) {
    const newTx = {
      id: 'tx-' + Date.now(),
      date: tx.date || new Date().toISOString().split('T')[0],
      description: tx.description,
      category: tx.category,
      type: tx.type,
      method: tx.method || 'UPI / Online',
      amount: parseFloat(tx.amount),
      status: 'Completed',
      icon: tx.icon || (tx.type === 'income' ? 'arrow-down-left' : 'arrow-up-right')
    };

    this.data.transactions.unshift(newTx);
    this.recalculate();
    this.saveData();
    return newTx;
  }

  editTransaction(id, updatedFields) {
    const idx = this.data.transactions.findIndex(t => t.id === id);
    if (idx !== -1) {
      this.data.transactions[idx] = { ...this.data.transactions[idx], ...updatedFields, amount: parseFloat(updatedFields.amount) };
      this.recalculate();
      this.saveData();
    }
  }

  deleteTransaction(id) {
    this.data.transactions = this.data.transactions.filter(t => t.id !== id);
    this.recalculate();
    this.saveData();
  }

  // Budget Operations
  updateBudget(category, allocatedAmount) {
    const b = this.data.budgets.find(item => item.category === category);
    if (b) {
      b.allocated = parseFloat(allocatedAmount);
    } else {
      this.data.budgets.push({
        id: 'b-' + Date.now(),
        category,
        allocated: parseFloat(allocatedAmount),
        spent: 0,
        color: 'amber',
        icon: 'pie-chart'
      });
    }
    this.recalculate();
    this.saveData();
  }

  // Savings Goal Operations
  addSavingsGoal(goal) {
    const newGoal = {
      id: 'sg-' + Date.now(),
      name: goal.name,
      targetAmount: parseFloat(goal.targetAmount),
      currentAmount: parseFloat(goal.currentAmount || 0),
      targetDate: goal.targetDate,
      category: goal.category || 'General Savings',
      icon: goal.icon || 'target'
    };
    this.data.savingsGoals.push(newGoal);
    this.saveData();
  }

  depositToGoal(id, amount) {
    const goal = this.data.savingsGoals.find(g => g.id === id);
    if (goal) {
      goal.currentAmount += parseFloat(amount);
      
      // Auto-add an expense transaction representing savings transfer
      this.addTransaction({
        description: `Savings Deposit to ${goal.name}`,
        category: 'Housing & Bills',
        type: 'expense',
        amount: parseFloat(amount),
        method: 'Internal Transfer',
        icon: 'piggy-bank'
      });

      this.saveData();
    }
  }

  // Bill Operations
  payBill(billId) {
    const bill = this.data.bills.find(b => b.id === billId);
    if (bill && bill.status !== 'Paid') {
      bill.status = 'Paid';
      
      // Auto-log transaction
      this.addTransaction({
        description: `Paid Bill: ${bill.title}`,
        category: 'Housing & Bills',
        type: 'expense',
        amount: bill.amount,
        method: 'Net Banking / UPI',
        icon: bill.icon || 'receipt'
      });

      this.saveData();
    }
  }

  addBill(bill) {
    const newBill = {
      id: 'bill-' + Date.now(),
      title: bill.title,
      category: bill.category,
      amount: parseFloat(bill.amount),
      dueDate: bill.dueDate,
      status: 'Upcoming',
      icon: bill.icon || 'receipt'
    };
    this.data.bills.push(newBill);
    this.saveData();
  }

  // Helper Formatter
  formatCurrency(num) {
    return '₹' + Number(num || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 });
  }
}

// Global Store Singleton
window.store = new Store();
