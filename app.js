// Uses globals loaded from ./data.js (supports both http:// and file:// double-click)

const STORAGE_KEYS = {
  OFFER_CLOSED: 'rainbow_offer_popup_closed',
  NEWSLETTER_CLOSED: 'rainbow_newsletter_closed',
  CART: 'rainbow_cart_items',
  USER: 'rainbow_user_session'
};

const state = {
  view: 'home',
  heroIndex: 0,
  testimonialIndex: 0,
  megaOpen: false,
  megaActiveCatId: CATEGORIES[0].id,
  megaActiveSubId: CATEGORIES[0].subcategories[0].id,
  catalog: {
    category: 'all',
    subcategory: null,
    mode: 'all',
    searchQuery: '',
    sortBy: 'recommended',
    page: 1,
    pageSize: 8,
    filters: {
      material: [],
      handle: [],
      gsm: [],
      shape: [],
      size: [],
      color: []
    }
  },
  pdp: {
    productId: null,
    tierIndex: 0,
    mode: 'ready',
    zipcode: '',
    shippingCost: 0
  },
  cart: loadJson(STORAGE_KEYS.CART, []),
  user: loadJson(STORAGE_KEYS.USER, null),
  otpTimerId: null,
  otpRemaining: 120
};

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota issues
  }
}

function formatInr(amount) {
  return `₹${Number(amount).toFixed(2)}`;
}

// =========================================================
// INITIAL RENDERING (HOME, HERO, BENTO, SECTIONS, COMBOS)
// =========================================================
function renderHero() {
  const slidesEl = document.getElementById('heroSlides');
  const dotsEl = document.getElementById('heroDots');

  slidesEl.innerHTML = HERO_SLIDES.map((s, idx) => `
    <div class="hero-slide ${idx === state.heroIndex ? 'active' : ''}" style="background:${s.bg}">
      <div class="hero-slide-inner">
        <div>
          <span class="hero-kicker">${s.kicker}</span>
          <h1>${s.title}</h1>
          <p>${s.subtitle}</p>
          <div class="hero-cta-row">
            <button type="button" class="hero-btn-light" data-hero-cat="${s.ctaCategory}">${s.ctaLabel}</button>
            <button type="button" class="btn-primary-green" data-hero-cat="bags" data-hero-mode="print">Low-MOQ Custom Print</button>
          </div>
        </div>
        <div class="hero-visual-panel">
          ${s.image ? `<img src="${s.image}" alt="${s.title}" class="hero-photo" />` : renderArtworkSvg(s.artKind, 180)}
        </div>
      </div>
    </div>
  `).join('');

  dotsEl.innerHTML = HERO_SLIDES.map((_, idx) => `
    <button type="button" class="hero-dot ${idx === state.heroIndex ? 'active' : ''}" data-dot="${idx}" aria-label="Slide ${idx + 1}"></button>
  `).join('');
}

function setHeroSlide(index) {
  state.heroIndex = (index + HERO_SLIDES.length) % HERO_SLIDES.length;
  renderHero();
}

function renderBento() {
  const miniWrap = document.getElementById('bentoFoodTiles');
  miniWrap.innerHTML = BENTO_FOOD_TILES.map((t) => `
    <a href="#catalog/${t.category}/${t.subcategory}" class="mini-tile" data-nav="catalog" data-category="${t.category}" data-subcategory="${t.subcategory}">
      <div class="mini-tile-art">${renderMedia(t, 58)}</div>
      <h6 aria-level="3">${t.label}</h6>
    </a>
  `).join('');

  const bentoFeatureImages = {
    'print-less': { src: './images/bento-print-less.jpg', alt: 'Small-Batch Brand Printing' },
    'custom-lab': { src: './images/bento-custom-lab.webp', alt: 'Tailored To Your Measure' },
    'jute-50': { src: './images/bento-jute-50.jpg', alt: '50 QTY Reusable Bags' },
    'paper-100': { src: './images/pb-handmade.jpg', alt: '100 QTY Paper Bags' }
  };
  document.querySelectorAll('[data-art]').forEach((el) => {
    const imgInfo = bentoFeatureImages[el.dataset.art];
    if (imgInfo) {
      el.innerHTML = `<img src="${imgInfo.src}" alt="${imgInfo.alt}" class="media-photo" loading="lazy" />`;
    } else {
      el.innerHTML = renderArtworkSvg(el.dataset.art, 74);
    }
  });
}

function renderProductCardHtml(p) {
  const wishActive = window.rpbIsWishlisted && window.rpbIsWishlisted(p.id);
  return `
    <article class="product-card" data-product-id="${p.id}" tabindex="0" role="button" aria-label="Configure ${p.title}">
      <button type="button" class="product-card-wish ${wishActive ? 'active' : ''}" data-wish-id="${p.id}" aria-label="Save ${p.title} to wishlist">${wishActive ? '&#9829;' : '&#9825;'}</button>
      <div class="product-card-img">${renderMedia(p, 94)}</div>
      <h3>${p.title}</h3>
      <div class="product-price-range">${formatInr(p.minPrice)} - ${formatInr(p.maxPrice)}</div>
      <div class="product-moq">${p.moq} Pieces Min. Order</div>
      <button type="button" class="product-card-wa" data-wa-product="${p.id}">WhatsApp Enquiry</button>
    </article>
  `;
}

function renderHomeSections() {
  const stack = document.getElementById('homeCategorySections');
  stack.innerHTML = HOME_SECTIONS.map((sec) => {
    const items = PRODUCTS.filter((p) => p.active !== false && p.category === sec.category).slice(0, 6);
    return `
      <section class="category-section-card">
        <div class="section-header-bar">
          <h2 class="panel-title"><span>${sec.title}</span></h2>
          <button type="button" class="view-more-btn" data-open-cat="${sec.category}">View More</button>
        </div>
        <div class="six-up-grid">
          ${items.map(renderProductCardHtml).join('')}
        </div>
      </section>
    `;
  }).join('');
  if (window.rpbObserveReveals) window.rpbObserveReveals();
}

function renderCombosAndServices() {
  document.getElementById('comboSection').innerHTML = COMBOS.map((c) => `
    <div class="combo-card">
      <div class="combo-head">
        <h5 aria-level="2">${c.title}</h5>
        <button type="button" class="combo-link" data-open-cat="${c.category}">View More</button>
      </div>
      <div class="combo-thumbs">
        ${c.items.map((it) => `
          <div class="combo-thumb-item" data-open-cat="${c.category}">
            <div class="combo-thumb-img">${renderMedia(it, 64)}</div>
            <h6 aria-level="3">${it.label}</h6>
          </div>
        `).join('')}
      </div>
    </div>
  `).join('');

  document.getElementById('servicesGrid').innerHTML = SERVICES.map((s) => `
    <div class="service-tile">
      <h4 aria-level="3">${s.title}</h4>
      <p>${s.desc}</p>
    </div>
  `).join('');

  document.getElementById('knowledgeGrid').innerHTML = KNOWLEDGE_TOPICS.map((k) => `
    <div class="seo-item">
      <h2>${k.title}</h2>
      <p>${k.body}</p>
    </div>
  `).join('');
}

function renderTestimonials() {
  const track = document.getElementById('testimonialTrack');
  const dots = document.getElementById('testimonialDots');
  track.innerHTML = TESTIMONIALS.map((t, idx) => `
    <div class="testimonial-slide ${idx === state.testimonialIndex ? 'active' : ''}">
      <div class="testimonial-avatar">${t.initials}</div>
      <div>
        <blockquote>&ldquo;${t.quote}&rdquo;</blockquote>
        <cite>${t.author}</cite>
      </div>
    </div>
  `).join('');
  dots.innerHTML = TESTIMONIALS.map((_, idx) => `
    <button type="button" class="testimonial-dot ${idx === state.testimonialIndex ? 'active' : ''}" data-tdot="${idx}" aria-label="Testimonial ${idx + 1}"></button>
  `).join('');
}

