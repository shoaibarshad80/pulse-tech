/* ===========================
   PulseTech - shared storefront logic
   Data is loaded from js/store.js (localStorage-backed with defaults).
   Ensure store.js is included BEFORE this file.
   =========================== */

/* Snapshot of current data — refresh page after admin edits to see changes. */
const LUXE_CATEGORIES = window.LUXE_CATEGORIES || [];
const LUXE_PRODUCTS   = window.LUXE_PRODUCTS   || [];


function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
  }[char]));
}

/* ── PKR currency formatter ── */
function fmt(amount) {
  return 'PKR\u00a0' + Math.round(Number(amount)).toLocaleString('en-PK');
}

function categoryLabel(category) {
  return (LUXE_CATEGORIES.find((c) => c.id === category)?.label || category || 'Tech');
}

function productPlaceholder(product) {
  const title    = escapeHTML(product?.name || 'PulseTech');
  const category = escapeHTML(categoryLabel(product?.category));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1200" viewBox="0 0 900 1200">
    <defs><linearGradient id="bg" x1="0" x2="1" y1="0" y2="1">
      <stop offset="0" stop-color="#FAF6F2"/><stop offset="0.55" stop-color="#F0DDD6"/><stop offset="1" stop-color="#EDD5D9"/>
    </linearGradient></defs>
    <rect width="900" height="1200" fill="url(#bg)"/>
    <circle cx="450" cy="420" r="190" fill="#fff" opacity="0.42"/>
    <path d="M330 480c34-110 206-110 240 0l55 330H275l55-330z" fill="#fff" opacity="0.72"/>
    <text x="450" y="930" text-anchor="middle" font-family="Georgia,serif" font-size="58" fill="#2d2d2d">${title}</text>
    <text x="450" y="1005" text-anchor="middle" font-family="Arial,sans-serif" font-size="28" letter-spacing="8" fill="#C9848F">${category.toUpperCase()}</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function getProductById(id) {
  return LUXE_PRODUCTS.find((p) => p.id === String(id));
}

function resolveProduct(input) {
  const base    = typeof input === 'object' ? input : { id: input };
  const product = getProductById(base.id);
  const merged  = { ...(product || {}), ...base };
  merged.id       = String(merged.id || '');
  merged.name     = merged.name     || product?.name     || 'PulseTech Product';
  merged.category = merged.category || product?.category || 'tech';
  merged.price    = parseFloat(merged.price ?? product?.price ?? 0);
  merged.img      = merged.img   || merged.image  || product?.image || productPlaceholder(merged);
  merged.image    = merged.image || merged.img;
  return merged;
}

function getCart() {
  try { return JSON.parse(localStorage.getItem('lh_cart') || '[]').map((item) => ({ ...resolveProduct(item), qty: Math.max(1, parseInt(item.qty || 1, 10)) })); }
  catch { return []; }
}
function resetCartOnRefresh() {
  if (typeof performance === 'undefined') return;
  const nav = performance.getEntriesByType?.('navigation')?.[0];
  const isReload = nav?.type === 'reload' || performance.navigation?.type === 1;
  if (isReload) localStorage.removeItem('lh_cart');
}
function saveCart(cart) { localStorage.setItem('lh_cart', JSON.stringify(cart)); }

function getWishlist() {
  try { return JSON.parse(localStorage.getItem('lh_wishlist') || '[]').map((item) => resolveProduct(item)); }
  catch { return []; }
}
function saveWishlist(wishlist) { localStorage.setItem('lh_wishlist', JSON.stringify(wishlist)); }

function showToast(message, type) {
  let toast = document.getElementById('toast');
  if (!toast) { toast = document.createElement('div'); toast.id = 'toast'; toast.className = 'toast'; document.body.appendChild(toast); }
  toast.innerHTML = `<span class="toast-icon"><i class="fas ${type === 'danger' ? 'fa-trash-alt' : type === 'success' ? 'fa-check' : 'fa-heart'}"></i></span><span>${escapeHTML(message)}</span>`;
  toast.className = `toast${type ? ` ${type}` : ''}`;
  requestAnimationFrame(() => toast.classList.add('show'));
  clearTimeout(toast._hideTimer);
  toast._hideTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}

function updateBadges() {
  const cartTotal     = getCart().reduce((s, i) => s + i.qty, 0);
  const wishlistTotal = getWishlist().length;

  /* Pending orders count */
  let pendingTotal = 0;
  try {
    const orders = JSON.parse(localStorage.getItem('lh_orders') || '[]');
    pendingTotal = orders.filter((o) => o.status === 'pending' || o.status === 'confirmed' || o.status === 'shipped').length;
  } catch {}

  document.querySelectorAll('.cart-count').forEach((b) => { const changed = b.textContent !== String(cartTotal); b.textContent = cartTotal; if (changed && cartTotal > 0) { b.classList.add('bump'); setTimeout(() => b.classList.remove('bump'), 320); } });
  document.querySelectorAll('.wishlist-count').forEach((b) => { const changed = b.textContent !== String(wishlistTotal); b.textContent = wishlistTotal; if (changed && wishlistTotal > 0) { b.classList.add('bump'); setTimeout(() => b.classList.remove('bump'), 320); } });
  document.querySelectorAll('.orders-count-badge').forEach((b) => {
    b.textContent = pendingTotal;
    b.style.display = pendingTotal > 0 ? 'flex' : 'none';
    const changed = b.dataset.prev !== String(pendingTotal);
    b.dataset.prev = String(pendingTotal);
    if (changed && pendingTotal > 0) { b.classList.add('bump'); setTimeout(() => b.classList.remove('bump'), 320); }
  });
}

function addToCart(id, name, price, img, qty, category) {
  const product = resolveProduct({ id, name, price, img, category });
  const cart    = getCart();
  const existing = cart.find((item) => item.id === product.id);
  if (existing) { existing.qty += qty || 1; } else { cart.push({ id: product.id, name: product.name, price: product.price, img: product.img, category: product.category, qty: qty || 1 }); }
  saveCart(cart); updateBadges(); showToast(`${product.name} added to cart`, 'success');
}

function addToWishlist(id, name, price, img, category) {
  const product = resolveProduct({ id, name, price, img, category });
  const wishlist = getWishlist();
  const idx = wishlist.findIndex((item) => item.id === product.id);
  if (idx >= 0) { wishlist.splice(idx, 1); saveWishlist(wishlist); updateBadges(); markWishlisted(); showToast(`${product.name} removed from wishlist`, 'danger'); return false; }
  wishlist.push({ id: product.id, name: product.name, price: product.price, img: product.img, category: product.category });
  saveWishlist(wishlist); updateBadges(); markWishlisted(); showToast(`${product.name} saved to wishlist`, 'success'); return true;
}

function markWishlisted() {
  const ids = new Set(getWishlist().map((item) => item.id));
  document.querySelectorAll('.wishlist-btn[data-id], .btn-wishlist[data-id]').forEach((btn) => {
    const saved = ids.has(String(btn.dataset.id));
    btn.classList.toggle('wishlisted', saved);
    btn.setAttribute('aria-pressed', String(saved));
    if (btn.classList.contains('btn-wishlist')) {
      btn.innerHTML = saved ? '<i class="fas fa-heart"></i> SAVED TO WISHLIST' : '<i class="far fa-heart"></i> ADD TO WISHLIST';
    }
  });
}

function starsFor(rating) {
  const r = Math.round(rating || 0);
  return '★★★★★'.slice(0, r) + '☆☆☆☆☆'.slice(0, 5 - r);
}

function productCardHTML(product, options = {}) {
  const item       = resolveProduct(product);
  const badgeClass = item.badge?.toLowerCase() === 'sale' ? 'sale' : 'new';
  const cardClass  = options.fade === false ? 'product-card' : 'product-card fade-in';
  const oldPrice   = item.oldPrice ? `<span class="old-price">${fmt(item.oldPrice)}</span>` : '';
  return `
    <article class="${cardClass}" data-product-id="${escapeHTML(item.id)}" data-cat="${escapeHTML(item.category)}" data-price="${item.price}" data-popular="${item.popular || 0}">
      <div class="product-img-wrap">
        ${item.badge ? `<span class="product-badge ${badgeClass}">${escapeHTML(item.badge)}</span>` : ''}
        <a href="product.html?id=${encodeURIComponent(item.id)}" class="product-image-link" aria-label="View ${escapeHTML(item.name)}">
          <img src="${escapeHTML(item.img)}" data-fallback="${productPlaceholder(item)}" alt="${escapeHTML(item.name)}" loading="lazy" decoding="async" />
        </a>
        <div class="product-actions">
          <button class="action-btn wishlist-btn" data-id="${escapeHTML(item.id)}" aria-label="Save ${escapeHTML(item.name)} to wishlist" title="Wishlist"><i class="far fa-heart"></i></button>
          <button class="action-btn quickview-btn" data-id="${escapeHTML(item.id)}" aria-label="Quick view ${escapeHTML(item.name)}" title="Quick View"><i class="far fa-eye"></i></button>
        </div>
      </div>
      <div class="product-info">
        <span class="product-category">${escapeHTML(categoryLabel(item.category))}</span>
        <a href="product.html?id=${encodeURIComponent(item.id)}"><h3 class="product-name">${escapeHTML(item.name)}</h3></a>
        <div class="product-rating" aria-label="${item.rating || 5} out of 5 stars">
          <span class="stars" aria-hidden="true">${starsFor(item.rating || 5)}</span>
          <span class="rating-count">(${item.reviews || 0})</span>
        </div>
        <div class="product-price">${fmt(item.price)} ${oldPrice}</div>
      </div>
      <button class="product-card-atc" data-id="${escapeHTML(item.id)}" aria-label="Add ${escapeHTML(item.name)} to cart">
        <i class="fas fa-shopping-bag"></i><span>Add to Cart</span>
      </button>
    </article>`;
}

function skeletonCards(count = 8) {
  return Array.from({ length: count }, () => `<div class="product-skeleton" aria-hidden="true"><div class="skeleton-img"></div><div class="skeleton-line short"></div><div class="skeleton-line"></div><div class="skeleton-line mini"></div></div>`).join('');
}

function hydrateImages(scope = document) {
  scope.querySelectorAll('img').forEach((img) => {
    if (!img.closest('.hero') && !img.hasAttribute('loading')) img.loading = 'lazy';
    if (!img.hasAttribute('decoding')) img.decoding = 'async';
    img.addEventListener('error', () => { const fb = img.dataset.fallback || productPlaceholder({ name: img.alt || 'PulseTech', category: 'tech' }); if (img.src !== fb) img.src = fb; }, { once: true });
  });
}

function observeFadeIns(scope = document) {
  const faders = scope.querySelectorAll('.fade-in:not(.visible)');
  if (!('IntersectionObserver' in window)) { faders.forEach((el) => el.classList.add('visible')); return; }
  const observer = new IntersectionObserver((entries) => { entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); } }); }, { threshold: 0.08 });
  faders.forEach((el) => observer.observe(el));
}


