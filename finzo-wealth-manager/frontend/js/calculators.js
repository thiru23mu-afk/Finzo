/**
 * FINZO - Financial Calculators Suite
 * SIP Calculator, EMI Calculator, Loan Eligibility, Compound Interest, and Savings Goal Calculators
 */

let calcTab = 'sip';

window.renderCalculator = function(container) {
  container.innerHTML = `
    <div class="animate-fade-in space-y-6">
      
      <!-- Page Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 class="text-2xl font-extrabold text-white tracking-tight">Financial Calculators</h2>
          <p class="text-xs text-slate-400 mt-1">Plan investments, loan EMIs, interest growth, and savings targets</p>
        </div>
      </div>

      <!-- Tab Selection Header -->
      <div class="flex flex-wrap items-center gap-2 bg-navy-900/80 p-1.5 rounded-2xl border border-navy-800 backdrop-blur-md">
        <button data-tab="sip" class="calc-tab-btn flex-1 min-w-[120px] py-2 px-3 text-xs font-bold rounded-xl transition-all ${calcTab === 'sip' ? 'bg-amber-400 text-navy-950 shadow' : 'text-slate-400 hover:text-white'}">
          SIP Calculator
        </button>
        <button data-tab="emi" class="calc-tab-btn flex-1 min-w-[120px] py-2 px-3 text-xs font-bold rounded-xl transition-all ${calcTab === 'emi' ? 'bg-amber-400 text-navy-950 shadow' : 'text-slate-400 hover:text-white'}">
          EMI Calculator
        </button>
        <button data-tab="loan" class="calc-tab-btn flex-1 min-w-[120px] py-2 px-3 text-xs font-bold rounded-xl transition-all ${calcTab === 'loan' ? 'bg-amber-400 text-navy-950 shadow' : 'text-slate-400 hover:text-white'}">
          Loan Calculator
        </button>
        <button data-tab="ci" class="calc-tab-btn flex-1 min-w-[120px] py-2 px-3 text-xs font-bold rounded-xl transition-all ${calcTab === 'ci' ? 'bg-amber-400 text-navy-950 shadow' : 'text-slate-400 hover:text-white'}">
          Compound Interest
        </button>
        <button data-tab="goal" class="calc-tab-btn flex-1 min-w-[120px] py-2 px-3 text-xs font-bold rounded-xl transition-all ${calcTab === 'goal' ? 'bg-amber-400 text-navy-950 shadow' : 'text-slate-400 hover:text-white'}">
          Savings Calculator
        </button>
      </div>

      <!-- Calculator Active Content -->
      <div id="calc-content-area"></div>

    </div>
  `;

  if (window.lucide) window.lucide.createIcons();

  document.querySelectorAll('.calc-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      calcTab = btn.getAttribute('data-tab');
      window.renderCalculator(container);
    });
  });

  const contentArea = document.getElementById('calc-content-area');
  if (calcTab === 'sip') renderSIPCalc(contentArea);
  else if (calcTab === 'emi') renderEMICalc(contentArea);
  else if (calcTab === 'loan') renderLoanCalc(contentArea);
  else if (calcTab === 'ci') renderCompoundCalc(contentArea);
  else if (calcTab === 'goal') renderSavingsGoalCalc(contentArea);
};

