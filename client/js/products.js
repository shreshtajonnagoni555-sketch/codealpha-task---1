document.addEventListener('DOMContentLoaded', () => {
  // Check if we are on products.html or product.html
  const productsGrid = document.getElementById('products-grid');
  const productDetails = document.getElementById('product-details-content');

  if (productsGrid) {
    loadProductsList();
    setupFilters();
  }

  if (productDetails) {
    loadSingleProduct();
  }
});

async function loadProductsList(keyword = '', category = '', sort = '') {
  const productsGrid = document.getElementById('products-grid');
  
  try {
    let query = `/products?`;
    if (keyword) query += `keyword=${keyword}&`;
    if (category) query += `category=${category}&`;
    if (sort) query += `sort=${sort}`;

    const products = await window.api.get(query);
    
    productsGrid.innerHTML = ''; // Clear skeletons
    
    if (products.length === 0) {
      productsGrid.innerHTML = '<p class="text-center" style="grid-column: 1/-1;">No products found.</p>';
      return;
    }

    products.forEach((product, index) => {
      const delay = (index % 10) * 0.1;
      const card = document.createElement('div');
      card.className = `glass-card product-card hover-lift animate-zoom-in`;
      card.style.animationDelay = `${delay}s`;
      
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
              <i class="fas fa-star"></i> ${product.rating}
            </div>
          </div>
        </div>
      `;
      productsGrid.appendChild(card);
    });
  } catch (error) {
    productsGrid.innerHTML = `<p class="text-center" style="color: var(--danger); grid-column: 1/-1;">Error loading products: ${error.message}</p>`;
  }
}

function setupFilters() {
  const searchInput = document.getElementById('search-input');
  const sortSelect = document.getElementById('sort-select');
  const categoryRadios = document.querySelectorAll('input[name="category"]');

  let currentKeyword = '';
  let currentCategory = '';
  let currentSort = '';

  const refreshList = () => {
    loadProductsList(currentKeyword, currentCategory, currentSort);
  };

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      currentKeyword = e.target.value;
      // Debounce could be added here
      setTimeout(refreshList, 500); 
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      currentSort = e.target.value;
      refreshList();
    });
  }

  categoryRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
      currentCategory = e.target.value;
      refreshList();
    });
  });
}

async function loadSingleProduct() {
  const urlParams = new URLSearchParams(window.location.search);
  const id = urlParams.get('id');
  const container = document.getElementById('product-details-content');

  if (!id) {
    container.innerHTML = '<p class="text-center">Product not found.</p>';
    return;
  }

  try {
    const product = await window.api.get(`/products/${id}`);
    const imageSrc = product.image.startsWith('/') ? `http://localhost:5000${product.image}` : product.image;
    const inStock = product.countInStock > 0;

    container.innerHTML = `
      <div class="product-gallery">
        <img src="${imageSrc}" alt="${product.name}" class="main-image" id="main-product-img" onerror="this.src='https://via.placeholder.com/500x500?text=No+Image'">
      </div>
      <div class="product-info-panel">
        <div class="brand-category">${product.brand} | ${product.category}</div>
        <h1>${product.name}</h1>
        <div class="rating mb-2">
          ${getRatingHTML(product.rating, product.numReviews)}
        </div>
        
        <div class="price-block">
          <div class="current-price">${window.utils.formatCurrency(product.price)}</div>
          <div class="stock-status ${inStock ? 'in-stock' : 'out-stock'}">
            ${inStock ? 'In Stock' : 'Out of Stock'}
          </div>
        </div>

        <p class="description">${product.description}</p>
        
        <div class="action-panel">
          <div class="qty-selector">
            <button class="qty-btn" onclick="changeQty(-1)" ${!inStock ? 'disabled' : ''}>-</button>
            <input type="number" id="product-qty" class="qty-input" value="${inStock ? 1 : 0}" min="1" max="${product.countInStock}" readonly>
            <button class="qty-btn" onclick="changeQty(1)" ${!inStock ? 'disabled' : ''}>+</button>
          </div>
          <button class="btn btn-primary add-cart-btn" onclick="addSingleToCart('${product._id}', '${product.name}', '${imageSrc}', ${product.price})" ${!inStock ? 'disabled' : ''}>
            <i class="fas fa-shopping-cart"></i> Add to Cart
          </button>
          <button class="btn btn-secondary" style="height: 50px; padding: 0 20px;" onclick="window.addToWishlist('${product._id}')">
            <i class="fas fa-heart"></i>
          </button>
        </div>
      </div>
    `;

    // Make functions globally available for inline handlers
    window.changeQty = (delta) => {
      const input = document.getElementById('product-qty');
      let val = parseInt(input.value) + delta;
      if (val < 1) val = 1;
      if (val > product.countInStock) val = product.countInStock;
      input.value = val;
    };

    window.addSingleToCart = async (productId, name, image, price) => {
      if (!window.utils.isLoggedIn()) {
        window.location.href = 'login.html';
        return;
      }
      const qty = parseInt(document.getElementById('product-qty').value);
      try {
        await window.api.post('/cart', { productId, name, image, price, qty });
        window.utils.showToast('Added to cart!');
        updateCartBadge(); // if it exists on page
      } catch (error) {
        window.utils.showToast(error.message, 'error');
      }
    };

  } catch (error) {
    container.innerHTML = `<p class="text-center" style="color: var(--danger); grid-column: 1/-1;">Error loading product details: ${error.message}</p>`;
  }
}