function renderHomeProducts() {
  const grid = document.querySelector('.new-collection .products-grid');
  const tabs = document.querySelector('.new-collection .collection-tabs');
  if (!grid) return;
  let active = 'all';

  /* Build tabs from LUXE_CATEGORIES */
  if (tabs) {
    tabs.innerHTML = LUXE_CATEGORIES.map((c) =>
      `<button class="tab-btn${c.id === 'all' ? ' active' : ''}" data-tab="${c.id}">${c.label}</button>`
    ).join('');
  }

  function draw() {
    /* On mobile, show fewer products to reduce scrolling */
    const isMobile = window.innerWidth <= 768;
    const limit = isMobile ? 8 : 16;
    const catLimit = isMobile ? 6 : 12;
    const pool = active === 'all'
      ? LUXE_PRODUCTS.slice(0, limit)
      : LUXE_PRODUCTS.filter((p) => p.category === active).slice(0, catLimit);

    if (pool.length === 0) {
      grid.innerHTML = '<p style="color:var(--light-text);text-align:center;padding:40px;grid-column:1/-1;">No products in this category.</p>';
      return;
    }
    grid.innerHTML = pool.map((item) => productCardHTML(item)).join('');
    hydrateImages(grid);
    markWishlisted();
    observeFadeIns(grid);
  }

  grid.innerHTML = skeletonCards(8);
  setTimeout(draw, 180);

  tabs?.addEventListener('click', (e) => {
    const btn = e.target.closest('.tab-btn');
    if (!btn) return;
    active = btn.dataset.tab || 'all';
    tabs.querySelectorAll('.tab-btn').forEach((t) => t.classList.toggle('active', t === btn));
    grid.innerHTML = skeletonCards(4);
    setTimeout(draw, 120);
  });
}

