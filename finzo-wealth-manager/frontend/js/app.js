/**
 * FINZO - Application Orchestrator
 * Page routing, global theme toggling, sidebar collapse, event bindings, and store subscriptions
 */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Auth
  if (window.initAuth) {
    window.initAuth();
  }

  // Global Theme Setup
  const theme = window.store.data.user.theme || 'dark';
  applyTheme(theme);

  // Sidebar Toggles
  const sidebar = document.getElementById('sidebar');
  const toggleSidebarBtn = document.getElementById('toggle-sidebar');
  const closeSidebarMobileBtn = document.getElementById('close-sidebar-mobile');

  if (toggleSidebarBtn) {
    toggleSidebarBtn.addEventListener('click', () => {
      sidebar.classList.toggle('-translate-x-full');
    });
  }

  if (closeSidebarMobileBtn) {
    closeSidebarMobileBtn.addEventListener('click', () => {
      sidebar.classList.add('-translate-x-full');
    });
  }

  // Theme Toggles
  const themeToggleSidebar = document.getElementById('theme-toggle-sidebar');
  const themeToggleTop = document.getElementById('theme-toggle-top');

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    window.store.data.user.theme = next;
    window.store.saveData();
  }

  if (themeToggleSidebar) themeToggleSidebar.addEventListener('click', toggleTheme);
  if (themeToggleTop) themeToggleTop.addEventListener('click', toggleTheme);

  // Notifications Popover Toggle
  const notifBtn = document.getElementById('notifications-btn');
  const notifMenu = document.getElementById('notifications-menu');
  if (notifBtn && notifMenu) {
    notifBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      notifMenu.classList.toggle('hidden');
    });
    document.addEventListener('click', () => {
      notifMenu.classList.add('hidden');
    });
  }

  // Support Modal Toggle
  const openSupportBtn = document.getElementById('open-support-btn');
  const supportModal = document.getElementById('support-modal');
  const closeSupportModal = document.getElementById('close-support-modal');

  if (openSupportBtn && supportModal) {
    openSupportBtn.addEventListener('click', () => {
      supportModal.classList.remove('hidden');
    });
  }
  if (closeSupportModal && supportModal) {
    closeSupportModal.addEventListener('click', () => {
      supportModal.classList.add('hidden');
    });
  }

  // Navigation Routing
  window.addEventListener('hashchange', renderActivePage);
  renderActivePage();

  // Store Change Listener for Live Reactivity across UI
  window.store.subscribe(() => {
    updateTopUserHeader();
    const activeNav = document.querySelector('.nav-item.active');
    if (activeNav) {
      const page = activeNav.getAttribute('data-page');
      renderPageContent(page);
    }
  });
});

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const badge = document.getElementById('theme-badge');
  if (badge) badge.innerText = theme === 'dark' ? 'Dark' : 'Light';
}

function updateTopUserHeader() {
  const user = window.store.data.user;
  const topName = document.getElementById('top-user-name');
  const topAvatar = document.getElementById('top-user-avatar');
  if (topName) topName.innerText = user.name;
  if (topAvatar) topAvatar.innerText = user.avatar;
}

window.renderActivePage = function() {
  const hash = window.location.hash.replace('#', '') || 'dashboard';
  
  // Highlight active nav item
  document.querySelectorAll('.nav-item').forEach(item => {
    if (item.getAttribute('data-page') === hash) {
      item.classList.add('active');
    } else {
      item.classList.remove('active');
    }
  });

  updateTopUserHeader();
  renderPageContent(hash);

  // Close mobile sidebar if open
  const sidebar = document.getElementById('sidebar');
  if (sidebar && window.innerWidth < 1024) {
    sidebar.classList.add('-translate-x-full');
  }
};

function renderPageContent(page) {
  const mainContent = document.getElementById('main-content');
  if (!mainContent) return;

  switch (page) {
    case 'dashboard':
      if (window.renderDashboard) window.renderDashboard(mainContent);
      break;
    case 'transactions':
      if (window.renderTransactions) window.renderTransactions(mainContent);
      break;
    case 'budget':
      if (window.renderBudget) window.renderBudget(mainContent);
      break;
    case 'savings':
      if (window.renderSavings) window.renderSavings(mainContent);
      break;
    case 'investments':
      if (window.renderInvestments) window.renderInvestments(mainContent);
      break;
    case 'bills':
      if (window.renderBills) window.renderBills(mainContent);
      break;
    case 'reports':
      if (window.renderReports) window.renderReports(mainContent);
      break;
    case 'calculator':
      if (window.renderCalculator) window.renderCalculator(mainContent);
      break;
    case 'profile':
      if (window.renderProfile) window.renderProfile(mainContent);
      break;
    default:
      if (window.renderDashboard) window.renderDashboard(mainContent);
      break;
  }
}
