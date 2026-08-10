/**
 * FINZO - Financial Analytics & Reports Generator
 * Category spending pie charts, income/expense reports, health score, and CSV exports
 */

window.renderReports = function(container) {
  const store = window.store;
  const data = store.data;

  // Calculate Category Breakdown
  const catTotals = {};
  data.transactions.forEach(t => {
    if (t.type === 'expense') {
      catTotals[t.category] = (catTotals[t.category] || 0) + t.amount;
    }
  });

  const catLabels = Object.keys(catTotals);
  const catValues = Object.values(catTotals);
  const colors = ['#F5C518', '#3B82F6', '#10B981', '#A855F7', '#EF4444', '#06B6D4', '#F97316'];

  container.innerHTML = `
    <div class="animate-fade-in space-y-6">
      
      <!-- Page Header & CSV Export -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 class="text-2xl font-extrabold text-white tracking-tight">Financial Reports</h2>
          <p class="text-xs text-slate-400 mt-1">Deep insights into cash flow, spending patterns, and wealth growth</p>
        </div>
        <button id="export-report-btn" class="px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-navy-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-400/20 transition-all flex items-center gap-2 transform hover:-translate-y-0.5">
          <i data-lucide="download" class="w-4 h-4 stroke-[2.5]"></i>
          <span>Export CSV Report</span>
        </button>
      </div>

      <!-- Financial Health Score Card -->
      <div class="glass-card p-6 bg-gradient-to-r from-navy-900 via-navy-800 to-navy-900 border border-amber-400/30 flex flex-col md:flex-row items-center justify-between gap-6">
        <div class="flex items-center gap-4">
          <div class="w-16 h-16 rounded-2xl bg-amber-400/10 border border-amber-400/40 text-amber-400 flex items-center justify-center font-extrabold text-2xl shadow-lg shadow-amber-400/10 shrink-0">
            88
          </div>
          <div>
            <div class="flex items-center gap-2">
              <h3 class="text-lg font-bold text-white">Financial Health Index: EXCELLENT</h3>
              <span class="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold px-2 py-0.5 rounded-full">Top 5%</span>
            </div>
            <p class="text-xs text-slate-300 mt-1">Your savings rate of ${data.summary.savingsRate}% exceeds the recommended 30% benchmark. Outstanding budget discipline!</p>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-4 text-xs shrink-0 w-full md:w-auto">
          <div class="p-3 bg-navy-950/70 rounded-xl border border-navy-800">
            <span class="text-slate-400 block text-[10px]">Monthly Savings</span>
            <strong class="text-emerald-400 text-sm font-bold">${store.formatCurrency(data.summary.totalBalance)}</strong>
          </div>
          <div class="p-3 bg-navy-950/70 rounded-xl border border-navy-800">
            <span class="text-slate-400 block text-[10px]">Debt to Income</span>
            <strong class="text-amber-400 text-sm font-bold">18.5% (Low)</strong>
          </div>
        </div>
      </div>

      <!-- Analytics Charts Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        <!-- Spending Breakdown Pie Chart -->
        <div class="glass-card p-6 flex flex-col justify-between">
          <div class="mb-4">
            <h3 class="text-base font-bold text-white">Spending Breakdown by Category</h3>
            <p class="text-xs text-slate-400">Current month expense distribution</p>
          </div>

          <div class="h-64 relative w-full flex items-center justify-center">
            <canvas id="spending-pie-chart"></canvas>
          </div>
        </div>

        <!-- Monthly Savings Trend Bar Chart -->
        <div class="glass-card p-6 flex flex-col justify-between">
          <div class="mb-4">
            <h3 class="text-base font-bold text-white">Monthly Savings Accumulation</h3>
            <p class="text-xs text-slate-400">Net savings trend (Jan - Jul)</p>
          </div>

          <div class="h-64 relative w-full">
            <canvas id="savings-trend-chart"></canvas>
          </div>
        </div>

      </div>

    </div>
  `;

  if (window.lucide) window.lucide.createIcons();

  initSpendingPieChart(catLabels, catValues, colors);
  initSavingsTrendChart(data.cashFlowHistory);

  document.getElementById('export-report-btn').addEventListener('click', window.exportReportCSV);
};

function initSpendingPieChart(labels, values, colors) {
  const ctx = document.getElementById('spending-pie-chart');
  if (!ctx || labels.length === 0) return;

  new Chart(ctx, {
    type: 'pie',
    data: {
      labels: labels,
      datasets: [{
        data: values,
        backgroundColor: colors.slice(0, labels.length),
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'right', labels: { color: '#94A3B8', font: { size: 11 } } },
        tooltip: {
          callbacks: {
            label: (ctx) => ` ${ctx.label}: ₹${ctx.raw.toLocaleString('en-IN')}`
          }
        }
      }
    }
  });
}

function initSavingsTrendChart(history) {
  const ctx = document.getElementById('savings-trend-chart');
  if (!ctx) return;

  const labels = history.map(h => h.month);
  const savings = history.map(h => h.income - h.expense);

  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        label: 'Net Saved (₹)',
        data: savings,
        backgroundColor: '#F5C518',
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false }, ticks: { color: '#94A3B8', font: { size: 11 } } },
        y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94A3B8', font: { size: 11 }, callback: (v) => '₹' + (v / 1000) + 'k' } }
      }
    }
  });
}

window.exportReportCSV = function() {
  const data = window.store.data;
  let csv = 'FINZO WEALTH MANAGER - FINANCIAL REPORT\n\n';
  csv += 'SUMMARY METRICS\n';
  csv += `User,${data.user.name}\n`;
  csv += `Email,${data.user.email}\n`;
  csv += `Total Balance,₹${data.summary.totalBalance}\n`;
  csv += `Monthly Income,₹${data.summary.monthlyIncome}\n`;
  csv += `Monthly Expenses,₹${data.summary.monthlyExpenses}\n`;
  csv += `Savings Rate,${data.summary.savingsRate}%\n\n`;

  csv += 'TRANSACTIONS LOG\n';
  csv += 'ID,Date,Description,Category,Type,Payment Method,Amount,Status\n';
  data.transactions.forEach(t => {
    csv += `"${t.id}","${t.date}","${t.description}","${t.category}","${t.type}","${t.method}",${t.amount},"${t.status}"\n`;
  });

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `FINZO_Report_${new Date().toISOString().split('T')[0]}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
};
