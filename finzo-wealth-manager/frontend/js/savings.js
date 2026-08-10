/**
 * FINZO - Savings Goals & Deposit Manager
 * Goal progress cards, target calculations, Add Goal modal & Quick Deposit modal
 */

window.renderSavings = function(container) {
  const store = window.store;
  const goals = store.data.savingsGoals;

  const totalSaved = goals.reduce((acc, g) => acc + g.currentAmount, 0);
  const totalTarget = goals.reduce((acc, g) => acc + g.targetAmount, 0);
  const totalRemaining = Math.max(0, totalTarget - totalSaved);
  const overallPct = totalTarget > 0 ? Math.min(100, Math.round((totalSaved / totalTarget) * 100)) : 0;

  container.innerHTML = `
    <div class="animate-fade-in space-y-6">
      
      <!-- Page Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 class="text-2xl font-extrabold text-white tracking-tight">Savings Goals</h2>
          <p class="text-xs text-slate-400 mt-1">Build wealth for major milestones and financial security</p>
        </div>
        <button id="add-goal-btn" class="px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-navy-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-400/20 transition-all flex items-center gap-2 transform hover:-translate-y-0.5">
          <i data-lucide="plus-circle" class="w-4 h-4 stroke-[2.5]"></i>
          <span>+ Add Savings Goal</span>
        </button>
      </div>

      <!-- High Level Savings Summary -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="glass-card p-5">
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">TOTAL SAVED SO FAR</span>
          <h3 class="text-2xl font-extrabold text-white mt-2">${store.formatCurrency(totalSaved)}</h3>
          <p class="text-xs text-emerald-400 font-semibold mt-1">Across ${goals.length} active goals</p>
        </div>

        <div class="glass-card p-5">
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">TOTAL TARGET VALUE</span>
          <h3 class="text-2xl font-extrabold text-amber-400 mt-2">${store.formatCurrency(totalTarget)}</h3>
          <div class="w-full h-1.5 bg-navy-950 rounded-full mt-2 overflow-hidden border border-navy-800">
            <div class="h-full bg-amber-400 rounded-full" style="width: ${overallPct}%"></div>
          </div>
        </div>

        <div class="glass-card p-5">
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">TARGET REMAINING</span>
          <h3 class="text-2xl font-extrabold text-blue-400 mt-2">${store.formatCurrency(totalRemaining)}</h3>
          <p class="text-xs text-slate-400 mt-1">${overallPct}% total goal achievement</p>
        </div>
      </div>

      <!-- Goals Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        ${goals.map(goal => {
          const pct = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
          const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);

          return `
            <div class="glass-card p-6 flex flex-col justify-between space-y-4">
              <div>
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-3">
                    <div class="w-11 h-11 rounded-2xl bg-amber-400/10 border border-amber-400/30 text-amber-400 flex items-center justify-center">
                      <i data-lucide="${goal.icon || 'target'}" class="w-5 h-5"></i>
                    </div>
                    <div>
                      <h4 class="text-base font-bold text-white">${goal.name}</h4>
                      <span class="text-xs text-slate-400">${goal.category} • Target Date: ${goal.targetDate}</span>
                    </div>
                  </div>
                  <span class="text-sm font-extrabold text-amber-400 bg-amber-400/10 px-3 py-1 rounded-xl border border-amber-400/20">
                    ${pct}%
                  </span>
                </div>

                <!-- Progress Bar -->
                <div class="mt-4">
                  <div class="flex items-center justify-between text-xs mb-1.5">
                    <span class="text-slate-300 font-semibold">Saved: ${store.formatCurrency(goal.currentAmount)}</span>
                    <span class="text-slate-400">Target: ${store.formatCurrency(goal.targetAmount)}</span>
                  </div>
                  <div class="w-full h-3 bg-navy-950 rounded-full overflow-hidden border border-navy-800 p-0.5">
                    <div class="h-full bg-gradient-to-r from-amber-400 to-amber-500 rounded-full progress-fill" style="width: ${pct}%"></div>
                  </div>
                </div>
              </div>

              <!-- Goal Footer Controls -->
              <div class="flex items-center justify-between pt-3 border-t border-navy-800/80">
                <span class="text-xs text-slate-400">
                  Remaining: <strong class="text-slate-200 font-bold">${store.formatCurrency(remaining)}</strong>
                </span>
                <button onclick="window.showDepositModal('${goal.id}', '${goal.name}')" class="px-3.5 py-1.5 bg-amber-400 hover:bg-amber-300 text-navy-950 font-bold text-xs rounded-xl shadow transition-all flex items-center gap-1.5">
                  <i data-lucide="plus" class="w-3.5 h-3.5"></i>
                  <span>Add Funds</span>
                </button>
              </div>
            </div>
          `;
        }).join('')}
      </div>

    </div>
  `;

  if (window.lucide) window.lucide.createIcons();

  const addGoalBtn = document.getElementById('add-goal-btn');
  if (addGoalBtn) {
    addGoalBtn.addEventListener('click', window.showAddGoalModal);
  }
};