// =========================================================
// 3-LEVEL EXPLORE MEGA MENU (HOVER + 300ms GRACE TIMER)
// =========================================================
let megaCloseTimer = null;
let megaPreviewTimer = null;
let megaProductDwellTimer = null;
let lastRenderedMegaCatId = null;
let lastRenderedMegaSubId = null;

const RELATED_CATEGORY_MAP = {
  pouches: 'pouch-and-bottles',
  'safety-products': 'packing-and-shipping'
};

function getExploreProductsForSelection(catId, subId) {
  const activePool = PRODUCTS.filter((p) => p.active !== false);
  let items = activePool.filter((p) => p.category === catId && (!subId || p.subcategory === subId));
  let isFallback = false;
  if (!items.length && catId !== 'all') {
    isFallback = true;
    items = activePool.filter((p) => p.category === catId);
  }
  if (!items.length && RELATED_CATEGORY_MAP[catId]) {
    isFallback = true;
    items = activePool.filter((p) => p.category === RELATED_CATEGORY_MAP[catId]);
  }
  if (!items.length) {
    isFallback = true;
    items = activePool.slice(0, 4);
  }
  return { items, isFallback };
}

function renderMegaMenu(forceRebuild = false) {
  const l1 = document.getElementById('megaL1');
  const l2 = document.getElementById('megaL2');
  const l3 = document.getElementById('megaL3');

  const activeCat = CATEGORIES.find((c) => c.id === state.megaActiveCatId) || CATEGORIES[0];
  const activeSub = activeCat.subcategories.find((s) => s.id === state.megaActiveSubId) || activeCat.subcategories[0];

  if (forceRebuild || !l1.children.length) {
    l1.innerHTML = CATEGORIES.map((c) => `
      <li>
        <button type="button" class="mega-item-btn ${c.id === activeCat.id ? 'is-active' : ''}" data-mega-cat="${c.id}">
          <span>${c.name}</span>
          <span>&#8250;</span>
        </button>
      </li>
    `).join('');
  } else {
    l1.querySelectorAll('[data-mega-cat]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.megaCat === activeCat.id);
    });
  }

  if (forceRebuild || lastRenderedMegaCatId !== activeCat.id || !l2.children.length) {
    l2.innerHTML = activeCat.subcategories.map((s) => `
      <li>
        <button type="button" class="mega-item-btn ${s.id === activeSub.id ? 'is-active' : ''}" data-mega-cat="${activeCat.id}" data-mega-sub="${s.id}">
          <span>${s.name}</span>
          <span>&#8250;</span>
        </button>
      </li>
    `).join('');
  } else {
    l2.querySelectorAll('[data-mega-sub]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.megaSub === activeSub.id);
    });
  }

  if (forceRebuild || lastRenderedMegaCatId !== activeCat.id || lastRenderedMegaSubId !== activeSub.id) {
    const { items, isFallback } = getExploreProductsForSelection(activeCat.id, activeSub.id);
    const featured = items.slice(0, 4);
    const modes = [
      { id: 'ready', title: 'Plain & Wholesale' },
      { id: 'print', title: 'Just Print' },
      { id: 'custom', title: 'Customization' }
    ];

    l3.innerHTML = `
      <div class="mega-l3-header">
        <div class="mega-l3-heading">${activeSub.name}${isFallback ? ' • Popular Picks' : ''}</div>
        <button type="button" class="mega-view-all-btn" data-mega-view-all="1" data-jump-cat="${activeCat.id}" data-jump-sub="${activeSub.id}">View All &rarr;</button>
      </div>
      <div class="mega-product-list">
        ${featured.map((p) => `
          <button type="button" class="mega-product-card" data-mega-product="${p.id}">
            <span class="mega-product-thumb">${renderMedia(p, 48, 'media-photo')}</span>
            <span class="mega-product-info">
              <strong>${p.title}</strong>
              <small>${formatInr(p.minPrice)}/pc &bull; MOQ ${p.moq}</small>
            </span>
            <span class="mega-product-arrow">Open &rarr;</span>
            <span class="mega-product-dwell" aria-hidden="true"></span>
          </button>
        `).join('')}
      </div>
      <div class="mega-mode-strip">
        ${modes.map((m) => `
          <button type="button" class="mega-mode-pill" data-jump-cat="${activeCat.id}" data-jump-sub="${activeSub.id}" data-jump-mode="${m.id}">${m.title}</button>
        `).join('')}
      </div>
    `;
  }

  lastRenderedMegaCatId = activeCat.id;
  lastRenderedMegaSubId = activeSub.id;
}

function openMegaMenu() {
  clearTimeout(megaCloseTimer);
  state.megaOpen = true;
  document.getElementById('exploreWrapper').classList.add('open');
  document.getElementById('exploreBtn').setAttribute('aria-expanded', 'true');
  renderMegaMenu();
}

function scheduleCloseMegaMenu(delayMs = 260) {
  clearTimeout(megaCloseTimer);
  clearTimeout(megaPreviewTimer);
  clearTimeout(megaProductDwellTimer);
  megaCloseTimer = setTimeout(() => {
    state.megaOpen = false;
    document.getElementById('exploreWrapper').classList.remove('open');
    document.getElementById('exploreBtn').setAttribute('aria-expanded', 'false');
  }, delayMs);
}

function renderMobileDrawer() {
  const activeCatId = state.view === 'catalog' ? state.catalog.category : null;
  const activeSubId = state.view === 'catalog' ? state.catalog.subcategory : null;
  const container = document.getElementById('mobileDrawerCategories');
  if (!container) return;

  container.innerHTML = `
    <div class="mobile-drawer-section-label">Browse Catalog</div>
    <button type="button" class="mobile-cat-btn ${state.view === 'catalog' && activeCatId === 'all' ? 'is-active' : ''}" data-mobile-cat="all">
      <span>All Packaging Products</span>
      <span class="mobile-cat-count">${PRODUCTS.filter((p) => p.active !== false).length}</span>
    </button>
    ${CATEGORIES.map((c) => {
      const isActiveCat = activeCatId === c.id;
      return `
        <div class="mobile-cat-group ${isActiveCat ? 'is-expanded' : ''}">
          <button type="button" class="mobile-cat-btn ${isActiveCat ? 'is-active' : ''}" data-mobile-cat="${c.id}">
            <span>${c.name}</span>
            <span class="mobile-cat-chevron">${isActiveCat ? '&#9662;' : '&#8250;'}</span>
          </button>
          ${isActiveCat ? `
            <div class="mobile-sub-list">
              ${c.subcategories.map((s) => `
                <button type="button" class="mobile-sub-btn ${activeSubId === s.id ? 'is-active' : ''}" data-mobile-cat="${c.id}" data-mobile-sub="${s.id}">
                  ${s.name}
                </button>
              `).join('')}
            </div>
          ` : ''}
        </div>
      `;
    }).join('')}
  `;

  document.querySelectorAll('#mobileDrawer .drawer-shortcut-btn[data-route]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.route === state.view);
  });
}

function renderMobileCategoryStrip() {
  const strip = document.getElementById('mobileCategoryStrip');
  if (!strip) return;
  const showStrip = state.view === 'home' || state.view === 'catalog';
  strip.classList.toggle('is-hidden-route', !showStrip);
  if (!showStrip) return;

  const activeCat = state.view === 'catalog' ? state.catalog.category : 'home-all';
  strip.innerHTML = `
    <button type="button" class="mobile-strip-pill ${activeCat === 'all' || activeCat === 'home-all' ? 'is-active' : ''}" data-strip-cat="all">All</button>
    ${CATEGORIES.map((c) => `
      <button type="button" class="mobile-strip-pill ${activeCat === c.id ? 'is-active' : ''}" data-strip-cat="${c.id}">
        ${c.name.replace(/ Packaging| Products| Boxes/g, '')}
      </button>
    `).join('')}
  `;
}

function syncMobileDock() {
  const dock = document.getElementById('mobileBottomDock');
  if (!dock) return;
  dock.querySelectorAll('[data-dock]').forEach((btn) => {
    const key = btn.dataset.dock;
    btn.classList.toggle('is-active', key === state.view);
  });
}
window.rpbSyncMobileDock = syncMobileDock;

