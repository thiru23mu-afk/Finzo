/**
 * FINZO - Supabase Auth & Express Backend Integration Client
 * Handles: Google OAuth, Email Signup + OTP Verification, Password Login,
 * Persistent Session Restore, RLS API Sync, and Logout without changing UI.
 */

(function () {
  // Config: Set your Supabase project URL and Public Anon Key below (or via window.FINZO_SUPABASE_CONFIG)
  const config = window.FINZO_SUPABASE_CONFIG || {
    url: 'https://your-supabase-project.supabase.co',
    anonKey: 'your-supabase-anon-key',
    backendApiUrl: 'http://localhost:5000/api'
  };

  let supabase = null;
  let pendingOtpEmail = '';

  // Initialize Supabase Client
  function initSupabase() {
    if (window.supabase && window.supabase.createClient) {
      supabase = window.supabase.createClient(config.url, config.anonKey);
      window.supabaseClient = supabase;
      bindAuthEvents();
      subscribeAuthState();
    } else {
      console.warn('Supabase JS SDK not loaded yet. Retrying...');
      setTimeout(initSupabase, 300);
    }
  }

  // Bind Form Actions to Existing HTML Elements without changing UI
  function bindAuthEvents() {
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');
    const googleBtn = document.getElementById('google-login-btn');
    const logoutBtn = document.getElementById('logout-btn');
    const otpForm = document.getElementById('otp-form');
    const closeOtpModal = document.getElementById('close-otp-modal');

    // 1. Google OAuth Login
    if (googleBtn) {
      googleBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        if (!supabase) return;
        try {
          const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
              redirectTo: window.location.origin
            }
          });
          if (error) {
            window.showAuthToast('Google Sign-In failed: ' + error.message, 'error');
          }
        } catch (err) {
          console.error('Google Sign-In Error:', err);
        }
      });
    }

    // 2. Email + Password Repeat Login
    if (loginForm) {
      loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email')?.value.trim();
        const password = document.getElementById('login-password')?.value;

        if (!email || !password || !supabase) return;

        window.showAuthToast('Signing in...', 'info');

        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password
        });

        if (error) {
          window.showAuthToast('Login Failed: ' + error.message, 'error');
        } else {
          window.showAuthToast('Login Successful!', 'success');
        }
      });
    }

    // 3. Email Signup + OTP Verification Trigger
    if (signupForm) {
      signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('signup-name')?.value.trim();
        const email = document.getElementById('signup-email')?.value.trim();
        const password = document.getElementById('signup-password')?.value;
        const confirmPass = document.getElementById('signup-confirm-password')?.value;

        if (!email || !password || !supabase) return;

        if (password !== confirmPass) {
          window.showAuthToast('Passwords do not match.', 'error');
          return;
        }

        window.showAuthToast('Sending 6-digit confirmation code to email...', 'info');

        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: name || email.split('@')[0]
            }
          }
        });

        if (error) {
          window.showAuthToast('Signup Failed: ' + error.message, 'error');
          return;
        }

        pendingOtpEmail = email;

        // Show 6-digit OTP Verification Modal
        const otpModal = document.getElementById('otp-modal');
        const otpEmailLabel = document.getElementById('otp-email-label');
        if (otpEmailLabel) otpEmailLabel.innerText = email;
        if (otpModal) otpModal.classList.remove('hidden');

        window.showAuthToast('Confirmation code sent! Please check your inbox.', 'success');
      });
    }

    // 4. Submit 6-digit OTP Verification Code
    if (otpForm) {
      otpForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const token = document.getElementById('otp-input')?.value.trim();
        if (!pendingOtpEmail || !token || !supabase) {
          window.showAuthToast('Please enter the 6-digit code.', 'error');
          return;
        }

        window.showAuthToast('Verifying code...', 'info');

        const { data, error } = await supabase.auth.verifyOtp({
          email: pendingOtpEmail,
          token: token,
          type: 'signup'
        });

        if (error) {
          window.showAuthToast('Invalid Code: ' + error.message, 'error');
        } else {
          document.getElementById('otp-modal')?.classList.add('hidden');
          window.showAuthToast('Account Verified & Signed In Successfully!', 'success');
        }
      });
    }

    if (closeOtpModal) {
      closeOtpModal.addEventListener('click', () => {
        document.getElementById('otp-modal')?.classList.add('hidden');
      });
    }

    // 5. Logout Handler
    if (logoutBtn) {
      logoutBtn.addEventListener('click', async () => {
        if (!supabase) return;
        await supabase.auth.signOut();
        window.showAuthToast('Signed out successfully.', 'info');
      });
    }
  }

  // 6. Persistent Session Restore & State Sync
  function subscribeAuthState() {
    if (!supabase) return;

    supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('Supabase Auth State Event:', event);

      const authScreen = document.getElementById('auth-screen');
      const mainLayout = document.getElementById('main-layout');

      if (session && session.user) {
        const token = session.access_token;
        const user = session.user;

        // Hide Auth Screen & Show Main Layout
        if (authScreen) authScreen.classList.add('hidden');
        if (mainLayout) mainLayout.classList.remove('hidden');

        // Fetch User Profile & Saved State from Express Backend API
        try {
          const response = await fetch(`${config.backendApiUrl}/user/profile`, {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });

          if (response.ok) {
            const profileData = await response.json();
            
            // Sync with Store
            if (window.store) {
              window.store.loadUserData(
                user.id,
                user.email,
                profileData.name || user.user_metadata?.full_name || user.email.split('@')[0]
              );

              if (profileData.financial_data && Object.keys(profileData.financial_data).length > 0) {
                window.store.data = { ...window.store.data, ...profileData.financial_data };
                window.store.recalculate();
                window.store.notify();
              }
            }
          }
        } catch (err) {
          console.warn('Backend API Sync Warning (Express server offline or setting up):', err);
          if (window.store) {
            window.store.loadUserData(
              user.id,
              user.email,
              user.user_metadata?.full_name || user.email.split('@')[0]
            );
          }
        }

        if (window.renderActivePage) {
          window.renderActivePage();
        }
      } else {
        // Logged Out
        if (authScreen) authScreen.classList.remove('hidden');
        if (mainLayout) mainLayout.classList.add('hidden');
      }
    });
  }

  // Document Ready Auto-Start
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSupabase);
  } else {
    initSupabase();
  }
})();
