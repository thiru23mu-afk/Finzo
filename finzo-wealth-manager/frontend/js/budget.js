/**
 * FINZO - Budget View & Category Limit Manager
 * Monthly budget overview, category-wise progress bars, color indicators, and budget edit modal
 */

window.renderBudget = function(container) {
  const store = window.store;
  const budgets = store.data.budgets;

  const totalAllocated = budgets.reduce((acc, b) => acc + b.allocated, 0);
  const totalSpent = budgets.reduce((acc, b) => acc + b.spent, 0);
  const totalRemaining = Math.max(0, totalAllocated - totalSpent);
  const overallPct = totalAllocated > 0 ? Math.min(100, Math.round((totalSpent / totalAllocated) * 100)) : 0;

  container.innerHTML = `
    <div class="animate-fade-in space-y-6">
      
      <!-- Header & Add Budget Button -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 class="text-2xl font-extrabold text-white tracking-tight">Monthly Budget</h2>
          <p class="text-xs text-slate-400 mt-1">Set category limits and keep your spending under control</p>
        </div>
        <button id="add-budget-btn" class="px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-navy-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-400/20 transition-all flex items-center gap-2 transform hover:-translate-y-0.5">
          <i data-lucide="plus-circle" class="w-4 h-4 stroke-[2.5]"></i>
          <span>Set Category Budget</span>
        </button>
      </div>

      <!-- Budget High Level Summary Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        <div class="glass-card p-5">
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">TOTAL BUDGET ALLOCATED</span>
          <h3 class="text-2xl font-extrabold text-white mt-2">${store.formatCurrency(totalAllocated)}</h3>
          <p class="text-xs text-slate-400 mt-1">${budgets.length} spending categories</p>
        </div>

        <div class="glass-card p-5">
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">TOTAL SPENT</span>
          <h3 class="text-2xl font-extrabold text-amber-400 mt-2">${store.formatCurrency(totalSpent)}</h3>
          <div class="w-full h-1.5 bg-navy-950 rounded-full mt-2 overflow-hidden border border-navy-800">
            <div class="h-full bg-amber-400 rounded-full" style="width: ${overallPct}%"></div>
          </div>
        </div>

        <div class="glass-card p-5">
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">REMAINING BUDGET</span>
          <h3 class="text-2xl font-extrabold text-emerald-400 mt-2">${store.formatCurrency(totalRemaining)}</h3>
          <p class="text-xs text-emerald-400 font-semibold mt-1">${100 - overallPct}% budget unspent</p>
        </div>

      </div>

      <!-- Category Budgets Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        ${budgets.map(b => {
          const pct = Math.min(100, Math.round((b.spent / b.allocated) * 100));
          const remaining = b.allocated - b.spent;
          
          let statusBg = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
          let barColor = 'bg-emerald-400';
          let statusText = 'On Track';

          if (pct > 90) {
            statusBg = 'bg-rose-500/10 text-rose-400 border-rose-500/20';
            barColor = 'bg-rose-500';
            statusText = pct > 100 ? 'Over Budget!' : 'Critical';
          } else if (pct > 70) {
            statusBg = 'bg-amber-500/10 text-amber-400 border-amber-500/20';
            barColor = 'bg-amber-400';
            statusText = 'Warning';
          }

          return `
            <div class="glass-card p-5 space-y-3">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-xl bg-navy-950 border border-navy-800 flex items-center justify-center text-amber-400">
                    <i data-lucide="${b.icon || 'pie-chart'}" class="w-5 h-5"></i>
                  </div>
                  <div>
                    <h4 class="text-sm font-bold text-white">${b.category}</h4>
                    <span class="text-xs text-slate-400">Limit: ${store.formatCurrency(b.allocated)}</span>
                  </div>
                </div>

                <div class="flex items-center gap-2">
                  <span class="text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${statusBg}">
                    ${statusText}
                  </span>
                  <button onclick="window.showEditBudgetModal('${b.category}', ${b.allocated})" class="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-navy-800 transition-all">
                    <i data-lucide="edit-3" class="w-4 h-4"></i>
                  </button>
                </div>
              </div>

              <!-- Progress Bar -->
              <div>
                <div class="flex items-center justify-between text-xs mb-1">
                  <span class="text-slate-400">Spent: ${store.formatCurrency(b.spent)}</span>
                  <span class="font-extrabold text-white">${pct}%</span>
                </div>
                <div class="w-full h-2.5 bg-navy-950 rounded-full overflow-hidden border border-navy-800">
                  <div class="h-full ${barColor} progress-fill" style="width: ${pct}%"></div>
                </div>
              </div>

              <div class="flex items-center justify-between text-xs text-slate-400 pt-1 border-t border-navy-800/60">
                <span>Remaining:</span>
                <span class="font-bold ${remaining < 0 ? 'text-rose-400' : 'text-emerald-400'}">
                  ${remaining < 0 ? '-' : ''}${store.formatCurrency(Math.abs(remaining))}
                </span>
              </div>
            </div>
          `;
        }).join('')}
      </div>

    </div>
  `;

  if (window.lucide) window.lucide.createIcons();

  const addBudgetBtn = document.getElementById('add-budget-btn');
  if (addBudgetBtn) {
    addBudgetBtn.addEventListener('click', () => window.showEditBudgetModal('', 10000));
  }
};

