/**
 * FINZO - Transactions View & Modal Manager
 * Filterable transaction table, search, category filters, Add/Edit/Delete modals
 */

let txCategoryFilter = 'all';
let txTypeFilter = 'all';
let txSearchQuery = '';

window.renderTransactions = function(container) {
  const store = window.store;
  const data = store.data;

  // Filter logic
  let filtered = data.transactions.filter(tx => {
    const matchesSearch = tx.description.toLowerCase().includes(txSearchQuery.toLowerCase()) ||
                          tx.category.toLowerCase().includes(txSearchQuery.toLowerCase()) ||
                          tx.method.toLowerCase().includes(txSearchQuery.toLowerCase());
    const matchesCategory = txCategoryFilter === 'all' || tx.category === txCategoryFilter;
    const matchesType = txTypeFilter === 'all' || tx.type === txTypeFilter;
    return matchesSearch && matchesCategory && matchesType;
  });

  const categories = Array.from(new Set(data.transactions.map(t => t.category)));

  container.innerHTML = `
    <div class="animate-fade-in space-y-6">
      
      <!-- Page Header & Action Button -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 class="text-2xl font-extrabold text-white tracking-tight">Transactions</h2>
          <p class="text-xs text-slate-400 mt-1">Track and manage all your income and expenses in real-time</p>
        </div>
        <button id="add-tx-page-btn" class="px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-navy-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-400/20 transition-all flex items-center gap-2 transform hover:-translate-y-0.5">
          <i data-lucide="plus" class="w-4 h-4 stroke-[2.5]"></i>
          <span>Add New Transaction</span>
        </button>
      </div>

      <!-- Filters & Search Toolbar -->
      <div class="glass-card p-4 flex flex-col md:flex-row items-center justify-between gap-4">
        
        <!-- Search Input -->
        <div class="relative w-full md:w-72">
          <i data-lucide="search" class="w-4 h-4 text-slate-400 absolute left-3 top-3"></i>
          <input type="text" id="tx-search-input" value="${txSearchQuery}" placeholder="Search description, category..." class="w-full pl-9 pr-4 py-2 bg-navy-950 border border-navy-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition-all">
        </div>

        <!-- Filter Dropdowns & Type Pills -->
        <div class="flex flex-wrap items-center gap-3 w-full md:w-auto">
          
          <!-- Category Filter -->
          <select id="tx-category-select" class="px-3 py-2 bg-navy-950 border border-navy-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-amber-400">
            <option value="all" ${txCategoryFilter === 'all' ? 'selected' : ''}>All Categories</option>
            ${categories.map(c => `<option value="${c}" ${txCategoryFilter === c ? 'selected' : ''}>${c}</option>`).join('')}
          </select>

          <!-- Type Filter Tabs -->
          <div class="flex items-center bg-navy-950 p-1 rounded-xl border border-navy-800 text-xs">
            <button data-type="all" class="tx-type-tab px-3 py-1.5 rounded-lg font-bold transition-all ${txTypeFilter === 'all' ? 'bg-amber-400 text-navy-950' : 'text-slate-400 hover:text-white'}">All</button>
            <button data-type="income" class="tx-type-tab px-3 py-1.5 rounded-lg font-bold transition-all ${txTypeFilter === 'income' ? 'bg-emerald-500 text-white' : 'text-slate-400 hover:text-white'}">Income</button>
            <button data-type="expense" class="tx-type-tab px-3 py-1.5 rounded-lg font-bold transition-all ${txTypeFilter === 'expense' ? 'bg-rose-500 text-white' : 'text-slate-400 hover:text-white'}">Expense</button>
          </div>

        </div>
      </div>

      <!-- Transactions Table -->
      <div class="glass-card overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full finzo-table text-left border-collapse">
            <thead>
              <tr class="bg-navy-950/80">
                <th>Transaction</th>
                <th>Category</th>
                <th>Date</th>
                <th>Method</th>
                <th>Status</th>
                <th class="text-right">Amount</th>
                <th class="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.length === 0 ? `
                <tr>
                  <td colspan="7" class="text-center py-12 text-slate-400 text-xs">
                    <i data-lucide="inbox" class="w-8 h-8 mx-auto mb-2 text-slate-600"></i>
                    No transactions match your search or filter criteria.
                  </td>
                </tr>
              ` : filtered.map(tx => `
                <tr class="border-b border-navy-800/60">
                  <td class="font-semibold text-white flex items-center gap-3">
                    <div class="w-9 h-9 rounded-xl ${tx.type === 'income' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'} flex items-center justify-center shrink-0">
                      <i data-lucide="${tx.icon || 'receipt'}" class="w-4.5 h-4.5"></i>
                    </div>
                    <div>
                      <p class="text-xs font-bold text-white">${tx.description}</p>
                      <span class="text-[10px] text-slate-500 capitalize">${tx.type}</span>
                    </div>
                  </td>
                  <td>
                    <span class="bg-navy-950 px-2.5 py-1 rounded-lg border border-navy-800 text-[11px] font-medium text-slate-300">
                      ${tx.category}
                    </span>
                  </td>
                  <td class="text-slate-400 text-xs">${tx.date}</td>
                  <td class="text-slate-400 text-xs">${tx.method}</td>
                  <td>
                    <span class="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold px-2 py-0.5 rounded-full">
                      ${tx.status}
                    </span>
                  </td>
                  <td class="text-right font-extrabold text-xs ${tx.type === 'income' ? 'text-emerald-400' : 'text-rose-400'}">
                    ${tx.type === 'income' ? '+' : '-'} ${store.formatCurrency(tx.amount)}
                  </td>
                  <td class="text-center">
                    <div class="flex items-center justify-center gap-2">
                      <button onclick="window.deleteTxPrompt('${tx.id}')" title="Delete" class="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all">
                        <i data-lucide="trash-2" class="w-4 h-4"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  `;

  if (window.lucide) window.lucide.createIcons();

  // Event Listeners for filters
  const searchInput = document.getElementById('tx-search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      txSearchQuery = e.target.value;
      window.renderTransactions(container);
    });
  }

  const categorySelect = document.getElementById('tx-category-select');
  if (categorySelect) {
    categorySelect.addEventListener('change', (e) => {
      txCategoryFilter = e.target.value;
      window.renderTransactions(container);
    });
  }

  document.querySelectorAll('.tx-type-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      txTypeFilter = tab.getAttribute('data-type');
      window.renderTransactions(container);
    });
  });

  const addTxBtn = document.getElementById('add-tx-page-btn');
  if (addTxBtn) {
    addTxBtn.addEventListener('click', window.showAddTransactionModal);
  }
};

// Prompt Delete
window.deleteTxPrompt = function(id) {
  if (confirm('Are you sure you want to delete this transaction? This will update your total balance and budget automatically.')) {
    window.store.deleteTransaction(id);
    if (window.renderActivePage) window.renderActivePage();
  }
};

// Global Add Transaction Modal
window.showAddTransactionModal = function() {
  const modalContainer = document.getElementById('modal-container');
  modalContainer.innerHTML = `
    <div class="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 modal-backdrop">
      <div class="w-full max-w-md bg-navy-900 border border-navy-700 rounded-3xl p-6 shadow-2xl relative">
        <button id="close-modal-btn" class="absolute right-5 top-5 text-slate-400 hover:text-white">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>

        <div class="flex items-center gap-3 mb-6">
          <div class="w-10 h-10 rounded-xl bg-amber-400/10 text-amber-400 border border-amber-400/30 flex items-center justify-center">
            <i data-lucide="plus-circle" class="w-5 h-5"></i>
          </div>
          <div>
            <h3 class="text-lg font-bold text-white">Add New Transaction</h3>
            <p class="text-xs text-slate-400">Record an income or expense in ₹</p>
          </div>
        </div>

        <form id="add-tx-form" class="space-y-4">
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Transaction Type</label>
            <div class="grid grid-cols-2 gap-3">
              <label class="flex items-center justify-center gap-2 p-2.5 bg-navy-950 border border-navy-800 rounded-xl cursor-pointer text-xs font-bold text-white hover:border-emerald-400">
                <input type="radio" name="tx-type" value="income" checked class="text-emerald-500 focus:ring-emerald-500">
                <span class="text-emerald-400">Income (+)</span>
              </label>
              <label class="flex items-center justify-center gap-2 p-2.5 bg-navy-950 border border-navy-800 rounded-xl cursor-pointer text-xs font-bold text-white hover:border-rose-400">
                <input type="radio" name="tx-type" value="expense" class="text-rose-500 focus:ring-rose-500">
                <span class="text-rose-400">Expense (-)</span>
              </label>
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Description</label>
            <input type="text" id="modal-tx-desc" required placeholder="e.g. Salary, Groceries, Client Fee" class="w-full px-3.5 py-2 bg-navy-950 border border-navy-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400">
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-300 mb-1">Amount (₹)</label>
              <input type="number" id="modal-tx-amount" required min="1" step="any" placeholder="e.g. 5000" class="w-full px-3.5 py-2 bg-navy-950 border border-navy-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400">
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-300 mb-1">Category</label>
              <select id="modal-tx-category" class="w-full px-3.5 py-2 bg-navy-950 border border-navy-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-amber-400">
                <option value="Food & Dining">Food & Dining</option>
                <option value="Housing & Bills">Housing & Bills</option>
                <option value="Shopping">Shopping</option>
                <option value="Travel & Transport">Travel & Transport</option>
                <option value="Entertainment">Entertainment</option>
                <option value="Health & Fitness">Health & Fitness</option>
                <option value="Salary">Salary</option>
                <option value="Freelance">Freelance</option>
                <option value="Investments">Investments</option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-300 mb-1">Payment Method</label>
              <select id="modal-tx-method" class="w-full px-3.5 py-2 bg-navy-950 border border-navy-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-amber-400">
                <option value="UPI / GPay">UPI / GPay</option>
                <option value="Credit Card">Credit Card</option>
                <option value="Debit Card">Debit Card</option>
                <option value="Net Banking">Net Banking</option>
                <option value="Cash">Cash</option>
              </select>
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-300 mb-1">Date</label>
              <input type="date" id="modal-tx-date" value="${new Date().toISOString().split('T')[0]}" class="w-full px-3.5 py-2 bg-navy-950 border border-navy-800 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400">
            </div>
          </div>

          <button type="submit" class="w-full py-3 bg-amber-400 hover:bg-amber-300 text-navy-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-400/20 transition-all mt-4">
            Save Transaction
          </button>
        </form>
      </div>
    </div>
  `;

  if (window.lucide) window.lucide.createIcons();

  document.getElementById('close-modal-btn').addEventListener('click', () => {
    modalContainer.innerHTML = '';
  });

  document.getElementById('add-tx-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const type = document.querySelector('input[name="tx-type"]:checked').value;
    const desc = document.getElementById('modal-tx-desc').value;
    const amount = document.getElementById('modal-tx-amount').value;
    const category = document.getElementById('modal-tx-category').value;
    const method = document.getElementById('modal-tx-method').value;
    const date = document.getElementById('modal-tx-date').value;

    window.store.addTransaction({
      description: desc,
      amount: amount,
      type: type,
      category: category,
      method: method,
      date: date
    });

    modalContainer.innerHTML = '';
    if (window.renderActivePage) window.renderActivePage();
  });
};