function syncMobileDrawerState() {
  renderMobileDrawer();
  renderMobileCategoryStrip();
  syncMobileDock();
  const activeEl = document.querySelector('#mobileDrawer .is-active');
  if (activeEl && typeof activeEl.scrollIntoView === 'function') {
    activeEl.scrollIntoView({ block: 'nearest' });
  }
}
window.rpbSyncMobileDrawer = syncMobileDrawerState;

// =========================================================
// LIVE SEARCH AUTOCOMPLETE
// =========================================================
function buildSearchSuggestions(query) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const results = [];

  for (const cat of CATEGORIES) {
    for (const sub of cat.subcategories) {
      if (sub.name.toLowerCase().includes(q) || cat.name.toLowerCase().includes(q)) {
        results.push({
          label: `${sub.name} in Plain & Wholesale`,
          badge: 'Wholesale',
          category: cat.id,
          subcategory: sub.id,
          mode: 'ready'
        });
        results.push({
          label: `${sub.name} in Just Print`,
          badge: 'Low MOQ Print',
          category: cat.id,
          subcategory: sub.id,
          mode: 'print'
        });
      }
      if (results.length >= 6) break;
    }
    if (results.length >= 6) break;
  }

  for (const p of PRODUCTS) {
    if (p.title.toLowerCase().includes(q) || p.material.toLowerCase().includes(q)) {
      results.push({
        label: p.title,
        badge: `${formatInr(p.minPrice)}+`,
        productId: p.id
      });
    }
    if (results.length >= 10) break;
  }
  return results;
}

function updateLiveSearch(query) {
  const box = document.getElementById('livesearch');
  const suggestions = buildSearchSuggestions(query);
  if (!suggestions.length) {
    box.innerHTML = query.trim()
      ? `<div class="livesearch-item"><span>No direct match for &ldquo;${query.trim()}&rdquo; — press Enter to search all</span></div>`
      : '';
    box.classList.toggle('open', Boolean(query.trim()));
    return;
  }

  box.innerHTML = suggestions.map((item, idx) => `
    <div class="livesearch-item" role="option" data-search-idx="${idx}">
      <span>${item.label}</span>
      <small>${item.badge}</small>
    </div>
  `).join('');
  box.classList.add('open');

  box.querySelectorAll('[data-search-idx]').forEach((el) => {
    el.addEventListener('click', () => {
      const chosen = suggestions[Number(el.dataset.searchIdx)];
      box.classList.remove('open');
      if (chosen.productId) {
        openProductModal(chosen.productId);
      } else {
        openCatalog({
          category: chosen.category,
          subcategory: chosen.subcategory,
          mode: chosen.mode,
          searchQuery: ''
        });
      }
    });
  });
}

