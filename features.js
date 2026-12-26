'use strict';

(function initRainbowPlatform() {
  const FEATURE_KEYS = {
    WISHLIST: 'rainbow_wishlist_ids',
    RECENT: 'rainbow_recent_ids',
    LAST_ORDER: 'rainbow_last_order_id',
    ADMIN_TOKEN: 'rainbow_admin_token'
  };

  let APP_SETTINGS = {
    businessName: 'Rainbow Paper Bags',
    founderName: 'Dhanashekar',
    aboutDescription: 'Founded by Dhanashekar, Rainbow Paper Bags is an eco-friendly packaging manufacturer supplying factory-direct kraft carry bags, custom printed packaging, food boxes, and wholesale shipping solutions across India.',
    tagline: 'Carry Pride, Protect Nature — Crafted Eco Packaging',
    whatsappNumber: '919820411455',
    whatsappGreeting: 'Hello Rainbow Paper Bags team!',
    phone: '+91 98204 11455',
    email: 'orders@rainbowpaperbags.com',
    address: 'Unit 14, Eco Industrial Park, Andheri East, Mumbai 400069',
    gstin: '27AAACR5055K1Z8',
    logoUrl: './images/rainbowpaperbags%20logo.jpg.jpeg',
    socialLinks: {
      instagram: 'https://instagram.com/rainbowpaperbags',
      linkedin: 'https://linkedin.com/company/rainbowpaperbags',
      facebook: 'https://facebook.com/rainbowpaperbags'
    },
    announcementBar: 'Carry Pride, Protect Nature • Founded by Dhanashekar • Custom Printed Paper Bags from 50 Pcs'
  };

  let ORDER_STATUSES = [
    'Order Received',
    'Order Confirmed',
    'Processing',
    'Production Started',
    'Ready for Dispatch',
    'Shipped',
    'Out for Delivery',
    'Delivered',
    'Cancelled'
  ];

  let wishlist = loadLocal(FEATURE_KEYS.WISHLIST, []);
  let recentlyViewed = loadLocal(FEATURE_KEYS.RECENT, []);
  let adminToken = '';
  let adminOverviewCache = null;
  let activeAccountTab = 'wishlist';
  let activeAdminTab = 'overview';
  // kept outside the render so search/filter survive the re-render after each save
  const adminProdFilter = { q: '', cat: '', status: '' };
  let customUploads = [];
  let quoteUploads = [];
  let pdpGalleryView = 'photo';

  try {
    adminToken = sessionStorage.getItem(FEATURE_KEYS.ADMIN_TOKEN) || '';
  } catch {
    adminToken = '';
  }

  function loadLocal(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveLocal(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      // ignore storage quota errors
    }
  }

  function esc(val) {
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(msg) {
    const el = document.getElementById('rpbToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._hideTimer);
    el._hideTimer = setTimeout(() => el.classList.remove('show'), 2800);
  }

  function getWaUrl(message) {
    const num = String(APP_SETTINGS.whatsappNumber || '919820411455').replace(/\D/g, '');
    const text = encodeURIComponent(message || `${APP_SETTINGS.whatsappGreeting} I would like assistance with paper bags.`);
    return `https://wa.me/${num}?text=${text}`;
  }

  function openWhatsAppWithMessage(message) {
    window.open(getWaUrl(message), '_blank', 'noopener,noreferrer');
  }

  function applySettingsToDom() {
    const s = APP_SETTINGS;
    const annEl = document.getElementById('announcementText');
    if (annEl && s.announcementBar) annEl.textContent = s.announcementBar;

    const topWa = document.getElementById('topWhatsappLink');
    const floatWa = document.getElementById('floatingWhatsappBtn');
    const defaultWaUrl = getWaUrl(`${s.whatsappGreeting} Please help me with Eco Packaging & Paper Bags.`);
    if (topWa) topWa.href = defaultWaUrl;
    if (floatWa) floatWa.href = defaultWaUrl;

    const brandParts = String(s.businessName || 'Rainbow Paper Bags').trim().split(/\s+/);
    const brandNameEl = document.getElementById('brandNameText');
    const brandSubEl = document.getElementById('brandSubText');
    if (brandNameEl && brandParts.length) {
      brandNameEl.textContent = brandParts[0];
      if (brandSubEl) brandSubEl.textContent = `${brandParts.slice(1).join(' ') || 'Paper Bags'} • Est. 2019`;
    }

    const mark = document.getElementById('brandLogoMark');
    if (mark && s.logoUrl) {
      mark.innerHTML = `<img src="${esc(s.logoUrl)}" alt="${esc(s.businessName)}" />`;
    }

    const footerReach = document.getElementById('footerReachUsList');
    if (footerReach) {
      footerReach.innerHTML = `
        <li>Founder: ${esc(s.founderName || 'Dhanashekar')}</li>
        <li>Support: ${esc(s.phone)}</li>
        <li>${esc(s.email)}</li>
        <li>${esc(s.address)}</li>
        <li><a href="#contact" data-route="contact">Open Contact Desk &rarr;</a></li>
      `;
    }

    const aboutHeading = document.getElementById('aboutCompanyHeading');
    const aboutFounder = document.getElementById('aboutFounderName');
    const aboutText = document.getElementById('founderAboutText');
    const contactAboutDesc = document.getElementById('contactAboutDesc');
    const footerCopy = document.getElementById('footerCopyrightText');
    if (aboutHeading) aboutHeading.textContent = s.businessName || 'Rainbow Paper Bags';
    if (aboutFounder) aboutFounder.textContent = s.founderName || 'Dhanashekar';
    if (aboutText && s.aboutDescription) aboutText.textContent = s.aboutDescription;
    if (contactAboutDesc && s.aboutDescription) contactAboutDesc.textContent = s.aboutDescription;
    if (footerCopy) {
      footerCopy.innerHTML = `&copy; 2026 ${esc(s.businessName || 'Rainbow Paper Bags')} &bull; Founded by ${esc(s.founderName || 'Dhanashekar')}. Factory-Direct Eco Packaging.`;
    }

    const contactList = document.getElementById('dynamicBusinessContactList');
    if (contactList) {
      const socials = s.socialLinks || {};
      contactList.innerHTML = `
        <div><strong>Company:</strong> ${esc(s.businessName)}</div>
        <div><strong>Founder:</strong> ${esc(s.founderName || 'Dhanashekar')}</div>
        <div><strong>Phone:</strong> ${esc(s.phone)}</div>
        <div><strong>WhatsApp:</strong> +${esc(s.whatsappNumber)}</div>
        <div><strong>Email:</strong> ${esc(s.email)}</div>
        <div><strong>Factory Address:</strong> ${esc(s.address)}</div>
        <div><strong>GSTIN:</strong> ${esc(s.gstin)}</div>
        <div><strong>Social:</strong>
          ${socials.instagram ? `<a href="${esc(socials.instagram)}" target="_blank" rel="noopener noreferrer">Instagram</a>` : ''}
          ${socials.linkedin ? ` &bull; <a href="${esc(socials.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn</a>` : ''}
          ${socials.facebook ? ` &bull; <a href="${esc(socials.facebook)}" target="_blank" rel="noopener noreferrer">Facebook</a>` : ''}
        </div>
      `;
    }
  }

  function hideAllFeatureViews() {
    ['customOrderView', 'bulkQuoteView', 'trackOrderView', 'accountView', 'contactView', 'adminView'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.add('hidden');
    });
  }

  function navigateTo(route, opts = {}) {
    const map = {
      home: 'homeView',
      catalog: 'catalogView',
      custom: 'customOrderView',
      quote: 'bulkQuoteView',
      track: 'trackOrderView',
      account: 'accountView',
      contact: 'contactView',
      admin: 'adminView'
    };

    if (route === 'home') {
      openHome();
    } else if (route === 'catalog') {
      openCatalog(opts);
    } else {
      const targetId = map[route];
      if (!targetId) return;
      state.view = route;
      document.getElementById('homeView').classList.add('hidden');
      document.getElementById('catalogView').classList.add('hidden');
      hideAllFeatureViews();
      document.getElementById(targetId).classList.remove('hidden');
      window.scrollTo({ top: 0, behavior: 'smooth' });

      if (route === 'quote' && opts.productId) {
        const prod = PRODUCTS.find((p) => p.id === opts.productId);
        if (prod) {
          const sel = document.getElementById('bqProductSelect');
          const det = document.getElementById('bqProductDetails');
          const dim = document.getElementById('bqDimensions');
          if (sel) sel.value = prod.id;
          if (det) det.value = prod.title;
          if (dim && prod.size) dim.value = prod.size;
        }
      }
      if (route === 'track' && opts.orderId) {
        const inp = document.getElementById('trackOrderIdInput');
        const cInp = document.getElementById('trackContactInput');
        const fallbackContact =
          opts.contact ||
          document.getElementById('accountLookupInput')?.value.trim() ||
          state.user?.email ||
          state.user?.phone ||
          '';
        if (inp) inp.value = opts.orderId;
        if (cInp && fallbackContact) cInp.value = fallbackContact;
        lookupTrackedOrder(opts.orderId, fallbackContact);
      }
      if (route === 'account') renderAccountTab();
      if (route === 'admin') checkAdminAuthAndRender();
      if (route === 'contact') applySettingsToDom();
    }

    document.querySelectorAll('.nav-pill-btn[data-route]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.route === route);
    });
    if (window.rpbSyncMobileDrawer) window.rpbSyncMobileDrawer();
    if (window.rpbSyncMobileDock) window.rpbSyncMobileDock();
  }

  // =========================================================
  // WISHLIST, RECENTLY VIEWED & RECOMMENDATIONS
  // =========================================================
  function isWishlisted(productId) {
    return wishlist.includes(productId);
  }

  function toggleWishlist(productId) {
    const idx = wishlist.indexOf(productId);
    if (idx >= 0) {
      wishlist.splice(idx, 1);
      showToast('Removed from Wishlist');
    } else {
      wishlist.unshift(productId);
      showToast('Saved to Wishlist');
    }
    saveLocal(FEATURE_KEYS.WISHLIST, wishlist);
    updateWishlistBadges();
    renderRecommendedAndRecent();
    if (state.view === 'catalog') renderCatalogView();
    if (state.view === 'home') renderHomeSections();
    if (state.view === 'account' && activeAccountTab === 'wishlist') renderAccountTab();
    if (state.pdp.productId === productId) syncPdpExtras(productId);
  }

  function updateWishlistBadges() {
    const el = document.getElementById('wishlistCountBadge');
    if (el) el.textContent = String(wishlist.length);
    const dockEl = document.getElementById('dockWishBadge');
    if (dockEl) {
      dockEl.textContent = String(wishlist.length);
      dockEl.classList.toggle('hidden', wishlist.length === 0);
    }
  }

  function recordRecentlyViewed(productId) {
    recentlyViewed = [productId, ...recentlyViewed.filter((id) => id !== productId)].slice(0, 6);
    saveLocal(FEATURE_KEYS.RECENT, recentlyViewed);
    renderRecommendedAndRecent();
  }

  function renderRecommendedAndRecent() {
    const recGrid = document.getElementById('recommendedGrid');
    if (recGrid) {
      let pool = [];
      if (recentlyViewed.length) {
        const lastProd = PRODUCTS.find((p) => p.id === recentlyViewed[0]);
        if (lastProd) {
          pool = PRODUCTS.filter((p) => p.category === lastProd.category && p.id !== lastProd.id && p.active !== false);
        }
      }
      if (pool.length < 6) {
        const featuredIds = ['pb-kraft-brown-twisted', 'pb-kraft-white-rope', 'occ-wedding', 'fpb-cake', 'pb-standup', 'ps-shipping'];
        featuredIds.forEach((id) => {
          const found = PRODUCTS.find((p) => p.id === id && p.active !== false);
          if (found && !pool.some((x) => x.id === found.id)) pool.push(found);
        });
      }
      recGrid.innerHTML = pool.slice(0, 6).map(renderProductCardHtml).join('');
    }

    const recentSection = document.getElementById('recentlyViewedSection');
    const recentGrid = document.getElementById('recentlyViewedGrid');
    if (recentSection && recentGrid) {
      const items = recentlyViewed
        .map((id) => PRODUCTS.find((p) => p.id === id))
        .filter(Boolean);
      recentSection.classList.toggle('hidden', !items.length);
      recentGrid.innerHTML = items.map(renderProductCardHtml).join('');
    }
  }

  function renderPdpGallery(prod) {
    const box = document.getElementById('pdpArtwork');
    if (!box) return;
    if (pdpGalleryView === 'spec') {
      box.innerHTML = `
        <div class="pdp-blueprint-card" style="padding:18px;border:1px dashed #b6842c;border-radius:10px;background:#fbf6eb;text-align:center;width:100%;">
          <div style="font-size:11px;font-weight:700;color:#9a6c1d;letter-spacing:0.6px;">SPECIFICATION CARD</div>
          <div style="font-size:18px;font-weight:700;color:#111824;margin:8px 0;">${esc(prod.size)}</div>
          <div style="font-size:12.5px;color:#475569;">Material: ${esc(prod.material)} &bull; ${esc(prod.gsm)}</div>
          <div style="font-size:12.5px;color:#475569;margin-top:4px;">Handle: ${esc(prod.handle)} &bull; Colour: ${esc(prod.color)}</div>
          <div style="margin-top:10px;font-size:11.5px;color:#9a6c1d;font-weight:600;">MOQ: ${prod.moq} pcs &bull; Eco-Certified Line</div>
        </div>
      `;
    } else if (pdpGalleryView === 'print') {
      box.innerHTML = `
        <div class="pdp-blueprint-card" style="padding:18px;border:1px solid #e5d4b0;border-radius:10px;background:#ffffff;text-align:center;width:100%;">
          <div style="font-size:11px;font-weight:700;color:#9a6c1d;">BRANDING &amp; PRINT ZONES</div>
          <div style="margin:12px auto;width:120px;height:96px;border:2px solid #1e293b;border-radius:6px;display:flex;align-items:center;justify-content:center;background:#f8f6f1;font-size:11px;font-weight:700;color:#111824;">Front + Back + Gusset</div>
          <div style="font-size:12px;color:#475569;">Print Modes: ${esc((prod.modes || []).join(', '))}</div>
        </div>
      `;
    } else {
      box.innerHTML = renderMedia(prod, 148, 'pdp-photo');
    }
  }

  function syncPdpExtras(productId) {
    const prod = PRODUCTS.find((p) => p.id === productId);
    if (!prod) return;

    const thumbs = document.getElementById('pdpGalleryThumbs');
    if (thumbs) {
      thumbs.innerHTML = [
        { key: 'photo', label: 'Product Photo' },
        { key: 'spec', label: 'Size & GSM Spec' },
        { key: 'print', label: 'Print Zones' }
      ]
        .map((v) => `<button type="button" class="pdp-thumb-btn ${pdpGalleryView === v.key ? 'active' : ''}" data-pdp-view="${v.key}">${v.label}</button>`)
        .join('');
    }
    renderPdpGallery(prod);

    const wishBtn = document.getElementById('pdpWishlistBtn');
    if (wishBtn) {
      const saved = isWishlisted(prod.id);
      wishBtn.classList.toggle('active', saved);
      wishBtn.innerHTML = saved ? '&#9829; Saved' : '&#9825; Save';
    }

    const recWrap = document.getElementById('pdpRecommendationsWrap');
    const recGrid = document.getElementById('pdpRecommendations');
    if (recWrap && recGrid) {
      const related = PRODUCTS.filter((p) => p.category === prod.category && p.id !== prod.id).slice(0, 4);
      recWrap.classList.toggle('hidden', !related.length);
      recGrid.innerHTML = related.map((r) => `
        <button type="button" class="mini-tile" data-switch-pdp="${r.id}" style="text-align:center;cursor:pointer;">
          <div class="mini-tile-art">${renderMedia(r, 48)}</div>
          <h6 style="font-size:12px;margin-top:6px;">${esc(r.title)}</h6>
          <small style="color:#9a6c1d;font-weight:700;">From ${formatInr(r.minPrice)}</small>
        </button>
      `).join('');
    }
  }

  function openProductWhatsApp(productId) {
    const prod = PRODUCTS.find((p) => p.id === productId);
    if (!prod) return;
    const activeSame = state.pdp.productId === prod.id;
    const tier = activeSame ? prod.tiers[state.pdp.tierIndex] || prod.tiers[0] : prod.tiers[0];
    const modeLabel = activeSame ? state.pdp.mode : (prod.modes && prod.modes[0]) || 'ready';
    const msg =
      `${APP_SETTINGS.whatsappGreeting}\n` +
      `I would like a quote/details for:\n` +
      `• Product: ${prod.title} (ID: ${prod.id})\n` +
      `• Material / GSM: ${prod.material} • ${prod.gsm}\n` +
      `• Size & Handle: ${prod.size} • ${prod.handle}\n` +
      `• Option & Tier: ${modeLabel} | ${tier.qty} pcs @ ₹${tier.unitPrice}/pc`;
    openWhatsAppWithMessage(msg);
  }

  // =========================================================
  // FILE UPLOAD HELPER (ARTWORK / LOGOS / BULK SPECS)
  // =========================================================
  function fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('Failed to read file.'));
      reader.readAsDataURL(file);
    });
  }

  async function uploadFilesToServer(fileList, targetArray, listElId) {
    const files = Array.from(fileList || []);
    for (const file of files) {
      try {
        const dataBase64 = await fileToBase64(file);
        const resp = await fetch('/api/uploads', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            filename: file.name,
            mimeType: file.type,
            dataBase64
          })
        });
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error || 'Upload failed');
        targetArray.push(data.file);
        showToast(`Uploaded ${file.name}`);
      } catch (err) {
        showToast(err.message || `Could not upload ${file.name}`);
      }
    }
    renderUploadChips(targetArray, listElId);
  }

  function renderUploadChips(arr, listElId) {
    const el = document.getElementById(listElId);
    if (!el) return;
    el.innerHTML = arr
      .map((f, idx) => `
        <span class="upload-chip">
          <a href="${esc(f.url)}" target="_blank" rel="noopener noreferrer">${esc(f.filename)}</a>
          <button type="button" data-remove-upload="${listElId}:${idx}" aria-label="Remove file">&times;</button>
        </span>
      `)
      .join('');
  }

  // =========================================================
  // CUSTOM PAPER BAG BUILDER
  // =========================================================
  function updateCustomBagPreview() {
    const w = document.getElementById('cbWidth')?.value || '10';
    const h = document.getElementById('cbHeight')?.value || '12';
    const g = document.getElementById('cbGusset')?.value || '4';
    const unit = document.getElementById('cbUnit')?.value || 'in';
    const mat = document.getElementById('cbMaterial')?.value || 'Kraft Paper';
    const gsm = document.getElementById('cbGsm')?.value || '120 GSM';
    const color = document.getElementById('cbColor')?.value || 'Natural Kraft';
    const handle = document.getElementById('cbHandle')?.value || 'Twisted Paper';
    const printType = document.getElementById('cbPrintType')?.value || 'Offset Print';
    const printCols = document.getElementById('cbPrintColors')?.value || '2 Colours';
    const qty = Number(document.getElementById('cbQty')?.value || 250);

    const bodyEl = document.getElementById('cbBlueprintBody');
    const dimEl = document.getElementById('cbBlueprintDimLabel');
    if (bodyEl) {
      const pxW = Math.min(200, Math.max(115, Number(w) * 10));
      const pxH = Math.min(210, Math.max(125, Number(h) * 11));
      bodyEl.style.width = `${pxW}px`;
      bodyEl.style.height = `${pxH}px`;
      const lowerCol = color.toLowerCase();
      bodyEl.style.background = lowerCol.includes('white')
        ? '#f3f4f6'
        : lowerCol.includes('green') || lowerCol.includes('emerald')
          ? '#047857'
          : lowerCol.includes('black')
            ? '#1f2937'
            : '#b9895b';
      bodyEl.style.color = lowerCol.includes('white') ? '#1f2937' : '#ffffff';
    }
    if (dimEl) dimEl.textContent = `${w} × ${h} × ${g} ${unit}`;

    // Guidance estimate only — official confirmation happens via owner quote
    const gsmFactor = Number(String(gsm).replace(/\D/g, '')) >= 180 ? 6 : 2.5;
    const qtyDiscount = qty >= 2000 ? 0.72 : qty >= 500 ? 0.85 : 1;
    const estUnit = Number(((10 + gsmFactor + (printType.includes('Plain') ? 0 : 3.5)) * qtyDiscount).toFixed(2));

    const sumEl = document.getElementById('cbSpecSummaryList');
    if (sumEl) {
      sumEl.innerHTML = `
        <li><span>Size (W × H × G)</span><strong>${esc(w)} × ${esc(h)} × ${esc(g)} ${esc(unit)}</strong></li>
        <li><span>Material &amp; GSM</span><strong>${esc(mat)} (${esc(gsm)})</strong></li>
        <li><span>Base Colour</span><strong>${esc(color)}</strong></li>
        <li><span>Handle Style</span><strong>${esc(handle)}</strong></li>
        <li><span>Printing</span><strong>${esc(printType)} (${esc(printCols)})</strong></li>
        <li><span>Run Quantity</span><strong>${qty} pcs</strong></li>
        <li><span>Indicative Estimate</span><strong>~₹${estUnit}/pc (Final confirmed by team)</strong></li>
      `;
    }
  }

  function getCustomSpecsPayload() {
    return {
      width: document.getElementById('cbWidth').value,
      height: document.getElementById('cbHeight').value,
      gusset: document.getElementById('cbGusset').value,
      unit: document.getElementById('cbUnit').value,
      material: document.getElementById('cbMaterial').value,
      gsm: document.getElementById('cbGsm').value,
      color: document.getElementById('cbColor').value.trim(),
      handleType: document.getElementById('cbHandle').value,
      printingType: document.getElementById('cbPrintType').value,
      printingColors: document.getElementById('cbPrintColors').value,
      quantity: Number(document.getElementById('cbQty').value || 250),
      deliveryLocation: document.getElementById('cbDelivery').value.trim(),
      notes: document.getElementById('cbNotes').value.trim(),
      attachments: customUploads,
      customer: {
        name: document.getElementById('cbCustName').value.trim(),
        company: document.getElementById('cbCustCompany').value.trim(),
        email: document.getElementById('cbCustEmail').value.trim(),
        phone: document.getElementById('cbCustPhone').value.trim()
      }
    };
  }

  // =========================================================
  // CHECKOUT & 9-STAGE ORDER TRACKING
  // =========================================================
  function openCheckoutForm() {
    const form = document.getElementById('checkoutForm');
    if (!form) return;
    form.classList.remove('hidden');
    if (state.user) {
      if (state.user.email && !document.getElementById('coEmail').value) {
        document.getElementById('coEmail').value = state.user.email;
      }
      if (state.user.phone && !document.getElementById('coPhone').value) {
        document.getElementById('coPhone').value = state.user.phone;
      }
      if (state.user.label && !document.getElementById('coName').value) {
        document.getElementById('coName').value = state.user.label;
      }
    }
    if (state.pdp.zipcode && !document.getElementById('coPincode').value) {
      document.getElementById('coPincode').value = state.pdp.zipcode;
    }
    form.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  async function submitCheckoutOrder(e) {
    e.preventDefault();
    const fb = document.getElementById('checkoutFeedback');
    const postEl = document.getElementById('checkoutPostActions');
    if (!state.cart.length) {
      fb.style.color = '#dc2626';
      fb.textContent = 'Your cart is empty.';
      return;
    }

    const name = document.getElementById('coName').value.trim();
    const company = document.getElementById('coCompany').value.trim();
    const email = document.getElementById('coEmail').value.trim();
    const phone = document.getElementById('coPhone').value.trim();
    const address = document.getElementById('coAddress').value.trim();
    const pincode = document.getElementById('coPincode').value.trim();
    const paymentMethod = document.getElementById('coPayment').value;

    if (!name || !email.includes('@') || phone.replace(/\D/g, '').length < 10 || !address || !/^\d{6}$/.test(pincode)) {
      fb.style.color = '#dc2626';
      fb.textContent = 'Please complete Name, valid Email, 10-digit Mobile, Address, and 6-digit PIN code.';
      return;
    }

    const totalCartShipping = state.cart.reduce((s, item) => s + Number(item.shippingCost || 0), 0);
    const submitBtn = document.getElementById('placeOrderSubmitBtn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'PLACING ORDER...';

    try {
      const resp = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: state.cart.map((it) => ({
            productId: it.productId,
            qty: it.qty,
            printMode: it.printMode || 'ready'
          })),
          shippingEstimate: totalCartShipping,
          paymentMethod,
          customer: { name, company, email, phone, address, pincode }
        })
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Could not place order.');

      const order = data.order;
      saveLocal(FEATURE_KEYS.LAST_ORDER, order.id);
      if (!state.user) {
        state.user = { label: name.split(' ')[0], email, phone };
        saveJson(STORAGE_KEYS.USER, state.user);
        updateUserLabel();
      }
      state.cart = [];
      saveJson(STORAGE_KEYS.CART, state.cart);
      renderCart();
      document.getElementById('checkoutForm').classList.add('hidden');

      fb.style.color = '#1e293b';
      fb.innerHTML = `<strong>Order Confirmed: ${esc(order.id)}</strong> &bull; Total: ${formatInr(order.totalAmount)}`;
      postEl.classList.remove('hidden');
      postEl.innerHTML = `
        <button type="button" class="btn-outline-green" data-track-id="${esc(order.id)}">Track Order</button>
        <button type="button" class="btn-whatsapp" data-wa-order="${esc(order.id)}">WhatsApp Order Support</button>
      `;
      showToast(`Order ${order.id} placed successfully!`);
    } catch (err) {
      fb.style.color = '#dc2626';
      fb.textContent = err.message || 'Order submission failed.';
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'CONFIRM & PLACE ORDER';
    }
  }

  async function lookupTrackedOrder(orderId, contact) {
    const errEl = document.getElementById('trackErrorMsg');
    const resEl = document.getElementById('trackResultContainer');
    errEl.textContent = '';
    resEl.classList.add('hidden');

    try {
      const qs = new URLSearchParams({ orderId: orderId.trim() });
      if (contact) qs.set('contact', contact.trim());
      const resp = await fetch(`/api/orders/track?${qs.toString()}`);
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Order lookup failed.');

      const order = data.order;
      const isCancelled = order.status === 'Cancelled';
      const activeStages = ORDER_STATUSES.filter((s) => s !== 'Cancelled');
      const currentIdx = activeStages.indexOf(order.status);

      resEl.classList.remove('hidden');
      resEl.innerHTML = `
        <div class="track-header-summary">
          <div>
            <h3 style="color:#111824;font-weight:700;">Order ${esc(order.id)}</h3>
            <p style="margin:4px 0 0;color:#475569;">
              Customer: <strong>${esc(order.customer?.name)}</strong> ${order.customer?.company ? `(${esc(order.customer.company)})` : ''}<br/>
              Placed: ${new Date(order.createdAt).toLocaleString()} &bull; Total: <strong>${formatInr(order.totalAmount)}</strong>
            </p>
          </div>
          <div style="text-align:right;">
            <span class="status-badge ${isCancelled ? 'is-danger' : ''}">${esc(order.status)}</span>
            <div style="margin-top:8px;">
              <button type="button" class="btn-whatsapp" data-wa-order="${esc(order.id)}">WhatsApp Support for This Order</button>
            </div>
          </div>
        </div>

        ${isCancelled
          ? `<div class="form-feedback-banner is-error"><strong>This order has been cancelled.</strong> Please contact us on WhatsApp to re-order.</div>`
          : `<div class="track-stepper">
              ${activeStages.map((stage, idx) => {
                const stateClass = idx < currentIdx ? 'done' : idx === currentIdx ? 'current' : '';
                return `
                  <div class="track-step ${stateClass}">
                    <div class="track-step-dot">${idx < currentIdx ? '&#10003;' : idx + 1}</div>
                    <div>${esc(stage)}</div>
                  </div>
                `;
              }).join('')}
            </div>`
        }

        <h4 style="margin:14px 0 8px;">Order Milestone Timeline</h4>
        <div class="track-log-list">
          ${(order.timeline || []).slice().reverse().map((ev) => `
            <div class="track-log-item">
              <div><strong>${esc(ev.status)}</strong> &mdash; ${esc(ev.note)}</div>
              <span style="color:#6c7f75;white-space:nowrap;">${new Date(ev.timestamp).toLocaleString()}</span>
            </div>
          `).join('')}
        </div>

        <h4 style="margin:14px 0 8px;">Items Ordered</h4>
        <div class="rpb-table-wrap">
          <table class="rpb-table">
            <thead><tr><th>Product</th><th>Print Option</th><th>Qty</th><th>Unit Price</th><th>Line Total</th></tr></thead>
            <tbody>
              ${(order.items || []).map((it) => `
                <tr>
                  <td data-label="Product"><strong>${esc(it.name)}</strong></td>
                  <td data-label="Print Option">${esc(it.printMode)}</td>
                  <td data-label="Qty">${it.qty}</td>
                  <td data-label="Unit Price">${formatInr(it.unitPrice)}</td>
                  <td data-label="Line Total"><strong>${formatInr(it.lineTotal)}</strong></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    } catch (err) {
      errEl.textContent = err.message || 'Could not locate order.';
    }
  }

  // =========================================================
  // CUSTOMER ACCOUNT VIEW
  // =========================================================
  async function renderAccountTab() {
    const target = document.getElementById('accountTabContent');
    if (!target) return;

    document.querySelectorAll('#accountTabs .rpb-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.acctTab === activeAccountTab);
    });

    if (activeAccountTab === 'wishlist') {
      const items = wishlist.map((id) => PRODUCTS.find((p) => p.id === id)).filter(Boolean);
      target.innerHTML = items.length
        ? `<div class="six-up-grid">${items.map(renderProductCardHtml).join('')}</div>`
        : `<p>Your wishlist is empty. Click the heart icon on any product card or inside the product configurator to save items here.</p>`;
      return;
    }

    if (activeAccountTab === 'recent') {
      const items = recentlyViewed.map((id) => PRODUCTS.find((p) => p.id === id)).filter(Boolean);
      target.innerHTML = items.length
        ? `<div class="six-up-grid">${items.map(renderProductCardHtml).join('')}</div>`
        : `<p>No products viewed yet in this browser session.</p>`;
      return;
    }

    const queryText =
      document.getElementById('accountLookupInput')?.value.trim() ||
      state.user?.email ||
      state.user?.phone ||
      '';

    if (!queryText) {
      target.innerHTML = `<p>Sign in with your Email/Mobile or enter your Email / 10-digit Mobile in the top-right box above and click <strong>Load My Orders</strong> to inspect your saved orders, custom bag specs, and bulk quotes.</p>`;
      return;
    }

    target.innerHTML = `<p>Loading your records...</p>`;
    try {
      const params = new URLSearchParams();
      if (queryText.includes('@')) params.set('email', queryText);
      else params.set('phone', queryText);

      const resp = await fetch(`/api/orders/customer?${params.toString()}`);
      const data = await resp.json();

      if (activeAccountTab === 'orders') {
        const list = data.orders || [];
        target.innerHTML = list.length
          ? `<div class="rpb-table-wrap"><table class="rpb-table"><thead><tr><th>Order ID</th><th>Status</th><th>Items</th><th>Total</th><th>Actions</th></tr></thead><tbody>${list.map((o) => `
              <tr>
                <td data-label="Order ID"><strong>${esc(o.id)}</strong><br/><small>${new Date(o.createdAt).toLocaleDateString()}</small></td>
                <td data-label="Status"><span class="status-badge">${esc(o.status)}</span></td>
                <td data-label="Items">${(o.items || []).map((i) => `${esc(i.name)} (${i.qty})`).join('<br/>')}</td>
                <td data-label="Total"><strong>${formatInr(o.totalAmount)}</strong></td>
                <td data-label="Actions" class="inline-ctrl-group">
                  <button type="button" class="btn-outline-green" data-track-id="${esc(o.id)}">Track</button>
                  <button type="button" class="btn-whatsapp" data-wa-order="${esc(o.id)}">WhatsApp</button>
                </td>
              </tr>
            `).join('')}</tbody></table></div>`
          : `<p>No standard orders found for <strong>${esc(queryText)}</strong>.</p>`;
      } else if (activeAccountTab === 'custom') {
        const list = data.customOrders || [];
        target.innerHTML = list.length
          ? `<div class="rpb-table-wrap"><table class="rpb-table"><thead><tr><th>Request ID</th><th>Dimensions &amp; Specs</th><th>Qty</th><th>Status</th><th>Quote</th></tr></thead><tbody>${list.map((c) => `
              <tr>
                <td data-label="Request ID"><strong>${esc(c.id)}</strong><br/><small>${new Date(c.createdAt).toLocaleDateString()}</small></td>
                <td data-label="Specs">${esc(c.specs.width)} × ${esc(c.specs.height)} × ${esc(c.specs.gusset)} • ${esc(c.specs.material)} (${esc(c.specs.gsm)})</td>
                <td data-label="Qty">${c.specs.quantity} pcs</td>
                <td data-label="Status"><span class="status-badge">${esc(c.status)}</span></td>
                <td data-label="Quote">${c.quotedAmount ? `<strong>${formatInr(c.quotedAmount)}</strong>` : 'Pending Review'}</td>
              </tr>
            `).join('')}</tbody></table></div>`
          : `<p>No custom paper bag requests found for <strong>${esc(queryText)}</strong>.</p>`;
      } else if (activeAccountTab === 'quotes') {
        const list = data.quotations || [];
        target.innerHTML = list.length
          ? `<div class="rpb-table-wrap"><table class="rpb-table"><thead><tr><th>Quote ID</th><th>Details</th><th>Qty</th><th>Status</th><th>Quoted Total</th></tr></thead><tbody>${list.map((q) => `
              <tr>
                <td data-label="Quote ID"><strong>${esc(q.id)}</strong><br/><small>${new Date(q.createdAt).toLocaleDateString()}</small></td>
                <td data-label="Details">${esc(q.productDetails)}<br/><small>${esc(q.dimensions)} • ${esc(q.printingRequirements)}</small></td>
                <td data-label="Qty">${q.quantity} pcs</td>
                <td data-label="Status"><span class="status-badge">${esc(q.status)}</span>${q.convertedOrderId ? `<br/><small>Order: ${esc(q.convertedOrderId)}</small>` : ''}</td>
                <td data-label="Quoted Total">${q.quotedAmount ? `<strong>${formatInr(q.quotedAmount)}</strong>` : 'Awaiting Factory Quote'}</td>
              </tr>
            `).join('')}</tbody></table></div>`
          : `<p>No bulk quotation requests found for <strong>${esc(queryText)}</strong>.</p>`;
      }
    } catch {
      target.innerHTML = `<p class="error-text">Unable to fetch account records right now.</p>`;
    }
  }

  // =========================================================
  // ADMIN DASHBOARD (OWNER ANALYTICS, ORDERS, QUOTES, SETTINGS)
  // =========================================================
  function adminHeaders() {
    return adminToken
      ? { 'Content-Type': 'application/json', 'x-admin-token': adminToken }
      : { 'Content-Type': 'application/json' };
  }

  async function checkAdminAuthAndRender() {
    const loginBox = document.getElementById('adminLoginBox');
    const bodyEl = document.getElementById('adminDashboardBody');
    const logoutBtn = document.getElementById('adminLogoutBtn');

    try {
      const resp = await fetch('/api/admin/me', { headers: adminHeaders() });
      const data = await resp.json();
      if (data.authenticated) {
        loginBox.classList.add('hidden');
        bodyEl.classList.remove('hidden');
        logoutBtn.classList.remove('hidden');
        await loadAndRenderAdminOverview();
        return;
      }
    } catch {
      // fall back to locked state
    }
    loginBox.classList.remove('hidden');
    bodyEl.classList.add('hidden');
    logoutBtn.classList.add('hidden');
  }

  async function loadAndRenderAdminOverview() {
    const contentEl = document.getElementById('adminTabContent');
    contentEl.innerHTML = `<p>Loading live dashboard metrics...</p>`;
    try {
      const resp = await fetch('/api/admin/overview', { headers: adminHeaders() });
      if (resp.status === 401) {
        adminToken = '';
        sessionStorage.removeItem(FEATURE_KEYS.ADMIN_TOKEN);
        checkAdminAuthAndRender();
        return;
      }
      adminOverviewCache = await resp.json();
      renderAdminTab();
    } catch {
      contentEl.innerHTML = `<p class="error-text">Failed to load admin overview.</p>`;
    }
  }

  function applyAdminProductFilter() {
    const q = adminProdFilter.q.trim().toLowerCase();
    const rows = document.querySelectorAll('[data-prod-row]');
    let shown = 0;
    rows.forEach((row) => {
      const match = (!q || row.dataset.search.includes(q))
        && (!adminProdFilter.cat || row.dataset.cat === adminProdFilter.cat)
        && (!adminProdFilter.status || row.dataset.status === adminProdFilter.status);
      row.classList.toggle('hidden', !match);
      const editor = row.nextElementSibling;
      if (!match && editor?.dataset.prodEditor) editor.classList.add('hidden');
      if (match) shown += 1;
    });
    const countEl = document.getElementById('adminProdCount');
    if (countEl) countEl.textContent = `Showing ${shown} of ${rows.length}`;
  }

  // Reads the editor's tier inputs, keeping every other field already on each stored tier.
  // Returns { tiers } or { error }.
  function readEditedTiers(form, original) {
    const tiers = [];
    for (let i = 0; i < original.length; i += 1) {
      const qty = Number(form[`tierQty${i}`].value);
      const unitPrice = Number(form[`tierPrice${i}`].value);
      const mrpRaw = form[`tierMrp${i}`].value.trim();
      const mrp = mrpRaw === '' ? undefined : Number(mrpRaw);
      if (!Number.isInteger(qty) || qty < 1) return { error: `Tier ${i + 1}: quantity must be a whole number of at least 1.` };
      if (!(unitPrice > 0)) return { error: `Tier ${i + 1}: unit price must be more than ₹0.` };
      if (mrp !== undefined && !(mrp >= unitPrice)) return { error: `Tier ${i + 1}: MRP must be at least the unit price.` };
      if (i > 0 && qty <= tiers[i - 1].qty) return { error: `Tier ${i + 1}: quantity must be higher than tier ${i}.` };
      const o = original[i];
      const sameMrp = mrp === undefined ? o.mrp == null : Number(o.mrp) === mrp;
      if (Number(o.qty) === qty && Number(o.unitPrice ?? o.price) === unitPrice && sameMrp) {
        tiers.push(o); // untouched tier: keep exactly as stored
        continue;
      }
      const tier = { ...o, qty, unitPrice: Number(unitPrice.toFixed(2)) };
      if (mrp !== undefined) {
        tier.mrp = Number(mrp.toFixed(2));
        tier.discountPct = Number((((tier.mrp - tier.unitPrice) / tier.mrp) * 100).toFixed(2));
      }
      tiers.push(tier);
    }
    return { tiers };
  }

  function renderAdminTab() {
    const contentEl = document.getElementById('adminTabContent');
    if (!contentEl || !adminOverviewCache) return;

    document.querySelectorAll('#adminTabs .rpb-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.adminTab === activeAdminTab);
    });

    const data = adminOverviewCache;
    const { analytics } = data;
    const k = analytics.kpis;

    if (activeAdminTab === 'overview') {
      const maxMonthly = Math.max(1, ...analytics.monthlyRevenue.map((m) => m.revenue));
      const maxProd = Math.max(1, ...analytics.topProducts.map((p) => p.revenue));
      const trendEntries = Object.entries(analytics.orderTrends || {}).filter(([, count]) => count > 0);
      const customEntries = Object.entries(analytics.customOrderStats || {}).filter(([, count]) => count > 0);

      contentEl.innerHTML = `
        <div class="kpi-grid">
          <div class="kpi-card"><span>Total Orders</span><strong>${k.totalOrders}</strong></div>
          <div class="kpi-card"><span>Total Revenue</span><strong>${formatInr(k.totalRevenue)}</strong></div>
          <div class="kpi-card"><span>Pending Orders</span><strong>${k.pendingOrders}</strong></div>
          <div class="kpi-card"><span>Completed Orders</span><strong>${k.completedOrders}</strong></div>
          <div class="kpi-card"><span>New Enquiries</span><strong>${k.newEnquiries}</strong></div>
          <div class="kpi-card"><span>Custom Orders</span><strong>${k.totalCustomOrders}</strong></div>
          <div class="kpi-card"><span>Pending Quotations</span><strong>${k.pendingQuotations}</strong></div>
          <div class="kpi-card"><span>Unique Customers</span><strong>${k.totalCustomers}</strong></div>
        </div>

        <div class="analytics-split">
          <div class="analytics-box">
            <h4 style="margin-bottom:12px;">Monthly Revenue Performance</h4>
            ${analytics.monthlyRevenue.length
              ? analytics.monthlyRevenue.map((m) => `
                  <div class="bar-row">
                    <div class="bar-row-head"><span>${esc(m.month)} (${m.orders} orders)</span><strong>${formatInr(m.revenue)}</strong></div>
                    <div class="bar-track"><div class="bar-fill" style="width:${Math.round((m.revenue / maxMonthly) * 100)}%"></div></div>
                  </div>
                `).join('')
              : '<p>No revenue recorded yet.</p>'
            }
          </div>

          <div class="analytics-box">
            <h4 style="margin-bottom:12px;">Top Performing Products</h4>
            ${analytics.topProducts.length
              ? analytics.topProducts.map((p) => `
                  <div class="bar-row">
                    <div class="bar-row-head"><span>${esc(p.name)} (${p.unitsSold} pcs)</span><strong>${formatInr(p.revenue)}</strong></div>
                    <div class="bar-track"><div class="bar-fill" style="width:${Math.round((p.revenue / maxProd) * 100)}%"></div></div>
                  </div>
                `).join('')
              : '<p>No product sales recorded yet.</p>'
            }
          </div>

          <div class="analytics-box">
            <h4 style="margin-bottom:12px;">Order Status Trends</h4>
            ${trendEntries.length
              ? trendEntries.map(([st, cnt]) => `<div class="bar-row"><div class="bar-row-head"><span>${esc(st)}</span><strong>${cnt}</strong></div></div>`).join('')
              : '<p>No orders yet.</p>'
            }
          </div>

          <div class="analytics-box">
            <h4 style="margin-bottom:12px;">Custom Order Pipeline</h4>
            ${customEntries.length
              ? customEntries.map(([st, cnt]) => `<div class="bar-row"><div class="bar-row-head"><span>${esc(st)}</span><strong>${cnt}</strong></div></div>`).join('')
              : '<p>No custom orders submitted yet.</p>'
            }
          </div>
        </div>
      `;
      return;
    }

    if (activeAdminTab === 'orders') {
      contentEl.innerHTML = `
        <div class="rpb-table-wrap">
          <table class="rpb-table">
            <thead><tr><th>Order ID &amp; Date</th><th>Customer</th><th>Items</th><th>Total</th><th>Status Progression</th></tr></thead>
            <tbody>
              ${(data.orders || []).map((o) => `
                <tr>
                  <td data-label="Order ID &amp; Date">
                    <strong>${esc(o.id)}</strong>
                    ${o.sourceQuotationId ? `<br/><small style="color:#9a6c1d;">From Quote: ${esc(o.sourceQuotationId)}</small>` : ''}
                    <br/><small>${new Date(o.createdAt).toLocaleString()}</small>
                  </td>
                  <td data-label="Customer">
                    <strong>${esc(o.customer?.name)}</strong><br/>
                    <small>${esc(o.customer?.phone)} &bull; ${esc(o.customer?.email)}</small><br/>
                    <small>${esc(o.customer?.address)} ${esc(o.customer?.pincode)}</small>
                  </td>
                  <td data-label="Items">${(o.items || []).map((i) => `${esc(i.name)} × ${i.qty} (${formatInr(i.lineTotal)})`).join('<br/>')}</td>
                  <td data-label="Total"><strong>${formatInr(o.totalAmount)}</strong></td>
                  <td data-label="Status Progression">
                    <div class="inline-ctrl-group">
                      <select data-order-status="${esc(o.id)}">
                        ${data.orderStatuses.map((st) => `<option value="${esc(st)}" ${st === o.status ? 'selected' : ''}>${esc(st)}</option>`).join('')}
                      </select>
                      <input type="text" placeholder="Optional milestone note" data-order-note="${esc(o.id)}" />
                      <button type="button" class="btn-primary-green" data-save-order="${esc(o.id)}">Update</button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
      return;
    }

    if (activeAdminTab === 'custom') {
      contentEl.innerHTML = (data.customOrders || []).length
        ? `<div class="rpb-table-wrap"><table class="rpb-table"><thead><tr><th>Request ID</th><th>Customer</th><th>Bag Specifications</th><th>Artwork / Qty</th><th>Review &amp; Quote</th></tr></thead><tbody>${data.customOrders.map((c) => `
            <tr>
              <td data-label="Request ID"><strong>${esc(c.id)}</strong><br/><small>${new Date(c.createdAt).toLocaleDateString()}</small></td>
              <td data-label="Customer"><strong>${esc(c.customer?.name)}</strong><br/><small>${esc(c.customer?.phone)} &bull; ${esc(c.customer?.email)}</small></td>
              <td data-label="Bag Specifications">
                ${esc(c.specs.width)} × ${esc(c.specs.height)} × ${esc(c.specs.gusset)}<br/>
                <small>${esc(c.specs.material)} • ${esc(c.specs.gsm)} • ${esc(c.specs.color)}</small><br/>
                <small>${esc(c.specs.handleType)} • ${esc(c.specs.printingType)} (${esc(c.specs.printingColors)})</small>
                ${c.specs.deliveryLocation ? `<br/><small>Deliver: ${esc(c.specs.deliveryLocation)}</small>` : ''}
              </td>
              <td data-label="Artwork / Qty">
                <strong>${c.specs.quantity} pcs</strong><br/>
                ${(c.attachments || []).map((a) => `<a href="${esc(a.url)}" target="_blank" rel="noopener noreferrer" style="color:#9a6c1d;text-decoration:underline;">${esc(a.filename)}</a>`).join('<br/>') || '<small>No files</small>'}
              </td>
              <td data-label="Review &amp; Quote">
                <div class="inline-ctrl-group">
                  <select data-custom-status="${esc(c.id)}">
                    ${data.customStatuses.map((st) => `<option value="${esc(st)}" ${st === c.status ? 'selected' : ''}>${esc(st)}</option>`).join('')}
                  </select>
                  <input type="number" min="0" placeholder="Quote ₹" value="${c.quotedAmount ?? ''}" data-custom-amount="${esc(c.id)}" style="width:110px;" />
                  <input type="text" placeholder="Admin notes" value="${esc(c.adminNotes || '')}" data-custom-notes="${esc(c.id)}" />
                  <button type="button" class="btn-primary-green" data-save-custom="${esc(c.id)}">Save Quote</button>
                </div>
              </td>
            </tr>
          `).join('')}</tbody></table></div>`
        : `<p>No custom paper bag orders submitted yet.</p>`;
      return;
    }

    if (activeAdminTab === 'quotations') {
      contentEl.innerHTML = (data.quotations || []).length
        ? `<div class="rpb-table-wrap"><table class="rpb-table"><thead><tr><th>Quote ID</th><th>Customer</th><th>Product &amp; Specs</th><th>Qty &amp; Files</th><th>Pricing &amp; Convert</th></tr></thead><tbody>${data.quotations.map((q) => `
            <tr>
              <td data-label="Quote ID"><strong>${esc(q.id)}</strong><br/><small>${new Date(q.createdAt).toLocaleDateString()}</small></td>
              <td data-label="Customer"><strong>${esc(q.customer?.name)}</strong> ${q.customer?.company ? `(${esc(q.customer.company)})` : ''}<br/><small>${esc(q.customer?.phone)} &bull; ${esc(q.customer?.email)}</small></td>
              <td data-label="Product &amp; Specs">
                <strong>${esc(q.productDetails)}</strong><br/>
                <small>Dim: ${esc(q.dimensions)} • Print: ${esc(q.printingRequirements)}</small><br/>
                <small>Location: ${esc(q.deliveryLocation)}</small>
              </td>
              <td data-label="Qty &amp; Files">
                <strong>${q.quantity} pcs</strong><br/>
                ${(q.attachments || []).map((a) => `<a href="${esc(a.url)}" target="_blank" rel="noopener noreferrer" style="color:#9a6c1d;text-decoration:underline;">${esc(a.filename)}</a>`).join('<br/>') || '<small>No files</small>'}
              </td>
              <td data-label="Pricing &amp; Convert">
                <div class="inline-ctrl-group">
                  <select data-quote-status="${esc(q.id)}">
                    ${data.quoteStatuses.map((st) => `<option value="${esc(st)}" ${st === q.status ? 'selected' : ''}>${esc(st)}</option>`).join('')}
                  </select>
                  <input type="number" min="0" placeholder="Total Quote ₹" value="${q.quotedAmount ?? ''}" data-quote-amount="${esc(q.id)}" style="width:115px;" />
                  <input type="text" placeholder="Owner notes" value="${esc(q.adminNotes || '')}" data-quote-notes="${esc(q.id)}" />
                  <button type="button" class="btn-primary-green" data-save-quote="${esc(q.id)}">Save</button>
                  ${q.convertedOrderId
                    ? `<span class="status-badge">Converted &rarr; ${esc(q.convertedOrderId)}</span>`
                    : `<button type="button" class="btn-outline-green" data-convert-quote="${esc(q.id)}">Convert to Order</button>`
                  }
                </div>
              </td>
            </tr>
          `).join('')}</tbody></table></div>`
        : `<p>No bulk quotation requests submitted yet.</p>`;
      return;
    }

    if (activeAdminTab === 'products') {
      const products = data.products || [];
      const catName = (id) => (CATEGORIES.find((c) => c.id === id) || {}).name || id;
      const specField = (p, name, label) =>
        `<label class="rpb-field"><span>${label}</span><input name="${name}" value="${esc(p[name])}" /></label>`;
      contentEl.innerHTML = `
        <div class="admin-prod-toolbar">
          <input type="search" id="adminProdSearch" placeholder="Search title, ID or material…" value="${esc(adminProdFilter.q)}" aria-label="Search products" />
          <select id="adminProdCat" aria-label="Filter by category">
            <option value="">All categories</option>
            ${CATEGORIES.map((c) => `<option value="${esc(c.id)}" ${adminProdFilter.cat === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}
          </select>
          <select id="adminProdStatus" aria-label="Filter by status">
            <option value="">Any status</option>
            <option value="active" ${adminProdFilter.status === 'active' ? 'selected' : ''}>Active</option>
            <option value="hidden" ${adminProdFilter.status === 'hidden' ? 'selected' : ''}>Hidden</option>
          </select>
          <span id="adminProdCount" class="admin-prod-count" aria-live="polite"></span>
        </div>

        <details class="admin-add-product">
          <summary>+ Add new product</summary>
        <form id="adminAddProductForm" class="rpb-panel" style="margin-bottom:18px;background:#f9fbfa;">
          <h4 style="margin-bottom:10px;">Add New Product to Existing Catalog</h4>
          <div class="form-grid-4">
            <label class="rpb-field"><span>Title *</span><input name="title" required placeholder="e.g. Boutique Matte Kraft Bag" /></label>
            <label class="rpb-field"><span>Category *</span>
              <select name="category">
                ${CATEGORIES.map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('')}
              </select>
            </label>
            <label class="rpb-field"><span>Material</span><input name="material" value="Virgin Kraft" /></label>
            <label class="rpb-field"><span>Size</span><input name="size" value="10 x 4 x 12 inch" /></label>
            <label class="rpb-field"><span>Base Unit Price (₹)</span><input name="basePrice" type="number" min="1" step="0.5" value="18" /></label>
            <label class="rpb-field"><span>Min Order Qty</span><input name="moq" type="number" min="1" value="50" /></label>
            <label class="rpb-field"><span>GSM</span><input name="gsm" value="150 GSM" /></label>
            <label class="rpb-field"><span>Image URL</span><input name="image" value="./images/pb-kraft-brown-twisted.jpg" /></label>
          </div>
          <button type="submit" class="btn-primary-green">ADD PRODUCT TO CATALOG</button>
        </form>
        </details>

        <div class="rpb-table-wrap">
          <table class="rpb-table admin-prod-table">
            <thead><tr><th>Product (Preserved ID)</th><th>Specs</th><th>Tier 1 Price (₹)</th><th>Status</th><th>Update</th></tr></thead>
            <tbody>
              ${products.map((p) => {
                const base = p.tiers && p.tiers[0] ? p.tiers[0].unitPrice : p.maxPrice;
                const haystack = [p.title, p.id, p.material, p.gsm, p.size, p.color, catName(p.category)].join(' ').toLowerCase();
                const tiers = Array.isArray(p.tiers) ? p.tiers : [];
                return `
                  <tr data-prod-row="${esc(p.id)}" data-search="${esc(haystack)}" data-cat="${esc(p.category)}" data-status="${p.active === false ? 'hidden' : 'active'}">
                    <td data-label="Product">
                      <div class="admin-prod-cell">
                        <img src="${esc(p.image)}" alt="" loading="lazy" class="admin-prod-thumb" />
                        <div><strong>${esc(p.title)}</strong><br/><small>ID: <code>${esc(p.id)}</code> &bull; ${esc(catName(p.category))}</small></div>
                      </div>
                    </td>
                    <td data-label="Specs"><small>${esc(p.material)} • ${esc(p.gsm)} • ${esc(p.size)} • MOQ ${esc(p.moq)}</small></td>
                    <td data-label="Tier 1 Price (₹)"><input type="number" step="0.25" min="1" value="${base}" data-prod-price="${esc(p.id)}" style="width:90px;padding:5px;" aria-label="Tier 1 price for ${esc(p.title)}" /></td>
                    <td data-label="Status">
                      <select data-prod-active="${esc(p.id)}" aria-label="Status for ${esc(p.title)}">
                        <option value="true" ${p.active !== false ? 'selected' : ''}>Active</option>
                        <option value="false" ${p.active === false ? 'selected' : ''}>Hidden</option>
                      </select>
                    </td>
                    <td data-label="Update">
                      <div class="admin-prod-actions">
                        <button type="button" class="btn-outline-green" data-save-product="${esc(p.id)}">Save</button>
                        <button type="button" class="btn-outline-green" data-edit-product="${esc(p.id)}" aria-expanded="false">Edit details</button>
                      </div>
                    </td>
                  </tr>
                  <tr class="admin-prod-editor hidden" data-prod-editor="${esc(p.id)}">
                    <td colspan="5" data-label="">
                      <form data-prod-edit-form="${esc(p.id)}" class="admin-prod-edit-form" novalidate>
                        <div class="admin-prod-edit-grid">
                          <div class="admin-prod-edit-fields">
                            <h5>Details</h5>
                            <div class="form-grid-4">
                              <label class="rpb-field admin-span-2"><span>Title *</span><input name="title" value="${esc(p.title)}" required /></label>
                              ${specField(p, 'badge', 'Badge')}
                              <label class="rpb-field"><span>Min Order Qty *</span><input name="moq" type="number" min="1" step="1" value="${esc(p.moq)}" /></label>
                              ${specField(p, 'material', 'Material')}
                              ${specField(p, 'handle', 'Handle')}
                              ${specField(p, 'gsm', 'GSM')}
                              ${specField(p, 'shape', 'Shape')}
                              ${specField(p, 'size', 'Size')}
                              ${specField(p, 'color', 'Colour')}
                              <label class="rpb-field admin-span-2"><span>Image URL</span><input name="image" value="${esc(p.image)}" data-img-preview="${esc(p.id)}" /></label>
                            </div>
                          </div>
                          <figure class="admin-prod-preview"><img src="${esc(p.image)}" alt="Preview" data-preview-for="${esc(p.id)}" /></figure>
                        </div>
                        ${tiers.length ? `
                          <h5>Quantity price tiers</h5>
                          <div class="admin-tier-grid">
                            <span>Qty from</span><span>Unit price (₹)</span><span>MRP (₹)</span><span>Off</span>
                            ${tiers.map((t, i) => `
                              <input type="number" min="1" step="1" name="tierQty${i}" value="${esc(t.qty)}" aria-label="Tier ${i + 1} quantity" />
                              <input type="number" min="0.01" step="0.01" name="tierPrice${i}" value="${esc(t.unitPrice ?? t.price)}" aria-label="Tier ${i + 1} unit price" />
                              <input type="number" min="0" step="0.01" name="tierMrp${i}" value="${esc(t.mrp ?? '')}" aria-label="Tier ${i + 1} MRP" />
                              <output data-tier-disc="${i}">${t.discountPct != null ? `${Math.round(t.discountPct)}%` : '—'}</output>
                            `).join('')}
                          </div>` : ''}
                        <div class="admin-prod-edit-foot">
                          <span class="form-status-msg" data-edit-status role="status"></span>
                          <button type="button" class="btn-outline-green" data-cancel-edit="${esc(p.id)}">Cancel</button>
                          <button type="submit" class="btn-primary-green">Save changes</button>
                        </div>
                      </form>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      `;
      applyAdminProductFilter();
      return;
    }

    if (activeAdminTab === 'enquiries') {
      contentEl.innerHTML = (data.enquiries || []).length
        ? `<div class="rpb-table-wrap"><table class="rpb-table"><thead><tr><th>ID</th><th>Sender</th><th>Subject &amp; Requirement</th><th>Status</th><th>Action</th></tr></thead><tbody>${data.enquiries.map((enq) => `
            <tr>
              <td data-label="ID"><strong>${esc(enq.id)}</strong><br/><small>${new Date(enq.createdAt).toLocaleDateString()}</small></td>
              <td data-label="Sender"><strong>${esc(enq.name)}</strong><br/><small>${esc(enq.phone)} &bull; ${esc(enq.email)}</small></td>
              <td data-label="Requirement"><strong>${esc(enq.subject)}</strong><br/><small>${esc(enq.requirement)}</small></td>
              <td data-label="Status"><span class="status-badge">${esc(enq.status)}</span></td>
              <td data-label="Action"><button type="button" class="btn-outline-green" data-resolve-enq="${esc(enq.id)}">Mark Resolved</button></td>
            </tr>
          `).join('')}</tbody></table></div>`
        : `<p>No customer enquiries logged yet.</p>`;
      return;
    }

    if (activeAdminTab === 'settings') {
      const s = data.settings;
      contentEl.innerHTML = `
        <form id="adminSettingsForm" class="rpb-panel" style="background:#f9fbfa;">
          <h4 style="margin-bottom:12px;">Business &amp; WhatsApp Configuration (Single Source of Truth)</h4>
          <div class="form-grid-2">
            <label class="rpb-field"><span>Company / Business Name</span><input name="businessName" value="${esc(s.businessName)}" required /></label>
            <label class="rpb-field"><span>Founder Name</span><input name="founderName" value="${esc(s.founderName || 'Dhanashekar')}" required /></label>
            <label class="rpb-field"><span>WhatsApp Number (Country Code + Digits, e.g. 919820411455) *</span><input name="whatsappNumber" value="${esc(s.whatsappNumber)}" required /></label>
            <label class="rpb-field"><span>Default WhatsApp Greeting</span><input name="whatsappGreeting" value="${esc(s.whatsappGreeting)}" /></label>
            <label class="rpb-field"><span>Support Phone</span><input name="phone" value="${esc(s.phone)}" /></label>
            <label class="rpb-field"><span>Support Email</span><input name="email" type="email" value="${esc(s.email)}" /></label>
            <label class="rpb-field"><span>GSTIN</span><input name="gstin" value="${esc(s.gstin)}" /></label>
          </div>
          <label class="rpb-field"><span>Company Description</span><textarea name="aboutDescription" rows="2">${esc(s.aboutDescription || '')}</textarea></label>
          <label class="rpb-field"><span>Factory / Office Address</span><input name="address" value="${esc(s.address)}" /></label>
          <label class="rpb-field"><span>Logo Image URL or Path</span><input name="logoUrl" value="${esc(s.logoUrl || '')}" placeholder="https://... or ./images/..." /></label>
          <label class="rpb-field"><span>Top Announcement Bar Copy</span><input name="announcementBar" value="${esc(s.announcementBar || '')}" /></label>
          <div class="form-grid-3">
            <label class="rpb-field"><span>Instagram URL</span><input name="instagram" value="${esc(s.socialLinks?.instagram || '')}" /></label>
            <label class="rpb-field"><span>LinkedIn URL</span><input name="linkedin" value="${esc(s.socialLinks?.linkedin || '')}" /></label>
            <label class="rpb-field"><span>Facebook URL</span><input name="facebook" value="${esc(s.socialLinks?.facebook || '')}" /></label>
          </div>
          <button type="submit" class="btn-primary-green lg-btn">SAVE BUSINESS SETTINGS</button>
        </form>

        <form id="adminChangePasscodeForm" class="rpb-panel" style="background:#fbf6eb;margin-top:16px;">
          <h4 style="margin-bottom:10px;">Security &mdash; Update Administrator Passcode</h4>
          <div class="form-grid-2">
            <label class="rpb-field"><span>Current Passcode *</span><input name="currentPasscode" type="password" autocomplete="current-password" required /></label>
            <label class="rpb-field"><span>New Passcode (Min 8 Characters) *</span><input name="newPasscode" type="password" minlength="8" autocomplete="new-password" required /></label>
          </div>
          <button type="submit" class="btn-outline-green">UPDATE ADMIN PASSCODE</button>
        </form>
      `;
    }
  }

  // =========================================================
  // BOOTSTRAP, SCROLL REVEALS & EVENT DELEGATION
  // =========================================================
  let scrollObserver = null;

  function setupScrollReveals() {
    const scrollProgressEl = document.getElementById('scrollProgressBar');
    const topBtn = document.getElementById('backToTopBtn');
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!window._rpbScrollBound) {
      window._rpbScrollBound = true;
      let ticking = false;
      const updateScrollChrome = () => {
        ticking = false;
        const doc = document.documentElement;
        const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
        const pct = Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100));
        if (scrollProgressEl) scrollProgressEl.style.width = `${pct.toFixed(2)}%`;
        if (topBtn) topBtn.classList.toggle('show', window.scrollY > 360);
      };
      window.addEventListener(
        'scroll',
        () => {
          if (!ticking) {
            ticking = true;
            window.requestAnimationFrame(updateScrollChrome);
          }
        },
        { passive: true }
      );
      if (topBtn) {
        topBtn.addEventListener('click', () => {
          window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
        });
      }
      updateScrollChrome();
    }

    observeReveals();
  }

  function observeReveals() {
    const sectionTargets = document.querySelectorAll(
      '.reveal-block, .promo-card, .category-section-card, .combo-card, .services-panel, .testimonial-band, .seo-grid-panel'
    );
    const cardTargets = document.querySelectorAll('.six-up-grid .product-card, .catalog-grid .product-card, .pdp-rec-grid .mini-tile');
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    sectionTargets.forEach((el) => {
      if (!el.classList.contains('rpb-scroll-reveal')) {
        el.classList.add('rpb-scroll-reveal');
      }
    });
    cardTargets.forEach((el, idx) => {
      if (!el.classList.contains('rpb-scroll-reveal')) {
        el.classList.add('rpb-scroll-reveal', 'rpb-card-reveal');
        el.style.setProperty('--stagger-idx', String(idx % 6));
      }
    });

    const allTargets = document.querySelectorAll('.rpb-scroll-reveal:not(.is-visible)');
    if (reduced || !('IntersectionObserver' in window)) {
      allTargets.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    if (!scrollObserver) {
      scrollObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              scrollObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.06, rootMargin: '0px 0px -32px 0px' }
      );
    }

    allTargets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96) {
        el.classList.add('is-visible');
      } else {
        scrollObserver.observe(el);
      }
    });

    if (!window._rpbHoverGlowBound && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      window._rpbHoverGlowBound = true;
      document.addEventListener(
        'pointermove',
        (e) => {
          const card = e.target.closest('.product-card, .promo-card, .service-tile, .combo-card, .kpi-card');
          if (!card) return;
          const rect = card.getBoundingClientRect();
          card.style.setProperty('--mx', `${(e.clientX - rect.left).toFixed(1)}px`);
          card.style.setProperty('--my', `${(e.clientY - rect.top).toFixed(1)}px`);
        },
        { passive: true }
      );
    }
  }

  function populateQuoteProductSelector() {
    const sel = document.getElementById('bqProductSelect');
    if (!sel) return;
    const opts = ['<option value="">-- Custom / Multi-Product Wholesale Run --</option>']
      .concat(PRODUCTS.filter((p) => p.active !== false).map((p) => `<option value="${esc(p.id)}">${esc(p.title)} (${esc(p.size)})</option>`));
    sel.innerHTML = opts.join('');
  }

  async function initPlatform() {
    try {
      const resp = await fetch('/api/bootstrap');
      if (resp.ok) {
        const data = await resp.json();
        if (data.settings) APP_SETTINGS = data.settings;
        if (Array.isArray(data.orderStatuses)) ORDER_STATUSES = data.orderStatuses;
        if (Array.isArray(data.products) && data.products.length && typeof PRODUCTS !== 'undefined') {
          PRODUCTS.splice(0, PRODUCTS.length, ...data.products);
        }
        if (Array.isArray(data.categories) && data.categories.length && typeof CATEGORIES !== 'undefined') {
          CATEGORIES.splice(0, CATEGORIES.length, ...data.categories);
        }
      }
    } catch {
      // keep seamless local data.js fallback
    }
    applySettingsToDom();
    updateWishlistBadges();
  }

  function postRender() {
    applySettingsToDom();
    updateWishlistBadges();
    renderRecommendedAndRecent();
    populateQuoteProductSelector();
    updateCustomBagPreview();
    setupScrollReveals();
    bindFeatureEvents();

    const hashRoute = String(window.location.hash || '').replace(/^#/, '').toLowerCase();
    if (['custom', 'quote', 'track', 'account', 'contact', 'admin'].includes(hashRoute)) {
      navigateTo(hashRoute);
    }
  }

  function bindFeatureEvents() {
    // Route navigation across header, drawer, breadcrumbs, footer
    document.addEventListener('click', (e) => {
      const routeBtn = e.target.closest('[data-route]');
      if (routeBtn) {
        e.preventDefault();
        const drawer = document.getElementById('mobileDrawer');
        const overlay = document.getElementById('menuOverlay');
        if (drawer) drawer.classList.remove('open');
        if (overlay) overlay.classList.remove('active');
        navigateTo(routeBtn.dataset.route);
        return;
      }

      const trackBtn = e.target.closest('[data-track-id]');
      if (trackBtn) {
        document.getElementById('cartDrawer')?.classList.remove('open');
        navigateTo('track', { orderId: trackBtn.dataset.trackId });
        return;
      }

      const waOrderBtn = e.target.closest('[data-wa-order]');
      if (waOrderBtn) {
        const oid = waOrderBtn.dataset.waOrder;
        openWhatsAppWithMessage(`${APP_SETTINGS.whatsappGreeting}\nI need support regarding Order ID: ${oid}.`);
        return;
      }

      const pdpViewBtn = e.target.closest('[data-pdp-view]');
      if (pdpViewBtn && state.pdp.productId) {
        pdpGalleryView = pdpViewBtn.dataset.pdpView;
        syncPdpExtras(state.pdp.productId);
        return;
      }

      const switchPdp = e.target.closest('[data-switch-pdp]');
      if (switchPdp) {
        openProductModal(switchPdp.dataset.switchPdp);
        return;
      }

      const remUpload = e.target.closest('[data-remove-upload]');
      if (remUpload) {
        const [listId, idxStr] = remUpload.dataset.removeUpload.split(':');
        const idx = Number(idxStr);
        if (listId === 'cbArtworkList') {
          customUploads.splice(idx, 1);
          renderUploadChips(customUploads, 'cbArtworkList');
        } else if (listId === 'bqFilesList') {
          quoteUploads.splice(idx, 1);
          renderUploadChips(quoteUploads, 'bqFilesList');
        }
      }
    });

    // Clear recent history
    document.getElementById('clearRecentBtn')?.addEventListener('click', () => {
      recentlyViewed = [];
      saveLocal(FEATURE_KEYS.RECENT, recentlyViewed);
      renderRecommendedAndRecent();
    });

    // Collapsible catalog filters drawer on tablet/mobile
    document.getElementById('catalogSidebarToggle')?.addEventListener('click', () => {
      const sb = document.getElementById('catalogSidebar');
      const btn = document.getElementById('catalogSidebarToggle');
      if (!sb || !btn) return;
      const open = sb.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.innerHTML = open ? '&#10005; Hide Filters &amp; Enquiry' : '&#9776; Show Filters &amp; Quick Enquiry';
    });

    // Collapsible admin sidebar toggle
    document.getElementById('adminSidebarToggle')?.addEventListener('click', () => {
      const shell = document.getElementById('adminDashboardBody');
      const btn = document.getElementById('adminSidebarToggle');
      if (!shell || !btn) return;
      const collapsed = shell.classList.toggle('sidebar-collapsed');
      btn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
    });

    // PDP extra controls
    document.getElementById('pdpWishlistBtn')?.addEventListener('click', () => {
      if (state.pdp.productId) toggleWishlist(state.pdp.productId);
    });
    document.getElementById('pdpWhatsAppBtn')?.addEventListener('click', () => {
      if (state.pdp.productId) openProductWhatsApp(state.pdp.productId);
    });
    document.getElementById('pdpBulkQuoteBtn')?.addEventListener('click', () => {
      const pid = state.pdp.productId;
      document.getElementById('productModal').classList.remove('open');
      navigateTo('quote', { productId: pid });
    });

    // Checkout form inside Cart Drawer
    document.getElementById('checkoutForm')?.addEventListener('submit', submitCheckoutOrder);

    // Custom Paper Bag Builder events
    document.getElementById('customOrderForm')?.addEventListener('input', updateCustomBagPreview);
    document.getElementById('cbArtworkInput')?.addEventListener('change', (e) => {
      uploadFilesToServer(e.target.files, customUploads, 'cbArtworkList');
    });
    document.getElementById('waCustomDraftBtn')?.addEventListener('click', () => {
      const p = getCustomSpecsPayload();
      openWhatsAppWithMessage(
        `${APP_SETTINGS.whatsappGreeting}\nCustom Paper Bag Enquiry:\n` +
        `• Dimensions: ${p.width} x ${p.height} x ${p.gusset} ${p.unit}\n` +
        `• Material/GSM: ${p.material} (${p.gsm})\n` +
        `• Colour & Handle: ${p.color} | ${p.handleType}\n` +
        `• Printing: ${p.printingType} (${p.printingColors})\n` +
        `• Quantity: ${p.quantity} pcs | Delivery: ${p.deliveryLocation || 'TBD'}`
      );
    });
    document.getElementById('customWhatsappTopBtn')?.addEventListener('click', () => {
      document.getElementById('waCustomDraftBtn')?.click();
    });
    document.getElementById('customOrderForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fb = document.getElementById('customOrderFeedback');
      fb.classList.remove('hidden', 'is-error');
      const payload = getCustomSpecsPayload();
      if (!payload.customer.name || !payload.customer.email.includes('@') || !payload.customer.phone || !payload.deliveryLocation) {
        fb.classList.add('is-error');
        fb.textContent = 'Please complete your Name, Email, Phone, and Delivery Location.';
        return;
      }
      try {
        const resp = await fetch('/api/custom-orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error || 'Submission failed.');
        fb.innerHTML = `<strong>Custom Bag Request ${esc(data.customOrder.id)} Received!</strong> Saved to Rainbow Paper Bags engineering &amp; quote queue.`;
        customUploads = [];
        renderUploadChips(customUploads, 'cbArtworkList');
        showToast(`Custom Request ${data.customOrder.id} submitted!`);
      } catch (err) {
        fb.classList.add('is-error');
        fb.textContent = err.message || 'Could not submit custom order.';
      }
    });

    // Bulk Quotation events
    document.getElementById('bqProductSelect')?.addEventListener('change', (e) => {
      const prod = PRODUCTS.find((p) => p.id === e.target.value);
      if (prod) {
        document.getElementById('bqProductDetails').value = prod.title;
        document.getElementById('bqDimensions').value = prod.size || 'Standard';
      }
    });
    document.getElementById('bqFilesInput')?.addEventListener('change', (e) => {
      uploadFilesToServer(e.target.files, quoteUploads, 'bqFilesList');
    });
    document.getElementById('waBulkDraftBtn')?.addEventListener('click', () => {
      const prod = document.getElementById('bqProductDetails').value.trim() || 'Bulk Packaging';
      const qty = document.getElementById('bqQuantity').value || '1000';
      const dim = document.getElementById('bqDimensions').value.trim();
      const prt = document.getElementById('bqPrinting').value.trim();
      const loc = document.getElementById('bqDelivery').value.trim() || 'Pan India';
      openWhatsAppWithMessage(
        `${APP_SETTINGS.whatsappGreeting}\nBulk Quotation Enquiry:\n` +
        `• Packaging: ${prod}\n• Quantity: ${qty} pcs\n• Dimensions: ${dim}\n• Printing: ${prt}\n• Delivery: ${loc}`
      );
    });
    document.getElementById('bulkWhatsappTopBtn')?.addEventListener('click', () => {
      document.getElementById('waBulkDraftBtn')?.click();
    });
    document.getElementById('bulkQuoteForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fb = document.getElementById('bulkQuoteFeedback');
      fb.classList.remove('hidden', 'is-error');
      const payload = {
        productId: document.getElementById('bqProductSelect').value || null,
        productDetails: document.getElementById('bqProductDetails').value.trim(),
        quantity: Number(document.getElementById('bqQuantity').value || 100),
        dimensions: document.getElementById('bqDimensions').value.trim(),
        printingRequirements: document.getElementById('bqPrinting').value.trim(),
        deliveryLocation: document.getElementById('bqDelivery').value.trim(),
        notes: document.getElementById('bqNotes').value.trim(),
        attachments: quoteUploads,
        customer: {
          name: document.getElementById('bqCustName').value.trim(),
          company: document.getElementById('bqCustCompany').value.trim(),
          email: document.getElementById('bqCustEmail').value.trim(),
          phone: document.getElementById('bqCustPhone').value.trim()
        }
      };
      if (!payload.productDetails || !payload.customer.name || !payload.customer.email.includes('@') || !payload.customer.phone) {
        fb.classList.add('is-error');
        fb.textContent = 'Please provide product details, name, email, and phone.';
        return;
      }
      try {
        const resp = await fetch('/api/quotations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error || 'Request failed.');
        fb.innerHTML = `<strong>Quotation Request ${esc(data.quotation.id)} Logged!</strong> Our trade team will review specs and issue your formal quote.`;
        quoteUploads = [];
        renderUploadChips(quoteUploads, 'bqFilesList');
        showToast(`Bulk Quote ${data.quotation.id} submitted!`);
      } catch (err) {
        fb.classList.add('is-error');
        fb.textContent = err.message || 'Could not submit quotation.';
      }
    });

    // Track Order events
    document.getElementById('trackOrderForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const oid = document.getElementById('trackOrderIdInput').value;
      const contact = document.getElementById('trackContactInput').value;
      lookupTrackedOrder(oid, contact);
    });
    document.getElementById('trackSampleBtn')?.addEventListener('click', () => {
      document.getElementById('trackOrderIdInput').value = 'RPB-2026-1001';
      document.getElementById('trackContactInput').value = '';
      lookupTrackedOrder('RPB-2026-1001', '');
    });

    // Customer Account tabs & lookup
    document.getElementById('accountTabs')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-acct-tab]');
      if (!btn) return;
      activeAccountTab = btn.dataset.acctTab;
      renderAccountTab();
    });
    document.getElementById('accountLookupBtn')?.addEventListener('click', renderAccountTab);

    // Contact page form & WhatsApp
    document.getElementById('contactPageWaBtn')?.addEventListener('click', () => {
      openWhatsAppWithMessage(`${APP_SETTINGS.whatsappGreeting} I have a sales & packaging question from your Contact page.`);
    });
    document.getElementById('contactPageForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const form = e.target;
      const statusEl = document.getElementById('contactPageStatus');
      statusEl.classList.remove('hidden', 'is-error');
      const body = {
        name: form.name.value.trim(),
        company: form.company.value.trim(),
        email: form.email.value.trim(),
        phone: form.phone.value.trim(),
        subject: form.subject.value.trim() || 'Contact Desk Enquiry',
        requirement: form.requirement.value.trim(),
        source: 'contact-page'
      };
      if (!body.name || !body.email.includes('@') || !body.phone || !body.requirement) {
        statusEl.classList.add('is-error');
        statusEl.textContent = 'Please complete all required fields.';
        return;
      }
      try {
        const resp = await fetch('/api/enquiries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        });
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error || 'Submission failed.');
        statusEl.innerHTML = `<strong>Enquiry ${esc(data.enquiry.id)} Saved!</strong> Our trade advisor will respond promptly.`;
        form.reset();
        showToast('Enquiry sent!');
      } catch (err) {
        statusEl.classList.add('is-error');
        statusEl.textContent = err.message || 'Could not submit enquiry.';
      }
    });

    // Admin Auth & Tabs
    document.getElementById('adminLoginForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const errEl = document.getElementById('adminLoginError');
      errEl.textContent = '';
      const passcode = document.getElementById('adminPasscodeInput').value;
      try {
        const resp = await fetch('/api/admin/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ passcode })
        });
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error || 'Invalid passcode.');
        adminToken = data.token;
        try { sessionStorage.setItem(FEATURE_KEYS.ADMIN_TOKEN, adminToken); } catch {}
        document.getElementById('adminPasscodeInput').value = '';
        await checkAdminAuthAndRender();
        showToast('Admin dashboard unlocked');
      } catch (err) {
        errEl.textContent = err.message || 'Login failed.';
      }
    });

    document.getElementById('adminLogoutBtn')?.addEventListener('click', async () => {
      await fetch('/api/admin/logout', { method: 'POST', headers: adminHeaders() });
      adminToken = '';
      try { sessionStorage.removeItem(FEATURE_KEYS.ADMIN_TOKEN); } catch {}
      checkAdminAuthAndRender();
      showToast('Admin signed out');
    });

    document.getElementById('adminTabs')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-admin-tab]');
      if (!btn) return;
      activeAdminTab = btn.dataset.adminTab;
      renderAdminTab();
    });

    // Admin actions delegation
    document.getElementById('adminTabContent')?.addEventListener('click', async (e) => {
      const saveOrd = e.target.closest('[data-save-order]');
      if (saveOrd) {
        const id = saveOrd.dataset.saveOrder;
        const status = document.querySelector(`[data-order-status="${id}"]`).value;
        const note = document.querySelector(`[data-order-note="${id}"]`).value;
        const resp = await fetch(`/api/admin/orders/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          headers: adminHeaders(),
          body: JSON.stringify({ status, note })
        });
        if (resp.ok) {
          showToast(`Order ${id} updated to ${status}`);
          await loadAndRenderAdminOverview();
        }
        return;
      }

      const saveCust = e.target.closest('[data-save-custom]');
      if (saveCust) {
        const id = saveCust.dataset.saveCustom;
        const status = document.querySelector(`[data-custom-status="${id}"]`).value;
        const quotedAmount = document.querySelector(`[data-custom-amount="${id}"]`).value;
        const adminNotes = document.querySelector(`[data-custom-notes="${id}"]`).value;
        const resp = await fetch(`/api/admin/custom-orders/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          headers: adminHeaders(),
          body: JSON.stringify({ status, quotedAmount, adminNotes })
        });
        if (resp.ok) {
          showToast(`Custom Order ${id} saved`);
          await loadAndRenderAdminOverview();
        }
        return;
      }

      const saveQuote = e.target.closest('[data-save-quote]');
      if (saveQuote) {
        const id = saveQuote.dataset.saveQuote;
        const status = document.querySelector(`[data-quote-status="${id}"]`).value;
        const quotedAmount = document.querySelector(`[data-quote-amount="${id}"]`).value;
        const adminNotes = document.querySelector(`[data-quote-notes="${id}"]`).value;
        const resp = await fetch(`/api/admin/quotations/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          headers: adminHeaders(),
          body: JSON.stringify({ status, quotedAmount, adminNotes })
        });
        if (resp.ok) {
          showToast(`Quotation ${id} updated`);
          await loadAndRenderAdminOverview();
        }
        return;
      }

      const convertQuote = e.target.closest('[data-convert-quote]');
      if (convertQuote) {
        const id = convertQuote.dataset.convertQuote;
        const resp = await fetch(`/api/admin/quotations/${encodeURIComponent(id)}/convert`, {
          method: 'POST',
          headers: adminHeaders(),
          body: '{}'
        });
        const d = await resp.json();
        if (!resp.ok) {
          showToast(d.error || 'Could not convert quotation');
          return;
        }
        showToast(`Converted ${id} -> Order ${d.order.id}`);
        await loadAndRenderAdminOverview();
        return;
      }

      const saveProd = e.target.closest('[data-save-product]');
      if (saveProd) {
        const id = saveProd.dataset.saveProduct;
        const basePrice = Number(document.querySelector(`[data-prod-price="${id}"]`).value);
        const active = document.querySelector(`[data-prod-active="${id}"]`).value === 'true';
        const resp = await fetch(`/api/products/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          headers: adminHeaders(),
          body: JSON.stringify({ basePrice, active })
        });
        if (resp.ok) {
          await initPlatform();
          renderHomeSections();
          renderRecommendedAndRecent();
          showToast(`Product ${id} updated`);
          await loadAndRenderAdminOverview();
        } else {
          const d = await resp.json().catch(() => ({}));
          showToast(d.error || `Could not update ${id}`);
        }
        return;
      }

      const editProd = e.target.closest('[data-edit-product], [data-cancel-edit]');
      if (editProd) {
        const id = editProd.dataset.editProduct || editProd.dataset.cancelEdit;
        const editor = document.querySelector(`[data-prod-editor="${CSS.escape(id)}"]`);
        const toggle = document.querySelector(`[data-edit-product="${CSS.escape(id)}"]`);
        const open = editor.classList.toggle('hidden') === false;
        toggle.setAttribute('aria-expanded', String(open));
        toggle.textContent = open ? 'Close editor' : 'Edit details';
        if (open) {
          editor.querySelector('input[name="title"]').focus();
        } else {
          const form = editor.querySelector('form');
          form.reset();
          form.querySelector('[data-preview-for]').src = form.image.value;
          form.querySelectorAll('[name^="tierPrice"]').forEach((el) => el.dispatchEvent(new Event('input', { bubbles: true })));
          form.querySelector('[data-edit-status]').textContent = '';
          toggle.focus();
        }
        return;
      }

      const resolveEnq = e.target.closest('[data-resolve-enq]');
      if (resolveEnq) {
        const id = resolveEnq.dataset.resolveEnq;
        const resp = await fetch(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          headers: adminHeaders(),
          body: JSON.stringify({ status: 'Resolved' })
        });
        if (resp.ok) {
          showToast(`Enquiry ${id} marked Resolved`);
          await loadAndRenderAdminOverview();
        }
      }
    });

    const onAdminProductInput = (e) => {
      const t = e.target;
      if (t.id === 'adminProdSearch') adminProdFilter.q = t.value;
      if (t.id === 'adminProdCat') adminProdFilter.cat = t.value;
      if (t.id === 'adminProdStatus') adminProdFilter.status = t.value;
      if (['adminProdSearch', 'adminProdCat', 'adminProdStatus'].includes(t.id)) {
        applyAdminProductFilter();
        return;
      }
      const form = t.closest?.('[data-prod-edit-form]');
      if (!form) return;
      if (t.name === 'image') form.querySelector('[data-preview-for]').src = t.value.trim();
      const m = /^tier(?:Price|Mrp)(\d+)$/.exec(t.name || '');
      if (m) {
        const i = m[1];
        const price = Number(form[`tierPrice${i}`].value);
        const mrp = Number(form[`tierMrp${i}`].value);
        form.querySelector(`[data-tier-disc="${i}"]`).textContent = mrp > 0 && price > 0 && mrp >= price
          ? `${Math.round(((mrp - price) / mrp) * 100)}%` : '—';
      }
    };
    document.getElementById('adminTabContent')?.addEventListener('input', onAdminProductInput);
    document.getElementById('adminTabContent')?.addEventListener('change', onAdminProductInput);

    document.getElementById('adminTabContent')?.addEventListener('submit', async (e) => {
      if (e.target.dataset.prodEditForm) {
        e.preventDefault();
        const f = e.target;
        const id = f.dataset.prodEditForm;
        const statusEl = f.querySelector('[data-edit-status]');
        const fail = (msg) => { statusEl.style.color = '#dc2626'; statusEl.textContent = msg; };
        const original = (adminOverviewCache?.products || []).find((p) => p.id === id);
        if (!original) return fail('This product no longer exists. Reload the admin page.');

        const title = f.title.value.trim();
        const moq = Number(f.moq.value);
        if (!title) return fail('Title is required.');
        if (!Number.isInteger(moq) || moq < 1) return fail('Min order qty must be a whole number of at least 1.');

        // send only what changed, so untouched products keep their stored fields byte-for-byte
        const payload = {};
        if (title !== original.title) payload.title = title;
        if (moq !== Number(original.moq)) payload.moq = moq;
        ['badge', 'material', 'handle', 'gsm', 'shape', 'size', 'color', 'image'].forEach((k) => {
          const v = f[k].value.trim();
          if (v !== String(original[k] ?? '')) payload[k] = v;
        });
        if (Array.isArray(original.tiers) && original.tiers.length) {
          const { tiers, error } = readEditedTiers(f, original.tiers);
          if (error) return fail(error);
          if (JSON.stringify(tiers) !== JSON.stringify(original.tiers)) payload.tiers = tiers;
        }
        if (!Object.keys(payload).length) {
          statusEl.style.color = '';
          statusEl.textContent = 'No changes to save.';
          return;
        }

        const submitBtn = f.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        statusEl.style.color = '';
        statusEl.textContent = 'Saving…';
        try {
          const resp = await fetch(`/api/products/${encodeURIComponent(id)}`, {
            method: 'PATCH',
            headers: adminHeaders(),
            body: JSON.stringify(payload)
          });
          const d = await resp.json().catch(() => ({}));
          if (!resp.ok) return fail(d.error || 'Could not save changes.');
          await initPlatform();
          renderHomeSections();
          renderRecommendedAndRecent();
          showToast(`Saved ${title}`);
          await loadAndRenderAdminOverview();
        } catch {
          fail('Network error: changes were not saved.');
        } finally {
          submitBtn.disabled = false;
        }
        return;
      }

      if (e.target.id === 'adminAddProductForm') {
        e.preventDefault();
        const f = e.target;
        const payload = {
          title: f.title.value.trim(),
          category: f.category.value,
          material: f.material.value.trim(),
          size: f.size.value.trim(),
          basePrice: Number(f.basePrice.value || 15),
          moq: Number(f.moq.value || 50),
          gsm: f.gsm.value.trim(),
          image: f.image.value.trim()
        };
        const resp = await fetch('/api/products', {
          method: 'POST',
          headers: adminHeaders(),
          body: JSON.stringify(payload)
        });
        const d = await resp.json();
        if (!resp.ok) {
          showToast(d.error || 'Failed to add product');
          return;
        }
        await initPlatform();
        renderHomeSections();
        populateQuoteProductSelector();
        showToast(`Added ${d.product.title}`);
        await loadAndRenderAdminOverview();
        return;
      }

      if (e.target.id === 'adminSettingsForm') {
        e.preventDefault();
        const f = e.target;
        const payload = {
          businessName: f.businessName.value,
          founderName: f.founderName.value,
          aboutDescription: f.aboutDescription.value,
          whatsappNumber: f.whatsappNumber.value,
          whatsappGreeting: f.whatsappGreeting.value,
          phone: f.phone.value,
          email: f.email.value,
          gstin: f.gstin.value,
          address: f.address.value,
          logoUrl: f.logoUrl.value,
          announcementBar: f.announcementBar.value,
          socialLinks: {
            instagram: f.instagram.value,
            linkedin: f.linkedin.value,
            facebook: f.facebook.value
          }
        };
        const resp = await fetch('/api/settings', {
          method: 'PATCH',
          headers: adminHeaders(),
          body: JSON.stringify(payload)
        });
        const d = await resp.json();
        if (!resp.ok) {
          showToast(d.error || 'Could not update settings');
          return;
        }
        APP_SETTINGS = d.settings;
        applySettingsToDom();
        showToast('Business & WhatsApp settings updated across website');
        await loadAndRenderAdminOverview();
        return;
      }

      if (e.target.id === 'adminChangePasscodeForm') {
        e.preventDefault();
        const f = e.target;
        const resp = await fetch('/api/admin/change-passcode', {
          method: 'POST',
          headers: adminHeaders(),
          body: JSON.stringify({
            currentPasscode: f.currentPasscode.value,
            newPasscode: f.newPasscode.value
          })
        });
        const d = await resp.json();
        if (!resp.ok) {
          showToast(d.error || 'Could not update passcode');
          return;
        }
        f.reset();
        showToast('Administrator passcode updated securely');
      }
    });
  }

  // Expose integration hooks used cleanly by app.js
  window.rpbInitPlatform = initPlatform;
  window.rpbPostRender = postRender;
  window.rpbObserveReveals = observeReveals;
  window.rpbHideAllFeatureViews = hideAllFeatureViews;
  window.rpbNavigate = navigateTo;
  window.rpbRenderAccountTab = renderAccountTab;
  window.rpbShowToast = showToast;
  window.rpbIsWishlisted = isWishlisted;
  window.rpbToggleWishlist = toggleWishlist;
  window.rpbOpenProductWhatsApp = openProductWhatsApp;
  window.rpbOpenCheckoutForm = openCheckoutForm;
  window.rpbOnPdpOpen = function onPdpOpen(productId) {
    pdpGalleryView = 'photo';
    recordRecentlyViewed(productId);
    syncPdpExtras(productId);
  };
})();
