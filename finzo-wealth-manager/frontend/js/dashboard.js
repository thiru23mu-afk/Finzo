/**
 * FINZO - Main Dashboard View Renderer
 * Dynamically renders summary cards starting from 0, Cash Flow & Net Worth charts, and widgets
 */

window.renderDashboard = function(container) {
  const store = window.store;
  const data = store.data;
  const summary = data.summary;
  const user = data.user;

  // Format current date
  const dateOptions = { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' };
  const formattedDate = new Date().toLocaleDateString('en-US', dateOptions);

  const incomeTxCount = data.transactions.filter(t => t.type === 'income').length;
  const expenseTxCount = data.transactions.filter(t => t.type === 'expense').length;
  const pendingBills = data.bills.filter(b => b.status !== 'Paid');

  container.innerHTML = `
    <div class="animate-fade-in space-y-6">
      
      <!-- Dashboard Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-navy-900/60 p-5 rounded-2xl border border-navy-800 backdrop-blur-md">
        <div>
          <div class="flex items-center gap-2">
            <h2 class="text-2xl font-extrabold text-white tracking-tight">Good morning, ${user.name.split(' ')[0]} 👋</h2>
            <span class="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[11px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              ${user.status}
            </span>
          </div>
          <p class="text-xs text-slate-400 mt-1 flex items-center gap-2">
            <i data-lucide="calendar" class="w-3.5 h-3.5 text-white"></i>
            <span>${formattedDate}</span>
          </p>
        </div>

        <div class="flex items-center gap-3">
          <button id="quick-add-tx-btn" class="px-4 py-2.5 bg-white hover:bg-zinc-200 text-black font-extrabold text-xs rounded-xl shadow-lg shadow-white/10 transition-all flex items-center gap-2 transform hover:-translate-y-0.5">
            <i data-lucide="plus" class="w-4 h-4 stroke-[2.5]"></i>
            <span>+ Add Transaction</span>
          </button>
        </div>
      </div>

      <!-- Financial Summary Cards Grid -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <!-- 1. TOTAL BALANCE -->
        <div class="glass-card p-5 relative overflow-hidden group">
          <div class="flex items-center justify-between">
            <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">TOTAL BALANCE</span>
            <div class="w-9 h-9 rounded-xl bg-white/10 text-white flex items-center justify-center border border-white/20">
              <i data-lucide="wallet" class="w-4 h-4"></i>
            </div>
          </div>
          <div class="mt-3">
            <h3 class="text-2xl font-extrabold text-white">${store.formatCurrency(summary.totalBalance)}</h3>
            <p class="text-xs text-emerald-400 font-semibold mt-1 flex items-center gap-1">
              <i data-lucide="trending-up" class="w-3.5 h-3.5"></i>
              <span>+ ${store.formatCurrency(summary.totalBalance)} this month</span>
            </p>
          </div>
          <div class="absolute -right-4 -bottom-4 w-20 h-20 bg-white/5 rounded-full blur-xl group-hover:bg-white/10 transition-all"></div>
        </div>

        <!-- 2. MONTHLY INCOME -->
        <div class="glass-card p-5 relative overflow-hidden group">
          <div class="flex items-center justify-between">
            <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">MONTHLY INCOME</span>
            <div class="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
              <i data-lucide="arrow-down-left" class="w-4 h-4"></i>
            </div>
          </div>
          <div class="mt-3">
            <h3 class="text-2xl font-extrabold text-white">${store.formatCurrency(summary.monthlyIncome)}</h3>
            <p class="text-xs text-slate-400 font-semibold mt-1 flex items-center gap-1">
              <i data-lucide="arrow-up" class="w-3.5 h-3.5 text-emerald-400"></i>
              <span>${incomeTxCount} transactions</span>
            </p>
          </div>
        </div>

        <!-- 3. MONTHLY EXPENSES -->
        <div class="glass-card p-5 relative overflow-hidden group">
          <div class="flex items-center justify-between">
            <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">MONTHLY EXPENSES</span>
            <div class="w-9 h-9 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center border border-rose-500/20">
              <i data-lucide="arrow-up-right" class="w-4 h-4"></i>
            </div>
          </div>
          <div class="mt-3">
            <h3 class="text-2xl font-extrabold text-white">${store.formatCurrency(summary.monthlyExpenses)}</h3>
            <p class="text-xs text-slate-400 font-semibold mt-1 flex items-center gap-1">
              <i data-lucide="arrow-down" class="w-3.5 h-3.5 text-rose-400"></i>
              <span>${expenseTxCount} transactions</span>
            </p>
          </div>
        </div>

        <!-- 4. SAVINGS RATE -->
        <div class="glass-card p-5 relative overflow-hidden group">
          <div class="flex items-center justify-between">
            <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">SAVINGS RATE</span>
            <div class="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center border border-blue-500/20">
              <i data-lucide="piggy-bank" class="w-4 h-4"></i>
            </div>
          </div>
          <div class="mt-3">
            <h3 class="text-2xl font-extrabold text-white">${summary.savingsRate}%</h3>
            <p class="text-xs text-emerald-400 font-semibold mt-1 flex items-center gap-1">
              <i data-lucide="trending-up" class="w-3.5 h-3.5"></i>
              <span>↑ ${store.formatCurrency(summary.totalBalance)} saved</span>
            </p>
          </div>
        </div>

      </div>

      <!-- Charts Section: Cash Flow & Net Worth -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <!-- Cash Flow Bar Chart (Income vs Expense) -->
        <div class="glass-card p-6 lg:col-span-2 flex flex-col justify-between">
          <div class="flex items-center justify-between mb-4">
            <div>
              <h3 class="text-base font-bold text-white">Cash Flow Overview</h3>
              <p class="text-xs text-slate-400">Monthly Income vs Expense comparison</p>
            </div>
            <div class="flex items-center gap-4 text-xs font-medium">
              <span class="flex items-center gap-1.5"><span class="w-3 h-3 rounded-full bg-emerald-400"></span> Income</span>
              <span class="flex items-center gap-1.5"><span class="w-3 h-3 rounded-full bg-rose-500"></span> Expense</span>
            </div>
          </div>
          <div class="h-64 relative w-full">
            <canvas id="cashflow-chart"></canvas>
          </div>
        </div>

        <!-- Net Worth Line Chart -->
        <div class="glass-card p-6 flex flex-col justify-between">
          <div class="flex items-center justify-between mb-4">
            <div>
              <h3 class="text-base font-bold text-white">Net Worth Trend</h3>
              <p class="text-xs text-slate-400">Growth trajectory (₹ Lakhs)</p>
            </div>
            <span class="text-xs font-bold text-amber-400 bg-amber-400/10 px-2.5 py-1 rounded-lg border border-amber-400/20">${store.formatCurrency(summary.totalBalance)}</span>
          </div>
          <div class="h-64 relative w-full">
            <canvas id="networth-chart"></canvas>
          </div>
        </div>

      </div>

      <!-- Bottom Widgets Grid: Recent Transactions & Budgets / Savings / Bills -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <!-- Recent Transactions Widget -->
        <div class="glass-card p-6 lg:col-span-2">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-base font-bold text-white flex items-center gap-2">
              <i data-lucide="clock" class="w-4 h-4 text-amber-400"></i>
              <span>Recent Transactions</span>
            </h3>
            <a href="#transactions" data-page="transactions" class="text-xs text-amber-400 hover:underline font-bold flex items-center gap-1">
              <span>View All</span>
              <i data-lucide="chevron-right" class="w-3.5 h-3.5"></i>
            </a>
          </div>

          <div class="space-y-3">
            ${data.transactions.length === 0 ? `
              <div class="text-center py-8 text-slate-400 text-xs bg-navy-950/40 rounded-xl border border-navy-800">
                <i data-lucide="plus-circle" class="w-8 h-8 mx-auto mb-2 text-amber-400 opacity-80"></i>
                <p class="font-bold text-white mb-1">No transactions added yet</p>
                <p class="text-[11px] text-slate-400 mb-3">Click below to add your first income or expense!</p>
                <button onclick="window.showAddTransactionModal()" class="px-3.5 py-2 bg-amber-400 text-navy-950 font-bold rounded-xl text-xs">Add First Transaction</button>
              </div>
            ` : data.transactions.slice(0, 5).map(tx => `
              <div class="p-3 bg-navy-950/60 rounded-xl border border-navy-800 flex items-center justify-between hover:border-navy-700 transition-all">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-xl ${tx.type === 'income' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'} flex items-center justify-center">
                    <i data-lucide="${tx.icon || 'receipt'}" class="w-5 h-5"></i>
                  </div>
                  <div>
                    <h4 class="text-xs font-bold text-white">${tx.description}</h4>
                    <span class="text-[11px] text-slate-400">${tx.category} • ${tx.date}</span>
                  </div>
                </div>
                <div class="text-right">
                  <span class="text-xs font-extrabold ${tx.type === 'income' ? 'text-emerald-400' : 'text-rose-400'}">
                    ${tx.type === 'income' ? '+' : '-'} ${store.formatCurrency(tx.amount)}
                  </span>
                  <span class="text-[10px] text-slate-500 block">${tx.method}</span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Sidebar Widgets: Budget & Savings & Bills Summaries -->
        <div class="space-y-6">
          
          <!-- Budget Overview Mini Widget -->
          <div class="glass-card p-5">
            <div class="flex items-center justify-between mb-3">
              <h4 class="text-xs font-bold text-white uppercase tracking-wider">Budget Overview</h4>
              <a href="#budget" data-page="budget" class="text-[11px] text-amber-400 hover:underline">Manage</a>
            </div>

            <div class="space-y-3">
              ${data.budgets.slice(0, 3).map(b => {
                const pct = b.allocated > 0 ? Math.min(100, Math.round((b.spent / b.allocated) * 100)) : 0;
                const barColor = pct > 90 ? 'bg-rose-500' : pct > 70 ? 'bg-amber-400' : 'bg-emerald-400';
                return `
                  <div>
                    <div class="flex items-center justify-between text-xs mb-1">
                      <span class="font-semibold text-slate-200">${b.category}</span>
                      <span class="text-slate-400">${store.formatCurrency(b.spent)} / ${store.formatCurrency(b.allocated)}</span>
                    </div>
                    <div class="w-full h-2 bg-navy-950 rounded-full overflow-hidden border border-navy-800">
                      <div class="h-full ${barColor} progress-fill" style="width: ${pct}%"></div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Savings Goals Mini Widget -->
          <div class="glass-card p-5">
            <div class="flex items-center justify-between mb-3">
              <h4 class="text-xs font-bold text-white uppercase tracking-wider">Savings Goals</h4>
              <a href="#savings" data-page="savings" class="text-[11px] text-amber-400 hover:underline">View All</a>
            </div>
            
            <div class="space-y-3">
              ${data.savingsGoals.length === 0 ? `
                <p class="text-xs text-slate-400 text-center py-3">No savings goals created yet.</p>
              ` : data.savingsGoals.slice(0, 2).map(goal => {
                const pct = goal.targetAmount > 0 ? Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100)) : 0;
                return `
                  <div class="p-3 bg-navy-950/60 rounded-xl border border-navy-800">
                    <div class="flex items-center justify-between mb-1 text-xs">
                      <span class="font-bold text-white">${goal.name}</span>
                      <span class="text-amber-400 font-bold">${pct}%</span>
                    </div>
                    <div class="w-full h-1.5 bg-navy-900 rounded-full overflow-hidden my-1">
                      <div class="h-full bg-amber-400 rounded-full" style="width: ${pct}%"></div>
                    </div>
                    <div class="flex items-center justify-between text-[10px] text-slate-400 mt-1">
                      <span>Saved: ${store.formatCurrency(goal.currentAmount)}</span>
                      <span>Target: ${store.formatCurrency(goal.targetAmount)}</span>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Upcoming Bills Alert Widget -->
          <div class="glass-card p-5">
            <div class="flex items-center justify-between mb-3">
              <h4 class="text-xs font-bold text-white uppercase tracking-wider">Upcoming Bills</h4>
              <a href="#bills" data-page="bills" class="text-[11px] text-amber-400 hover:underline">Bills</a>
            </div>

            <div class="space-y-2.5">
              ${pendingBills.length === 0 ? `
                <p class="text-xs text-slate-400 text-center py-3">No upcoming bills due.</p>
              ` : pendingBills.slice(0, 2).map(bill => `
                <div class="p-2.5 bg-navy-950/60 rounded-xl border border-navy-800 flex items-center justify-between">
                  <div>
                    <h5 class="text-xs font-bold text-white">${bill.title}</h5>
                    <span class="text-[10px] text-rose-400">Due: ${bill.dueDate}</span>
                  </div>
                  <div class="flex items-center gap-2">
                    <span class="text-xs font-extrabold text-white">${store.formatCurrency(bill.amount)}</span>
                    <button onclick="window.store.payBill('${bill.id}')" class="px-2.5 py-1 bg-amber-400 hover:bg-amber-300 text-navy-950 font-bold text-[10px] rounded-lg shadow">Pay</button>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

        </div>

      </div>

    </div>
  `;

  if (window.lucide) {
    window.lucide.createIcons();
  }

  const quickAddBtn = document.getElementById('quick-add-tx-btn');
  if (quickAddBtn && window.showAddTransactionModal) {
    quickAddBtn.addEventListener('click', window.showAddTransactionModal);
  }

  initCashflowChart(data.cashFlowHistory);
  initNetWorthChart(data.netWorthHistory);
};

function initCashflowChart(history) {
  const ctx = document.getElementById('cashflow-chart');
  if (!ctx) return;

  const labels = history.map(h => h.month);
  const incomes = history.map(h => h.income);
  const expenses = history.map(h => h.expense);

  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [
        {
          label: 'Income (₹)',
          data: incomes,
          backgroundColor: '#10B981',
          borderRadius: 6,
          barPercentage: 0.5
        },
        {
          label: 'Expense (₹)',
          data: expenses,
          backgroundColor: '#EF4444',
          borderRadius: 6,
          barPercentage: 0.5
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => ` ${ctx.dataset.label}: ₹${ctx.raw.toLocaleString('en-IN')}`
          }
        }
      },
      scales: {
        x: {
          grid: { display: false, drawBorder: false },
          ticks: { color: '#94A3B8', font: { size: 11 } }
        },
        y: {
          grid: { color: 'rgba(255, 255, 255, 0.05)' },
          ticks: {
            color: '#94A3B8',
            font: { size: 11 },
            callback: (val) => '₹' + val
          }
        }
      }
    }
  });
}

function initNetWorthChart(history) {
  const ctx = document.getElementById('networth-chart');
  if (!ctx) return;

  const labels = history.map(h => h.month);
  const values = history.map(h => h.amount);

  new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [{
        label: 'Net Worth (₹ Lakhs)',
        data: values,
        borderColor: '#F5C518',
        backgroundColor: 'rgba(245, 197, 24, 0.1)',
        borderWidth: 3,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#F5C518',
        pointRadius: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => ` Net Worth: ₹${ctx.raw} Lakhs`
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: '#94A3B8', font: { size: 10 } }
        },
        y: {
          grid: { color: 'rgba(255, 255, 255, 0.05)' },
          ticks: {
            color: '#94A3B8',
            font: { size: 10 },
            callback: (val) => '₹' + val + 'L'
          }
        }
      }
    }
  });
}
