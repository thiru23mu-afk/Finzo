/**
 * FINZO - Investment Portfolio View Renderer
 * Asset allocation donut chart, performance line chart, and holdings table
 */

window.renderInvestments = function(container) {
  const store = window.store;
  const inv = store.data.investments;

  container.innerHTML = `
    <div class="animate-fade-in space-y-6">
      
      <!-- Page Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 class="text-2xl font-extrabold text-white tracking-tight">Investments</h2>
          <p class="text-xs text-slate-400 mt-1">Track asset allocation, portfolio valuation, and market returns</p>
        </div>
        <button id="add-investment-btn" onclick="alert('Simulated Order: Market is currently open for Indian Equities & Mutual Funds.')" class="px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-navy-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-400/20 transition-all flex items-center gap-2 transform hover:-translate-y-0.5">
          <i data-lucide="plus-circle" class="w-4 h-4 stroke-[2.5]"></i>
          <span>Invest More</span>
        </button>
      </div>

      <!-- Portfolio High Level Summary Grid -->
      <div class="grid grid-cols-1 sm:grid-cols-4 gap-4">
        
        <div class="glass-card p-5">
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">PORTFOLIO VALUE</span>
          <h3 class="text-2xl font-extrabold text-white mt-2">${store.formatCurrency(inv.portfolioValue)}</h3>
          <p class="text-xs text-emerald-400 font-semibold mt-1 flex items-center gap-1">
            <i data-lucide="trending-up" class="w-3.5 h-3.5"></i>
            <span>+ ${store.formatCurrency(inv.dayGain)} (${inv.dayGainPercentage}%) Today</span>
          </p>
        </div>

        <div class="glass-card p-5">
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">TOTAL INVESTED</span>
          <h3 class="text-2xl font-extrabold text-slate-200 mt-2">${store.formatCurrency(inv.investedAmount)}</h3>
          <p class="text-xs text-slate-400 mt-1">Principal Capital</p>
        </div>

        <div class="glass-card p-5">
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">TOTAL RETURNS</span>
          <h3 class="text-2xl font-extrabold text-emerald-400 mt-2">+ ${store.formatCurrency(inv.totalReturns)}</h3>
          <p class="text-xs text-emerald-400 font-semibold mt-1">All-time Profit</p>
        </div>

        <div class="glass-card p-5">
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">PORTFOLIO XIRR</span>
          <h3 class="text-2xl font-extrabold text-amber-400 mt-2">${inv.returnPercentage}%</h3>
          <p class="text-xs text-amber-400 font-semibold mt-1">Annualized Return</p>
        </div>

      </div>

      <!-- Allocation & Growth Charts -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <!-- Asset Allocation Donut Chart -->
        <div class="glass-card p-6 flex flex-col justify-between">
          <div class="mb-4">
            <h3 class="text-base font-bold text-white">Asset Allocation</h3>
            <p class="text-xs text-slate-400">Portfolio breakdown by asset class</p>
          </div>

          <div class="h-56 relative w-full flex items-center justify-center">
            <canvas id="allocation-chart"></canvas>
          </div>

          <div class="grid grid-cols-2 gap-2 mt-4 text-xs">
            ${inv.allocation.map(a => `
              <div class="flex items-center gap-2 p-1.5 bg-navy-950/60 rounded-lg border border-navy-800">
                <span class="w-3 h-3 rounded-full" style="background-color: ${a.color}"></span>
                <div>
                  <p class="font-bold text-white text-[11px]">${a.percentage}%</p>
                  <span class="text-[9px] text-slate-400 block">${a.type.split('/')[0]}</span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Portfolio Performance Line Chart -->
        <div class="glass-card p-6 lg:col-span-2 flex flex-col justify-between">
          <div class="flex items-center justify-between mb-4">
            <div>
              <h3 class="text-base font-bold text-white">Portfolio Performance</h3>
              <p class="text-xs text-slate-400">Historical growth over 1 Year (₹ Lakhs)</p>
            </div>
            <div class="flex items-center gap-1 bg-navy-950 p-1 rounded-xl border border-navy-800 text-[11px]">
              <button class="px-2.5 py-1 rounded-lg bg-amber-400 text-navy-950 font-bold">1Y</button>
              <button class="px-2.5 py-1 rounded-lg text-slate-400 hover:text-white">3Y</button>
              <button class="px-2.5 py-1 rounded-lg text-slate-400 hover:text-white">5Y</button>
            </div>
          </div>

          <div class="h-64 relative w-full">
            <canvas id="inv-performance-chart"></canvas>
          </div>
        </div>

      </div>

      <!-- Asset Holdings Table -->
      <div class="glass-card overflow-hidden">
        <div class="p-4 border-b border-navy-800 flex items-center justify-between">
          <h3 class="text-base font-bold text-white flex items-center gap-2">
            <i data-lucide="layers" class="w-4 h-4 text-amber-400"></i>
            <span>Current Holdings (${inv.holdings.length})</span>
          </h3>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full finzo-table text-left border-collapse">
            <thead>
              <tr class="bg-navy-950/80">
                <th>Asset Name</th>
                <th>Category</th>
                <th>Invested</th>
                <th>Current Value</th>
                <th class="text-right">Returns (%)</th>
              </tr>
            </thead>
            <tbody>
              ${inv.holdings.map(h => `
                <tr class="border-b border-navy-800/60">
                  <td class="font-bold text-white">
                    <div>
                      <p class="text-xs font-bold text-white">${h.name}</p>
                      <span class="text-[10px] text-amber-400 font-mono">${h.symbol}</span>
                    </div>
                  </td>
                  <td>
                    <span class="bg-navy-950 px-2 py-0.5 rounded border border-navy-800 text-[10px] text-slate-300">
                      ${h.category}
                    </span>
                  </td>
                  <td class="text-slate-300 text-xs">${store.formatCurrency(h.invested)}</td>
                  <td class="text-white font-extrabold text-xs">${store.formatCurrency(h.value)}</td>
                  <td class="text-right font-extrabold text-xs text-emerald-400">
                    +${h.returnPct}%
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

  initAllocationChart(inv.allocation);
  initInvPerformanceChart(store.data.netWorthHistory);
};

function initAllocationChart(allocation) {
  const ctx = document.getElementById('allocation-chart');
  if (!ctx) return;

  new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: allocation.map(a => a.type),
      datasets: [{
        data: allocation.map(a => a.percentage),
        backgroundColor: allocation.map(a => a.color),
        borderWidth: 0,
        hoverOffset: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '70%',
      plugins: {
        legend: { display: false }
      }
    }
  });
}

function initInvPerformanceChart(history) {
  const ctx = document.getElementById('inv-performance-chart');
  if (!ctx) return;

  new Chart(ctx, {
    type: 'line',
    data: {
      labels: history.map(h => h.month),
      datasets: [{
        label: 'Portfolio Value (₹ Lakhs)',
        data: history.map(h => h.amount),
        borderColor: '#3B82F6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        borderWidth: 3,
        fill: true,
        tension: 0.3,
        pointBackgroundColor: '#3B82F6',
        pointRadius: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        x: { grid: { display: false }, ticks: { color: '#94A3B8', font: { size: 11 } } },
        y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94A3B8', font: { size: 11 }, callback: (v) => '₹' + v + 'L' } }
      }
    }
  });
}
