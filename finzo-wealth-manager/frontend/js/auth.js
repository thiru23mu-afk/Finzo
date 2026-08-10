/**
 * FINZO - Full Security Auth Controller
 * Real Multi-User Account Database with WebCrypto SHA-256 Hashing, Input Validation,
 * Session Persistence, Forgot Password Recovery & Toast System
 */

(function() {
  const USERS_DB_KEY = 'FINZO_AUTH_USERS_V1';
  const CURRENT_USER_KEY = 'FINZO_CURRENT_USER_ID';
  const LOGGED_IN_KEY = 'FINZO_LOGGED_IN';

  // --- WebCrypto Password Hashing ---
  async function hashPassword(password, salt) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password + '::' + salt);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  function generateSalt() {
    const array = new Uint8Array(16);
    crypto.getRandomValues(array);
    return Array.from(array, b => b.toString(16).padStart(2, '0')).join('');
  }

  function getUsersDB() {
    try {
      const stored = localStorage.getItem(USERS_DB_KEY);
      return stored ? JSON.parse(stored) : {};
    } catch (e) {
      console.error('Error reading users DB:', e);
      return {};
    }
  }

  function saveUsersDB(db) {
    try {
      localStorage.setItem(USERS_DB_KEY, JSON.stringify(db));
    } catch (e) {
      console.error('Error saving users DB:', e);
    }
  }

  // --- Toast Notification Helper ---
  window.showAuthToast = function(message, type = 'info') {
    let toastContainer = document.getElementById('auth-toast-container');
    if (!toastContainer) {
      toastContainer = document.createElement('div');
      toastContainer.id = 'auth-toast-container';
      toastContainer.className = 'fixed top-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full px-4 pointer-events-none';
      document.body.appendChild(toastContainer);
    }

    const toast = document.createElement('div');
    const isError = type === 'error';
    const isSuccess = type === 'success';

    const bgClass = isError ? 'bg-zinc-900 border-red-500/50 text-red-200' :
                    isSuccess ? 'bg-zinc-900 border-emerald-500/50 text-emerald-200' :
                    'bg-zinc-900 border-zinc-700 text-zinc-200';
    const icon = isError ? 'alert-circle' : isSuccess ? 'check-circle-2' : 'info';

    toast.className = `pointer-events-auto p-4 rounded-xl border shadow-2xl backdrop-blur-md flex items-start gap-3 transform transition-all duration-300 translate-y-[-10px] opacity-0 ${bgClass}`;
    toast.innerHTML = `
      <i data-lucide="${icon}" class="w-5 h-5 flex-shrink-0 mt-0.5"></i>
      <div class="flex-1 text-xs font-semibold leading-relaxed">${message}</div>
      <button class="toast-close text-zinc-400 hover:text-white"><i data-lucide="x" class="w-4 h-4"></i></button>
    `;

    toastContainer.appendChild(toast);
    if (window.lucide) window.lucide.createIcons();

    setTimeout(() => {
      toast.classList.remove('translate-y-[-10px]', 'opacity-0');
    }, 10);

    const closeBtn = toast.querySelector('.toast-close');
    closeBtn.addEventListener('click', () => {
      toast.classList.add('opacity-0', 'translate-y-[-10px]');
      setTimeout(() => toast.remove(), 300);
    });

    setTimeout(() => {
      if (toast.parentNode) {
        toast.classList.add('opacity-0', 'translate-y-[-10px]');
        setTimeout(() => toast.remove(), 300);
      }
    }, 4500);
  };

  // --- Auth Controller Initialization ---
  window.initAuth = function() {
    const authScreen = document.getElementById('auth-screen');
    const mainLayout = document.getElementById('main-layout');
    const loginFormContainer = document.getElementById('login-form-container');
    const signupFormContainer = document.getElementById('signup-form-container');
    const showSignupBtn = document.getElementById('show-signup-btn');
    const showLoginBtn = document.getElementById('show-login-btn');
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');
    const fillDemoBtn = document.getElementById('fill-demo-btn');
    const toggleLoginPass = document.getElementById('toggle-login-pass');
    const toggleSignupPass = document.getElementById('toggle-signup-pass');
    const loginPassword = document.getElementById('login-password');
    const signupPassword = document.getElementById('signup-password');
    const logoutBtn = document.getElementById('logout-btn');

    // Forgot password elements
    const forgotPasswordLink = document.getElementById('forgot-password-link');
    const forgotModal = document.getElementById('forgot-modal');
    const closeForgotModal = document.getElementById('close-forgot-modal');
    const forgotForm = document.getElementById('forgot-form');

    // Check login state
    const isLoggedIn = localStorage.getItem(LOGGED_IN_KEY) === 'true';
    const currentUserId = localStorage.getItem(CURRENT_USER_KEY);

    if (isLoggedIn && currentUserId) {
      const usersDB = getUsersDB();
      const user = usersDB[currentUserId];
      if (user) {
        if (window.store && window.store.loadUserData) {
          window.store.loadUserData(user.id, user.email, user.name);
        }
        showDashboardLayout();
      } else {
        showAuthScreen();
      }
    } else {
      showAuthScreen();
    }

    function showAuthScreen() {
      authScreen.classList.remove('hidden');
      mainLayout.classList.add('hidden');
    }

    function showDashboardLayout() {
      authScreen.classList.add('hidden');
      mainLayout.classList.remove('hidden');
      if (window.renderActivePage) {
        window.renderActivePage();
      }
    }

    // Toggle Forms
    const createAccountBtn = document.getElementById('create-account-btn');

    function switchToSignup(e) {
      if (e) e.preventDefault();
      loginFormContainer.classList.add('hidden');
      signupFormContainer.classList.remove('hidden');
    }

    if (showSignupBtn) {
      showSignupBtn.addEventListener('click', switchToSignup);
    }

    if (createAccountBtn) {
      createAccountBtn.addEventListener('click', switchToSignup);
    }

    if (showLoginBtn) {
      showLoginBtn.addEventListener('click', (e) => {
        e.preventDefault();
        signupFormContainer.classList.add('hidden');
        loginFormContainer.classList.remove('hidden');
      });
    }

    // Password Visibility Toggles
    if (toggleLoginPass && loginPassword) {
      toggleLoginPass.addEventListener('click', () => {
        const type = loginPassword.getAttribute('type') === 'password' ? 'text' : 'password';
        loginPassword.setAttribute('type', type);
      });
    }

    if (toggleSignupPass && signupPassword) {
      toggleSignupPass.addEventListener('click', () => {
        const type = signupPassword.getAttribute('type') === 'password' ? 'text' : 'password';
        signupPassword.setAttribute('type', type);
      });
    }

    // Password Strength Check
    if (signupPassword) {
      signupPassword.addEventListener('input', (e) => {
        const val = e.target.value;
        const meter = document.getElementById('signup-pass-meter');
        const text = document.getElementById('signup-pass-text');
        if (!meter || !text) return;

        if (!val) {
          meter.style.width = '0%';
          text.innerText = '';
          return;
        }

        let score = 0;
        if (val.length >= 6) score++;
        if (val.length >= 10) score++;
        if (/[A-Z]/.test(val)) score++;
        if (/[0-9]/.test(val)) score++;
        if (/[^A-Za-z0-9]/.test(val)) score++;

        if (score <= 2) {
          meter.className = 'h-1 transition-all rounded-full bg-red-500 w-1/3';
          text.innerText = 'Weak Password';
          text.className = 'text-[10px] font-semibold text-red-400 mt-1';
        } else if (score <= 4) {
          meter.className = 'h-1 transition-all rounded-full bg-amber-400 w-2/3';
          text.innerText = 'Moderate Password';
          text.className = 'text-[10px] font-semibold text-amber-400 mt-1';
        } else {
          meter.className = 'h-1 transition-all rounded-full bg-emerald-400 w-full';
          text.innerText = 'Strong Password';
          text.className = 'text-[10px] font-semibold text-emerald-400 mt-1';
        }
      });
    }

    // --- LOGIN SUBMIT ---
    if (loginForm) {
      loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value.trim().toLowerCase();
        const password = document.getElementById('login-password').value;

        if (!email || !password) {
          window.showAuthToast('Please fill in all required fields.', 'error');
          return;
        }

        const db = getUsersDB();
        const existingUserId = Object.keys(db).find(id => db[id].email.toLowerCase() === email);

        if (!existingUserId) {
          window.showAuthToast('No account found with this email address. Please Sign Up.', 'error');
          return;
        }

        const user = db[existingUserId];
        const computedHash = await hashPassword(password, user.salt);

        if (computedHash !== user.passwordHash) {
          window.showAuthToast('Incorrect password. Please try again or use Forgot Password.', 'error');
          return;
        }

        // Login success
        localStorage.setItem(LOGGED_IN_KEY, 'true');
        localStorage.setItem(CURRENT_USER_KEY, user.id);

        if (window.store && window.store.loadUserData) {
          window.store.loadUserData(user.id, user.email, user.name);
        }

        window.showAuthToast(`Welcome back, ${user.name}!`, 'success');
        showDashboardLayout();
      });
    }

    // --- SIGN UP SUBMIT ---
    if (signupForm) {
      signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('signup-name').value.trim();
        const email = document.getElementById('signup-email').value.trim().toLowerCase();
        const password = document.getElementById('signup-password').value;
        const confirmPassword = document.getElementById('signup-confirm-password').value;

        if (!name || !email || !password || !confirmPassword) {
          window.showAuthToast('Please fill in all fields.', 'error');
          return;
        }

        if (password.length < 6) {
          window.showAuthToast('Password must be at least 6 characters long.', 'error');
          return;
        }

        if (password !== confirmPassword) {
          window.showAuthToast('Passwords do not match.', 'error');
          return;
        }

        const db = getUsersDB();
        const existing = Object.values(db).find(u => u.email.toLowerCase() === email);
        if (existing) {
          window.showAuthToast('An account with this email already exists. Please log in.', 'error');
          return;
        }

        const userId = 'usr_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
        const salt = generateSalt();
        const passwordHash = await hashPassword(password, salt);

        db[userId] = {
          id: userId,
          name: name,
          email: email,
          salt: salt,
          passwordHash: passwordHash,
          createdAt: new Date().toISOString()
        };

        saveUsersDB(db);

        localStorage.setItem(LOGGED_IN_KEY, 'true');
        localStorage.setItem(CURRENT_USER_KEY, userId);

        if (window.store && window.store.loadUserData) {
          window.store.loadUserData(userId, email, name);
        }

        window.showAuthToast('Account created successfully! Welcome to FINZO.', 'success');
        showDashboardLayout();
      });
    }

    // --- DEMO SIGN IN HELPER ---
    if (fillDemoBtn) {
      fillDemoBtn.addEventListener('click', async () => {
        const demoEmail = 'asha.sharma@finzo.com';
        const demoPass = 'password123';
        const demoName = 'Asha Sharma';

        const db = getUsersDB();
        let demoUserId = Object.keys(db).find(id => db[id].email.toLowerCase() === demoEmail);

        if (!demoUserId) {
          demoUserId = 'usr_demo_101';
          const salt = generateSalt();
          const hash = await hashPassword(demoPass, salt);
          db[demoUserId] = {
            id: demoUserId,
            name: demoName,
            email: demoEmail,
            salt: salt,
            passwordHash: hash,
            createdAt: new Date().toISOString()
          };
          saveUsersDB(db);
        }

        document.getElementById('login-email').value = demoEmail;
        document.getElementById('login-password').value = demoPass;

        localStorage.setItem(LOGGED_IN_KEY, 'true');
        localStorage.setItem(CURRENT_USER_KEY, demoUserId);

        if (window.store && window.store.loadUserData) {
          window.store.loadUserData(demoUserId, demoEmail, demoName);
        }

        window.showAuthToast('Logged in as Asha Sharma (Demo Account)', 'success');
        showDashboardLayout();
      });
    }

    // --- FORGOT PASSWORD FLOW ---
    if (forgotPasswordLink && forgotModal) {
      forgotPasswordLink.addEventListener('click', (e) => {
        e.preventDefault();
        forgotModal.classList.remove('hidden');
      });
    }

    if (closeForgotModal && forgotModal) {
      closeForgotModal.addEventListener('click', () => {
        forgotModal.classList.add('hidden');
      });
    }

    if (forgotForm) {
      forgotForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('forgot-email').value.trim().toLowerCase();
        const newPass = document.getElementById('forgot-new-password').value;

        if (!email || !newPass) {
          window.showAuthToast('Please enter both email and new password.', 'error');
          return;
        }

        if (newPass.length < 6) {
          window.showAuthToast('New password must be at least 6 characters.', 'error');
          return;
        }

        const db = getUsersDB();
        const userId = Object.keys(db).find(id => db[id].email.toLowerCase() === email);

        if (!userId) {
          window.showAuthToast('No registered account found with this email.', 'error');
          return;
        }

        const salt = generateSalt();
        const newHash = await hashPassword(newPass, salt);
        db[userId].salt = salt;
        db[userId].passwordHash = newHash;
        saveUsersDB(db);

        forgotModal.classList.add('hidden');
        window.showAuthToast('Password reset successfully! Please log in with your new password.', 'success');
      });
    }

    // --- LOGOUT ---
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        localStorage.setItem(LOGGED_IN_KEY, 'false');
        localStorage.removeItem(CURRENT_USER_KEY);
        window.showAuthToast('Logged out successfully.', 'info');
        showAuthScreen();
      });
    }
  };
})();
