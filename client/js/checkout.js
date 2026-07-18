document.addEventListener('DOMContentLoaded', async () => {
  if (!window.utils.isLoggedIn()) {
    window.location.href = 'login.html';
    return;
  }

  // Pre-fill user address if available
  const user = window.utils.getUser();
  try {
    const profile = await window.api.get('/auth/profile');
    if (profile.address) {
      document.getElementById('address').value = profile.address.street || '';
      document.getElementById('city').value = profile.address.city || '';
      document.getElementById('postalCode').value = profile.address.postalCode || '';
      document.getElementById('country').value = profile.address.country || '';
    }
  } catch(e) {}

  // Setup summary
  const summaryStr = localStorage.getItem('cartSummary');
  if (summaryStr) {
    const summary = JSON.parse(summaryStr);
    const summaryContainer = document.getElementById('checkout-summary-details');
    
    summaryContainer.innerHTML = `
      <div class="summary-row">
        <span>Items Total</span>
        <span>${window.utils.formatCurrency(summary.itemsPrice)}</span>
      </div>
      <div class="summary-row">
        <span>Shipping</span>
        <span>${summary.shippingPrice === 0 ? 'Free' : window.utils.formatCurrency(summary.shippingPrice)}</span>
      </div>
      <div class="summary-row">
        <span>Tax</span>
        <span>${window.utils.formatCurrency(summary.taxPrice)}</span>
      </div>
      <div class="summary-row total">
        <span>Grand Total</span>
        <span>${window.utils.formatCurrency(summary.totalPrice)}</span>
      </div>
    `;
  } else {
    window.location.href = 'cart.html';
  }

  // Setup payment methods UI
  const paymentCards = document.querySelectorAll('.payment-card');
  const cardDetails = document.getElementById('card-details');
  let selectedMethod = 'Card';

  paymentCards.forEach(card => {
    card.addEventListener('click', () => {
      paymentCards.forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      selectedMethod = card.getAttribute('data-method');
      
      if (selectedMethod === 'Card') {
        cardDetails.style.display = 'block';
      } else {
        cardDetails.style.display = 'none';
      }
    });
  });

  // Handle Place Order
  document.getElementById('place-order-btn').addEventListener('click', async (e) => {
    e.preventDefault();
    const btn = e.target;

    const address = document.getElementById('address').value;
    const city = document.getElementById('city').value;
    const postalCode = document.getElementById('postalCode').value;
    const country = document.getElementById('country').value;

    if (!address || !city || !postalCode || !country) {
      window.utils.showToast('Please fill all shipping details', 'error');
      return;
    }

    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
    btn.disabled = true;

    try {
      const cart = await window.api.get('/cart');
      const summary = JSON.parse(localStorage.getItem('cartSummary'));

      const orderData = {
        orderItems: cart.cartItems,
        shippingAddress: { address, city, postalCode, country },
        paymentMethod: selectedMethod,
        itemsPrice: summary.itemsPrice,
        taxPrice: summary.taxPrice,
        shippingPrice: summary.shippingPrice,
        totalPrice: summary.totalPrice
      };

      const order = await window.api.post('/orders', orderData);
      
      // Clear cart (pseudo implementation since backend does not automatically clear cart on order in this simplified version)
      // Iterate over cart items and delete them
      for(const item of cart.cartItems) {
         await window.api.delete(`/cart/${item._id}`);
      }

      localStorage.removeItem('cartSummary');
      window.utils.showToast('Order placed successfully!');
      
      setTimeout(() => {
        window.location.href = `orders.html`;
      }, 1500);

    } catch (error) {
      window.utils.showToast(error.message, 'error');
      btn.innerHTML = 'Place Order';
      btn.disabled = false;
    }
  });
});
