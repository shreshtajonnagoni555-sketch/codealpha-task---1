document.addEventListener('DOMContentLoaded', async () => {
  const productsContainer = document.getElementById('latest-products');
  
  if (productsContainer) {
    try {
      const products = await window.api.get('/products');
      
      productsContainer.innerHTML = ''; // Clear skeletons
      
      if (products.length === 0) {
        productsContainer.innerHTML = '<p class="text-center" style="grid-column: 1/-1;">No products found. Please check back later.</p>';
        return;
      }

      // Display top 8 products
      products.slice(0, 8).forEach((product, index) => {
        const delay = index * 0.1;
        
        const card = document.createElement('div');
        card.className = `glass-card product-card hover-lift animate-slide-up`;
        card.style.animationDelay = `${delay}s`;
        
        // Ensure image URL is handled correctly if it's a relative path from DB
        const imageSrc = product.image.startsWith('/') ? `http://localhost:5000${product.image}` : product.image;

        card.innerHTML = `
          <div class="product-img-wrapper">
            <img src="${imageSrc}" alt="${product.name}" onerror="this.src='https://via.placeholder.com/250x250?text=No+Image'">
            <div class="product-actions">
              <button class="action-btn" onclick="window.addToCart('${product._id}')" title="Add to Cart">
                <i class="fas fa-shopping-cart"></i>
              </button>
              <button class="action-btn" onclick="window.addToWishlist('${product._id}')" title="Add to Wishlist">
                <i class="fas fa-heart"></i>
              </button>
              <a href="product.html?id=${product._id}" class="action-btn" title="View Details">
                <i class="fas fa-eye"></i>
              </a>
            </div>
          </div>
          <div class="product-info">
            <div class="product-category">${product.category}</div>
            <a href="product.html?id=${product._id}" class="product-title">${product.name}</a>
            <div class="product-price-row">
              <span class="product-price">${window.utils.formatCurrency(product.price)}</span>
              <div class="rating">
                ${getRatingHTML(product.rating, product.numReviews)}
              </div>
            </div>
          </div>
        `;
        productsContainer.appendChild(card);
      });
    } catch (error) {
      productsContainer.innerHTML = `<p class="text-center" style="color: var(--danger); grid-column: 1/-1;">Error loading products: ${error.message}</p>`;
    }
  }

  updateCartBadge();
});

function getRatingHTML(rating, numReviews) {
  let html = '';
  for(let i=1; i<=5; i++){
    if(rating >= i){
      html += '<i class="fas fa-star"></i>';
    } else if(rating >= i - 0.5){
      html += '<i class="fas fa-star-half-alt"></i>';
    } else {
      html += '<i class="far fa-star"></i>';
    }
  }
  return `${html} <span style="color: var(--text-secondary); font-size: 0.8rem;">(${numReviews})</span>`;
}

window.addToCart = async (productId) => {
  if (!window.utils.isLoggedIn()) {
    window.location.href = 'login.html';
    return;
  }
  
  try {
    // In a real scenario we'd fetch product details first to get name/price/image,
    // but for simplicity we rely on the backend or pass it if possible.
    // The backend `addToCart` expects name, image, price. We need to fetch product by ID first.
    const product = await window.api.get(`/products/${productId}`);
    
    await window.api.post('/cart', {
      productId,
      name: product.name,
      image: product.image,
      price: product.price,
      qty: 1
    });
    window.utils.showToast('Added to cart!');
    updateCartBadge();
  } catch (error) {
    window.utils.showToast(error.message, 'error');
  }
};

window.addToWishlist = async (productId) => {
  if (!window.utils.isLoggedIn()) {
    window.location.href = 'login.html';
    return;
  }
  
  try {
    await window.api.post('/wishlist', { productId });
    window.utils.showToast('Added to wishlist!');
  } catch (error) {
    window.utils.showToast(error.message, 'error');
  }
};

async function updateCartBadge() {
  const badge = document.getElementById('cart-badge');
  if (badge && window.utils.isLoggedIn()) {
    try {
      const cart = await window.api.get('/cart');
      const count = cart.cartItems ? cart.cartItems.reduce((acc, item) => acc + item.qty, 0) : 0;
      badge.innerText = count;
    } catch(e) {
      console.error('Could not update badge', e);
    }
  }
}
