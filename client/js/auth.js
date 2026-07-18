document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  const togglePasswordBtns = document.querySelectorAll('.toggle-password');

  // Toggle Password Visibility
  togglePasswordBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const input = e.target.previousElementSibling;
      if (input.type === 'password') {
        input.type = 'text';
        e.target.classList.replace('fa-eye', 'fa-eye-slash');
      } else {
        input.type = 'password';
        e.target.classList.replace('fa-eye-slash', 'fa-eye');
      }
    });
  });

  // Handle Login
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;
      const btn = document.getElementById('login-btn');
      
      btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Logging in...';
      btn.disabled = true;

      try {
        const data = await window.api.post('/auth/login', { email, password });
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data));
        window.utils.showToast('Login successful!');
        
        setTimeout(() => {
          window.location.href = 'index.html';
        }, 1000);
      } catch (error) {
        window.utils.showToast(error.message, 'error');
        btn.innerHTML = 'Login';
        btn.disabled = false;
      }
    });
  }

  // Handle Register
  if (registerForm) {
    const passwordInput = document.getElementById('password');
    const strengthMeter = document.getElementById('strength-meter');
    
    if(passwordInput && strengthMeter) {
      passwordInput.addEventListener('input', (e) => {
        const val = e.target.value;
        let strength = 0;
        if(val.length > 5) strength += 25;
        if(val.match(/[a-z]+/)) strength += 25;
        if(val.match(/[A-Z]+/)) strength += 25;
        if(val.match(/[0-9]+/)) strength += 25;
        
        strengthMeter.style.width = strength + '%';
        if(strength < 50) strengthMeter.style.backgroundColor = 'var(--danger)';
        else if(strength < 100) strengthMeter.style.backgroundColor = 'var(--warning)';
        else strengthMeter.style.backgroundColor = 'var(--success)';
      });
    }

    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const name = document.getElementById('name').value;
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;
      const confirmPassword = document.getElementById('confirm-password').value;
      const btn = document.getElementById('register-btn');

      if (password !== confirmPassword) {
        window.utils.showToast('Passwords do not match', 'error');
        return;
      }
      
      btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Registering...';
      btn.disabled = true;

      try {
        const data = await window.api.post('/auth/register', { name, email, password });
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data));
        window.utils.showToast('Registration successful!');
        
        setTimeout(() => {
          window.location.href = 'index.html';
        }, 1000);
      } catch (error) {
        // If express-validator errors array
        try {
          const errors = JSON.parse(error.message);
          if (Array.isArray(errors.errors)) {
            window.utils.showToast(errors.errors[0].msg, 'error');
          } else {
            window.utils.showToast(error.message, 'error');
          }
        } catch(e) {
           window.utils.showToast(error.message, 'error');
        }
        btn.innerHTML = 'Register';
        btn.disabled = false;
      }
    });
  }
});
