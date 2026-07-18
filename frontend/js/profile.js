document.addEventListener('DOMContentLoaded', () => {
  if (!window.utils.isLoggedIn()) {
    window.location.href = 'login.html';
    return;
  }

  const user = window.utils.getUser();
  if (user && user.isAdmin) {
    const adminLinks = document.querySelectorAll('#admin-link');
    adminLinks.forEach(link => link.style.display = 'flex');
  }

  if (document.getElementById('profile-form')) {
    loadProfile();
  }

  if (document.getElementById('orders-container')) {
    loadOrders();
  }
});

async function loadProfile() {
  try {
    const profile = await window.api.get('/auth/profile');
    
    document.getElementById('name').value = profile.name;
    document.getElementById('email').value = profile.email;
    
    document.getElementById('user-display-name').innerText = profile.name;
    document.getElementById('user-display-email').innerText = profile.email;
    document.getElementById('avatar-initial').innerText = profile.name.charAt(0).toUpperCase();

  } catch (error) {
    window.utils.showToast('Error loading profile', 'error');
  }

  document.getElementById('profile-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('update-btn');
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Updating...';
    btn.disabled = true;

    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    const body = { name, email };
    if (password) body.password = password;

    try {
      const data = await window.api.put('/auth/profile', body);
      localStorage.setItem('user', JSON.stringify(data));
      window.utils.showToast('Profile updated successfully');
      
      document.getElementById('user-display-name').innerText = data.name;
      document.getElementById('user-display-email').innerText = data.email;
      document.getElementById('avatar-initial').innerText = data.name.charAt(0).toUpperCase();
      document.getElementById('password').value = '';

    } catch (error) {
      window.utils.showToast(error.message, 'error');
    }

    btn.innerHTML = 'Update Profile';
    btn.disabled = false;
  });
}

async function loadOrders() {
  const container = document.getElementById('orders-container');
  try {
    const orders = await window.api.get('/orders');
    
    if (orders.length === 0) {
      container.innerHTML = '<p style="color: var(--text-secondary);">You have no orders yet.</p>';
      return;
    }

    const rows = orders.map(order => {
      const date = new Date(order.createdAt).toLocaleDateString();
      const paidStatus = order.isPaid 
        ? `<span class="status-badge status-success">Paid (${new Date(order.paidAt).toLocaleDateString()})</span>`
        : `<span class="status-badge status-pending">Not Paid</span>`;
      
      const deliveredStatus = order.isDelivered 
        ? `<span class="status-badge status-success">Delivered</span>`
        : `<span class="status-badge status-pending">Processing</span>`;

      return `
        <tr>
          <td style="font-family: monospace;">${order._id.substring(0, 10)}...</td>
          <td>${date}</td>
          <td style="font-weight: 600;">${window.utils.formatCurrency(order.totalPrice)}</td>
          <td>${paidStatus}</td>
          <td>${deliveredStatus}</td>
        </tr>
      `;
    }).join('');

    container.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>Order ID</th>
            <th>Date</th>
            <th>Total</th>
            <th>Payment</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          ${rows}
        </tbody>
      </table>
    `;

  } catch (error) {
    container.innerHTML = `<p style="color: var(--danger);">Error loading orders: ${error.message}</p>`;
  }
}
