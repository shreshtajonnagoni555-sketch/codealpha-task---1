const utils = {
  // Toast Notification
  showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type} animate-slide-up`;
    toast.innerText = message;
    
    // Simple toast styling inserted dynamically
    Object.assign(toast.style, {
      position: 'fixed',
      bottom: '20px',
      right: '20px',
      padding: '12px 24px',
      background: type === 'success' ? 'var(--success)' : 'var(--danger)',
      color: 'white',
      borderRadius: '8px',
      boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
      zIndex: '9999',
      fontWeight: '500'
    });

    document.body.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  },

  // Show/Hide Loader
  showLoader(elementId) {
    const el = document.getElementById(elementId);
    if(el) {
      el.innerHTML = '<div class="loader" style="margin: 20px auto; width: 40px; height: 40px; border: 4px solid #f3f3f3; border-top: 4px solid var(--primary-color); border-radius: 50%; animation: spin 1s linear infinite;"></div>';
    }
  },

  // Dark Mode Toggle
  initTheme() {
    const themeToggle = document.getElementById('theme-toggle');
    if (!themeToggle) return;
    
    const currentTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', currentTheme);
    
    themeToggle.addEventListener('click', () => {
      let theme = document.documentElement.getAttribute('data-theme');
      let newTheme = theme === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', newTheme);
      localStorage.setItem('theme', newTheme);
    });
  },

  // Format Currency
  formatCurrency(value) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
  },

  // Auth Checks
  isLoggedIn() {
    return !!localStorage.getItem('token');
  },
  
  getUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'login.html';
  },

  updateNavbar() {
    const authLinks = document.getElementById('auth-links');
    if(!authLinks) return;
    
    if (this.isLoggedIn()) {
      const user = this.getUser();
      authLinks.innerHTML = `
        <a href="profile.html"><i class="fas fa-user"></i> ${user.name}</a>
        <a href="#" id="logout-btn"><i class="fas fa-sign-out-alt"></i> Logout</a>
      `;
      document.getElementById('logout-btn').addEventListener('click', (e) => {
        e.preventDefault();
        this.logout();
      });
    } else {
      authLinks.innerHTML = `
        <a href="login.html"><i class="fas fa-sign-in-alt"></i> Login</a>
        <a href="register.html" class="btn btn-primary" style="color:white;">Register</a>
      `;
    }
  }
};

window.utils = utils;

// Initialize common features on DOM Load
document.addEventListener('DOMContentLoaded', () => {
  utils.initTheme();
  utils.updateNavbar();
});