// Modal for Adding a New Goal
window.showAddGoalModal = function() {
  const modalContainer = document.getElementById('modal-container');
  modalContainer.innerHTML = `
    <div class="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 modal-backdrop">
      <div class="w-full max-w-md bg-navy-900 border border-navy-700 rounded-3xl p-6 shadow-2xl relative">
        <button id="close-goal-modal" class="absolute right-5 top-5 text-slate-400 hover:text-white">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>

        <div class="flex items-center gap-3 mb-6">
          <div class="w-10 h-10 rounded-xl bg-amber-400/10 text-amber-400 border border-amber-400/30 flex items-center justify-center">
            <i data-lucide="piggy-bank" class="w-5 h-5"></i>
          </div>
          <div>
            <h3 class="text-lg font-bold text-white">Create Savings Goal</h3>
            <p class="text-xs text-slate-400">Set a financial target in ₹</p>
          </div>
        </div>

        <form id="add-goal-form" class="space-y-4">
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Goal Name</label>
            <input type="text" id="goal-name" required placeholder="e.g. Dream House, Higher Education" class="w-full px-3.5 py-2 bg-navy-950 border border-navy-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400">
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-300 mb-1">Target Amount (₹)</label>
              <input type="number" id="goal-target" required min="1000" placeholder="e.g. 500000" class="w-full px-3.5 py-2 bg-navy-950 border border-navy-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400">
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-300 mb-1">Initial Saved (₹)</label>
              <input type="number" id="goal-initial" value="0" min="0" placeholder="e.g. 10000" class="w-full px-3.5 py-2 bg-navy-950 border border-navy-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400">
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-300 mb-1">Target Date</label>
              <input type="date" id="goal-date" required class="w-full px-3.5 py-2 bg-navy-950 border border-navy-800 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400">
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-300 mb-1">Icon</label>
              <select id="goal-icon" class="w-full px-3.5 py-2 bg-navy-950 border border-navy-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-amber-400">
                <option value="shield-alert">Shield / Emergency</option>
                <option value="car">Vehicle / Car</option>
                <option value="plane">Travel / Flight</option>
                <option value="home">Home / Property</option>
                <option value="graduation-cap">Education</option>
              </select>
            </div>
          </div>

          <button type="submit" class="w-full py-3 bg-amber-400 hover:bg-amber-300 text-navy-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-400/20 transition-all mt-2">
            Create Goal
          </button>
        </form>
      </div>
    </div>
  `;

  if (window.lucide) window.lucide.createIcons();

  document.getElementById('close-goal-modal').addEventListener('click', () => {
    modalContainer.innerHTML = '';
  });

  document.getElementById('add-goal-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('goal-name').value;
    const target = document.getElementById('goal-target').value;
    const initial = document.getElementById('goal-initial').value;
    const date = document.getElementById('goal-date').value;
    const icon = document.getElementById('goal-icon').value;

    window.store.addSavingsGoal({
      name: name,
      targetAmount: target,
      currentAmount: initial,
      targetDate: date,
      icon: icon
    });

    modalContainer.innerHTML = '';
    if (window.renderActivePage) window.renderActivePage();
  });
};

// Modal for Adding Funds to a Goal
window.showDepositModal = function(goalId, goalName) {
  const modalContainer = document.getElementById('modal-container');
  modalContainer.innerHTML = `
    <div class="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 modal-backdrop">
      <div class="w-full max-w-sm bg-navy-900 border border-navy-700 rounded-3xl p-6 shadow-2xl relative">
        <button id="close-deposit-modal" class="absolute right-5 top-5 text-slate-400 hover:text-white">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>

        <div class="flex items-center gap-3 mb-6">
          <div class="w-10 h-10 rounded-xl bg-amber-400/10 text-amber-400 border border-amber-400/30 flex items-center justify-center">
            <i data-lucide="plus-circle" class="w-5 h-5"></i>
          </div>
          <div>
            <h3 class="text-lg font-bold text-white">Add Funds</h3>
            <p class="text-xs text-slate-400">Deposit into ${goalName}</p>
          </div>
        </div>

        <form id="deposit-form" class="space-y-4">
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Deposit Amount (₹)</label>
            <input type="number" id="deposit-amount" required min="100" step="500" value="5000" placeholder="e.g. 5000" class="w-full px-3.5 py-2 bg-navy-950 border border-navy-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400">
          </div>

          <button type="submit" class="w-full py-3 bg-amber-400 hover:bg-amber-300 text-navy-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-400/20 transition-all">
            Confirm Deposit
          </button>
        </form>
      </div>
    </div>
  `;

  if (window.lucide) window.lucide.createIcons();

  document.getElementById('close-deposit-modal').addEventListener('click', () => {
    modalContainer.innerHTML = '';
  });

  document.getElementById('deposit-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const amount = document.getElementById('deposit-amount').value;
    window.store.depositToGoal(goalId, amount);
    modalContainer.innerHTML = '';
    if (window.renderActivePage) window.renderActivePage();
  });
};
