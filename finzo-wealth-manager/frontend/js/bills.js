/**
 * FINZO - Bills & Utilities Manager
 * Upcoming & paid bills, due date alerts, "Pay Now" action with automatic transaction logging
 */

let billTab = 'upcoming';

window.renderBills = function(container) {
  const store = window.store;
  const bills = store.data.bills;

  const upcomingBills = bills.filter(b => b.status !== 'Paid');
  const paidBills = bills.filter(b => b.status === 'Paid');

  const totalDue = upcomingBills.reduce((acc, b) => acc + b.amount, 0);

  container.innerHTML = `
    <div class="animate-fade-in space-y-6">
      
      <!-- Page Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 class="text-2xl font-extrabold text-white tracking-tight">Bills & Utilities</h2>
          <p class="text-xs text-slate-400 mt-1">Never miss a recurring payment or due date</p>
        </div>
        <button id="add-bill-btn" class="px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-navy-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-400/20 transition-all flex items-center gap-2 transform hover:-translate-y-0.5">
          <i data-lucide="plus-circle" class="w-4 h-4 stroke-[2.5]"></i>
          <span>+ Add Bill Reminder</span>
        </button>
      </div>

      <!-- Bill Summary Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="glass-card p-5">
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">TOTAL UPCOMING DUE</span>
          <h3 class="text-2xl font-extrabold text-rose-400 mt-2">${store.formatCurrency(totalDue)}</h3>
          <p class="text-xs text-slate-400 mt-1">${upcomingBills.length} pending bill payments</p>
        </div>

        <div class="glass-card p-5">
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">NEXT DUE DATE</span>
          <h3 class="text-2xl font-extrabold text-amber-400 mt-2">${upcomingBills.length > 0 ? upcomingBills[0].dueDate : 'All Paid'}</h3>
          <p class="text-xs text-amber-400 font-semibold mt-1">${upcomingBills.length > 0 ? upcomingBills[0].title : 'Great job!'}</p>
        </div>

        <div class="glass-card p-5">
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">PAID THIS MONTH</span>
          <h3 class="text-2xl font-extrabold text-emerald-400 mt-2">${store.formatCurrency(paidBills.reduce((acc, b) => acc + b.amount, 0))}</h3>
          <p class="text-xs text-emerald-400 font-semibold mt-1">${paidBills.length} bills settled</p>
        </div>
      </div>

      <!-- Tab Buttons -->
      <div class="flex items-center gap-3 border-b border-navy-800 pb-2">
        <button id="bill-tab-upcoming" class="px-4 py-2 text-xs font-bold rounded-xl transition-all ${billTab === 'upcoming' ? 'bg-amber-400 text-navy-950 shadow' : 'text-slate-400 hover:text-white'}">
          Upcoming Bills (${upcomingBills.length})
        </button>
        <button id="bill-tab-paid" class="px-4 py-2 text-xs font-bold rounded-xl transition-all ${billTab === 'paid' ? 'bg-amber-400 text-navy-950 shadow' : 'text-slate-400 hover:text-white'}">
          Paid Bills (${paidBills.length})
        </button>
      </div>

      <!-- Bills List Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        ${(billTab === 'upcoming' ? upcomingBills : paidBills).map(bill => `
          <div class="glass-card p-5 flex items-center justify-between">
            <div class="flex items-center gap-4">
              <div class="w-12 h-12 rounded-2xl ${bill.status === 'Paid' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-amber-400/10 text-amber-400 border-amber-400/30'} border flex items-center justify-center">
                <i data-lucide="${bill.icon || 'receipt'}" class="w-6 h-6"></i>
              </div>
              <div>
                <h4 class="text-sm font-bold text-white">${bill.title}</h4>
                <p class="text-xs text-slate-400">${bill.category} • Due: <span class="font-semibold text-slate-300">${bill.dueDate}</span></p>
                <span class="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full mt-1 ${bill.status === 'Paid' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'}">
                  ${bill.status}
                </span>
              </div>
            </div>

            <div class="text-right space-y-2">
              <span class="text-base font-extrabold text-white block">${store.formatCurrency(bill.amount)}</span>
              ${bill.status !== 'Paid' ? `
                <button onclick="window.payBillAction('${bill.id}')" class="px-3.5 py-1.5 bg-amber-400 hover:bg-amber-300 text-navy-950 font-bold text-xs rounded-xl shadow transition-all">
                  Pay Now
                </button>
              ` : `
                <span class="text-xs font-semibold text-emerald-400 flex items-center gap-1">
                  <i data-lucide="check-circle-2" class="w-4 h-4"></i> Settled
                </span>
              `}
            </div>
          </div>
        `).join('')}
      </div>

    </div>
  `;

  if (window.lucide) window.lucide.createIcons();

  document.getElementById('bill-tab-upcoming').addEventListener('click', () => {
    billTab = 'upcoming';
    window.renderBills(container);
  });

  document.getElementById('bill-tab-paid').addEventListener('click', () => {
    billTab = 'paid';
    window.renderBills(container);
  });

  const addBillBtn = document.getElementById('add-bill-btn');
  if (addBillBtn) {
    addBillBtn.addEventListener('click', window.showAddBillModal);
  }
};