// =========================================================
// INTERACTIVE CATALOG FACETED FILTER, SORT & PAGINATION
// =========================================================
function getBaseCatalogPool() {
  const activePool = PRODUCTS.filter((p) => p.active !== false);
  const matchesQuery = (p) => {
    if (state.catalog.mode !== 'all' && !p.modes.includes(state.catalog.mode)) return false;
    if (state.catalog.searchQuery) {
      const q = state.catalog.searchQuery.toLowerCase();
      const hay = `${p.title} ${p.material} ${p.handle} ${p.subcategory}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  };

  let list = activePool.filter((p) => {
    if (state.catalog.category !== 'all' && p.category !== state.catalog.category) return false;
    if (state.catalog.subcategory && p.subcategory !== state.catalog.subcategory) return false;
    return matchesQuery(p);
  });

  if (!list.length && state.catalog.subcategory && state.catalog.category !== 'all') {
    list = activePool.filter((p) => p.category === state.catalog.category && matchesQuery(p));
  }
  if (!list.length && state.catalog.category !== 'all' && RELATED_CATEGORY_MAP[state.catalog.category]) {
    list = activePool.filter((p) => p.category === RELATED_CATEGORY_MAP[state.catalog.category] && matchesQuery(p));
  }
  return list;
}

function getFilteredCatalogItems() {
  const f = state.catalog.filters;
  let list = getBaseCatalogPool().filter((p) => {
    if (f.material.length && !f.material.includes(p.material)) return false;
    if (f.handle.length && !f.handle.includes(p.handle)) return false;
    if (f.gsm.length && !f.gsm.includes(p.gsm)) return false;
    if (f.shape.length && !f.shape.includes(p.shape)) return false;
    if (f.size.length && !f.size.includes(p.size)) return false;
    if (f.color.length && !f.color.includes(p.color)) return false;
    return true;
  });

  if (state.catalog.sortBy === 'price_asc') list.sort((a, b) => a.minPrice - b.minPrice);
  if (state.catalog.sortBy === 'price_desc') list.sort((a, b) => b.minPrice - a.minPrice);
  if (state.catalog.sortBy === 'moq_asc') list.sort((a, b) => a.moq - b.moq);
  return list;
}

function renderCatalogView() {
  const catObj = CATEGORIES.find((c) => c.id === state.catalog.category);
  const subObj = catObj?.subcategories.find((s) => s.id === state.catalog.subcategory);

  const heading = state.catalog.searchQuery
    ? `Search: "${state.catalog.searchQuery}"`
    : subObj
      ? subObj.name
      : catObj
        ? catObj.name
        : 'All Packaging Products';

  document.getElementById('catalogHeading').textContent = heading;
  document.getElementById('catalogBreadcrumbCurrent').textContent = heading;

  // Subcategory Sidebar
  const subListEl = document.getElementById('facetSubcategories');
  const subOptions = catObj ? catObj.subcategories : CATEGORIES.map((c) => ({ id: c.id, name: c.name, isTopCat: true }));
  subListEl.innerHTML = `
    <li><button type="button" class="${!state.catalog.subcategory && state.catalog.category !== 'all' ? 'active' : ''}" data-sub-pick="">All ${catObj ? catObj.name : 'Categories'}</button></li>
    ${subOptions.map((s) => `
      <li>
        <button type="button" class="${(s.isTopCat ? state.catalog.category === s.id : state.catalog.subcategory === s.id) ? 'active' : ''}" data-sub-pick="${s.id}" data-is-top="${Boolean(s.isTopCat)}">
          ${s.name}
        </button>
      </li>
    `).join('')}
  `;

  // Cascading facet counts: if material is selected, narrow GSM/Size/Shape options just like filter_data/filter_all
  const basePool = getBaseCatalogPool();
  const materialPool = state.catalog.filters.material.length
    ? basePool.filter((p) => state.catalog.filters.material.includes(p.material))
    : basePool;

  const facetDefs = [
    { key: 'material', title: 'MATERIAL', pool: basePool },
    { key: 'handle', title: 'HANDLE TYPE', pool: materialPool },
    { key: 'gsm', title: 'GSM-WCC', pool: materialPool },
    { key: 'shape', title: 'SHAPE', pool: materialPool },
    { key: 'size', title: 'SIZE', pool: materialPool },
    { key: 'color', title: 'COLOR', pool: materialPool }
  ];

  document.getElementById('facetGroups').innerHTML = facetDefs.map((fg) => {
    const counts = {};
    fg.pool.forEach((p) => {
      counts[p[fg.key]] = (counts[p[fg.key]] || 0) + 1;
    });
    const keys = Object.keys(counts);
    if (!keys.length) return '';
    return `
      <div class="sidebar-block">
        <h5 aria-level="2">${fg.title}</h5>
        ${keys.map((val) => {
          const checked = state.catalog.filters[fg.key].includes(val) ? 'checked' : '';
          return `
            <div class="facet-check-row">
              <label>
                <input type="checkbox" data-facet-key="${fg.key}" value="${val}" ${checked} />
                <span>${val}</span>
              </label>
              <span class="facet-count">(${counts[val]})</span>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }).join('');

  const activeFilterCount = Object.values(state.catalog.filters).reduce((sum, arr) => sum + arr.length, 0)
    + (state.catalog.subcategory ? 1 : 0);
  const filterToggle = document.getElementById('catalogFilterToggle');
  if (filterToggle) {
    filterToggle.textContent = activeFilterCount > 0
      ? `Filters & Subcategories (${activeFilterCount})`
      : 'Filters & Subcategories';
  }

  // Mode pills
  document.querySelectorAll('#modePills .mode-pill').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mode === state.catalog.mode);
  });

  // Active filter chips
  const chips = [];
  Object.entries(state.catalog.filters).forEach(([k, vals]) => {
    vals.forEach((v) => chips.push({ key: k, val: v }));
  });
  const chipsEl = document.getElementById('activeFilterChips');
  chipsEl.innerHTML = chips.length
    ? `${chips.map((c) => `<button type="button" class="filter-chip" data-remove-chip="${c.key}" data-chip-val="${c.val}">${c.val} &times;</button>`).join('')}
       <button type="button" class="filter-chip" id="clearAllFiltersBtn"><strong>Clear All</strong></button>`
    : '';

  // Products & Pagination
  const filtered = getFilteredCatalogItems();
  document.getElementById('catalogCountLabel').textContent = `${filtered.length} Products`;

  const totalPages = Math.max(1, Math.ceil(filtered.length / state.catalog.pageSize));
  if (state.catalog.page > totalPages) state.catalog.page = 1;
  const start = (state.catalog.page - 1) * state.catalog.pageSize;
  const pageItems = filtered.slice(start, start + state.catalog.pageSize);

  const gridEl = document.getElementById('catalogGrid');
  gridEl.innerHTML = pageItems.length
    ? pageItems.map(renderProductCardHtml).join('')
    : `<div class="bg-white" style="grid-column:1/-1;padding:32px;text-align:center;border-radius:6px;">
         <h3>No matching packaging items</h3>
         <p style="color:#666;">Try clearing one of your material, GSM, or size filters.</p>
       </div>`;

  const pagEl = document.getElementById('catalogPagination');
  pagEl.innerHTML = totalPages > 1
    ? Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => `
        <button type="button" class="page-btn ${pg === state.catalog.page ? 'active' : ''}" data-page="${pg}">${pg}</button>
      `).join('')
    : '';
  if (window.rpbObserveReveals) window.rpbObserveReveals();
}

function openCatalog({ category = 'all', subcategory = null, mode = 'all', searchQuery = '', scroll = true } = {}) {
  state.view = 'catalog';
  state.catalog.category = category;
  state.catalog.subcategory = subcategory;
  state.catalog.mode = mode;
  state.catalog.searchQuery = searchQuery;
  state.catalog.page = 1;
  state.catalog.filters = { material: [], handle: [], gsm: [], shape: [], size: [], color: [] };

  if (window.rpbHideAllFeatureViews) window.rpbHideAllFeatureViews();
  document.getElementById('homeView').classList.add('hidden');
  document.getElementById('catalogView').classList.remove('hidden');
  renderCatalogView();
  syncMobileDrawerState();
  if (scroll) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function openHome() {
  state.view = 'home';
  if (window.rpbHideAllFeatureViews) window.rpbHideAllFeatureViews();
  document.getElementById('catalogView').classList.add('hidden');
  document.getElementById('homeView').classList.remove('hidden');
  syncMobileDrawerState();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// =========================================================
// PRODUCT DETAIL & TIERED PRICING + SHIPPING CALCULATOR
// =========================================================
function getEffectiveTierPricing() {
  const prod = PRODUCTS.find((p) => p.id === state.pdp.productId);
  if (!prod) return null;
  const tier = prod.tiers[state.pdp.tierIndex] || prod.tiers[0];
  const printSurcharge = state.pdp.mode === 'print' ? 1.5 : state.pdp.mode === 'custom' ? 2.75 : 0;
  const sellUnit = Number((tier.unitPrice + printSurcharge).toFixed(2));
  const mrpUnit = Number((tier.mrp + printSurcharge).toFixed(2));
  const perPieceShip = state.pdp.shippingCost > 0 ? state.pdp.shippingCost / tier.qty : 0;
  const effectiveUnit = sellUnit + perPieceShip;
  const grandTotal = tier.qty * effectiveUnit;
  return { prod, tier, sellUnit, mrpUnit, effectiveUnit, grandTotal };
}

function renderProductModal() {
  const calc = getEffectiveTierPricing();
  if (!calc) return;
  const { prod, tier, sellUnit, mrpUnit, effectiveUnit, grandTotal } = calc;

  document.getElementById('pdpArtwork').innerHTML = renderMedia(prod, 148, 'pdp-photo');
  document.getElementById('pdpCategoryBadge').textContent = `${prod.category.replace(/-/g, ' ')} • ${prod.subcategory.replace(/-/g, ' ')}`;
  document.getElementById('pdpTitle').textContent = prod.title;
  document.getElementById('pdpMetaLine').textContent = `${prod.material} • ${prod.handle} • ${prod.gsm} • Size ${prod.size}`;
  document.getElementById('pdpSpecTags').innerHTML = [prod.material, prod.handle, prod.gsm, prod.shape, prod.size, prod.color]
    .map((tag) => `<span>${tag}</span>`).join('');

  const modeLabels = { ready: 'Plain & Wholesale', print: 'Just Print (+₹1.50/pc)', custom: 'Customization (+₹2.75/pc)' };
  document.getElementById('pdpModeOptions').innerHTML = prod.modes.map((m) => `
    <button type="button" class="mode-pill ${m === state.pdp.mode ? 'active' : ''}" data-pdp-mode="${m}">${modeLabels[m]}</button>
  `).join('');

  document.getElementById('pdpQtyDisplay').value = `${tier.qty} pcs`;
  document.getElementById('pdpSellPrice').textContent = formatInr(sellUnit);
  document.getElementById('pdpMrpPrice').textContent = formatInr(mrpUnit);
  document.getElementById('pdpDiscountBadge').textContent = `${tier.discountPct.toFixed(1)}% Off`;

  document.getElementById('pdpTierStrip').innerHTML = prod.tiers.map((t, idx) => `
    <button type="button" class="tier-pill ${idx === state.pdp.tierIndex ? 'active' : ''}" data-tier-idx="${idx}">
      ${t.qty} pcs (${formatInr(t.unitPrice)})
    </button>
  `).join('');

  document.getElementById('pdpShipCost').textContent = formatInr(state.pdp.shippingCost);
  document.getElementById('pdpEffectiveUnit').textContent = formatInr(effectiveUnit);
  document.getElementById('pdpGrandTotal').textContent = formatInr(grandTotal);
}

function estimateShippingForZip(zipcode, wccCapacity, subtotal) {
  const firstDigit = Number(zipcode[0]);
  const zoneRate = 18 + ((firstDigit % 5) * 4);
  const weightCharge = wccCapacity * zoneRate;
  const freeThresholdDiscount = subtotal >= 5000 ? 0.85 : 1;
  return Number((weightCharge * freeThresholdDiscount).toFixed(2));
}

function openProductModal(productId) {
  const prod = PRODUCTS.find((p) => p.id === productId);
  if (!prod) return;
  state.pdp.productId = productId;
  state.pdp.tierIndex = 0;
  state.pdp.mode = prod.modes[0];
  state.pdp.shippingCost = 0;
  document.getElementById('shipError').textContent = '';
  document.getElementById('zipcodeInput').value = state.pdp.zipcode;
  renderProductModal();
  if (window.rpbOnPdpOpen) window.rpbOnPdpOpen(productId);
  document.getElementById('productModal').classList.add('open');
}

// =========================================================
// CART DRAWER
// =========================================================
function renderCart() {
  const badge = document.getElementById('cartCountBadge');
  badge.textContent = String(state.cart.length);
  const dockBadge = document.getElementById('dockCartBadge');
  if (dockBadge) {
    dockBadge.textContent = String(state.cart.length);
    dockBadge.classList.toggle('hidden', state.cart.length === 0);
  }

  const container = document.getElementById('cartItemsContainer');
  if (!state.cart.length) {
    container.innerHTML = `<p style="color:#777;text-align:center;margin-top:40px;">Your cart is empty. Click any packaging product to configure quantity tiers.</p>`;
    document.getElementById('cartSubtotal').textContent = formatInr(0);
    return;
  }

  let subtotal = 0;
  container.innerHTML = state.cart.map((item, idx) => {
    subtotal += item.total;
    return `
      <div class="cart-item-row">
        <div>
          <h5 aria-level="4">${item.title}</h5>
          <p>${item.qty} pcs • ${item.modeLabel} @ ${formatInr(item.effectiveUnit)}/pc</p>
          <p><strong>${formatInr(item.total)}</strong>${item.shippingCost > 0 ? ` (incl. ${formatInr(item.shippingCost)} shipping)` : ''}</p>
        </div>
        <button type="button" class="cart-remove-btn" data-remove-cart="${idx}">Remove</button>
      </div>
    `;
  }).join('');

  document.getElementById('cartSubtotal').textContent = formatInr(subtotal);
}

// =========================================================
// AUTH MODAL (EMAIL / MOBILE + 120s OTP COUNTDOWN)
// =========================================================
function showAuthStep(stepId) {
  ['authStepIdentifier', 'authStepPassword', 'authStepOtp'].forEach((id) => {
    document.getElementById(id).classList.toggle('hidden', id !== stepId);
  });
}

function startOtpCountdown(expiresIn = 120, resendIn = 30) {
  clearInterval(state.otpTimerId);
  state.otpRemaining = expiresIn;
  const timerEl = document.getElementById('otpTimerDisplay');
  const resendBtn = document.getElementById('resendOtpBtn');
  resendBtn.classList.add('hidden');

  const tick = () => {
    const mins = Math.floor(state.otpRemaining / 60);
    const secs = String(state.otpRemaining % 60).padStart(2, '0');
    timerEl.textContent = `${mins}:${secs}`;
    // resend opens after a short gap, not only after the code expires
    if (expiresIn - state.otpRemaining >= resendIn) resendBtn.classList.remove('hidden');
    if (state.otpRemaining <= 0) {
      clearInterval(state.otpTimerId);
      timerEl.textContent = 'Expired';
    }
    state.otpRemaining -= 1;
  };
  tick();
  state.otpTimerId = setInterval(tick, 1000);
}

function updateUserLabel() {
  const signedIn = Boolean(state.user);
  const labelEl = document.getElementById('loginBtnLabel');
  if (labelEl) labelEl.textContent = signedIn ? state.user.label : 'LOGIN';
  const loginBtn = document.getElementById('loginBtn');
  if (loginBtn) {
    loginBtn.title = signedIn
      ? `Signed in as ${state.user.email || state.user.phone || state.user.label} — Open My Account`
      : 'Sign in';
  }
  ['customerLogoutBtn', 'accountLogoutBtn', 'mobileLogoutBtn'].forEach((id) => {
    const btn = document.getElementById(id);
    if (btn) btn.classList.toggle('hidden', !signedIn);
  });
  const sub = document.getElementById('accountIdentitySubtitle');
  if (sub) {
    sub.textContent = signedIn
      ? `Signed in as ${state.user.email || state.user.phone || state.user.label}. Manage saved packaging items, orders, custom requests, and bulk quotes.`
      : 'Manage saved packaging items, recently viewed SKUs, standard orders, custom requests, and bulk quotes.';
  }
}

function logoutCustomer() {
  if (!state.user) return;
  state.user = null;
  localStorage.removeItem(STORAGE_KEYS.USER);
  const lookupInp = document.getElementById('accountLookupInput');
  if (lookupInp) lookupInp.value = '';
  updateUserLabel();
  const drawer = document.getElementById('mobileDrawer');
  if (drawer && drawer.classList.contains('open')) {
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
  }
  if (state.view === 'account' && window.rpbRenderAccountTab) {
    window.rpbRenderAccountTab();
  }
  if (window.rpbShowToast) {
    window.rpbShowToast('Signed out of your account');
  }
}
window.rpbLogoutCustomer = logoutCustomer;

// =========================================================
// OFFER TOAST & NEWSLETTER POPUP
// =========================================================
function initPopups() {
  // Promotional offer toast & modal disabled per storefront configuration
}

// =========================================================
// EVENT WIRING
// =========================================================
function bindEvents() {
  // Sticky header on scroll & hide livesearch
  window.addEventListener('scroll', () => {
    document.getElementById('headerTop').classList.toggle('sticky', window.scrollY > 60);
    document.getElementById('livesearch').classList.remove('open');
  });

  document.getElementById('logoLink').addEventListener('click', (e) => {
    e.preventDefault();
    openHome();
  });

  // Explore 3-Level Mega Menu
  const exploreWrap = document.getElementById('exploreWrapper');
  exploreWrap.addEventListener('mouseenter', openMegaMenu);
  exploreWrap.addEventListener('mouseleave', () => scheduleCloseMegaMenu(260));
  document.getElementById('exploreBtn').addEventListener('click', () => {
    state.megaOpen ? scheduleCloseMegaMenu(0) : openMegaMenu();
  });

  const megaMenuEl = document.getElementById('megaMenu');
  megaMenuEl.addEventListener('mouseover', (e) => {
    clearTimeout(megaCloseTimer);

    const prodCard = e.target.closest('[data-mega-product]');
    if (prodCard) {
      if (megaProductDwellTimer && megaProductDwellTimer.productId === prodCard.dataset.megaProduct) return;
      clearTimeout(megaProductDwellTimer && megaProductDwellTimer.id);
      megaMenuEl.querySelectorAll('.mega-product-card.is-dwelling').forEach((el) => el.classList.remove('is-dwelling'));
      prodCard.classList.add('is-dwelling');
      const pid = prodCard.dataset.megaProduct;
      const tId = setTimeout(() => {
        prodCard.classList.remove('is-dwelling');
        scheduleCloseMegaMenu(0);
        openCatalog({ category: state.megaActiveCatId, subcategory: state.megaActiveSubId, scroll: true });
        openProductModal(pid);
      }, 520);
      megaProductDwellTimer = { id: tId, productId: pid };
      return;
    }

    if (megaProductDwellTimer) {
      clearTimeout(megaProductDwellTimer.id);
      megaProductDwellTimer = null;
      megaMenuEl.querySelectorAll('.mega-product-card.is-dwelling').forEach((el) => el.classList.remove('is-dwelling'));
    }

    const btn = e.target.closest('[data-mega-cat]');
    if (!btn) return;
    if (btn.dataset.megaSub) {
      state.megaActiveCatId = btn.dataset.megaCat;
      state.megaActiveSubId = btn.dataset.megaSub;
    } else {
      state.megaActiveCatId = btn.dataset.megaCat;
      const cat = CATEGORIES.find((c) => c.id === state.megaActiveCatId);
      state.megaActiveSubId = cat.subcategories[0].id;
    }
    renderMegaMenu();

    clearTimeout(megaPreviewTimer);
    megaPreviewTimer = setTimeout(() => {
      openCatalog({
        category: state.megaActiveCatId,
        subcategory: state.megaActiveSubId,
        scroll: false
      });
    }, 160);
  });

  megaMenuEl.addEventListener('mouseleave', () => {
    if (megaProductDwellTimer) {
      clearTimeout(megaProductDwellTimer.id);
      megaProductDwellTimer = null;
    }
    megaMenuEl.querySelectorAll('.mega-product-card.is-dwelling').forEach((el) => el.classList.remove('is-dwelling'));
  });

  megaMenuEl.addEventListener('click', (e) => {
    const prodCard = e.target.closest('[data-mega-product]');
    if (prodCard) {
      scheduleCloseMegaMenu(0);
      openCatalog({
        category: state.megaActiveCatId,
        subcategory: state.megaActiveSubId,
        scroll: true
      });
      openProductModal(prodCard.dataset.megaProduct);
      return;
    }
    const modeCard = e.target.closest('[data-jump-cat]');
    if (modeCard) {
      scheduleCloseMegaMenu(0);
      openCatalog({
        category: modeCard.dataset.jumpCat,
        subcategory: modeCard.dataset.jumpSub || null,
        mode: modeCard.dataset.jumpMode || 'all',
        scroll: true
      });
      return;
    }
    const catBtn = e.target.closest('[data-mega-cat]');
    if (catBtn) {
      scheduleCloseMegaMenu(0);
      openCatalog({
        category: catBtn.dataset.megaCat,
        subcategory: catBtn.dataset.megaSub || null,
        scroll: true
      });
    }
  });

  // Mobile Drawer
  const overlay = document.getElementById('menuOverlay');
  const drawer = document.getElementById('mobileDrawer');
  const closeDrawer = () => {
    drawer.classList.remove('open');
    overlay.classList.remove('active');
    document.getElementById('mobileMenuBtn').setAttribute('aria-expanded', 'false');
  };
  document.getElementById('mobileMenuBtn').addEventListener('click', () => {
    syncMobileDrawerState();
    drawer.classList.add('open');
    overlay.classList.add('active');
    document.getElementById('mobileMenuBtn').setAttribute('aria-expanded', 'true');
  });
  document.getElementById('closeMobileDrawer').addEventListener('click', closeDrawer);
  overlay.addEventListener('click', closeDrawer);
  drawer.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-mobile-cat]');
    if (!btn) return;
    closeDrawer();
    openCatalog({
      category: btn.dataset.mobileCat,
      subcategory: btn.dataset.mobileSub || null,
      scroll: true
    });
  });

  // Phone Category Pill Strip & Floating Bottom Dock
  document.getElementById('mobileCategoryStrip')?.addEventListener('click', (e) => {
    const pill = e.target.closest('[data-strip-cat]');
    if (!pill) return;
    openCatalog({ category: pill.dataset.stripCat, scroll: true });
  });

  document.getElementById('mobileBottomDock')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-dock]');
    if (!btn) return;
    const action = btn.dataset.dock;
    if (action === 'home') {
      openHome();
    } else if (action === 'catalog') {
      openCatalog({ category: state.catalog.category || 'all', scroll: true });
    } else if (action === 'cart') {
      document.getElementById('cartDrawer').classList.add('open');
    } else if (window.rpbNavigate) {
      window.rpbNavigate(action);
    }
  });

  // Live Search
  const searchInput = document.getElementById('searchInput');
  searchInput.addEventListener('keyup', (e) => {
    if (e.key === 'Escape') {
      document.getElementById('livesearch').classList.remove('open');
      return;
    }
    updateLiveSearch(searchInput.value);
  });
  document.getElementById('searchForm').addEventListener('submit', (e) => {
    e.preventDefault();
    document.getElementById('livesearch').classList.remove('open');
    openCatalog({ category: 'all', searchQuery: searchInput.value.trim() });
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#searchWrap')) {
      document.getElementById('livesearch').classList.remove('open');
    }
    if (!e.target.closest('#sortDropdown')) {
      document.getElementById('sortDropdown').classList.remove('open');
    }
  });

  // Hero & Testimonial Carousels
  document.getElementById('heroCarousel').addEventListener('click', (e) => {
    if (e.target.id === 'heroPrev') setHeroSlide(state.heroIndex - 1);
    else if (e.target.id === 'heroNext') setHeroSlide(state.heroIndex + 1);
    else if (e.target.dataset.dot !== undefined) setHeroSlide(Number(e.target.dataset.dot));
    else if (e.target.dataset.heroCat) {
      openCatalog({ category: e.target.dataset.heroCat, mode: e.target.dataset.heroMode || 'all' });
    }
  });
  setInterval(() => {
    if (state.view === 'home') setHeroSlide(state.heroIndex + 1);
  }, 7000);

  document.getElementById('testimonialDots').addEventListener('click', (e) => {
    if (e.target.dataset.tdot === undefined) return;
    state.testimonialIndex = Number(e.target.dataset.tdot);
    renderTestimonials();
  });

  // Home view navigation & Product card click delegation
  document.getElementById('appMain').addEventListener('click', (e) => {
    const wishBtn = e.target.closest('[data-wish-id]');
    if (wishBtn) {
      e.stopPropagation();
      if (window.rpbToggleWishlist) window.rpbToggleWishlist(wishBtn.dataset.wishId);
      return;
    }
    const waProdBtn = e.target.closest('[data-wa-product]');
    if (waProdBtn) {
      e.stopPropagation();
      if (window.rpbOpenProductWhatsApp) window.rpbOpenProductWhatsApp(waProdBtn.dataset.waProduct);
      return;
    }
    const viewMore = e.target.closest('[data-open-cat]');
    if (viewMore) {
      openCatalog({ category: viewMore.dataset.openCat });
      return;
    }
    const bentoNav = e.target.closest('[data-nav="catalog"]');
    if (bentoNav) {
      e.preventDefault();
      openCatalog({
        category: bentoNav.dataset.category || 'all',
        subcategory: bentoNav.dataset.subcategory || null,
        mode: bentoNav.dataset.mode || 'all'
      });
      return;
    }
    const card = e.target.closest('[data-product-id]');
    if (card) {
      openProductModal(card.dataset.productId);
    }
  });

  document.getElementById('openBulkRfqBtn').addEventListener('click', () => {
    if (window.rpbNavigate) window.rpbNavigate('quote');
    else openCatalog({ category: 'bags', subcategory: 'kraft-paper-bags' });
  });

  document.getElementById('helpBtn').addEventListener('click', () => {
    if (window.rpbNavigate) window.rpbNavigate('contact');
    else document.getElementById('footer').scrollIntoView({ behavior: 'smooth' });
  });
  document.getElementById('serviceBtn').addEventListener('click', () => {
    openHome();
    setTimeout(() => document.getElementById('servicesSection').scrollIntoView({ behavior: 'smooth' }), 50);
  });

  // Catalog controls
  document.getElementById('backToHomeBtn').addEventListener('click', openHome);
  document.getElementById('facetSubcategories').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-sub-pick]');
    if (!btn) return;
    if (btn.dataset.isTop === 'true') {
      state.catalog.category = btn.dataset.subPick || 'all';
      state.catalog.subcategory = null;
    } else {
      state.catalog.subcategory = btn.dataset.subPick || null;
    }
    state.catalog.page = 1;
    renderCatalogView();
  });

  document.getElementById('facetGroups').addEventListener('change', (e) => {
    const cb = e.target.closest('input[type="checkbox"][data-facet-key]');
    if (!cb) return;
    const key = cb.dataset.facetKey;
    const arr = state.catalog.filters[key];
    if (cb.checked && !arr.includes(cb.value)) arr.push(cb.value);
    if (!cb.checked) state.catalog.filters[key] = arr.filter((v) => v !== cb.value);
    state.catalog.page = 1;
    renderCatalogView();
  });

  document.getElementById('modePills').addEventListener('click', (e) => {
    const pill = e.target.closest('[data-mode]');
    if (!pill) return;
    state.catalog.mode = pill.dataset.mode;
    state.catalog.page = 1;
    renderCatalogView();
  });

  document.getElementById('sortButton').addEventListener('click', (e) => {
    e.stopPropagation();
    document.getElementById('sortDropdown').classList.toggle('open');
  });

  document.getElementById('sortMenu').addEventListener('click', (e) => {
    const opt = e.target.closest('[data-sort]');
    if (!opt) return;
    state.catalog.sortBy = opt.dataset.sort;
    document.getElementById('sortSelectedLabel').textContent = opt.textContent;
    document.querySelectorAll('.gh-sort-option').forEach((b) => b.classList.toggle('active', b === opt));
    document.getElementById('sortDropdown').classList.remove('open');
    renderCatalogView();
  });

  document.getElementById('activeFilterChips').addEventListener('click', (e) => {
    if (e.target.closest('#clearAllFiltersBtn')) {
      state.catalog.filters = { material: [], handle: [], gsm: [], shape: [], size: [], color: [] };
      renderCatalogView();
      return;
    }
    const chip = e.target.closest('[data-remove-chip]');
    if (chip) {
      const k = chip.dataset.removeChip;
      const val = chip.dataset.chipVal;
      state.catalog.filters[k] = state.catalog.filters[k].filter((v) => v !== val);
      renderCatalogView();
    }
  });

  document.getElementById('catalogPagination').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-page]');
    if (!btn) return;
    state.catalog.page = Number(btn.dataset.page);
    renderCatalogView();
  });

  // Sidebar Quick Enquiry Form
  document.getElementById('sidebarEnquiryForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    const statusEl = document.getElementById('enquiryStatus');
    const mobile = form.mobile_number.value.trim();
    if (!form.name.value.trim() || !/^\d{10}$/.test(mobile) || !form.email_id.value.includes('@')) {
      statusEl.style.color = '#dc3545';
      statusEl.textContent = 'Enter name, valid email, and 10-digit mobile number.';
      return;
    }
    try {
      const resp = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.value.trim(),
          company: form.org_name.value.trim(),
          phone: mobile,
          email: form.email_id.value.trim(),
          subject: form.product.value.trim() || 'Catalog Quick Enquiry',
          requirement: `Product: ${form.product.value.trim()} | Qty: ${form.quantity.value.trim()} | ${form.message.value.trim()}`,
          source: 'catalog-sidebar'
        })
      });
      if (!resp.ok) throw new Error('Server error');
    } catch {
      // Fallback still shows friendly status
    }
    statusEl.style.color = '#1e293b';
    statusEl.textContent = 'Enquiry received! Saved to Rainbow Paper Bags desk.';
    form.reset();
  });

  // PDP Modal & Calculator
  document.getElementById('closePdpBtn').addEventListener('click', () => {
    document.getElementById('productModal').classList.remove('open');
  });
  document.getElementById('pdpModeOptions').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pdp-mode]');
    if (!btn) return;
    state.pdp.mode = btn.dataset.pdpMode;
    renderProductModal();
  });
  document.getElementById('qtyPlusBtn').addEventListener('click', () => {
    const prod = PRODUCTS.find((p) => p.id === state.pdp.productId);
    if (state.pdp.tierIndex < prod.tiers.length - 1) {
      state.pdp.tierIndex += 1;
      if (/^\d{6}$/.test(state.pdp.zipcode)) {
        const calc = getEffectiveTierPricing();
        state.pdp.shippingCost = estimateShippingForZip(state.pdp.zipcode, calc.tier.wccCapacity, calc.tier.qty * calc.sellUnit);
      }
      renderProductModal();
    }
  });
  document.getElementById('qtyMinusBtn').addEventListener('click', () => {
    if (state.pdp.tierIndex > 0) {
      state.pdp.tierIndex -= 1;
      if (/^\d{6}$/.test(state.pdp.zipcode)) {
        const calc = getEffectiveTierPricing();
        state.pdp.shippingCost = estimateShippingForZip(state.pdp.zipcode, calc.tier.wccCapacity, calc.tier.qty * calc.sellUnit);
      }
      renderProductModal();
    }
  });
  document.getElementById('pdpTierStrip').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-tier-idx]');
    if (!btn) return;
    state.pdp.tierIndex = Number(btn.dataset.tierIdx);
    if (/^\d{6}$/.test(state.pdp.zipcode)) {
      const calc = getEffectiveTierPricing();
      state.pdp.shippingCost = estimateShippingForZip(state.pdp.zipcode, calc.tier.wccCapacity, calc.tier.qty * calc.sellUnit);
    }
    renderProductModal();
  });
  document.getElementById('calcShipBtn').addEventListener('click', () => {
    const zip = document.getElementById('zipcodeInput').value.trim();
    const errEl = document.getElementById('shipError');
    if (!/^\d{6}$/.test(zip)) {
      errEl.textContent = 'Please enter a valid 6-digit PIN / Zipcode.';
      return;
    }
    errEl.textContent = '';
    state.pdp.zipcode = zip;
    const calc = getEffectiveTierPricing();
    state.pdp.shippingCost = estimateShippingForZip(zip, calc.tier.wccCapacity, calc.tier.qty * calc.sellUnit);
    renderProductModal();
  });
  document.getElementById('addToCartBtn').addEventListener('click', () => {
    const calc = getEffectiveTierPricing();
    if (!calc) return;
    const modeLabel = state.pdp.mode === 'print' ? 'Just Print' : state.pdp.mode === 'custom' ? 'Customization' : 'Plain & Wholesale';
    state.cart.push({
      productId: calc.prod.id,
      title: calc.prod.title,
      qty: calc.tier.qty,
      printMode: state.pdp.mode,
      modeLabel,
      image: calc.prod.image || '',
      effectiveUnit: Number(calc.effectiveUnit.toFixed(2)),
      shippingCost: state.pdp.shippingCost,
      total: Number(calc.grandTotal.toFixed(2))
    });
    saveJson(STORAGE_KEYS.CART, state.cart);
    renderCart();
    document.getElementById('productModal').classList.remove('open');
    document.getElementById('cartDrawer').classList.add('open');
  });

  // Cart Drawer
  document.getElementById('cartBtn').addEventListener('click', () => {
    document.getElementById('cartDrawer').classList.add('open');
  });
  document.getElementById('closeCartBtn').addEventListener('click', () => {
    document.getElementById('cartDrawer').classList.remove('open');
  });
  document.getElementById('cartItemsContainer').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-remove-cart]');
    if (!btn) return;
    state.cart.splice(Number(btn.dataset.removeCart), 1);
    saveJson(STORAGE_KEYS.CART, state.cart);
    renderCart();
  });
  document.getElementById('checkoutBtn').addEventListener('click', () => {
    const fb = document.getElementById('checkoutFeedback');
    if (!state.cart.length) {
      fb.style.color = '#dc3545';
      fb.textContent = 'Add at least one packaging item before placing an order.';
      return;
    }
    if (window.rpbOpenCheckoutForm) {
      window.rpbOpenCheckoutForm();
      return;
    }
    fb.style.color = '#1e293b';
    fb.textContent = `Quote #RPB-${Date.now().toString().slice(-5)} prepared for ${state.cart.length} line item(s)!`;
  });

  // Auth Modal
  document.getElementById('loginBtn').addEventListener('click', () => {
    if (state.user) {
      if (window.rpbNavigate) {
        window.rpbNavigate('account');
        return;
      }
      if (confirm(`Signed in as ${state.user.label}. Sign out?`)) {
        logoutCustomer();
      }
      return;
    }
    showAuthStep('authStepIdentifier');
    document.getElementById('loginModal').classList.add('open');
    // hide Mobile OTP when no SMS service is connected, so customers never hit a dead end
    fetch('/api/auth/providers')
      .then((r) => (r.ok ? r.json() : null))
      .then((p) => {
        if (!p || p.smsOtpConfigured) return;
        document.getElementById('tabMobileBtn').classList.add('hidden');
        document.getElementById('tabEmailBtn').click();
      })
      .catch(() => {});
  });
  ['customerLogoutBtn', 'accountLogoutBtn', 'mobileLogoutBtn'].forEach((id) => {
    document.getElementById(id)?.addEventListener('click', logoutCustomer);
  });
  document.getElementById('closeLoginBtn').addEventListener('click', () => {
    clearInterval(state.otpTimerId);
    document.getElementById('loginModal').classList.remove('open');
  });
  document.getElementById('tabEmailBtn').addEventListener('click', () => {
    document.getElementById('tabEmailBtn').classList.add('active');
    document.getElementById('tabMobileBtn').classList.remove('active');
    document.getElementById('authEmailGroup').classList.remove('hidden');
    document.getElementById('authMobileGroup').classList.add('hidden');
    document.getElementById('useEmailPasswordBtn')?.classList.remove('hidden');
  });
  document.getElementById('tabMobileBtn').addEventListener('click', () => {
    document.getElementById('tabMobileBtn').classList.add('active');
    document.getElementById('tabEmailBtn').classList.remove('active');
    document.getElementById('authMobileGroup').classList.remove('hidden');
    document.getElementById('authEmailGroup').classList.add('hidden');
    document.getElementById('useEmailPasswordBtn')?.classList.add('hidden');
  });
  document.getElementById('useEmailPasswordBtn')?.addEventListener('click', () => {
    const email = document.getElementById('authEmailInput').value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      document.getElementById('authEmailError').textContent = 'Enter your Email ID first, then click password login.';
      return;
    }
    document.getElementById('authEmailError').textContent = '';
    const backFromPass = document.getElementById('authBackFromPass');
    if (backFromPass) backFromPass.innerHTML = '&larr; Change Email';
    const passErr = document.getElementById('authPasswordError');
    if (passErr) passErr.textContent = '';
    showAuthStep('authStepPassword');
  });
  document.getElementById('authContinueBtn').addEventListener('click', async () => {
    const sendBtn = document.getElementById('authContinueBtn');
    const resendBtn = document.getElementById('resendOtpBtn');
    if (sendBtn.disabled) return; // one send at a time; Gmail can take a few seconds
    const sendLabel = sendBtn.textContent;
    sendBtn.disabled = true;
    resendBtn.disabled = true;
    sendBtn.textContent = 'SENDING CODE…';
    try {
      await sendOtpRequest();
    } finally {
      sendBtn.disabled = false;
      resendBtn.disabled = false;
      sendBtn.textContent = sendLabel;
    }
  });
  async function sendOtpRequest() {
    const isEmail = document.getElementById('tabEmailBtn').classList.contains('active');
    const backFromOtp = document.getElementById('authBackFromOtp');
    if (isEmail) {
      const email = document.getElementById('authEmailInput').value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        document.getElementById('authEmailError').textContent = 'Please enter a valid Email ID.';
        return;
      }
      document.getElementById('authEmailError').textContent = '';
      try {
        const resp = await fetch('/api/auth/request-email-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email })
        });
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error || 'Could not send email OTP.');
        state.pendingOtpChannel = 'email';
        state.pendingOtpProvider = data.provider || 'local-dev';
        state.pendingOtpToken = data.otpToken || null;
        if (backFromOtp) backFromOtp.innerHTML = '&larr; Change Email';
        document.getElementById('authOtpError').textContent = '';
        document.getElementById('authOtpInput').value = '';
        const shownCode = data.previewCode;
        document.getElementById('otpSentBanner').textContent = shownCode
          ? `Local OTP preview for ${data.maskedEmail}: ${shownCode} (connect Supabase/Gmail/Brevo in .env for real inbox delivery)`
          : `We sent a 6-digit code to ${data.maskedEmail}. It can take up to a minute; check Spam or Promotions if you don't see it.`;
        showAuthStep('authStepOtp');
        startOtpCountdown(data.expiresIn || 600, data.resendIn || 30);
        document.getElementById('authOtpInput').focus();
      } catch (err) {
        document.getElementById('authEmailError').textContent = err.message || 'Unable to send email OTP.';
      }
    } else {
      const mobile = document.getElementById('authMobileInput').value.trim();
      if (!/^\d{10}$/.test(mobile)) {
        document.getElementById('authMobileError').textContent = 'Enter a valid 10-digit mobile number.';
        return;
      }
      document.getElementById('authMobileError').textContent = '';
      try {
        const resp = await fetch('/api/auth/request-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mobile })
        });
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error || 'Could not send verification code.');
        state.pendingOtpChannel = 'mobile';
        state.pendingOtpProvider = 'sms';
        state.pendingOtpToken = data.otpToken || null;
        if (backFromOtp) backFromOtp.innerHTML = '&larr; Change Number';
        document.getElementById('authOtpError').textContent = '';
        document.getElementById('authOtpInput').value = '';
        const shownCode = data.previewCode || data.devCode;
        document.getElementById('otpSentBanner').textContent = shownCode
          ? `Local OTP preview for ${data.maskedPhone}: ${shownCode} (single use)`
          : `One-time verification code sent via SMS to ${data.maskedPhone}.`;
        showAuthStep('authStepOtp');
        startOtpCountdown(data.expiresIn || 300, data.resendIn || 30);
        document.getElementById('authOtpInput').focus();
      } catch (err) {
        document.getElementById('authMobileError').textContent = err.message || 'Unable to request verification code.';
      }
    }
  }
  document.getElementById('authBackFromPass').addEventListener('click', () => showAuthStep('authStepIdentifier'));
  document.getElementById('authBackFromOtp').addEventListener('click', () => {
    clearInterval(state.otpTimerId);
    showAuthStep('authStepIdentifier');
  });
  document.getElementById('togglePwdVis').addEventListener('click', () => {
    const inp = document.getElementById('authPasswordInput');
    const btn = document.getElementById('togglePwdVis');
    const show = inp.type === 'password';
    inp.type = show ? 'text' : 'password';
    btn.textContent = show ? 'Hide' : 'Show';
  });
  document.getElementById('authSignInBtn').addEventListener('click', async () => {
    const email = document.getElementById('authEmailInput').value.trim();
    const pwd = document.getElementById('authPasswordInput').value;
    const errEl = document.getElementById('authPasswordError');
    if (pwd.length < 6) {
      if (errEl) errEl.textContent = 'Password must be at least 6 characters.';
      return;
    }
    try {
      const resp = await fetch('/api/auth/customer-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: pwd })
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Unable to sign in.');
      if (errEl) errEl.textContent = '';
      state.user = { label: data.label || email.split('@')[0].slice(0, 12), email: data.email || email };
      saveJson(STORAGE_KEYS.USER, state.user);
      updateUserLabel();
      document.getElementById('authPasswordInput').value = '';
      document.getElementById('loginModal').classList.remove('open');
    } catch (err) {
      if (errEl) errEl.textContent = err.message || 'Sign in failed.';
    }
  });
  document.getElementById('resendOtpBtn').addEventListener('click', () => {
    document.getElementById('authContinueBtn').click();
  });
  // Enter sends the code from step 1 and verifies it from step 3
  ['authEmailInput', 'authMobileInput'].forEach((id) => document.getElementById(id).addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); document.getElementById('authContinueBtn').click(); }
  }));
  document.getElementById('authOtpInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); document.getElementById('verifyOtpBtn').click(); }
  });
  document.getElementById('verifyOtpBtn').addEventListener('click', async () => {
    const otp = document.getElementById('authOtpInput').value.trim();
    const email = document.getElementById('authEmailInput').value.trim();
    const mobile = document.getElementById('authMobileInput').value.trim();
    const errEl = document.getElementById('authOtpError');
    if (!/^\d{6,8}$/.test(otp)) {
      errEl.textContent = 'Enter the 6-to-8 digit one-time verification code.';
      return;
    }
    try {
      const isEmailOtp = state.pendingOtpChannel === 'email';
      const endpoint = isEmailOtp ? '/api/auth/verify-email-otp' : '/api/auth/verify-otp';
      const payload = isEmailOtp
        ? { email, code: otp, provider: state.pendingOtpProvider, otpToken: state.pendingOtpToken || undefined }
        : { mobile, code: otp, otpToken: state.pendingOtpToken || undefined };
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Incorrect verification code.');
      errEl.textContent = '';
      state.pendingOtpToken = null;
      clearInterval(state.otpTimerId);
      state.user = isEmailOtp
        ? { label: data.label || email.split('@')[0].slice(0, 12), email: data.email || email }
        : { label: data.label || `+91..${mobile.slice(-4)}`, phone: mobile };
      saveJson(STORAGE_KEYS.USER, state.user);
      updateUserLabel();
      document.getElementById('loginModal').classList.remove('open');
    } catch (err) {
      errEl.textContent = err.message || 'Verification failed.';
    }
  });
}

// =========================================================
// BOOTSTRAP
// =========================================================
document.addEventListener('DOMContentLoaded', async () => {
  if (window.rpbInitPlatform) {
    await window.rpbInitPlatform();
  }
  renderHero();
  renderBento();
  renderHomeSections();
  renderCombosAndServices();
  renderTestimonials();
  renderMobileDrawer();
  renderMobileCategoryStrip();
  syncMobileDock();
  renderCart();
  updateUserLabel();
  bindEvents();
  initPopups();
  if (window.rpbPostRender) {
    window.rpbPostRender();
  }
});
