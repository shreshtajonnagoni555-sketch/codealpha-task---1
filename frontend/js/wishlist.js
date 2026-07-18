document.addEventListener('DOMContentLoaded', () => {
  if (!window.utils.isLoggedIn()) {
    window.location.href = 'login.html';
    return;
  }
  loadWishlist();
});

async function loadWishlist() {
  const grid = document.getElementById('wishlist-grid');
  try {
    const data = await window.api.get('/wishlist');
    
    if (!data.wishlistItems || data.wishlistItems.length === 0) {
      grid.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 50px 0;">
          <i class="fas fa-heart mb-2" style="font-size: 4rem; color: var(--text-secondary);"></i>
          <h3>Your wishlist is empty</h3>
          <a href="products.html" class="btn btn-primary mt-2">Discover Products</a>
        </div>
      `;
      return;
    }

    grid.innerHTML = data.wishlistItems.map((item, index) => {
      const product = item.product;
      // In case product was deleted but still in wishlist
      if(!product) return ''; 

      const imageSrc = product.image.startsWith('/') ? `http://localhost:5000${product.image}` : product.image;
      
      return `
        <div class="glass-card product-card hover-lift animate-slide-up" style="animation-delay: ${index * 0.1}s">
          <div class="product-img-wrapper" style="height: 200px;">
            <img src="${imageSrc}" alt="${product.name}" onerror="this.src='https://via.placeholder.com/200x200?text=No+Image'">
            <div class="product-actions" style="bottom: 0; padding: 5px 0;">
              <button class="action-btn" onclick="moveToCart('${product._id}', '${item._id}')" title="Move to Cart" style="width: 35px; height: 35px;">
                <i class="fas fa-shopping-cart"></i>
              </button>
              <button class="action-btn" style="background: var(--danger);" onclick="removeFromWishlist('${product._id}')" title="Remove">
                <i class="fas fa-trash"></i>
              </button>
            </div>
          </div>
          <div class="product-info" style="padding: 15px;">
            <a href="product.html?id=${product._id}" class="product-title" style="font-size: 1.1rem; margin-bottom: 5px;">${product.name}</a>
            <div class="product-price">${window.utils.formatCurrency(product.price)}</div>
          </div>
        </div>
      `;
    }).join('');

  } catch (error) {
    grid.innerHTML = `<p class="text-center" style="color: var(--danger); grid-column: 1/-1;">Error loading wishlist: ${error.message}</p>`;
  }
}

window.removeFromWishlist = async (productId) => {
  try {
    await window.api.delete(`/wishlist/${productId}`);
    window.utils.showToast('Removed from wishlist');
    loadWishlist();
  } catch (error) {
    window.utils.showToast(error.message, 'error');
  }
};

window.moveToCart = async (productId, wishlistItemId) => {
  try {
    const product = await window.api.get(`/products/${productId}`);
    await window.api.post('/cart', {
      productId,
      name: product.name,
      image: product.image,
      price: product.price,
      qty: 1
    });
    
    // Remove from wishlist
    await window.api.delete(`/wishlist/${productId}`);
    
    window.utils.showToast('Moved to cart!');
    loadWishlist();
  } catch (error) {
    window.utils.showToast(error.message, 'error');
  }
};
