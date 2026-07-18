document.addEventListener('DOMContentLoaded', () => {
  if (!window.utils.isLoggedIn()) {
    window.location.href = 'login.html';
    return;
  }
  loadCart();
});

async function loadCart() {
  const container = document.getElementById('cart-content');
  try {
    const cart = await window.api.get('/cart');
    
    if (!cart.cartItems || cart.cartItems.length === 0) {
      container.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 50px 0;">
          <i class="fas fa-shopping-cart mb-2" style="font-size: 4rem; color: var(--text-secondary);"></i>
          <h3>Your cart is empty</h3>
          <a href="products.html" class="btn btn-primary mt-2">Continue Shopping</a>
        </div>
      `;
      return;
    }

    const itemsPrice = cart.cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);
    const shippingPrice = itemsPrice > 100 ? 0 : 10;
    const taxPrice = Number((0.15 * itemsPrice).toFixed(2));
    const totalPrice = itemsPrice + shippingPrice + taxPrice;

    // Save for checkout
    localStorage.setItem('cartSummary', JSON.stringify({
      itemsPrice, shippingPrice, taxPrice, totalPrice
    }));

    let itemsHTML = cart.cartItems.map(item => {
      const imageSrc = item.image.startsWith('/') ? `http://localhost:5000${item.image}` : item.image;
      return `
        <div class="glass-card cart-item animate-slide-up">
          <img src="${imageSrc}" alt="${item.name}" class="cart-item-img" onerror="this.src='https://via.placeholder.com/100x100?text=No+Image'">
          <div class="cart-item-details">
            <a href="product.html?id=${item.product}" class="cart-item-title">${item.name}</a>
            <div class="cart-item-price">${window.utils.formatCurrency(item.price)}</div>
          </div>
          <div class="cart-item-actions">
            <div class="qty-selector">
              <button class="qty-btn" onclick="updateItemQty('${item._id}', ${item.qty - 1})">-</button>
              <input type="text" class="qty-input" value="${item.qty}" readonly>
              <button class="qty-btn" onclick="updateItemQty('${item._id}', ${item.qty + 1})">+</button>
            </div>
            <button class="remove-btn" onclick="removeItem('${item._id}')" title="Remove">
              <i class="fas fa-trash-alt"></i>
            </button>
          </div>
        </div>
      `;
    }).join('');

    container.innerHTML = `
      <div class="cart-items-container">
        ${itemsHTML}
      </div>
      <div>
        <div class="glass-card order-summary animate-slide-up" style="animation-delay: 0.2s">
          <h3 class="mb-2">Order Summary</h3>
          <div class="summary-row">
            <span>Items Total</span>
            <span>${window.utils.formatCurrency(itemsPrice)}</span>
          </div>
          <div class="summary-row">
            <span>Shipping</span>
            <span>${shippingPrice === 0 ? 'Free' : window.utils.formatCurrency(shippingPrice)}</span>
          </div>
          <div class="summary-row">
            <span>Tax</span>
            <span>${window.utils.formatCurrency(taxPrice)}</span>
          </div>
          <div class="summary-row total">
            <span>Grand Total</span>
            <span>${window.utils.formatCurrency(totalPrice)}</span>
          </div>
          <button class="btn btn-primary" style="width: 100%; margin-top: 20px; height: 50px;" onclick="proceedToCheckout()">Proceed to Checkout</button>
        </div>
      </div>
    `;

  } catch (error) {
    container.innerHTML = `<p class="text-center" style="color: var(--danger); grid-column: 1/-1;">Error loading cart: ${error.message}</p>`;
  }
}

window.updateItemQty = async (itemId, newQty) => {
  if (newQty < 1) return;
  try {
    await window.api.put(`/cart/${itemId}`, { qty: newQty });
    loadCart();
  } catch (error) {
    window.utils.showToast(error.message, 'error');
  }
};

window.removeItem = async (itemId) => {
  try {
    await window.api.delete(`/cart/${itemId}`);
    window.utils.showToast('Item removed');
    loadCart();
  } catch (error) {
    window.utils.showToast(error.message, 'error');
  }
};

window.proceedToCheckout = () => {
  window.location.href = 'checkout.html';
};