// 1. SIP CALCULATOR
function renderSIPCalc(container) {
  container.innerHTML = `
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      
      <!-- Input Controls -->
      <div class="glass-card p-6 space-y-6">
        <h3 class="text-base font-bold text-white flex items-center gap-2">
          <i data-lucide="trending-up" class="w-4 h-4 text-amber-400"></i>
          <span>SIP Growth Parameters</span>
        </h3>

        <!-- Monthly Investment Slider -->
        <div class="space-y-2">
          <div class="flex justify-between text-xs">
            <span class="text-slate-300 font-semibold">Monthly SIP Amount (₹)</span>
            <span id="sip-amount-val" class="font-extrabold text-amber-400 text-sm">₹10,000</span>
          </div>
          <input type="range" id="sip-amount-range" min="500" max="100000" step="500" value="10000" class="w-full accent-amber-400 bg-navy-950">
        </div>

        <!-- Expected Return Rate Slider -->
        <div class="space-y-2">
          <div class="flex justify-between text-xs">
            <span class="text-slate-300 font-semibold">Expected Annual Return Rate (%)</span>
            <span id="sip-rate-val" class="font-extrabold text-amber-400 text-sm">12%</span>
          </div>
          <input type="range" id="sip-rate-range" min="1" max="30" step="0.5" value="12" class="w-full accent-amber-400 bg-navy-950">
        </div>

        <!-- Time Period Slider -->
        <div class="space-y-2">
          <div class="flex justify-between text-xs">
            <span class="text-slate-300 font-semibold">Time Period (Years)</span>
            <span id="sip-years-val" class="font-extrabold text-amber-400 text-sm">10 Yr</span>
          </div>
          <input type="range" id="sip-years-range" min="1" max="40" step="1" value="10" class="w-full accent-amber-400 bg-navy-950">
        </div>
      </div>

      <!-- Output Results & Chart -->
      <div class="glass-card p-6 flex flex-col justify-between space-y-6">
        <div>
          <h3 class="text-base font-bold text-white mb-4">SIP Valuation Output</h3>
          
          <div class="grid grid-cols-3 gap-3 text-xs">
            <div class="p-3 bg-navy-950 rounded-xl border border-navy-800">
              <span class="text-slate-400 block text-[10px]">Invested Amount</span>
              <strong id="sip-invested-res" class="text-slate-200 text-sm font-bold">₹12,00,000</strong>
            </div>

            <div class="p-3 bg-navy-950 rounded-xl border border-navy-800">
              <span class="text-slate-400 block text-[10px]">Est. Returns</span>
              <strong id="sip-returns-res" class="text-emerald-400 text-sm font-bold">₹11,23,391</strong>
            </div>

            <div class="p-3 bg-navy-950 border border-amber-400/30 rounded-xl">
              <span class="text-slate-400 block text-[10px]">Total Wealth</span>
              <strong id="sip-total-res" class="text-amber-400 text-sm font-bold">₹23,23,391</strong>
            </div>
          </div>
        </div>

        <div class="h-48 relative w-full flex items-center justify-center">
          <canvas id="sip-chart"></canvas>
        </div>
      </div>

    </div>
  `;

  if (window.lucide) window.lucide.createIcons();
  bindSIPEvents();
}

function bindSIPEvents() {
  const amtRange = document.getElementById('sip-amount-range');
  const rateRange = document.getElementById('sip-rate-range');
  const yrsRange = document.getElementById('sip-years-range');

  let sipChart = null;

  function update() {
    const P = parseFloat(amtRange.value);
    const i = parseFloat(rateRange.value) / 12 / 100;
    const n = parseFloat(yrsRange.value) * 12;

    document.getElementById('sip-amount-val').innerText = window.store.formatCurrency(P);
    document.getElementById('sip-rate-val').innerText = rateRange.value + '%';
    document.getElementById('sip-years-val').innerText = yrsRange.value + ' Yr';

    const invested = P * n;
    const futureValue = P * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
    const returns = futureValue - invested;

    document.getElementById('sip-invested-res').innerText = window.store.formatCurrency(invested);
    document.getElementById('sip-returns-res').innerText = window.store.formatCurrency(returns);
    document.getElementById('sip-total-res').innerText = window.store.formatCurrency(futureValue);

    const ctx = document.getElementById('sip-chart');
    if (!ctx) return;

    if (sipChart) sipChart.destroy();
    sipChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Invested Amount', 'Est. Returns'],
        datasets: [{
          data: [Math.round(invested), Math.round(returns)],
          backgroundColor: ['#3B82F6', '#10B981'],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '70%',
        plugins: { legend: { position: 'bottom', labels: { color: '#94A3B8', font: { size: 10 } } } }
      }
    });
  }

  amtRange.addEventListener('input', update);
  rateRange.addEventListener('input', update);
  yrsRange.addEventListener('input', update);

  update();
}

