/* ============================================
   FASHION HUB — Main JavaScript
   Anti-gravity physics, nav, interactions
   ============================================ */

(function () {
  'use strict';

  // ------------------------------------------------
  // LOADING ANIMATION
  // ------------------------------------------------
  window.addEventListener('load', () => {
    setTimeout(() => {
      const loader = document.querySelector('.loader-overlay');
      if (loader) loader.classList.add('hidden');
    }, 1200);
  });

  // ------------------------------------------------
  // MOBILE NAV TOGGLE
  // ------------------------------------------------
  document.addEventListener('DOMContentLoaded', () => {
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('navLinks');

    if (hamburger && navLinks) {
      hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navLinks.classList.toggle('open');
      });

      // Close nav when a link is clicked
      navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
          hamburger.classList.remove('active');
          navLinks.classList.remove('open');
        });
      });
    }

    // ------------------------------------------------
    // ACTIVE NAV LINK HIGHLIGHT
    // ------------------------------------------------
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a').forEach(link => {
      const href = link.getAttribute('href');
      if (href === currentPage || (currentPage === '' && href === 'index.html')) {
        link.classList.add('active');
      }
    });

    // ------------------------------------------------
    // SCROLL REVEAL (IntersectionObserver)
    // ------------------------------------------------
    const revealEls = document.querySelectorAll('.reveal');
    if (revealEls.length) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.15 });

      revealEls.forEach(el => observer.observe(el));
    }

    // ------------------------------------------------
    // PRODUCT CARD TILT EFFECT
    // ------------------------------------------------
    document.querySelectorAll('.product-card').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = ((y - centerY) / centerY) * -6;
        const rotateY = ((x - centerX) / centerX) * 6;
        card.style.transform = `perspective(600px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });

    // ------------------------------------------------
    // SHOP FILTER BUTTONS
    // ------------------------------------------------
    const filterBtns = document.querySelectorAll('.filter-btn');
    const productCards = document.querySelectorAll('.product-card[data-category]');

    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        // Update active state
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const category = btn.dataset.filter;

        productCards.forEach(card => {
          if (category === 'all' || card.dataset.category === category) {
            card.classList.remove('hide');
            // Re-trigger animation
            card.classList.remove('show-anim');
            void card.offsetWidth; // reflow
            card.classList.add('show-anim');
          } else {
            card.classList.add('hide');
            card.classList.remove('show-anim');
          }
        });
      });
    });

    // ------------------------------------------------
    // ADD TO CART (UI only)
    // ------------------------------------------------
    let cartCount = 0;
    const cartBadge = document.getElementById('cartCount');

    document.querySelectorAll('.btn-add-cart').forEach(btn => {
      btn.addEventListener('click', () => {
        cartCount++;
        if (cartBadge) cartBadge.textContent = cartCount;

        // Button feedback
        const original = btn.textContent;
        btn.textContent = '✓ Added';
        btn.classList.add('added');
        setTimeout(() => {
          btn.textContent = original;
          btn.classList.remove('added');
        }, 1200);
      });
    });

    // ------------------------------------------------
    // CONTACT FORM VALIDATION
    // ------------------------------------------------
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
      contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        let valid = true;

        const fields = [
          { id: 'nameInput', msg: 'nameError', check: v => v.trim().length >= 2 },
          { id: 'emailInput', msg: 'emailError', check: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) },
          { id: 'messageInput', msg: 'messageError', check: v => v.trim().length >= 10 },
        ];

        fields.forEach(f => {
          const input = document.getElementById(f.id);
          const error = document.getElementById(f.msg);
          if (!input || !error) return;

          if (!f.check(input.value)) {
            input.classList.add('error');
            error.classList.add('visible');
            valid = false;
          } else {
            input.classList.remove('error');
            error.classList.remove('visible');
          }
        });

        if (valid) {
          const success = document.getElementById('formSuccess');
          if (success) success.classList.add('visible');
          contactForm.reset();
          setTimeout(() => {
            if (success) success.classList.remove('visible');
          }, 4000);
        }
      });
    }

    // ------------------------------------------------
    // ANTI-GRAVITY PHYSICS ENGINE
    // ------------------------------------------------
    initAntiGravity();
  });

  /* ==============================================
     ANTI-GRAVITY ENGINE
     Draggable floating elements with physics
     ============================================== */
  function initAntiGravity() {
    const canvas = document.querySelector('.antigravity-canvas');
    const toggleBtn = document.getElementById('gravityToggle');
    if (!canvas || !toggleBtn) return;

    let antigravityActive = false;
    const elements = [];
    const GRAVITY = 0.15;
    const BOUNCE = 0.65;
    const FRICTION = 0.995;
    const DRAG_DAMPING = 0.85;

    // Create floating elements from data attributes or defaults
    const floatItems = canvas.querySelectorAll('.float-element');

    floatItems.forEach(el => {
      elements.push({
        el,
        x: parseFloat(el.dataset.x) || Math.random() * (window.innerWidth - 120),
        y: parseFloat(el.dataset.y) || Math.random() * (window.innerHeight - 120),
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        width: el.offsetWidth || 100,
        height: el.offsetHeight || 100,
        dragging: false,
        dragOffsetX: 0,
        dragOffsetY: 0,
        lastMouseX: 0,
        lastMouseY: 0,
      });
    });

    // Position elements initially
    elements.forEach(item => {
      item.el.style.left = item.x + 'px';
      item.el.style.top = item.y + 'px';
    });

    // Toggle anti-gravity
    toggleBtn.addEventListener('click', () => {
      antigravityActive = !antigravityActive;
      toggleBtn.classList.toggle('active', antigravityActive);
      canvas.classList.toggle('active', antigravityActive);
      toggleBtn.textContent = antigravityActive ? '🌌 Gravity OFF' : '🪐 Anti-Gravity';

      if (antigravityActive) {
        // Give each element a random kick
        elements.forEach(item => {
          item.vx = (Math.random() - 0.5) * 8;
          item.vy = -(Math.random() * 6 + 3); // upward kick
        });
      }
    });

    // Drag handling
    function onPointerDown(e, item) {
      if (!antigravityActive) return;
      e.preventDefault();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;

      item.dragging = true;
      item.dragOffsetX = clientX - item.x;
      item.dragOffsetY = clientY - item.y;
      item.lastMouseX = clientX;
      item.lastMouseY = clientY;
      item.el.style.zIndex = 10;
    }

    function onPointerMove(e) {
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;

      elements.forEach(item => {
        if (!item.dragging) return;
        item.vx = (clientX - item.lastMouseX) * DRAG_DAMPING;
        item.vy = (clientY - item.lastMouseY) * DRAG_DAMPING;
        item.x = clientX - item.dragOffsetX;
        item.y = clientY - item.dragOffsetY;
        item.lastMouseX = clientX;
        item.lastMouseY = clientY;
      });
    }

    function onPointerUp() {
      elements.forEach(item => {
        if (item.dragging) {
          item.dragging = false;
          item.el.style.zIndex = '';
        }
      });
    }

    elements.forEach(item => {
      item.el.addEventListener('mousedown', e => onPointerDown(e, item));
      item.el.addEventListener('touchstart', e => onPointerDown(e, item), { passive: false });
    });

    window.addEventListener('mousemove', onPointerMove);
    window.addEventListener('touchmove', onPointerMove, { passive: false });
    window.addEventListener('mouseup', onPointerUp);
    window.addEventListener('touchend', onPointerUp);

    // Physics loop
    function physicsTick() {
      if (!antigravityActive) {
        requestAnimationFrame(physicsTick);
        return;
      }

      const W = window.innerWidth;
      const H = window.innerHeight;

      elements.forEach(item => {
        if (item.dragging) {
          item.el.style.left = item.x + 'px';
          item.el.style.top = item.y + 'px';
          return;
        }

        // Apply inverted gravity (upward)
        item.vy -= GRAVITY;

        // Apply friction
        item.vx *= FRICTION;
        item.vy *= FRICTION;

        // Update position
        item.x += item.vx;
        item.y += item.vy;

        // Bounce off edges
        if (item.x <= 0) {
          item.x = 0;
          item.vx = Math.abs(item.vx) * BOUNCE;
        } else if (item.x + item.width >= W) {
          item.x = W - item.width;
          item.vx = -Math.abs(item.vx) * BOUNCE;
        }

        if (item.y <= 0) {
          item.y = 0;
          item.vy = Math.abs(item.vy) * BOUNCE;
        } else if (item.y + item.height >= H) {
          item.y = H - item.height;
          item.vy = -Math.abs(item.vy) * BOUNCE;
        }

        // Add slight random drift for liveliness
        item.vx += (Math.random() - 0.5) * 0.08;
        item.vy += (Math.random() - 0.5) * 0.08;

        item.el.style.left = item.x + 'px';
        item.el.style.top = item.y + 'px';

        // Subtle rotation based on velocity
        const rotation = item.vx * 2;
        item.el.style.transform = `rotate(${rotation}deg)`;
      });

      requestAnimationFrame(physicsTick);
    }

    requestAnimationFrame(physicsTick);
  }
})();
