/**
 * FINZO - User Profile & Settings Controller
 * Profile details, currency preferences, notifications, security, and zero state reset
 */

window.renderProfile = function(container) {
  const store = window.store;
  const user = store.data.user;

  container.innerHTML = `
    <div class="animate-fade-in space-y-6">
      
      <!-- Page Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 class="text-2xl font-extrabold text-white tracking-tight">User Profile & Settings</h2>
          <p class="text-xs text-slate-400 mt-1">Manage personal info, security, currency, and notifications</p>
        </div>
      </div>

      <!-- Profile & Settings Cards Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <!-- User Avatar & Profile Form -->
        <div class="glass-card p-6 lg:col-span-2 space-y-6">
          <div class="flex items-center gap-4 pb-6 border-b border-navy-800">
            <div class="w-16 h-16 rounded-full bg-gradient-to-tr from-teal-400 to-teal-600 text-navy-950 font-extrabold text-xl flex items-center justify-center shadow-xl border-2 border-teal-400/50">
              ${user.avatar}
            </div>
            <div>
              <h3 class="text-lg font-bold text-white">${user.name}</h3>
              <p class="text-xs text-slate-400">${user.email}</p>
              <span class="inline-block bg-teal-400/10 text-teal-300 border border-teal-400/20 text-[10px] font-bold px-2.5 py-0.5 rounded-full mt-1.5">
                FINZO Wealth Member
              </span>
            </div>
          </div>

          <form id="profile-form" class="space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-semibold text-slate-300 mb-1">Full Name</label>
                <input type="text" id="prof-name" value="${user.name}" class="w-full px-3.5 py-2 bg-navy-950 border border-navy-800 rounded-xl text-xs text-white focus:outline-none focus:border-white">
              </div>

              <div>
                <label class="block text-xs font-semibold text-slate-300 mb-1">Email Address</label>
                <input type="email" id="prof-email" value="${user.email}" class="w-full px-3.5 py-2 bg-navy-950 border border-navy-800 rounded-xl text-xs text-white focus:outline-none focus:border-white">
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-semibold text-slate-300 mb-1">Base Currency</label>
                <select id="prof-currency" class="w-full px-3.5 py-2 bg-navy-950 border border-navy-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-white">
                  <option value="₹" selected>Indian Rupee (₹ INR)</option>
                  <option value="$">US Dollar ($ USD)</option>
                  <option value="€">Euro (€ EUR)</option>
                </select>
              </div>

              <div>
                <label class="block text-xs font-semibold text-slate-300 mb-1">Status Badge</label>
                <input type="text" id="prof-status" value="${user.status}" class="w-full px-3.5 py-2 bg-navy-950 border border-navy-800 rounded-xl text-xs text-white focus:outline-none focus:border-white">
              </div>
            </div>

            <button type="submit" class="px-5 py-2.5 bg-white hover:bg-zinc-200 text-black font-extrabold text-xs rounded-xl shadow-lg shadow-white/10 transition-all">
              Save Profile Changes
            </button>
          </form>
        </div>

        <!-- Security & Notification Controls -->
        <div class="space-y-6">
          
          <!-- Notifications Card -->
          <div class="glass-card p-5 space-y-4">
            <h4 class="text-xs font-bold text-white uppercase tracking-wider">Notifications</h4>
            
            <label class="flex items-center justify-between text-xs cursor-pointer">
              <span class="text-slate-300">Bill Due Alerts</span>
              <input type="checkbox" checked class="rounded border-navy-800 bg-navy-950 text-amber-400 focus:ring-amber-400/20">
            </label>

            <label class="flex items-center justify-between text-xs cursor-pointer">
              <span class="text-slate-300">Budget Warning Alerts</span>
              <input type="checkbox" checked class="rounded border-navy-800 bg-navy-950 text-amber-400 focus:ring-amber-400/20">
            </label>

            <label class="flex items-center justify-between text-xs cursor-pointer">
              <span class="text-slate-300">Monthly Wealth Summary</span>
              <input type="checkbox" checked class="rounded border-navy-800 bg-navy-950 text-amber-400 focus:ring-amber-400/20">
            </label>
          </div>

          <!-- Security Card -->
          <div class="glass-card p-5 space-y-4">
            <h4 class="text-xs font-bold text-white uppercase tracking-wider">Security & Data</h4>
            
            <button onclick="alert('Password reset link sent to registered email address.')" class="w-full py-2 px-3 bg-navy-950 hover:bg-navy-800 text-slate-200 border border-navy-800 text-xs font-semibold rounded-xl text-left flex items-center justify-between">
              <span>Change Account Password</span>
              <i data-lucide="key" class="w-4 h-4 text-amber-400"></i>
            </button>

            <button id="reset-data-btn" class="w-full py-2.5 px-3 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-bold rounded-xl text-left flex items-center justify-between transition-all">
              <span>Reset All Data to Zero (0)</span>
              <i data-lucide="rotate-ccw" class="w-4 h-4 text-rose-400"></i>
            </button>
          </div>

        </div>

      </div>

    </div>
  `;

  if (window.lucide) window.lucide.createIcons();

  document.getElementById('profile-form').addEventListener('submit', (e) => {
    e.preventDefault();
    user.name = document.getElementById('prof-name').value;
    user.email = document.getElementById('prof-email').value;
    user.status = document.getElementById('prof-status').value;
    user.avatar = user.name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
    
    store.saveData();
    alert('Profile updated successfully!');
    if (window.renderActivePage) window.renderActivePage();
  });

  document.getElementById('reset-data-btn').addEventListener('click', () => {
    if (confirm('Reset all balance, transactions, budgets, and goals to Zero (0)?')) {
      store.resetToZero();
      alert('Data reset to 0!');
      if (window.renderActivePage) window.renderActivePage();
    }
  });
};