window.payBillAction = function(billId) {
  window.store.payBill(billId);
  if (window.renderActivePage) window.renderActivePage();
};

window.showAddBillModal = function() {
  const modalContainer = document.getElementById('modal-container');
  modalContainer.innerHTML = `
    <div class="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 modal-backdrop">
      <div class="w-full max-w-sm bg-navy-900 border border-navy-700 rounded-3xl p-6 shadow-2xl relative">
        <button id="close-bill-modal" class="absolute right-5 top-5 text-slate-400 hover:text-white">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>

        <div class="flex items-center gap-3 mb-6">
          <div class="w-10 h-10 rounded-xl bg-amber-400/10 text-amber-400 border border-amber-400/30 flex items-center justify-center">
            <i data-lucide="receipt" class="w-5 h-5"></i>
          </div>
          <div>
            <h3 class="text-lg font-bold text-white">Add Bill Reminder</h3>
            <p class="text-xs text-slate-400">Set recurring utility or bill amount in ₹</p>
          </div>
        </div>

        <form id="add-bill-form" class="space-y-4">
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Bill Name</label>
            <input type="text" id="bill-title" required placeholder="e.g. Gas Cylinder, Maintenance" class="w-full px-3.5 py-2 bg-navy-950 border border-navy-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400">
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-300 mb-1">Amount (₹)</label>
              <input type="number" id="bill-amount" required min="10" placeholder="e.g. 1500" class="w-full px-3.5 py-2 bg-navy-950 border border-navy-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400">
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-300 mb-1">Category</label>
              <select id="bill-category" class="w-full px-3.5 py-2 bg-navy-950 border border-navy-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-amber-400">
                <option value="Utilities">Utilities</option>
                <option value="Housing">Housing</option>
                <option value="Internet">Internet</option>
                <option value="Credit Card">Credit Card</option>
                <option value="Entertainment">Entertainment</option>
              </select>
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Due Date</label>
            <input type="date" id="bill-date" required value="${new Date().toISOString().split('T')[0]}" class="w-full px-3.5 py-2 bg-navy-950 border border-navy-800 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400">
          </div>

          <button type="submit" class="w-full py-3 bg-amber-400 hover:bg-amber-300 text-navy-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-400/20 transition-all mt-2">
            Save Bill Reminder
          </button>
        </form>
      </div>
    </div>
  `;

  if (window.lucide) window.lucide.createIcons();

  document.getElementById('close-bill-modal').addEventListener('click', () => {
    modalContainer.innerHTML = '';
  });

  document.getElementById('add-bill-form').addEventListener('submit', (e) => {
    e.preventDefault();
    window.store.addBill({
      title: document.getElementById('bill-title').value,
      amount: document.getElementById('bill-amount').value,
      category: document.getElementById('bill-category').value,
      dueDate: document.getElementById('bill-date').value
    });
    modalContainer.innerHTML = '';
    if (window.renderActivePage) window.renderActivePage();
  });
};