function renderShopProducts() {
  const grid = document.getElementById('shopGrid');
  if (!grid) return;
  const tabsWrap   = document.querySelector('.shop-filter-tabs');
  const sortSelect = document.getElementById('sortFilter');
  const countEl    = document.getElementById('resultsCount');
  const noResults  = document.getElementById('shopNoResults');
  const urlCat     = new URLSearchParams(window.location.search).get('cat');
  let activeCat    = LUXE_CATEGORIES.some((c) => c.id === urlCat) ? urlCat : 'all';

  grid.innerHTML = skeletonCards(8);
  if (countEl) countEl.textContent = '...';

  setTimeout(() => {
    /* Build tabs */
    if (tabsWrap) {
      tabsWrap.innerHTML = LUXE_CATEGORIES.map((c) =>
        `<button class="shop-tab${c.id === activeCat ? ' active' : ''}" data-filter="${c.id}">${c.label}</button>`
      ).join('');
    }

    /* Build inline category dropdown if missing */
    const filters = document.querySelector('.shop-filters');
    if (filters && !document.getElementById('categoryFilter')) {
      filters.insertAdjacentHTML('afterbegin',
        `<div class="filter-group"><span class="filter-label">Category:</span>
         <select class="filter-select" id="categoryFilter" aria-label="Filter by category">
           ${LUXE_CATEGORIES.map((c) => `<option value="${c.id}">${c.label}</option>`).join('')}
         </select></div><div class="filter-divider"></div>`
      );
    }
    const catSelect = document.getElementById('categoryFilter');
    if (catSelect) catSelect.value = activeCat;

    function applyFilter() {
      const sort = sortSelect?.value || 'default';
      let products = activeCat === 'all'
        ? LUXE_PRODUCTS.slice()
        : LUXE_PRODUCTS.filter((p) => p.category === activeCat);

      if (sort === 'low')     products.sort((a, b) => a.price - b.price);
      if (sort === 'high')    products.sort((a, b) => b.price - a.price);
      if (sort === 'popular') products.sort((a, b) => (b.popular || 0) - (a.popular || 0));

      grid.innerHTML = products.length
        ? products.map((p) => productCardHTML(p)).join('')
        : '<p style="color:var(--light-text);text-align:center;padding:40px;grid-column:1/-1;">No products found.</p>';

      if (countEl) countEl.textContent = products.length;
      noResults?.classList.toggle('hidden', products.length > 0);

      tabsWrap?.querySelectorAll('.shop-tab').forEach((t) =>
        t.classList.toggle('active', t.dataset.filter === activeCat)
      );
      if (catSelect && catSelect.value !== activeCat) catSelect.value = activeCat;

      hydrateImages(grid);
      markWishlisted();
      observeFadeIns(grid);
    }

    tabsWrap?.addEventListener('click', (e) => {
      const btn = e.target.closest('.shop-tab');
      if (!btn) return;
      activeCat = btn.dataset.filter || 'all';
      applyFilter();
    });
    catSelect?.addEventListener('change', () => { activeCat = catSelect.value; applyFilter(); });
    sortSelect?.addEventListener('change', applyFilter);

    document.querySelectorAll('.shop-cat-link').forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        activeCat = link.dataset.filter || 'all';
        applyFilter();
        document.querySelector('.shop-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    applyFilter();
  }, 220);
}


function ensureQuickViewModal() {
  let modal = document.getElementById('quickViewModal'); if (modal) return modal;
  document.body.insertAdjacentHTML('beforeend', `
    <div class="modal-backdrop quick-view-modal" id="quickViewModal" hidden>
      <div class="quick-view-panel" role="dialog" aria-modal="true" aria-labelledby="quickViewTitle">
        <button class="modal-close" type="button" data-close-modal aria-label="Close quick view"><i class="fas fa-times"></i></button>
        <div class="quick-view-img"><img src="" alt="" loading="lazy" decoding="async" /></div>
        <div class="quick-view-copy">
          <span class="product-category"></span>
          <h2 id="quickViewTitle"></h2>
          <div class="quick-view-price"></div>
          <p></p>
          <div class="quick-view-actions">
            <button class="btn-primary quick-view-add" type="button"><i class="fas fa-shopping-bag"></i> Add to Cart</button>
            <button class="btn-outline quick-view-wishlist" type="button"><i class="far fa-heart"></i> Wishlist</button>
          </div>
        </div>
      </div>
    </div>`);
  modal = document.getElementById('quickViewModal');
  modal.addEventListener('click', (e) => { if (e.target === modal || e.target.closest('[data-close-modal]')) closeModal(modal); });
  return modal;
}

function openQuickView(id) {
  const product = resolveProduct(id);
  const modal   = ensureQuickViewModal();
  const img     = modal.querySelector('.quick-view-img img');
  img.src = product.img; img.alt = product.name; img.dataset.fallback = productPlaceholder(product);
  modal.querySelector('.product-category').textContent  = categoryLabel(product.category);
  modal.querySelector('#quickViewTitle').textContent    = product.name;
  modal.querySelector('.quick-view-price').textContent  = fmt(product.price);
  modal.querySelector('p').textContent                  = product.description || 'A curated PulseTech essential for your tech needs.';
  modal.querySelector('.quick-view-add').dataset.id     = product.id;
  modal.querySelector('.quick-view-wishlist').dataset.id = product.id;
  modal.hidden = false;
  requestAnimationFrame(() => modal.classList.add('show'));
  hydrateImages(modal);
}

function closeModal(modal) {
  modal.classList.remove('show');
  setTimeout(() => { modal.hidden = true; }, 180);
}

function ensureConfirmModal() {
  let modal = document.getElementById('confirmModal'); if (modal) return modal;
  document.body.insertAdjacentHTML('beforeend', `
    <div class="modal-backdrop confirm-modal" id="confirmModal" hidden>
      <div class="confirm-panel" role="dialog" aria-modal="true" aria-labelledby="confirmTitle">
        <button class="modal-close" type="button" data-confirm-cancel aria-label="Close"><i class="fas fa-times"></i></button>
        <div class="confirm-icon"><i class="fas fa-shopping-bag"></i></div>
        <h2 id="confirmTitle">Are you sure?</h2>
        <p id="confirmMessage">This action cannot be undone.</p>
        <div class="confirm-actions">
          <button class="btn-outline" type="button" data-confirm-cancel>Cancel</button>
          <button class="btn-primary" type="button" data-confirm-ok>Confirm</button>
        </div>
      </div>
    </div>`);
  modal = document.getElementById('confirmModal');
  modal.addEventListener('click', (e) => { if (e.target === modal || e.target.closest('[data-confirm-cancel]')) { closeModal(modal); modal._resolve?.(false); } });
  return modal;
}

function showConfirm(title, message) {
  return new Promise((resolve) => {
    const modal = ensureConfirmModal();
    document.getElementById('confirmTitle').textContent   = title;
    document.getElementById('confirmMessage').textContent = message;
    modal._resolve = resolve;
    modal.hidden = false;
    requestAnimationFrame(() => modal.classList.add('show'));
    const okBtn = modal.querySelector('[data-confirm-ok]');
    const handler = () => { closeModal(modal); resolve(true); okBtn.removeEventListener('click', handler); };
    okBtn.addEventListener('click', handler);
  });
}

/* ── Global delegated event handler ── */
document.addEventListener('click', (e) => {
  /* Quick-view add to cart */
  const qvAdd = e.target.closest('.quick-view-add');
  if (qvAdd) { const p = resolveProduct(qvAdd.dataset.id); addToCart(p.id, p.name, p.price, p.img, 1, p.category); return; }
  /* Quick-view wishlist */
  const qvWl = e.target.closest('.quick-view-wishlist');
  if (qvWl) { const p = resolveProduct(qvWl.dataset.id); addToWishlist(p.id, p.name, p.price, p.img, p.category); return; }
  /* Card ATC */
  const atcBtn = e.target.closest('.product-card-atc');
  if (atcBtn) { const p = resolveProduct(atcBtn.dataset.id); addToCart(p.id, p.name, p.price, p.img, 1, p.category); return; }
  /* Quick-add */
  const qaBtn = e.target.closest('.quickadd-btn');
  if (qaBtn) { const p = resolveProduct({ id: qaBtn.dataset.id, name: qaBtn.dataset.name, price: qaBtn.dataset.price, img: qaBtn.dataset.img }); addToCart(p.id, p.name, p.price, p.img, 1, p.category); return; }
  /* Wishlist */
  const wlBtn = e.target.closest('.wishlist-btn');
  if (wlBtn) { const p = resolveProduct({ id: wlBtn.dataset.id, name: wlBtn.dataset.name, price: wlBtn.dataset.price, img: wlBtn.dataset.img }); addToWishlist(p.id, p.name, p.price, p.img, p.category); return; }
  /* Quick-view open */
  const qvBtn = e.target.closest('.quickview-btn');
  if (qvBtn) { openQuickView(qvBtn.dataset.id); return; }
});

/* ── Navbar scroll + back-to-top ── */
window.addEventListener('scroll', () => {
  document.getElementById('navbar')?.classList.toggle('scrolled', window.scrollY > 40);
  document.querySelector('.back-to-top')?.classList.toggle('visible', window.scrollY > 300);
}, { passive: true });
document.querySelector('.back-to-top')?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

/* ── Hamburger ── */
(function () {
  const hamburger  = document.querySelector('.hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  if (!hamburger || !mobileMenu) return;
  hamburger.addEventListener('click', () => { hamburger.classList.toggle('open'); mobileMenu.classList.toggle('open'); });
  document.addEventListener('click', (e) => { if (!hamburger.contains(e.target) && !mobileMenu.contains(e.target)) { hamburger.classList.remove('open'); mobileMenu.classList.remove('open'); } });
})();

/* ── Smooth nav links ── */
document.querySelectorAll('.smooth-link').forEach((link) => {
  link.addEventListener('click', (e) => {
    const target = document.querySelector(link.getAttribute('href'));
    if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });
});

/* ── Home collection tabs (index.html) ── */
(function () {
  const tabs = document.querySelector('.new-collection .collection-tabs');
  if (!tabs) return;
  tabs.addEventListener('click', (e) => {
    const btn = e.target.closest('.tab-btn'); if (!btn) return;
    tabs.querySelectorAll('.tab-btn').forEach((t) => t.classList.remove('active'));
    btn.classList.add('active');
  });
})();

/* ── Active deals banner (admin-managed) — injected above the categories section on the homepage ── */
function renderActiveDealsBanner() {
  if (!window.LuxeStore) return;
  const deals = LuxeStore.getActiveDeals ? LuxeStore.getActiveDeals() : [];
  if (!deals.length) return;

  /* Only render on the homepage */
  const categoriesSection = document.querySelector('#categories');
  if (!categoriesSection) return;

  const banner = document.createElement('section');
  banner.className = 'admin-deals-strip fade-in';
  banner.innerHTML = `
    <div class="container">
      <div class="admin-deals-row">
        ${deals.slice(0, 3).map((d) => `
          <a href="${escapeHTML(d.link || 'shop.html')}" class="admin-deal-card" ${d.image ? `style="background-image:url('${escapeHTML(d.image)}');"` : ''}>
            <div class="admin-deal-overlay"></div>
            <div class="admin-deal-content">
              ${d.discount ? `<span class="admin-deal-badge">${escapeHTML(d.discount)}% OFF</span>` : ''}
              <h3 class="admin-deal-title">${escapeHTML(d.title)}</h3>
              ${d.subtitle ? `<p class="admin-deal-sub">${escapeHTML(d.subtitle)}</p>` : ''}
              <span class="admin-deal-cta">Shop Now <i class="fas fa-arrow-right"></i></span>
            </div>
          </a>`).join('')}
      </div>
    </div>`;
  categoriesSection.parentNode.insertBefore(banner, categoriesSection);
  observeFadeIns(banner);
}

/* ── Init on DOMContentLoaded ── */
document.addEventListener('DOMContentLoaded', () => {
  resetCartOnRefresh();
  updateBadges();
  renderHomeProducts();
  renderShopProducts();
  renderActiveDealsBanner();   /* admin-managed deals banner */
  observeFadeIns();
  hydrateImages();
  markWishlisted();

  /* Accordion on product page */
  document.querySelectorAll('.accordion-header').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.accordion-item');
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.accordion-item.open').forEach((i) => i.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });

  /* Color & size selectors on product page */
  document.querySelectorAll('.color-swatch').forEach((sw) => sw.addEventListener('click', () => { document.querySelectorAll('.color-swatch').forEach((s) => s.classList.remove('active')); sw.classList.add('active'); }));
  document.querySelectorAll('.size-btn').forEach((btn) => btn.addEventListener('click', () => { document.querySelectorAll('.size-btn').forEach((b) => b.classList.remove('active')); btn.classList.add('active'); }));

  /* Qty control */
  document.querySelector('.qty-btn.qty-minus')?.addEventListener('click', () => { const v = document.querySelector('.qty-val'); if (v && parseInt(v.textContent) > 1) v.textContent = parseInt(v.textContent) - 1; });
  document.querySelector('.qty-btn.qty-plus')?.addEventListener('click', () => { const v = document.querySelector('.qty-val'); if (v) v.textContent = parseInt(v.textContent) + 1; });

  /* Contact form */
  document.querySelector('.contact-form')?.addEventListener('submit', (e) => { e.preventDefault(); showToast('Message sent! We\'ll be in touch soon.', 'success'); e.target.reset(); });
});
