/* =========================================================
   SOLEVA — storefront interactivity
   ========================================================= */
(() => {
  "use strict";

  /* ---------------- Product data ---------------- */
  const PRODUCTS = [
    {
      id: "p1",
      name: "Solera X1",
      category: "performance",
      price: 149,
      tag: "New",
      img: "https://images.pexels.com/photos/9666619/pexels-photo-9666619.jpeg?auto=compress&cs=tinysrgb&w=600",
    },
    {
      id: "p2",
      name: "Voltage Runner",
      category: "running",
      price: 129,
      tag: "Best Seller",
      img: "https://images.pexels.com/photos/6776564/pexels-photo-6776564.jpeg?auto=compress&cs=tinysrgb&w=600",
    },
    {
      id: "p3",
      name: "Street Pulse Low",
      category: "lifestyle",
      price: 109,
      img: "https://images.pexels.com/photos/8858122/pexels-photo-8858122.jpeg?auto=compress&cs=tinysrgb&w=600",
    },
    {
      id: "p4",
      name: "Court Signal Hi",
      category: "performance",
      price: 139,
      img: "https://images.pexels.com/photos/9634895/pexels-photo-9634895.jpeg?auto=compress&cs=tinysrgb&w=600",
    },
    {
      id: "p5",
      name: "Trainer Grid",
      category: "running",
      price: 119,
      tag: "New",
      img: "https://images.pexels.com/photos/4164651/pexels-photo-4164651.jpeg?auto=compress&cs=tinysrgb&w=600",
    },
    {
      id: "p6",
      name: "Flagship Mono",
      category: "lifestyle",
      price: 159,
      img: "https://images.pexels.com/photos/6050925/pexels-photo-6050925.jpeg?auto=compress&cs=tinysrgb&w=600",
    },
    {
      id: "p7",
      name: "Marathon Zero",
      category: "running",
      price: 135,
      img: "https://images.pexels.com/photos/2526878/pexels-photo-2526878.jpeg?auto=compress&cs=tinysrgb&w=600",
    },
    {
      id: "p8",
      name: "Ink Court Edge",
      category: "performance",
      price: 145,
      tag: "Limited",
      img: "https://images.pexels.com/photos/9666619/pexels-photo-9666619.jpeg?auto=compress&cs=tinysrgb&w=600&flip=h",
    },
  ];

  const state = {
    cart: {}, // id -> qty
    wishlist: new Set(),
    filter: "all",
  };

  /* ---------------- Helpers ---------------- */
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));
  const fmt = (n) => `$${n.toFixed(0)}`;
  const productById = (id) => PRODUCTS.find((p) => p.id === id);

  function showToast(msg) {
    const toast = $("#toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.remove("show"), 2200);
  }

  /* ---------------- Navbar scroll state ---------------- */
  function initNavbarScroll() {
    const nav = $("#navbar");
    if (!nav) return;
    const onScroll = () => {
      nav.classList.toggle("scrolled", window.scrollY > 40);
      const backBtn = $("#backToTop");
      if (backBtn) backBtn.classList.toggle("show", window.scrollY > 600);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------------- Mobile menu ---------------- */
  function initMobileMenu() {
    const menu = $("#mobileMenu");
    const overlay = $("#menuOverlay");
    const openBtn = $("#hamburgerBtn");
    const closeBtn = $("#closeMobileMenu");
    if (!menu || !openBtn) return;

    const open = () => {
      menu.classList.add("open");
      overlay.classList.add("show");
      menu.setAttribute("aria-hidden", "false");
      openBtn.setAttribute("aria-expanded", "true");
    };
    const close = () => {
      menu.classList.remove("open");
      overlay.classList.remove("show");
      menu.setAttribute("aria-hidden", "true");
      openBtn.setAttribute("aria-expanded", "false");
    };

    openBtn.addEventListener("click", open);
    closeBtn?.addEventListener("click", close);
    overlay?.addEventListener("click", () => {
      close();
      closeCart();
      closeSearch();
    });
    $$(".mobile-nav-link, .mobile-cta").forEach((el) =>
      el.addEventListener("click", close),
    );
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") close();
    });
  }

  /* ---------------- Product rendering ---------------- */
  function wishlistIconSvg(active) {
    return `<svg viewBox="0 0 24 24" fill="${active ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.29 1.51 4.04 3 5.5l7 7Z"/></svg>`;
  }

  function renderProducts() {
    const grid = $("#productGrid");
    if (!grid) return;
    const list =
      state.filter === "all"
        ? PRODUCTS
        : PRODUCTS.filter((p) => p.category === state.filter);

    if (!list.length) {
      grid.innerHTML = `<p class="product-empty">No products in this category yet.</p>`;
      return;
    }

    grid.innerHTML = list
      .map(
        (p, i) => `
      <article class="product-card" style="animation-delay:${Math.min(i, 8) * 60}ms" data-id="${p.id}">
        <div class="product-img-wrap">
          ${p.tag ? `<span class="product-tag">${p.tag}</span>` : ""}
          <button class="product-wishlist-btn${state.wishlist.has(p.id) ? " active" : ""}" data-wishlist="${p.id}" aria-label="Toggle wishlist for ${p.name}">
            ${wishlistIconSvg(state.wishlist.has(p.id))}
          </button>
          <img src="${p.img}" alt="${p.name} sneaker" loading="lazy" />
          <button class="product-quickadd" data-add="${p.id}">Add to Bag</button>
        </div>
        <div class="product-info">
          <span class="product-category">${p.category}</span>
          <h3 class="product-name">${p.name}</h3>
          <div class="product-price-row"><span class="product-price">${fmt(p.price)}</span></div>
        </div>
      </article>
    `,
      )
      .join("");
  }

  function initFilters() {
    const filters = $("#productFilters");
    if (!filters) return;
    filters.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-btn");
      if (!btn) return;
      $$(".filter-btn", filters).forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      state.filter = btn.dataset.filter;
      renderProducts();
    });
  }

  function initProductGridEvents() {
    const grid = $("#productGrid");
    if (!grid) return;
    grid.addEventListener("click", (e) => {
      const addBtn = e.target.closest("[data-add]");
      const wishBtn = e.target.closest("[data-wishlist]");
      if (addBtn) {
        addToCart(addBtn.dataset.add);
      } else if (wishBtn) {
        toggleWishlist(wishBtn.dataset.wishlist);
      }
    });
  }

  /* ---------------- Cart ---------------- */
  function addToCart(id) {
    state.cart[id] = (state.cart[id] || 0) + 1;
    renderCart();
    updateBadges();
    showToast(`${productById(id)?.name || "Item"} added to bag`);
  }

  function changeQty(id, delta) {
    if (!state.cart[id]) return;
    state.cart[id] += delta;
    if (state.cart[id] <= 0) delete state.cart[id];
    renderCart();
    updateBadges();
  }

  function removeFromCart(id) {
    delete state.cart[id];
    renderCart();
    updateBadges();
  }

  function renderCart() {
    const body = $("#cartBody");
    const footer = $("#cartFooter");
    const totalEl = $("#cartTotal");
    if (!body) return;

    const ids = Object.keys(state.cart);
    if (!ids.length) {
      body.innerHTML = `<p class="cart-empty" id="cartEmpty">Your bag is empty.</p>`;
      if (footer) footer.style.display = "none";
      return;
    }

    let total = 0;
    body.innerHTML = ids
      .map((id) => {
        const p = productById(id);
        if (!p) return "";
        const qty = state.cart[id];
        total += p.price * qty;
        return `
        <div class="cart-item" data-id="${id}">
          <img src="${p.img}" alt="${p.name}" />
          <div class="cart-item-info">
            <div class="cart-item-name">${p.name}</div>
            <div class="cart-item-price">${fmt(p.price)}</div>
            <div class="cart-item-controls">
              <button class="qty-btn" data-qty="-1">−</button>
              <span>${qty}</span>
              <button class="qty-btn" data-qty="1">+</button>
              <button class="cart-item-remove" data-remove>Remove</button>
            </div>
          </div>
        </div>
      `;
      })
      .join("");

    if (footer) footer.style.display = "block";
    if (totalEl) totalEl.textContent = fmt(total);
  }

  function initCartEvents() {
    const body = $("#cartBody");
    body?.addEventListener("click", (e) => {
      const item = e.target.closest(".cart-item");
      if (!item) return;
      const id = item.dataset.id;
      if (e.target.closest("[data-qty]")) {
        changeQty(id, Number(e.target.closest("[data-qty]").dataset.qty));
      } else if (e.target.closest("[data-remove]")) {
        removeFromCart(id);
      }
    });

    $("#cartBtn")?.addEventListener("click", openCart);
    $("#closeCart")?.addEventListener("click", closeCart);
    $("#checkoutBtn")?.addEventListener("click", () => {
      if (!Object.keys(state.cart).length) return;
      showToast("Checkout is a demo — no real order placed.");
    });
  }

  function openCart() {
    $("#cartPanel")?.classList.add("open");
    $("#menuOverlay")?.classList.add("show");
  }
  function closeCart() {
    $("#cartPanel")?.classList.remove("open");
    $("#menuOverlay")?.classList.remove("show");
  }

  /* ---------------- Wishlist ---------------- */
  function toggleWishlist(id) {
    if (state.wishlist.has(id)) {
      state.wishlist.delete(id);
    } else {
      state.wishlist.add(id);
      showToast(`${productById(id)?.name || "Item"} added to wishlist`);
    }
    renderProducts();
    updateBadges();
  }

  /* ---------------- Badges ---------------- */
  function updateBadges() {
    const cartCount = Object.values(state.cart).reduce((a, b) => a + b, 0);
    const wishCount = state.wishlist.size;
    const cartBadge = $("#cartCount");
    const wishBadge = $("#wishlistCount");
    if (cartBadge) {
      cartBadge.textContent = cartCount;
      cartBadge.classList.toggle("show", cartCount > 0);
    }
    if (wishBadge) {
      wishBadge.textContent = wishCount;
      wishBadge.classList.toggle("show", wishCount > 0);
    }
  }

  /* ---------------- Search ---------------- */
  function initSearch() {
    const overlay = $("#searchOverlay");
    const input = $("#searchInput");
    const results = $("#searchResults");
    if (!overlay || !input) return;

    $("#searchBtn")?.addEventListener("click", openSearch);
    $("#closeSearch")?.addEventListener("click", closeSearch);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeSearch();
    });

    input.addEventListener("input", () => {
      const q = input.value.trim().toLowerCase();
      if (!q) {
        results.innerHTML = `<p class="search-hint">Start typing to explore our collection.</p>`;
        return;
      }
      const matches = PRODUCTS.filter(
        (p) => p.name.toLowerCase().includes(q) || p.category.includes(q),
      );
      results.innerHTML = matches.length
        ? matches
            .map(
              (p) => `
            <div class="search-result-item" data-id="${p.id}">
              <img src="${p.img}" alt="${p.name}" />
              <span class="search-result-name">${p.name}</span>
              <span class="search-result-price">${fmt(p.price)}</span>
            </div>`,
            )
            .join("")
        : `<p class="search-hint">No results for "${input.value}".</p>`;
    });

    results.addEventListener("click", (e) => {
      const item = e.target.closest(".search-result-item");
      if (!item) return;
      addToCart(item.dataset.id);
      closeSearch();
    });
  }

  function openSearch() {
    $("#searchOverlay")?.classList.add("open");
    $("#searchOverlay")?.setAttribute("aria-hidden", "false");
    setTimeout(() => $("#searchInput")?.focus(), 300);
  }
  function closeSearch() {
    $("#searchOverlay")?.classList.remove("open");
    $("#searchOverlay")?.setAttribute("aria-hidden", "true");
  }

  /* ---------------- Newsletter ---------------- */
  function initNewsletter() {
    const form = $("#newsletterForm");
    if (!form) return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = $("#newsletterEmail");
      const msg = $("#newsletterMessage");
      const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
      if (!valid) {
        msg.textContent = "Please enter a valid email address.";
        msg.className = "newsletter-message error";
        return;
      }
      msg.textContent = "You're on the list. Welcome to SOLEVA.";
      msg.className = "newsletter-message success";
      form.reset();
    });
  }

  /* ---------------- Scroll reveal ---------------- */
  function initReveal() {
    const items = $$(".reveal");
    if (!items.length) return;

    if (!("IntersectionObserver" in window)) {
      // No animation support — leave elements in their default visible state.
      return;
    }

    // Only now do we "arm" (hide) the elements, right before observing them.
    // If this code never runs (script.js blocked/failed), elements stay
    // visible per the CSS default — the page can never end up blank.
    items.forEach((el) => el.classList.add("reveal-armed"));

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = Number(entry.target.dataset.revealDelay || 0);
            setTimeout(() => entry.target.classList.add("in-view"), delay);
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 },
    );
    items.forEach((el) => io.observe(el));
  }

  /* ---------------- Stats counter ---------------- */
  function initStatsCounter() {
    const stats = $$(".stat-number");
    if (!stats.length || !("IntersectionObserver" in window)) return;

    const animate = (el) => {
      const target = Number(el.dataset.target || 0);
      const suffix = el.dataset.suffix || "";
      const duration = 1400;
      const start = performance.now();
      const tick = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animate(entry.target);
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 },
    );
    stats.forEach((el) => io.observe(el));
  }

  /* ---------------- Parallax ---------------- */
  function initParallax() {
    const items = $$("[data-parallax]");
    if (!items.length) return;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        items.forEach((el) => {
          const speed = Number(el.dataset.parallax || 0);
          el.style.transform = `translateY(${y * speed}px)`;
        });
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------------- Magnetic buttons ---------------- */
  function initMagneticButtons() {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    $$(".magnetic-btn").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
      });
      btn.addEventListener("mouseleave", () => {
        btn.style.transform = "";
      });
    });
  }

  /* ---------------- Back to top ---------------- */
  function initBackToTop() {
    $("#backToTop")?.addEventListener("click", () =>
      window.scrollTo({ top: 0, behavior: "smooth" }),
    );
  }

  /* ---------------- Init ---------------- */
  document.addEventListener("DOMContentLoaded", () => {
    initNavbarScroll();
    initMobileMenu();
    renderProducts();
    initFilters();
    initProductGridEvents();
    initCartEvents();
    initSearch();
    initNewsletter();
    initReveal();
    initStatsCounter();
    initParallax();
    initMagneticButtons();
    initBackToTop();
    updateBadges();
  });
})();