// 2. EMI CALCULATOR
function renderEMICalc(container) {
  container.innerHTML = `
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      
      <!-- Input Controls -->
      <div class="glass-card p-6 space-y-6">
        <h3 class="text-base font-bold text-white flex items-center gap-2">
          <i data-lucide="calculator" class="w-4 h-4 text-amber-400"></i>
          <span>Loan EMI Parameters</span>
        </h3>

        <!-- Principal Slider -->
        <div class="space-y-2">
          <div class="flex justify-between text-xs">
            <span class="text-slate-300 font-semibold">Loan Principal Amount (₹)</span>
            <span id="emi-principal-val" class="font-extrabold text-amber-400 text-sm">₹25,00,000</span>
          </div>
          <input type="range" id="emi-principal-range" min="100000" max="10000000" step="50000" value="2500000" class="w-full accent-amber-400 bg-navy-950">
        </div>

        <!-- Interest Rate Slider -->
        <div class="space-y-2">
          <div class="flex justify-between text-xs">
            <span class="text-slate-300 font-semibold">Annual Interest Rate (%)</span>
            <span id="emi-rate-val" class="font-extrabold text-amber-400 text-sm">8.5%</span>
          </div>
          <input type="range" id="emi-rate-range" min="5" max="20" step="0.25" value="8.5" class="w-full accent-amber-400 bg-navy-950">
        </div>

        <!-- Loan Tenure Slider -->
        <div class="space-y-2">
          <div class="flex justify-between text-xs">
            <span class="text-slate-300 font-semibold">Loan Tenure (Years)</span>
            <span id="emi-tenure-val" class="font-extrabold text-amber-400 text-sm">20 Yr</span>
          </div>
          <input type="range" id="emi-tenure-range" min="1" max="30" step="1" value="20" class="w-full accent-amber-400 bg-navy-950">
        </div>
      </div>

      <!-- Output Results & Breakdown -->
      <div class="glass-card p-6 flex flex-col justify-between space-y-6">
        <div>
          <h3 class="text-base font-bold text-white mb-4">Monthly Payment Breakdown</h3>
          
          <div class="p-4 bg-navy-950 rounded-2xl border border-amber-400/30 text-center mb-4">
            <span class="text-xs text-slate-400 font-semibold uppercase tracking-wider">Monthly Loan EMI</span>
            <h2 id="emi-monthly-res" class="text-3xl font-extrabold text-amber-400 mt-1">₹21,692 / mo</h2>
          </div>

          <div class="grid grid-cols-2 gap-3 text-xs">
            <div class="p-3 bg-navy-950 rounded-xl border border-navy-800">
              <span class="text-slate-400 block text-[10px]">Total Principal</span>
              <strong id="emi-principal-res" class="text-slate-200 text-sm font-bold">₹25,00,000</strong>
            </div>

            <div class="p-3 bg-navy-950 rounded-xl border border-navy-800">
              <span class="text-slate-400 block text-[10px]">Total Interest Payable</span>
              <strong id="emi-interest-res" class="text-rose-400 text-sm font-bold">₹27,06,128</strong>
            </div>
          </div>
        </div>

        <div class="h-48 relative w-full flex items-center justify-center">
          <canvas id="emi-chart"></canvas>
        </div>
      </div>

    </div>
  `;

  if (window.lucide) window.lucide.createIcons();
  bindEMIEvents();
}

