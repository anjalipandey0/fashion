/* ============================================
   FASHION HUB - Main JavaScript
   Handles: Loader, Nav, Scroll, Products, Cart, Toast, Forms
   ============================================ */

// ---- Product Data ----
const PRODUCTS = [
  { id:1,  name:"Neon Pulse Hoodie",      price:89,  category:"hoodies",      img:"img/hoodie_neon_pulse.png", color:"linear-gradient(135deg,#ff2d55,#7b2dff)", emoji:"🔥" },
  { id:2,  name:"Shadow Oversized Tee",   price:45,  category:"tshirts",      img:"img/tshirt_shadow.png",    color:"linear-gradient(135deg,#1a1a2e,#16213e)", emoji:"🖤" },
  { id:3,  name:"Cyber Cargo Pants",      price:95,  category:"bottoms",      img:"img/cargo_cyber.png",      color:"linear-gradient(135deg,#0f3460,#533483)", emoji:"⚡" },
  { id:4,  name:"Glitch Graphic Tee",     price:49,  category:"tshirts",      img:"img/tshirt_glitch.png",    color:"linear-gradient(135deg,#00e5ff,#7b2dff)", emoji:"💫" },
  { id:5,  name:"Phantom Streetjacket",   price:129, category:"streetwear",   img:"img/jacket_phantom.png",   color:"linear-gradient(135deg,#2d2d3f,#ff2d55)", emoji:"👻" },
  { id:6,  name:"Retro Wave Hoodie",      price:79,  category:"hoodies",      img:"img/hoodie_2.png",         color:"linear-gradient(135deg,#ffe14d,#ff2d55)", emoji:"🌊" },
  { id:7,  name:"Drip Chain Necklace",    price:35,  category:"accessories",  img:"img/streetwear_2.png",    color:"linear-gradient(135deg,#ffe14d,#ffa500)", emoji:"💧" },
  { id:8,  name:"Void Black Joggers",     price:69,  category:"bottoms",      img:"img/streetwear_1.png",    color:"linear-gradient(135deg,#0a0a0f,#333)",    emoji:"🌑" },
  { id:9,  name:"Aura Tie-Dye Tee",       price:55,  category:"tshirts",      img:"img/tshirt_1.png",        color:"linear-gradient(135deg,#a855f7,#ec4899)", emoji:"🔮" },
  { id:10, name:"Blaze Windbreaker",      price:110, category:"streetwear",   img:"img/streetwear_2.png",    color:"linear-gradient(135deg,#ff6b35,#ff2d55)", emoji:"🧥" },
  { id:11, name:"Ice Bucket Hat",         price:29,  category:"accessories",  img:"img/tshirt_2.png",        color:"linear-gradient(135deg,#00e5ff,#00b4d8)", emoji:"🧊" },
  { id:12, name:"Zenith Zip Hoodie",      price:99,  category:"hoodies",      img:"img/hoodie_neon_pulse.png",color:"linear-gradient(135deg,#7b2dff,#3b0764)", emoji:"⭐" },
];

// ---- Cart State ----
let cart = JSON.parse(localStorage.getItem('fashionhub_cart') || '[]');

// ---- DOM Ready ----
document.addEventListener('DOMContentLoaded', () => {
  initLoader();
  initNavbar();
  initScrollAnimations();
  updateCartCount();
  renderFeatured();
  initContactForm();
});

// ---- Loader ----
function initLoader() {
  const loader = document.getElementById('loader');
  if (!loader) return;
  setTimeout(() => { loader.classList.add('hidden'); }, 1200);
}

// ---- Navbar ----
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');

  // Scroll effect
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) navbar.classList.add('scrolled');
    else navbar.classList.remove('scrolled');
  });

  // Mobile toggle
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      navLinks.classList.toggle('open');
    });
    // Close on link click
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navLinks.classList.remove('open');
      });
    });
  }
}

// ---- Scroll Animations (Intersection Observer) ----
function initScrollAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));
}

// ---- Render Featured Products (Home Page) ----
function renderFeatured() {
  const grid = document.getElementById('featuredGrid');
  if (!grid) return;
  const featured = PRODUCTS.slice(0, 4); // show first 4
  grid.innerHTML = featured.map(p => createProductCard(p)).join('');
  attachCardEvents(grid);
  // Stagger animation
  grid.querySelectorAll('.product-card').forEach((card, i) => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(30px)';
    setTimeout(() => {
      card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
      card.style.opacity = '1';
      card.style.transform = 'translateY(0)';
    }, 300 + i * 150);
  });
}

// ---- Create Product Card HTML ----
function createProductCard(product) {
  const imgHtml = product.img
    ? `<img class="product-img" src="${product.img}" alt="${product.name}" loading="lazy" onerror="this.parentElement.innerHTML='<div class=\'product-img-placeholder\' style=\'background:${product.color};\'>\u003cspan\u003e${product.emoji}\u003c/span\u003e</div>'">`
    : `<div class="product-img-placeholder" style="background:${product.color};"><span>${product.emoji}</span></div>`;
  return `
    <div class="product-card" data-category="${product.category}" data-id="${product.id}">
      <div class="product-img-wrap">${imgHtml}</div>
      <div class="product-info">
        <div class="product-category">${product.category}</div>
        <div class="product-name">${product.name}</div>
        <div class="product-price">$${product.price}</div>
        <button class="add-to-cart" data-id="${product.id}">Add to Cart 🛒</button>
      </div>
    </div>
  `;
}

// ---- Attach Card Events (tilt + add to cart) ----
function attachCardEvents(container) {
  // Add to cart buttons
  container.querySelectorAll('.add-to-cart').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = parseInt(btn.dataset.id);
      addToCart(id);
      // Button feedback
      btn.textContent = 'Added ✓';
      btn.style.background = 'var(--gradient-main)';
      setTimeout(() => {
        btn.textContent = 'Add to Cart 🛒';
        btn.style.background = '';
      }, 1500);
    });
  });

  // Card tilt effect
  container.querySelectorAll('.product-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = (y - centerY) / 15;
      const rotateY = (centerX - x) / 15;
      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

// ---- Cart Functions ----
function addToCart(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;
  const existing = cart.find(item => item.id === productId);
  if (existing) existing.qty++;
  else cart.push({ id: productId, qty: 1 });
  saveCart();
  updateCartCount();
  showToast(`${product.name} added to cart!`);
}

function saveCart() {
  localStorage.setItem('fashionhub_cart', JSON.stringify(cart));
}

function updateCartCount() {
  const countEl = document.getElementById('cartCount');
  if (!countEl) return;
  const total = cart.reduce((sum, item) => sum + item.qty, 0);
  countEl.textContent = total;
  countEl.style.display = total > 0 ? 'flex' : 'none';
}

// ---- Toast Notification ----
function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}

// ---- Contact Form ----
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('nameInput').value;
    showToast(`Thanks ${name}! We'll get back to you soon 💜`);
    form.reset();
  });
}

// Export for shop.js
window.PRODUCTS = PRODUCTS;
window.createProductCard = createProductCard;
window.attachCardEvents = attachCardEvents;
window.showToast = showToast;