window.showEditBudgetModal = function(category = '', currentLimit = 10000) {
  const modalContainer = document.getElementById('modal-container');
  modalContainer.innerHTML = `
    <div class="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 modal-backdrop">
      <div class="w-full max-w-sm bg-navy-900 border border-navy-700 rounded-3xl p-6 shadow-2xl relative">
        <button id="close-budget-modal" class="absolute right-5 top-5 text-slate-400 hover:text-white">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>

        <div class="flex items-center gap-3 mb-6">
          <div class="w-10 h-10 rounded-xl bg-amber-400/10 text-amber-400 border border-amber-400/30 flex items-center justify-center">
            <i data-lucide="pie-chart" class="w-5 h-5"></i>
          </div>
          <div>
            <h3 class="text-lg font-bold text-white">Set Budget Limit</h3>
            <p class="text-xs text-slate-400">Specify maximum monthly expense in ₹</p>
          </div>
        </div>

        <form id="edit-budget-form" class="space-y-4">
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Category</label>
            <select id="budget-category-input" class="w-full px-3.5 py-2 bg-navy-950 border border-navy-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-amber-400">
              <option value="Food & Dining" ${category === 'Food & Dining' ? 'selected' : ''}>Food & Dining</option>
              <option value="Housing & Bills" ${category === 'Housing & Bills' ? 'selected' : ''}>Housing & Bills</option>
              <option value="Shopping" ${category === 'Shopping' ? 'selected' : ''}>Shopping</option>
              <option value="Travel & Transport" ${category === 'Travel & Transport' ? 'selected' : ''}>Travel & Transport</option>
              <option value="Entertainment" ${category === 'Entertainment' ? 'selected' : ''}>Entertainment</option>
              <option value="Health & Fitness" ${category === 'Health & Fitness' ? 'selected' : ''}>Health & Fitness</option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Monthly Limit (₹)</label>
            <input type="number" id="budget-limit-input" required value="${currentLimit}" min="500" step="500" class="w-full px-3.5 py-2 bg-navy-950 border border-navy-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400">
          </div>

          <button type="submit" class="w-full py-3 bg-amber-400 hover:bg-amber-300 text-navy-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-400/20 transition-all mt-2">
            Save Budget
          </button>
        </form>
      </div>
    </div>
  `;

  if (window.lucide) window.lucide.createIcons();

  document.getElementById('close-budget-modal').addEventListener('click', () => {
    modalContainer.innerHTML = '';
  });

  document.getElementById('edit-budget-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const cat = document.getElementById('budget-category-input').value;
    const limit = document.getElementById('budget-limit-input').value;
    
    window.store.updateBudget(cat, limit);
    modalContainer.innerHTML = '';
    if (window.renderActivePage) window.renderActivePage();
  });
};