function bindEMIEvents() {
  const pRange = document.getElementById('emi-principal-range');
  const rRange = document.getElementById('emi-rate-range');
  const tRange = document.getElementById('emi-tenure-range');

  let emiChart = null;

  function update() {
    const P = parseFloat(pRange.value);
    const R = parseFloat(rRange.value) / 12 / 100;
    const N = parseFloat(tRange.value) * 12;

    document.getElementById('emi-principal-val').innerText = window.store.formatCurrency(P);
    document.getElementById('emi-rate-val').innerText = rRange.value + '%';
    document.getElementById('emi-tenure-val').innerText = tRange.value + ' Yr';

    const emi = (P * R * Math.pow(1 + R, N)) / (Math.pow(1 + R, N) - 1);
    const totalPayment = emi * N;
    const totalInterest = totalPayment - P;

    document.getElementById('emi-monthly-res').innerText = window.store.formatCurrency(emi) + ' / mo';
    document.getElementById('emi-principal-res').innerText = window.store.formatCurrency(P);
    document.getElementById('emi-interest-res').innerText = window.store.formatCurrency(totalInterest);

    const ctx = document.getElementById('emi-chart');
    if (!ctx) return;

    if (emiChart) emiChart.destroy();
    emiChart = new Chart(ctx, {
      type: 'pie',
      data: {
        labels: ['Principal Amount', 'Interest Amount'],
        datasets: [{
          data: [Math.round(P), Math.round(totalInterest)],
          backgroundColor: ['#3B82F6', '#EF4444'],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom', labels: { color: '#94A3B8', font: { size: 10 } } } }
      }
    });
  }

  pRange.addEventListener('input', update);
  rRange.addEventListener('input', update);
  tRange.addEventListener('input', update);

  update();
}

// 3. LOAN CALCULATOR
function renderLoanCalc(container) {
  container.innerHTML = `
    <div class="glass-card p-6 max-w-xl mx-auto space-y-4">
      <h3 class="text-base font-bold text-white">Loan Affordability & Eligibility</h3>
      <p class="text-xs text-slate-400">Determine how much loan you can comfortably borrow based on monthly income</p>
      
      <div class="space-y-3">
        <div>
          <label class="block text-xs font-semibold text-slate-300 mb-1">Gross Monthly Income (₹)</label>
          <input type="number" id="loan-income-input" value="97000" class="w-full px-3.5 py-2 bg-navy-950 border border-navy-800 rounded-xl text-xs text-white">
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-300 mb-1">Existing Monthly EMIs (₹)</label>
          <input type="number" id="loan-emi-input" value="0" class="w-full px-3.5 py-2 bg-navy-950 border border-navy-800 rounded-xl text-xs text-white">
        </div>
      </div>

      <button id="calc-loan-btn" class="w-full py-3 bg-amber-400 hover:bg-amber-300 text-navy-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-400/20">Calculate Loan Limit</button>
      
      <div id="loan-result-box" class="p-4 bg-navy-950 rounded-xl border border-navy-800 text-center">
        <span class="text-xs text-slate-400">Estimated Max Loan Eligibility</span>
        <h3 class="text-2xl font-extrabold text-emerald-400 mt-1">₹48,50,000</h3>
        <p class="text-[11px] text-slate-400 mt-1">Assumes 50% FOIR at 8.5% interest for 20 years</p>
      </div>
    </div>
  `;

  document.getElementById('calc-loan-btn').addEventListener('click', () => {
    const inc = parseFloat(document.getElementById('loan-income-input').value) || 0;
    const emi = parseFloat(document.getElementById('loan-emi-input').value) || 0;
    const availEmi = (inc * 0.5) - emi;
    const maxLoan = availEmi > 0 ? (availEmi / 21692) * 2500000 : 0;
    document.getElementById('loan-result-box').innerHTML = `
      <span class="text-xs text-slate-400">Estimated Max Loan Eligibility</span>
      <h3 class="text-2xl font-extrabold text-emerald-400 mt-1">${window.store.formatCurrency(maxLoan)}</h3>
      <p class="text-[11px] text-slate-400 mt-1">Max monthly EMI capacity: ${window.store.formatCurrency(availEmi)}</p>
    `;
  });
}

// 4. COMPOUND INTEREST CALCULATOR
function renderCompoundCalc(container) {
  container.innerHTML = `
    <div class="glass-card p-6 max-w-xl mx-auto space-y-4">
      <h3 class="text-base font-bold text-white">Compound Interest Growth</h3>
      <div class="grid grid-cols-2 gap-3 text-xs">
        <div>
          <label class="block text-slate-300 mb-1">Principal Deposit (₹)</label>
          <input type="number" id="ci-p" value="100000" class="w-full px-3 py-2 bg-navy-950 border border-navy-800 rounded-xl text-white">
        </div>
        <div>
          <label class="block text-slate-300 mb-1">Annual Rate (%)</label>
          <input type="number" id="ci-r" value="8" class="w-full px-3 py-2 bg-navy-950 border border-navy-800 rounded-xl text-white">
        </div>
        <div>
          <label class="block text-slate-300 mb-1">Time (Years)</label>
          <input type="number" id="ci-t" value="5" class="w-full px-3 py-2 bg-navy-950 border border-navy-800 rounded-xl text-white">
        </div>
        <div>
          <label class="block text-slate-300 mb-1">Compounding</label>
          <select id="ci-n" class="w-full px-3 py-2 bg-navy-950 border border-navy-800 rounded-xl text-slate-200">
            <option value="1">Yearly</option>
            <option value="4">Quarterly</option>
            <option value="12" selected>Monthly</option>
          </select>
        </div>
      </div>
      <button id="calc-ci-btn" class="w-full py-3 bg-amber-400 hover:bg-amber-300 text-navy-950 font-bold text-xs rounded-xl shadow-lg">Calculate Compound Maturity</button>
      <div id="ci-res" class="p-4 bg-navy-950 rounded-xl border border-navy-800 text-center">
        <span class="text-xs text-slate-400">Total Maturity Value</span>
        <h3 class="text-2xl font-extrabold text-amber-400 mt-1">₹1,48,985</h3>
      </div>
    </div>
  `;

  document.getElementById('calc-ci-btn').addEventListener('click', () => {
    const P = parseFloat(document.getElementById('ci-p').value) || 0;
    const r = parseFloat(document.getElementById('ci-r').value) / 100;
    const t = parseFloat(document.getElementById('ci-t').value) || 0;
    const n = parseFloat(document.getElementById('ci-n').value) || 1;

    const A = P * Math.pow(1 + (r / n), n * t);
    document.getElementById('ci-res').innerHTML = `
      <span class="text-xs text-slate-400">Total Maturity Value</span>
      <h3 class="text-2xl font-extrabold text-amber-400 mt-1">${window.store.formatCurrency(A)}</h3>
      <p class="text-[11px] text-emerald-400 mt-1">Interest Earned: ${window.store.formatCurrency(A - P)}</p>
    `;
  });
}

// 5. SAVINGS GOAL CALCULATOR
function renderSavingsGoalCalc(container) {
  container.innerHTML = `
    <div class="glass-card p-6 max-w-xl mx-auto space-y-4">
      <h3 class="text-base font-bold text-white">Required Monthly Savings Calculator</h3>
      <div class="space-y-3">
        <div>
          <label class="block text-xs font-semibold text-slate-300 mb-1">Target Wealth Goal (₹)</label>
          <input type="number" id="sg-target" value="500000" class="w-full px-3.5 py-2 bg-navy-950 border border-navy-800 rounded-xl text-xs text-white">
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-300 mb-1">Timeframe (Months)</label>
          <input type="number" id="sg-months" value="24" class="w-full px-3.5 py-2 bg-navy-950 border border-navy-800 rounded-xl text-xs text-white">
        </div>
      </div>
      <button id="calc-sg-btn" class="w-full py-3 bg-amber-400 hover:bg-amber-300 text-navy-950 font-bold text-xs rounded-xl shadow-lg">Calculate Monthly Deposit Needed</button>
      <div id="sg-res" class="p-4 bg-navy-950 rounded-xl border border-navy-800 text-center">
        <span class="text-xs text-slate-400">Required Monthly Savings</span>
        <h3 class="text-2xl font-extrabold text-amber-400 mt-1">₹20,833 / mo</h3>
      </div>
    </div>
  `;

  document.getElementById('calc-sg-btn').addEventListener('click', () => {
    const target = parseFloat(document.getElementById('sg-target').value) || 0;
    const months = parseFloat(document.getElementById('sg-months').value) || 1;
    const req = target / months;
    document.getElementById('sg-res').innerHTML = `
      <span class="text-xs text-slate-400">Required Monthly Savings</span>
      <h3 class="text-2xl font-extrabold text-amber-400 mt-1">${window.store.formatCurrency(req)} / mo</h3>
    `;
  });
}
