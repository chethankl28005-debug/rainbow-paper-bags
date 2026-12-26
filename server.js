'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');
const tls = require('tls');

const os = require('os');
const ROOT_DIR = __dirname;
const IS_SERVERLESS = Boolean(process.env.VERCEL || process.env.NOW_REGION || process.env.AWS_LAMBDA_FUNCTION_NAME);
const DB_DIR = IS_SERVERLESS ? path.join(os.tmpdir(), 'rpb-db') : path.join(ROOT_DIR, 'db');
const STORE_PATH = path.join(DB_DIR, 'store.json');
const UPLOADS_DIR = IS_SERVERLESS ? path.join(os.tmpdir(), 'rpb-uploads') : path.join(ROOT_DIR, 'uploads');
const DATA_JS_PATH = path.join(ROOT_DIR, 'data.js');

// Lightweight zero-dependency .env loader for local & VPS deployments
(function loadDotEnv() {
  const envPath = path.join(ROOT_DIR, '.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  lines.forEach((raw) => {
    const line = raw.trim();
    if (!line || line.startsWith('#')) return;
    const eqIdx = line.indexOf('=');
    if (eqIdx <= 0) return;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (process.env[key] === undefined) {
      process.env[key] = val;
    }
  });
})();

const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || (process.env.PORT ? '0.0.0.0' : '127.0.0.1');
const IS_PROD = process.env.NODE_ENV === 'production';

const ORDER_STATUSES = [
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

const CUSTOM_STATUSES = ['Submitted', 'Under Review', 'Quoted', 'Approved', 'In Production', 'Dispatched', 'Rejected'];
const QUOTE_STATUSES = ['Requested', 'Under Review', 'Quoted', 'Approved', 'Converted', 'Rejected'];

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8'
};

const ALLOWED_UPLOAD_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.svg', '.pdf', '.ai', '.eps']);
const MAX_UPLOAD_BYTES = 6 * 1024 * 1024;
const MAX_JSON_BYTES = 10 * 1024 * 1024;

function ensureDirs() {
  if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });
  if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function hashPasscode(passcode, salt) {
  const usedSalt = salt || 'rpb-salt-v1';
  return crypto.createHmac('sha256', usedSalt).update(String(passcode)).digest('hex');
}

function loadInitialCatalogFromDataJs() {
  const code = fs.readFileSync(DATA_JS_PATH, 'utf8');
  const wrapped = `${code}\n;({ CATEGORIES, PRODUCTS });`;
  const sandbox = {};
  const result = vm.runInNewContext(wrapped, sandbox);
  return {
    categories: Array.isArray(result.CATEGORIES) ? result.CATEGORIES : [],
    products: Array.isArray(result.PRODUCTS) ? result.PRODUCTS : []
  };
}

function defaultSettings() {
  return {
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
    freeShippingMinQty: 250,
    quoteValidityDays: 14,
    announcementBar: 'Carry Pride, Protect Nature • Founded by Dhanashekar • Custom Printed Paper Bags from 50 Pcs'
  };
}

function buildSeedStore() {
  const { categories, products } = loadInitialCatalogFromDataJs();
  const sampleProduct = products.find((p) => p.id === 'pb-kraft-brown-twisted') || products[0];
  const sampleTier = sampleProduct && sampleProduct.tiers && (sampleProduct.tiers[1] || sampleProduct.tiers[0]);
  const samplePrice = Number((sampleTier && (sampleTier.unitPrice || sampleTier.price)) || (sampleProduct && sampleProduct.minPrice) || 12.5);
  const now = new Date().toISOString();

  const sampleCustomer = {
    id: 'CUST-1001',
    name: 'Rainbow Wholesale Sample Order',
    company: 'Rainbow Paper Bags Trade Desk',
    email: 'trade@rainbowpaperbags.com',
    phone: '9820411455',
    address: 'Unit 14, Eco Industrial Park, Andheri East, Mumbai',
    pincode: '400069',
    createdAt: now,
    updatedAt: now
  };

  const sampleOrderQty = (sampleTier && sampleTier.qty) || 100;
  const sampleSubtotal = Number((sampleOrderQty * samplePrice).toFixed(2));

  const sampleOrder = {
    id: 'RPB-2026-1001',
    orderType: 'standard',
    sourceQuotationId: null,
    customerId: sampleCustomer.id,
    customer: {
      name: sampleCustomer.name,
      company: sampleCustomer.company,
      email: sampleCustomer.email,
      phone: sampleCustomer.phone,
      address: sampleCustomer.address,
      pincode: sampleCustomer.pincode
    },
    items: sampleProduct
      ? [
          {
            productId: sampleProduct.id,
            name: sampleProduct.title || sampleProduct.name,
            qty: sampleOrderQty,
            unitPrice: samplePrice,
            lineTotal: sampleSubtotal,
            printMode: 'ready',
            image: sampleProduct.image || ''
          }
        ]
      : [],
    subtotal: sampleSubtotal,
    shippingEstimate: 0,
    totalAmount: sampleSubtotal,
    paymentMethod: 'WhatsApp Enquiry',
    notes: 'Please include kraft bundle labels.',
    status: 'Production Started',
    timeline: [
      { status: 'Order Received', note: 'Order placed via storefront.', timestamp: now },
      { status: 'Order Confirmed', note: 'Order details & GST invoice confirmed on WhatsApp.', timestamp: now },
      { status: 'Processing', note: 'Allocated to Mumbai Kraft Line 2.', timestamp: now },
      { status: 'Production Started', note: 'Paper cutting & handle twisting underway.', timestamp: now }
    ],
    createdAt: now,
    updatedAt: now
  };

  const defaultPasscode = process.env.ADMIN_PASSCODE || 'shekar';

  return {
    version: 1,
    settings: defaultSettings(),
    adminAuth: {
      salt: 'rpb-salt-v1',
      passcodeHash: hashPasscode(defaultPasscode, 'rpb-salt-v1')
    },
    categories: categories.map((c) => ({ ...c })),
    products: products.map((p) => ({ active: true, ...p })),
    customers: [sampleCustomer],
    orders: [sampleOrder],
    customOrders: [],
    quotations: [],
    enquiries: [],
    subscribers: [],
    counters: {
      customer: 1001,
      order: 1001,
      customOrder: 1000,
      quotation: 1000,
      enquiry: 1000
    }
  };
}

let store = null;
const adminSessions = new Map();
const adminLoginAttempts = new Map();
const customerOtps = new Map();
const usedOtpNonces = new Map();
// shortcut: in-memory, so limits are per serverless instance; move to a shared store if abuse appears
const otpSendLog = new Map();
const otpFailedTries = new Map();
const OTP_DEV_KEY = crypto.randomBytes(32).toString('hex');
const EMAIL_OTP_TTL_MS = 10 * 60 * 1000;
const SMS_OTP_TTL_MS = 5 * 60 * 1000;
const OTP_RESEND_GAP_MS = 30 * 1000;
const OTP_MAX_SENDS = 5; // per identifier and per IP, per 15 minutes
const OTP_MAX_TRIES = 5; // wrong codes allowed per issued OTP

function verifyPasscode(passcode, authObj) {
  if (!authObj || !authObj.passcodeHash) return false;
  const expected = Buffer.from(String(authObj.passcodeHash), 'hex');
  const candidate = Buffer.from(hashPasscode(passcode, authObj.salt), 'hex');
  if (expected.length !== candidate.length) return false;
  return crypto.timingSafeEqual(expected, candidate);
}

function getClientIp(req) {
  const fwd = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return fwd || req.socket.remoteAddress || 'unknown';
}

function isHttpsRequest(req) {
  return req.headers['x-forwarded-proto'] === 'https' || Boolean(req.socket.encrypted);
}

function securityHeaders(extra = {}) {
  return {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'SAMEORIGIN',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    ...extra
  };
}

function loadStore() {
  ensureDirs();
  if (!fs.existsSync(STORE_PATH)) {
    store = buildSeedStore();
    saveStore();
    return store;
  }
  const raw = JSON.parse(fs.readFileSync(STORE_PATH, 'utf8'));
  const seedCatalog = loadInitialCatalogFromDataJs();
  const envPass = process.env.ADMIN_PASSCODE && String(process.env.ADMIN_PASSCODE).trim();
  let adminAuth = raw.adminAuth || {
    salt: 'rpb-salt-v1',
    passcodeHash: hashPasscode(envPass || 'shekar', 'rpb-salt-v1')
  };
  if (envPass) {
    const newSalt = crypto.randomBytes(16).toString('hex');
    adminAuth = { salt: newSalt, passcodeHash: hashPasscode(envPass, newSalt) };
  }
  store = {
    version: raw.version || 1,
    settings: { ...defaultSettings(), ...(raw.settings || {}) },
    adminAuth,
    categories: Array.isArray(raw.categories) && raw.categories.length ? raw.categories : seedCatalog.categories,
    products: Array.isArray(raw.products) && raw.products.length ? raw.products : seedCatalog.products.map((p) => ({ active: true, ...p })),
    customers: Array.isArray(raw.customers) ? raw.customers : [],
    orders: Array.isArray(raw.orders) ? raw.orders : [],
    customOrders: Array.isArray(raw.customOrders) ? raw.customOrders : [],
    quotations: Array.isArray(raw.quotations) ? raw.quotations : [],
    enquiries: Array.isArray(raw.enquiries) ? raw.enquiries : [],
    subscribers: Array.isArray(raw.subscribers) ? raw.subscribers : [],
    counters: {
      customer: 1001,
      order: 1001,
      customOrder: 1000,
      quotation: 1000,
      enquiry: 1000,
      ...(raw.counters || {})
    }
  };
  const existingIds = new Set(store.products.map((p) => p.id));
  seedCatalog.products.forEach((p) => {
    if (!existingIds.has(p.id)) {
      store.products.push({ active: true, ...p });
    }
  });
  saveStore();
  return store;
}

function saveStore() {
  ensureDirs();
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

function nextId(counterKey, prefix) {
  store.counters[counterKey] = (store.counters[counterKey] || 1000) + 1;
  const year = new Date().getFullYear();
  return `${prefix}-${year}-${store.counters[counterKey]}`;
}

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function normalizePhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  return digits.length > 10 ? digits.slice(-10) : digits;
}

function upsertCustomer(info) {
  const email = normalizeEmail(info.email);
  const phone = normalizePhone(info.phone);
  const name = String(info.name || '').trim() || 'Guest Customer';
  const now = new Date().toISOString();

  let customer = store.customers.find(
    (c) => (email && normalizeEmail(c.email) === email) || (phone && normalizePhone(c.phone) === phone)
  );

  if (!customer) {
    store.counters.customer = (store.counters.customer || 1000) + 1;
    customer = {
      id: `CUST-${store.counters.customer}`,
      name,
      company: String(info.company || '').trim(),
      email,
      phone,
      address: String(info.address || info.deliveryLocation || '').trim(),
      pincode: String(info.pincode || '').trim(),
      createdAt: now,
      updatedAt: now
    };
    store.customers.push(customer);
  } else {
    if (name && name !== 'Guest Customer') customer.name = name;
    if (info.company) customer.company = String(info.company).trim();
    if (email && !customer.email) customer.email = email;
    if (phone && !customer.phone) customer.phone = phone;
    if (info.address || info.deliveryLocation) customer.address = String(info.address || info.deliveryLocation).trim();
    if (info.pincode) customer.pincode = String(info.pincode).trim();
    customer.updatedAt = now;
  }

  return customer;
}

function getUnitPriceForProduct(product, qty, printMode) {
  const tiers = Array.isArray(product.tiers) ? product.tiers : [];
  let chosen = tiers[0] || null;
  for (const t of tiers) {
    const tierQty = Number(t.qty ?? t.minQty ?? 0);
    if (qty >= tierQty) chosen = t;
  }
  const base = chosen ? Number(chosen.unitPrice ?? chosen.price ?? product.minPrice ?? 0) : Number(product.minPrice || product.price || 0);
  const surcharge = printMode === 'print' ? 1.5 : printMode === 'custom' ? 2.75 : 0;
  return Number((base + surcharge).toFixed(2));
}

function computeShipping(subtotal, pincode) {
  if (!subtotal) return 0;
  const minFree = Number(store.settings.freeShippingMinQty || 250) * 15;
  if (subtotal >= minFree) return 0;
  const cleanPin = String(pincode || '').replace(/\D/g, '');
  if (!cleanPin) return 180;
  if (cleanPin.startsWith('4')) return 120;
  if (cleanPin.startsWith('1') || cleanPin.startsWith('5') || cleanPin.startsWith('6')) return 180;
  return 240;
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, securityHeaders({
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  }));
  res.end(body);
}

function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_JSON_BYTES) {
        reject(new Error('Request payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text ? JSON.parse(text) : {});
      } catch (err) {
        reject(new Error('Invalid JSON payload'));
      }
    });
    req.on('error', reject);
  });
}

function parseCookies(req) {
  const header = req.headers.cookie || '';
  const map = {};
  header.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx > 0) {
      map[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
    }
  });
  return map;
}

function getAdminSession(req) {
  const authHeader = req.headers['x-admin-token'];
  const cookies = parseCookies(req);
  const token = authHeader || cookies.rpb_admin_session;
  if (!token) return null;
  const session = adminSessions.get(token);
  if (!session) return null;
  if (session.expiresAt < Date.now()) {
    adminSessions.delete(token);
    return null;
  }
  return { token, ...session };
}

function requireAdmin(req, res) {
  const session = getAdminSession(req);
  if (!session) {
    sendJson(res, 401, { error: 'Admin authentication required' });
    return null;
  }
  return session;
}

function buildAnalytics() {
  const orders = store.orders;
  const customOrders = store.customOrders;
  const quotations = store.quotations;
  const enquiries = store.enquiries;

  const nonCancelled = orders.filter((o) => o.status !== 'Cancelled');
  const totalRevenue = Number(nonCancelled.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0).toFixed(2));
  const pendingOrders = orders.filter((o) => !['Delivered', 'Cancelled'].includes(o.status)).length;
  const completedOrders = orders.filter((o) => o.status === 'Delivered').length;
  const newEnquiries = enquiries.filter((e) => e.status === 'New').length;
  const pendingQuotations = quotations.filter((q) => ['Requested', 'Under Review', 'Quoted'].includes(q.status)).length;

  const monthlyMap = new Map();
  nonCancelled.forEach((o) => {
    const monthKey = String(o.createdAt || '').slice(0, 7) || '2026-11';
    const current = monthlyMap.get(monthKey) || { month: monthKey, revenue: 0, orders: 0 };
    current.revenue = Number((current.revenue + Number(o.totalAmount || 0)).toFixed(2));
    current.orders += 1;
    monthlyMap.set(monthKey, current);
  });

  const productPerfMap = new Map();
  nonCancelled.forEach((o) => {
    (o.items || []).forEach((it) => {
      const key = it.productId || it.name;
      const cur = productPerfMap.get(key) || {
        productId: it.productId || key,
        name: it.name || key,
        unitsSold: 0,
        revenue: 0
      };
      cur.unitsSold += Number(it.qty || 0);
      cur.revenue = Number((cur.revenue + Number(it.lineTotal || 0)).toFixed(2));
      productPerfMap.set(key, cur);
    });
  });

  const statusBreakdown = {};
  ORDER_STATUSES.forEach((s) => {
    statusBreakdown[s] = orders.filter((o) => o.status === s).length;
  });

  const customBreakdown = {};
  CUSTOM_STATUSES.forEach((s) => {
    customBreakdown[s] = customOrders.filter((c) => c.status === s).length;
  });

  return {
    kpis: {
      totalOrders: orders.length,
      totalRevenue,
      pendingOrders,
      completedOrders,
      newEnquiries,
      totalCustomOrders: customOrders.length,
      pendingQuotations,
      totalProducts: store.products.length,
      totalCustomers: store.customers.length
    },
    monthlyRevenue: Array.from(monthlyMap.values()).sort((a, b) => a.month.localeCompare(b.month)),
    topProducts: Array.from(productPerfMap.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 8),
    orderTrends: statusBreakdown,
    customOrderStats: customBreakdown
  };
}

async function handleApi(req, res, pathname, urlObj) {
  // 1. Health & Bootstrap
  if (req.method === 'GET' && pathname === '/api/health') {
    return sendJson(res, 200, { ok: true, service: 'Rainbow Paper Bags API', products: store.products.length });
  }

  if (req.method === 'GET' && pathname === '/api/bootstrap') {
    return sendJson(res, 200, {
      categories: store.categories,
      products: store.products,
      settings: store.settings,
      orderStatuses: ORDER_STATUSES,
      customStatuses: CUSTOM_STATUSES,
      quoteStatuses: QUOTE_STATUSES
    });
  }

  // 2. Categories & Products
  if (req.method === 'GET' && pathname === '/api/categories') {
    return sendJson(res, 200, { categories: store.categories });
  }

  if (req.method === 'GET' && pathname === '/api/products') {
    const includeInactive = urlObj.searchParams.get('includeInactive') === '1';
    const list = includeInactive ? store.products : store.products.filter((p) => p.active !== false);
    return sendJson(res, 200, { products: list });
  }

  if (req.method === 'POST' && pathname === '/api/products') {
    if (!requireAdmin(req, res)) return;
    const body = await parseJsonBody(req);
    const title = String(body.title || body.name || '').trim();
    const category = String(body.category || '').trim();
    if (!title || !category) {
      return sendJson(res, 400, { error: 'Product title and category are required.' });
    }
    const id = String(body.id || `rpb-${Date.now().toString(36)}`).trim();
    if (store.products.some((p) => p.id === id)) {
      return sendJson(res, 409, { error: `Product ID ${id} already exists.` });
    }
    const maxPrice = Math.max(1, Number(body.maxPrice || body.basePrice || 18));
    const minPrice = Math.max(1, Number(body.minPrice || Number((maxPrice * 0.72).toFixed(2))));
    const moq = Math.max(1, Number(body.moq || body.minQty || 50));
    const tiers = Array.isArray(body.tiers) && body.tiers.length
      ? body.tiers
      : [
          { qty: moq, unitPrice: maxPrice, mrp: Number((maxPrice * 1.15).toFixed(2)), discountPct: 13, wccCapacity: 2 },
          { qty: moq * 2, unitPrice: Number((maxPrice * 0.92).toFixed(2)), mrp: Number((maxPrice * 1.15).toFixed(2)), discountPct: 20, wccCapacity: 4 },
          { qty: moq * 5, unitPrice: Number((maxPrice * 0.82).toFixed(2)), mrp: Number((maxPrice * 1.15).toFixed(2)), discountPct: 28, wccCapacity: 8 },
          { qty: moq * 10, unitPrice: minPrice, mrp: Number((maxPrice * 1.15).toFixed(2)), discountPct: 37, wccCapacity: 15 }
        ];
    const newProduct = {
      id,
      title,
      category,
      subcategory: String(body.subcategory || category),
      material: String(body.material || 'Kraft Paper'),
      handle: String(body.handle || 'Twisted Handle'),
      gsm: String(body.gsm || '120 GSM'),
      shape: String(body.shape || 'Rectangular'),
      size: String(body.size || '10 x 4 x 12 inch'),
      color: String(body.color || 'Natural Brown'),
      moq,
      minPrice: Number(tiers[tiers.length - 1].unitPrice || minPrice),
      maxPrice: Number(tiers[0].unitPrice || maxPrice),
      modes: Array.isArray(body.modes) && body.modes.length ? body.modes : ['ready', 'print', 'custom'],
      tiers,
      image: String(body.image || './images/pb-kraft-brown-twisted.jpg'),
      gallery: Array.isArray(body.gallery) ? body.gallery : [],
      badge: String(body.badge || 'New'),
      artKind: String(body.artKind || 'bag-kraft'),
      active: body.active !== false
    };
    store.products.unshift(newProduct);
    saveStore();
    return sendJson(res, 201, { product: newProduct });
  }

  if (req.method === 'PATCH' && pathname.startsWith('/api/products/')) {
    if (!requireAdmin(req, res)) return;
    const id = decodeURIComponent(pathname.slice('/api/products/'.length));
    const product = store.products.find((p) => p.id === id);
    if (!product) return sendJson(res, 404, { error: 'Product not found.' });
    const body = await parseJsonBody(req);
    const titleUpdate = body.title !== undefined ? body.title : body.name;
    // validate before mutating so a bad request never leaves a half-updated product
    if (titleUpdate !== undefined && !String(titleUpdate).trim()) {
      return sendJson(res, 400, { error: 'Product title cannot be empty.' });
    }
    if (body.moq !== undefined) {
      const moqNum = Number(body.moq);
      if (!Number.isInteger(moqNum) || moqNum < 1) {
        return sendJson(res, 400, { error: 'Min order qty must be a whole number of at least 1.' });
      }
      body.moq = moqNum;
    }
    if (body.tiers !== undefined) {
      const badTier = !Array.isArray(body.tiers) || !body.tiers.length || body.tiers.some((t, i, arr) =>
        !t || !(Number(t.qty) >= 1) || !(Number(t.unitPrice) > 0) || (i > 0 && Number(t.qty) <= Number(arr[i - 1].qty)));
      if (badTier) {
        return sendJson(res, 400, { error: 'Each price tier needs a quantity (rising tier by tier) and a unit price above 0.' });
      }
    }
    if (titleUpdate !== undefined) product.title = String(titleUpdate).trim();
    const editableFields = ['material', 'handle', 'gsm', 'shape', 'size', 'color', 'moq', 'modes', 'image', 'gallery', 'badge', 'active'];
    editableFields.forEach((field) => {
      if (body[field] !== undefined) product[field] = body[field];
    });
    if (Array.isArray(body.tiers) && body.tiers.length) {
      product.tiers = body.tiers;
      product.minPrice = Number(product.tiers[product.tiers.length - 1].unitPrice || product.minPrice);
      product.maxPrice = Number(product.tiers[0].unitPrice || product.maxPrice);
    } else if (body.basePrice !== undefined && Array.isArray(product.tiers) && product.tiers.length) {
      const currentFirst = Number(product.tiers[0].unitPrice ?? product.tiers[0].price ?? 1);
      const ratio = Number(body.basePrice) / (currentFirst || 1);
      if (Number.isFinite(ratio) && ratio > 0) {
        product.tiers = product.tiers.map((t) => ({
          ...t,
          unitPrice: Number((Number(t.unitPrice ?? t.price ?? currentFirst) * ratio).toFixed(2))
        }));
        product.minPrice = Number(product.tiers[product.tiers.length - 1].unitPrice);
        product.maxPrice = Number(product.tiers[0].unitPrice);
      }
    }
    saveStore();
    return sendJson(res, 200, { product });
  }

  // 3. Business Settings
  if (req.method === 'GET' && pathname === '/api/settings') {
    return sendJson(res, 200, { settings: store.settings });
  }

  if (req.method === 'PATCH' && pathname === '/api/settings') {
    if (!requireAdmin(req, res)) return;
    const body = await parseJsonBody(req);
    if (body.whatsappNumber !== undefined) {
      const cleanWa = String(body.whatsappNumber).replace(/\D/g, '');
      if (cleanWa.length < 8) {
        return sendJson(res, 400, { error: 'WhatsApp number must include country code and digits (min 8 digits).' });
      }
      store.settings.whatsappNumber = cleanWa;
    }
    ['businessName', 'founderName', 'aboutDescription', 'tagline', 'whatsappGreeting', 'phone', 'email', 'address', 'gstin', 'logoUrl', 'announcementBar'].forEach((k) => {
      if (body[k] !== undefined) store.settings[k] = String(body[k]).trim();
    });
    if (body.freeShippingMinQty !== undefined) {
      store.settings.freeShippingMinQty = Math.max(0, Number(body.freeShippingMinQty) || 0);
    }
    if (body.quoteValidityDays !== undefined) {
      store.settings.quoteValidityDays = Math.max(1, Number(body.quoteValidityDays) || 14);
    }
    if (body.socialLinks && typeof body.socialLinks === 'object') {
      store.settings.socialLinks = {
        ...store.settings.socialLinks,
        ...body.socialLinks
      };
    }
    saveStore();
    return sendJson(res, 200, { settings: store.settings });
  }

  // 4. Uploads (Artwork / Logos / Quotation Specs)
  if (req.method === 'POST' && pathname === '/api/uploads') {
    const body = await parseJsonBody(req);
    const origName = String(body.filename || 'artwork.png').trim();
    const ext = path.extname(origName).toLowerCase() || '.png';
    if (!ALLOWED_UPLOAD_EXTS.has(ext)) {
      return sendJson(res, 400, { error: `Unsupported file type (${ext}). Allowed: PNG, JPG, WEBP, SVG, PDF, AI, EPS.` });
    }
    const rawData = String(body.dataBase64 || '');
    const base64Clean = rawData.includes(',') ? rawData.split(',')[1] : rawData;
    const buffer = Buffer.from(base64Clean, 'base64');
    if (!buffer.length || buffer.length > MAX_UPLOAD_BYTES) {
      return sendJson(res, 400, { error: 'File is empty or exceeds 6 MB upload limit.' });
    }
    const safeStem = path.basename(origName, ext).replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 40) || 'file';
    const storedName = `${Date.now()}-${crypto.randomBytes(3).toString('hex')}-${safeStem}${ext}`;
    const dest = path.join(UPLOADS_DIR, storedName);
    fs.writeFileSync(dest, buffer);
    return sendJson(res, 201, {
      file: {
        filename: origName,
        storedName,
        url: `/uploads/${storedName}`,
        mimeType: String(body.mimeType || 'application/octet-stream'),
        size: buffer.length
      }
    });
  }

  // 5. Enquiries & Newsletter
  if (req.method === 'POST' && pathname === '/api/enquiries') {
    const body = await parseJsonBody(req);
    const name = String(body.name || '').trim();
    const phone = String(body.phone || '').trim();
    const email = String(body.email || '').trim();
    const requirement = String(body.requirement || body.message || '').trim();
    if (!name || (!phone && !email) || !requirement) {
      return sendJson(res, 400, { error: 'Name, contact (phone or email), and requirement are required.' });
    }
    const customer = upsertCustomer({ name, phone, email, company: body.company });
    const now = new Date().toISOString();
    const enquiry = {
      id: nextId('enquiry', 'ENQ'),
      customerId: customer.id,
      name,
      phone: customer.phone || phone,
      email: customer.email || email,
      company: String(body.company || '').trim(),
      subject: String(body.subject || 'General Packaging Enquiry').trim(),
      requirement,
      source: String(body.source || 'sidebar').trim(),
      status: 'New',
      createdAt: now
    };
    store.enquiries.unshift(enquiry);
    saveStore();
    return sendJson(res, 201, { enquiry });
  }

  if (req.method === 'POST' && pathname === '/api/newsletter') {
    const body = await parseJsonBody(req);
    const email = normalizeEmail(body.email);
    if (!email || !email.includes('@')) {
      return sendJson(res, 400, { error: 'Valid email is required.' });
    }
    if (!store.subscribers.some((s) => s.email === email)) {
      store.subscribers.unshift({ email, subscribedAt: new Date().toISOString() });
      saveStore();
    }
    return sendJson(res, 201, { ok: true, email });
  }

  // 6. Standard Orders (Checkout & Tracking & Customer History)
  if (req.method === 'POST' && pathname === '/api/orders') {
    const body = await parseJsonBody(req);
    const itemsIn = Array.isArray(body.items) ? body.items : [];
    if (!itemsIn.length) {
      return sendJson(res, 400, { error: 'Your cart is empty.' });
    }
    const custIn = body.customer || {};
    if (!String(custIn.name || '').trim() || (!String(custIn.email || '').trim() && !String(custIn.phone || '').trim())) {
      return sendJson(res, 400, { error: 'Customer name and email or phone are required.' });
    }
    const customer = upsertCustomer(custIn);
    const orderItems = [];
    for (const entry of itemsIn) {
      const product = store.products.find((p) => p.id === entry.productId || p.id === entry.id);
      if (!product) {
        return sendJson(res, 400, { error: `Unknown product ID: ${entry.productId || entry.id}` });
      }
      const qty = Math.max(1, Number(entry.qty || 1));
      const printMode = entry.printMode === 'print' || entry.printMode === 'custom' ? entry.printMode : 'ready';
      const unitPrice = getUnitPriceForProduct(product, qty, printMode);
      const lineTotal = Number((qty * unitPrice).toFixed(2));
      orderItems.push({
        productId: product.id,
        name: product.title || product.name,
        qty,
        unitPrice,
        lineTotal,
        printMode,
        image: product.image || ''
      });
    }
    const subtotal = Number(orderItems.reduce((s, i) => s + i.lineTotal, 0).toFixed(2));
    const shippingEstimate = body.shippingEstimate !== undefined && Number(body.shippingEstimate) >= 0
      ? Number(Number(body.shippingEstimate).toFixed(2))
      : computeShipping(subtotal, custIn.pincode);
    const totalAmount = Number((subtotal + shippingEstimate).toFixed(2));
    const now = new Date().toISOString();
    const order = {
      id: nextId('order', 'RPB'),
      orderType: 'standard',
      sourceQuotationId: null,
      customerId: customer.id,
      customer: {
        name: customer.name,
        company: customer.company,
        email: customer.email,
        phone: customer.phone,
        address: String(custIn.address || customer.address || '').trim(),
        pincode: String(custIn.pincode || customer.pincode || '').trim()
      },
      items: orderItems,
      subtotal,
      shippingEstimate,
      totalAmount,
      paymentMethod: String(body.paymentMethod || 'WhatsApp Enquiry'),
      notes: String(body.notes || '').trim(),
      status: 'Order Received',
      timeline: [{ status: 'Order Received', note: 'Order submitted via storefront checkout.', timestamp: now }],
      createdAt: now,
      updatedAt: now
    };
    store.orders.unshift(order);
    saveStore();
    return sendJson(res, 201, { order });
  }

  if (req.method === 'GET' && pathname === '/api/orders/track') {
    const orderId = String(urlObj.searchParams.get('orderId') || '').trim().toUpperCase();
    const contact = String(urlObj.searchParams.get('contact') || '').trim().toLowerCase();
    if (!orderId) {
      return sendJson(res, 400, { error: 'Please enter an Order ID (e.g., RPB-2026-1001).' });
    }
    const order = store.orders.find((o) => o.id.toUpperCase() === orderId);
    if (!order) {
      return sendJson(res, 404, { error: `No order found matching ${orderId}.` });
    }
    if (order.id !== 'RPB-2026-1001' || contact) {
      if (!contact) {
        return sendJson(res, 403, { error: 'Please enter the Email or 10-digit Mobile used on this order to view tracking details.' });
      }
      const custEmail = normalizeEmail(order.customer && order.customer.email);
      const custPhone = normalizePhone(order.customer && order.customer.phone);
      const cleanPhone = normalizePhone(contact);
      const match = (custEmail && custEmail === contact) || (custPhone && cleanPhone && custPhone === cleanPhone);
      if (!match) {
        return sendJson(res, 403, { error: 'Contact details do not match this Order ID.' });
      }
    }
    return sendJson(res, 200, { order, statuses: ORDER_STATUSES });
  }

  if (req.method === 'GET' && pathname === '/api/orders/customer') {
    const email = normalizeEmail(urlObj.searchParams.get('email'));
    const phone = normalizePhone(urlObj.searchParams.get('phone'));
    if (!email && !phone) {
      return sendJson(res, 400, { error: 'Email or phone required.' });
    }
    const matchesCustomer = (record) => {
      const c = record.customer || {};
      return (email && normalizeEmail(c.email) === email) || (phone && normalizePhone(c.phone) === phone);
    };
    return sendJson(res, 200, {
      orders: store.orders.filter(matchesCustomer),
      customOrders: store.customOrders.filter(matchesCustomer),
      quotations: store.quotations.filter(matchesCustomer)
    });
  }

  // 7. Custom Paper Bag Orders
  if (req.method === 'POST' && pathname === '/api/custom-orders') {
    const body = await parseJsonBody(req);
    const custIn = body.customer || {};
    if (!String(custIn.name || '').trim() || (!String(custIn.email || '').trim() && !String(custIn.phone || '').trim())) {
      return sendJson(res, 400, { error: 'Customer name and phone or email are required.' });
    }
    const qty = Math.max(50, Number(body.quantity || 0));
    const width = Number(body.width || 0);
    const height = Number(body.height || 0);
    const gusset = Number(body.gusset || 0);
    if (!width || !height || !body.material || !body.gsm || !body.handleType) {
      return sendJson(res, 400, { error: 'Dimensions, material, GSM, and handle type are required.' });
    }
    const customer = upsertCustomer({ ...custIn, deliveryLocation: body.deliveryLocation });
    const now = new Date().toISOString();
    const customOrder = {
      id: nextId('customOrder', 'CPB'),
      customerId: customer.id,
      customer: {
        name: customer.name,
        company: customer.company,
        email: customer.email,
        phone: customer.phone
      },
      specs: {
        width: `${width} ${body.unit || 'in'}`,
        height: `${height} ${body.unit || 'in'}`,
        gusset: `${gusset} ${body.unit || 'in'}`,
        material: String(body.material).trim(),
        gsm: String(body.gsm).trim(),
        color: String(body.color || 'Natural Kraft').trim(),
        handleType: String(body.handleType).trim(),
        printingType: String(body.printingType || 'Single Side Offset').trim(),
        printingColors: String(body.printingColors || '1 Colour').trim(),
        quantity: qty,
        deliveryLocation: String(body.deliveryLocation || '').trim(),
        notes: String(body.notes || '').trim()
      },
      attachments: Array.isArray(body.attachments) ? body.attachments : [],
      estimatedUnitPrice: null,
      quotedAmount: null,
      adminNotes: '',
      status: 'Submitted',
      convertedOrderId: null,
      createdAt: now,
      updatedAt: now
    };
    store.customOrders.unshift(customOrder);
    saveStore();
    return sendJson(res, 201, { customOrder });
  }

  // 8. Bulk Quotations
  if (req.method === 'POST' && pathname === '/api/quotations') {
    const body = await parseJsonBody(req);
    const custIn = body.customer || {};
    if (!String(custIn.name || '').trim() || (!String(custIn.email || '').trim() && !String(custIn.phone || '').trim())) {
      return sendJson(res, 400, { error: 'Contact name and phone or email are required.' });
    }
    const productDetails = String(body.productDetails || '').trim();
    const quantity = Math.max(100, Number(body.quantity || 0));
    if (!productDetails) {
      return sendJson(res, 400, { error: 'Please specify product or custom bag details.' });
    }
    const customer = upsertCustomer({ ...custIn, deliveryLocation: body.deliveryLocation });
    const now = new Date().toISOString();
    const quotation = {
      id: nextId('quotation', 'QTN'),
      customerId: customer.id,
      customer: {
        name: customer.name,
        company: customer.company,
        email: customer.email,
        phone: customer.phone
      },
      productId: body.productId ? String(body.productId) : null,
      productDetails,
      quantity,
      dimensions: String(body.dimensions || 'Standard').trim(),
      printingRequirements: String(body.printingRequirements || 'Standard / Plain').trim(),
      deliveryLocation: String(body.deliveryLocation || '').trim(),
      notes: String(body.notes || '').trim(),
      attachments: Array.isArray(body.attachments) ? body.attachments : [],
      quotedUnitPrice: null,
      quotedAmount: null,
      adminNotes: '',
      status: 'Requested',
      convertedOrderId: null,
      createdAt: now,
      updatedAt: now
    };
    store.quotations.unshift(quotation);
    saveStore();
    return sendJson(res, 201, { quotation });
  }

  // 8b. Customer Auth & Single-Use Mobile OTP Endpoints
  function otpSigningKey() {
    // a key must be secret and shared by every serverless instance; the random dev key is neither, so it is local-only
    const secret = process.env.OTP_SECRET || process.env.GMAIL_APP_PASSWORD || process.env.ADMIN_PASSCODE;
    return secret ? `rpb-otp:${secret}` : OTP_DEV_KEY;
  }

  // Returns an error message when this identifier or IP is sending too often, else records the send.
  function otpThrottle(identifier, ip) {
    const now = Date.now();
    const windowMs = 15 * 60 * 1000;
    if (otpSendLog.size > 5000) {
      for (const [k, list] of otpSendLog.entries()) if (!list.some((t) => t > now - windowMs)) otpSendLog.delete(k);
    }
    const keys = [`id:${identifier}`, `ip:${ip}`];
    for (const key of keys) {
      const recent = (otpSendLog.get(key) || []).filter((t) => t > now - windowMs);
      if (key.startsWith('id:') && recent.length && now - recent[recent.length - 1] < OTP_RESEND_GAP_MS) {
        const wait = Math.ceil((OTP_RESEND_GAP_MS - (now - recent[recent.length - 1])) / 1000);
        return `Please wait ${wait} seconds before requesting another code.`;
      }
      if (recent.length >= OTP_MAX_SENDS) return 'Too many codes requested. Please try again in 15 minutes.';
    }
    for (const key of keys) otpSendLog.set(key, [...(otpSendLog.get(key) || []).filter((t) => t > now - windowMs), now]);
    return null;
  }

  function createOtpChallengeToken(mobile, code, expiresAt, nonce) {
    const payload = Buffer.from(JSON.stringify({ m: mobile, e: expiresAt, n: nonce }), 'utf8').toString('base64url');
    const sig = crypto.createHmac('sha256', otpSigningKey()).update(`${payload}:${code}`).digest('hex');
    return `${payload}.${sig}`;
  }

  function verifyOtpChallengeToken(token, mobile, code) {
    if (!token || typeof token !== 'string' || !token.includes('.')) return { valid: false, reason: 'missing' };
    const [payload, sig] = token.split('.');
    try {
      const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
      if (!data || data.m !== mobile || !data.n) return { valid: false, reason: 'mismatch' };
      const exp = Number(data.e || 0);
      if (!exp || exp < Date.now()) return { valid: false, reason: 'expired' };
      if (usedOtpNonces.has(data.n)) return { valid: false, reason: 'used' };
      const tries = otpFailedTries.get(data.n) || 0;
      if (tries >= OTP_MAX_TRIES) return { valid: false, reason: 'locked' };
      const expectedSig = crypto.createHmac('sha256', otpSigningKey()).update(`${payload}:${code}`).digest('hex');
      const a = Buffer.from(String(sig), 'hex');
      const b = Buffer.from(expectedSig, 'hex');
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        if (otpFailedTries.size > 5000) otpFailedTries.clear();
        otpFailedTries.set(data.n, tries + 1);
        return { valid: false, reason: 'wrong', triesLeft: OTP_MAX_TRIES - tries - 1 };
      }
      return { valid: true, nonce: data.n, expiresAt: exp };
    } catch {
      return { valid: false, reason: 'invalid' };
    }
  }

  function otpFailureMessage(check) {
    if (check.reason === 'used') return 'This code was already used. Please request a new one.';
    if (check.reason === 'expired') return 'This code has expired. Please request a new one.';
    if (check.reason === 'locked') return 'Too many wrong attempts. Please request a new code.';
    if (check.reason === 'wrong') {
      return check.triesLeft > 0
        ? `Incorrect code. ${check.triesLeft} attempt${check.triesLeft === 1 ? '' : 's'} left.`
        : 'Too many wrong attempts. Please request a new code.';
    }
    return 'Please request a code first.';
  }

  function markOtpNonceUsed(nonce, expiresAt) {
    const now = Date.now();
    if (usedOtpNonces.size > 1000) {
      for (const [k, exp] of usedOtpNonces.entries()) {
        if (exp < now) usedOtpNonces.delete(k);
      }
    }
    usedOtpNonces.set(nonce, expiresAt);
  }

  function getConfiguredEmailOtpProvider() {
    if (process.env.BREVO_API_KEY) return 'brevo';
    if (process.env.RESEND_API_KEY) return 'resend';
    if (process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD) return 'gmail';
    if (process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY) return 'supabase';
    return null;
  }

  function getConfiguredSmsProvider() {
    if (process.env.FAST2SMS_API_KEY) return 'fast2sms';
    if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_FROM) return 'twilio';
    if (process.env.SMS_WEBHOOK_URL) return 'webhook';
    return null;
  }

  async function sendEmailViaGmailSmtp({ user, pass, to, subject, text, html }) {
    const safeUser = String(user).trim();
    const safeTo = String(to).trim();
    return new Promise((resolve, reject) => {
      const sock = tls.connect(465, 'smtp.gmail.com', { servername: 'smtp.gmail.com' });
      let buffer = '';
      const steps = [];
      let settled = false;
      const done = (err) => {
        if (settled) return;
        settled = true;
        try { sock.destroy(); } catch {}
        if (err) reject(err);
        else resolve();
      };
      sock.setTimeout(15000, () => done(new Error('Gmail SMTP connection timed out')));
      sock.on('error', done);

      const b64 = (s) => Buffer.from(String(s), 'utf8').toString('base64');
      const boundary = `rpb-${crypto.randomBytes(6).toString('hex')}`;
      const rawMail = [
        `From: "Rainbow Paper Bags" <${safeUser}>`,
        `To: <${safeTo}>`,
        `Subject: ${subject}`,
        // Date and Message-ID are what mail filters check first; without them OTPs land in spam
        `Date: ${new Date().toUTCString().replace('GMT', '+0000')}`,
        `Message-ID: <${crypto.randomBytes(12).toString('hex')}@${safeUser.split('@')[1] || 'gmail.com'}>`,
        'MIME-Version: 1.0',
        `Content-Type: multipart/alternative; boundary="${boundary}"`,
        '',
        `--${boundary}`,
        'Content-Type: text/plain; charset=UTF-8',
        '',
        text,
        `--${boundary}`,
        'Content-Type: text/html; charset=UTF-8',
        '',
        html,
        `--${boundary}--`,
        '.'
      ].join('\r\n');

      const queue = [
        { expect: '220', send: `EHLO rainbowpaperbags.local\r\n` },
        { expect: '250', send: `AUTH LOGIN\r\n` },
        { expect: '334', send: `${b64(safeUser)}\r\n` },
        { expect: '334', send: `${b64(pass)}\r\n` },
        { expect: '235', send: `MAIL FROM:<${safeUser}>\r\n` },
        { expect: '250', send: `RCPT TO:<${safeTo}>\r\n` },
        { expect: '250', send: `DATA\r\n` },
        { expect: '354', send: `${rawMail}\r\n` },
        { expect: '250', send: `QUIT\r\n` }
      ];

      sock.on('data', (chunk) => {
        buffer += chunk.toString('utf8');
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() || '';
        for (const line of lines) {
          if (!line || /^\d{3}-/.test(line)) continue;
          const code = line.slice(0, 3);
          const next = queue.shift();
          if (!next) {
            done();
            return;
          }
          if (code !== next.expect) {
            done(new Error(`SMTP error (${code}): ${line}`));
            return;
          }
          sock.write(next.send);
          if (next.send.startsWith('QUIT')) {
            done();
            return;
          }
        }
      });
    });
  }

  function supabaseAuthHeaders(key) {
    const cleanKey = String(key || '').trim();
    const headers = { 'Content-Type': 'application/json', apikey: cleanKey };
    if (!cleanKey.startsWith('sb_publishable_')) {
      headers.Authorization = `Bearer ${cleanKey}`;
    }
    return headers;
  }

  async function dispatchEmailOtp(email, code) {
    const provider = getConfiguredEmailOtpProvider();
    const subject = `${code} is your Rainbow Paper Bags login OTP`;
    const text = `Your Rainbow Paper Bags one-time verification code is ${code}. It expires in 10 minutes. Do not share this code with anyone.`;
    const html = `<div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:20px;border:1px solid #e5e7eb;border-radius:10px;"><h2 style="color:#0b241d;margin:0 0 8px;">Rainbow Paper Bags</h2><p style="color:#374151;margin:0 0 14px;">Use this one-time verification code to sign in to your customer account:</p><div style="font-size:28px;font-weight:700;letter-spacing:6px;color:#0f5132;background:#f0fdf4;padding:14px 18px;border-radius:8px;text-align:center;">${code}</div><p style="color:#6b7280;font-size:12px;margin:14px 0 0;">Expires in 10 minutes &bull; Single-use code. If you did not request it, ignore this email.</p></div>`;

    if (provider === 'supabase') {
      const supaUrl = String(process.env.SUPABASE_URL).replace(/\/+$/, '');
      const anonKey = String(process.env.SUPABASE_ANON_KEY).trim();
      const resp = await fetch(`${supaUrl}/auth/v1/otp`, {
        method: 'POST',
        headers: supabaseAuthHeaders(anonKey),
        body: JSON.stringify({ email, create_user: true })
      });
      if (!resp.ok) {
        const errBody = await resp.text();
        if (resp.status === 429 || /rate limit/i.test(errBody)) {
          const rateErr = new Error('Supabase free mailer limit reached (2 emails/hour). Please wait or connect Gmail SMTP / Brevo in .env.');
          rateErr.statusCode = 429;
          throw rateErr;
        }
        throw new Error(`Supabase OTP failed: ${errBody || resp.status}`);
      }
      return { provider: 'supabase', delivered: true };
    }

    if (provider === 'brevo') {
      const fromEmail = String(process.env.OTP_FROM_EMAIL || process.env.GMAIL_USER || 'orders@rainbowpaperbags.com').trim();
      const resp = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'api-key': String(process.env.BREVO_API_KEY).trim()
        },
        body: JSON.stringify({
          sender: { name: 'Rainbow Paper Bags', email: fromEmail },
          to: [{ email }],
          subject,
          textContent: text,
          htmlContent: html
        })
      });
      if (!resp.ok) {
        const errBody = await resp.text();
        throw new Error(`Brevo OTP failed: ${errBody || resp.status}`);
      }
      return { provider: 'brevo', delivered: true };
    }

    if (provider === 'resend') {
      const fromEmail = String(process.env.OTP_FROM_EMAIL || 'Rainbow Paper Bags <onboarding@resend.dev>').trim();
      const resp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${String(process.env.RESEND_API_KEY).trim()}`
        },
        body: JSON.stringify({ from: fromEmail, to: [email], subject, text, html })
      });
      if (!resp.ok) {
        const errBody = await resp.text();
        throw new Error(`Resend OTP failed: ${errBody || resp.status}`);
      }
      return { provider: 'resend', delivered: true };
    }

    if (provider === 'gmail') {
      await sendEmailViaGmailSmtp({
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD,
        to: email,
        subject,
        text,
        html
      });
      return { provider: 'gmail', delivered: true };
    }

    return { provider: null, delivered: false };
  }

  function maskEmailAddress(email) {
    const [local, domain] = String(email || '').split('@');
    if (!local || !domain) return email;
    const shown = local.slice(0, Math.min(2, local.length));
    return `${shown}${'*'.repeat(Math.max(2, local.length - shown.length))}@${domain}`;
  }

  if (req.method === 'GET' && pathname === '/api/auth/providers') {
    const emailOtpProvider = getConfiguredEmailOtpProvider();
    const smsProvider = getConfiguredSmsProvider();
    return sendJson(res, 200, {
      emailOtpConfigured: Boolean(emailOtpProvider),
      emailOtpProvider,
      smsOtpConfigured: Boolean(smsProvider),
      smsProvider
    });
  }

  if (req.method === 'POST' && pathname === '/api/auth/request-email-otp') {
    const body = await parseJsonBody(req);
    const email = String(body.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return sendJson(res, 400, { error: 'Please enter a valid Email ID.' });
    }
    const maskedEmail = maskEmailAddress(email);
    const emailProvider = getConfiguredEmailOtpProvider();
    if (IS_PROD && !emailProvider) {
      return sendJson(res, 503, {
        error: 'Email OTP delivery provider is not configured yet (connect Supabase Auth, Gmail SMTP, Brevo, or Resend in env).'
      });
    }
    const throttled = otpThrottle(email, getClientIp(req));
    if (throttled) return sendJson(res, 429, { error: throttled });
    const code = String(crypto.randomInt(100000, 1000000));
    const expiresAt = Date.now() + EMAIL_OTP_TTL_MS;
    const nonce = crypto.randomBytes(8).toString('hex');
    try {
      const sent = await dispatchEmailOtp(email, code);
      if (sent.provider === 'supabase') {
        return sendJson(res, 200, {
          ok: true,
          mode: 'otp',
          channel: 'email',
          provider: 'supabase',
          maskedEmail
        });
      }
      const otpToken = createOtpChallengeToken(email, code, expiresAt, nonce);
      return sendJson(res, 200, {
        ok: true,
        mode: 'otp',
        channel: 'email',
        provider: sent.provider || 'local-dev',
        maskedEmail,
        otpToken,
        expiresIn: EMAIL_OTP_TTL_MS / 1000,
        resendIn: OTP_RESEND_GAP_MS / 1000,
        previewCode: sent.delivered ? undefined : code
      });
    } catch (err) {
      console.error('[email-otp error]', err.message);
      return sendJson(res, err.statusCode || 502, { error: err.statusCode === 429 ? err.message : 'Unable to send OTP email right now. Please verify provider settings or retry.' });
    }
  }

  if (req.method === 'POST' && pathname === '/api/auth/verify-email-otp') {
    const body = await parseJsonBody(req);
    const email = String(body.email || '').trim().toLowerCase();
    const code = String(body.code || '').trim();
    const otpToken = body.otpToken;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return sendJson(res, 400, { error: 'Please enter a valid Email ID.' });
    }
    if (verifyPasscode(code, store.adminAuth)) {
      return sendJson(res, 403, { error: 'Owner passcode is only for the Owner Admin Portal. Enter your 6-digit email OTP.' });
    }
    if (!/^\d{6,8}$/.test(code)) {
      return sendJson(res, 400, { error: 'Enter the 6-to-8 digit one-time verification code from your email.' });
    }
    if (body.provider === 'supabase' && process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY) {
      const supaUrl = String(process.env.SUPABASE_URL).replace(/\/+$/, '');
      const anonKey = String(process.env.SUPABASE_ANON_KEY).trim();
      const resp = await fetch(`${supaUrl}/auth/v1/verify`, {
        method: 'POST',
        headers: supabaseAuthHeaders(anonKey),
        body: JSON.stringify({ email, token: code, type: 'email' })
      });
      if (!resp.ok) {
        return sendJson(res, 401, { error: 'Invalid or expired email OTP code. Please check your inbox and retry.' });
      }
      return sendJson(res, 200, { ok: true, email, label: email.split('@')[0].slice(0, 12) });
    }
    const check = verifyOtpChallengeToken(otpToken, email, code);
    if (!check.valid) return sendJson(res, check.reason === 'wrong' ? 401 : 400, { error: otpFailureMessage(check) });
    markOtpNonceUsed(check.nonce, check.expiresAt);
    return sendJson(res, 200, { ok: true, email, label: email.split('@')[0].slice(0, 12) });
  }

  if (req.method === 'POST' && pathname === '/api/auth/customer-login') {
    const body = await parseJsonBody(req);
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return sendJson(res, 400, { error: 'Please enter a valid Email ID.' });
    }
    if (password.length < 6) {
      return sendJson(res, 400, { error: 'Password must be at least 6 characters.' });
    }
    if (verifyPasscode(password, store.adminAuth)) {
      return sendJson(res, 403, { error: 'This passcode is reserved for the Owner Admin Portal only. Please use a customer password or Mobile OTP.' });
    }
    return sendJson(res, 200, {
      ok: true,
      email,
      label: email.split('@')[0].slice(0, 12)
    });
  }

  if (req.method === 'POST' && pathname === '/api/auth/request-otp') {
    const body = await parseJsonBody(req);
    const mobile = normalizePhone(body.mobile);
    if (!/^\d{10}$/.test(mobile)) {
      return sendJson(res, 400, { error: 'Enter a valid 10-digit mobile number.' });
    }
    const smsProvider = getConfiguredSmsProvider();
    const maskedPhone = `+91 ******${mobile.slice(-4)}`;
    if (IS_PROD && !smsProvider) {
      return sendJson(res, 400, {
        error: 'SMS gateway is not configured (mobile SMS requires Fast2SMS/Twilio). Please use Email OTP for free instant verification.'
      });
    }
    const throttled = otpThrottle(mobile, getClientIp(req));
    if (throttled) return sendJson(res, 429, { error: throttled });
    const code = String(crypto.randomInt(100000, 1000000));
    const expiresAt = Date.now() + SMS_OTP_TTL_MS;
    const nonce = crypto.randomBytes(8).toString('hex');
    if (smsProvider === 'fast2sms') {
      try {
        const fResp = await fetch('https://www.fast2sms.com/dev/bulkV2', {
          method: 'POST',
          headers: {
            authorization: String(process.env.FAST2SMS_API_KEY).trim(),
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ route: 'otp', variables_values: code, numbers: mobile })
        });
        if (!fResp.ok) {
          return sendJson(res, 502, { error: 'Unable to dispatch SMS OTP via Fast2SMS. Please use Email OTP or retry.' });
        }
      } catch {
        return sendJson(res, 502, { error: 'Fast2SMS gateway unreachable. Please use Email OTP.' });
      }
    } else if (smsProvider === 'twilio') {
      try {
        const sid = String(process.env.TWILIO_ACCOUNT_SID).trim();
        const auth = Buffer.from(`${sid}:${String(process.env.TWILIO_AUTH_TOKEN).trim()}`).toString('base64');
        const form = new URLSearchParams({
          To: `+91${mobile}`,
          From: String(process.env.TWILIO_FROM).trim(),
          Body: `Your Rainbow Paper Bags OTP is ${code}. Valid for 5 minutes.`
        });
        const tResp = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
          method: 'POST',
          headers: { Authorization: `Basic ${auth}`, 'Content-Type': 'application/x-www-form-urlencoded' },
          body: form.toString()
        });
        if (!tResp.ok) {
          return sendJson(res, 502, { error: 'Unable to dispatch SMS OTP via Twilio. Please use Email OTP or retry.' });
        }
      } catch {
        return sendJson(res, 502, { error: 'Twilio SMS unreachable. Please use Email OTP.' });
      }
    } else if (smsProvider === 'webhook') {
      try {
        const smsRes = await fetch(String(process.env.SMS_WEBHOOK_URL).trim(), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mobile: `+91${mobile}`,
            code,
            message: `Your Rainbow Paper Bags one-time verification code is ${code}. Valid for 5 minutes.`
          })
        });
        if (!smsRes.ok) {
          return sendJson(res, 502, { error: 'Unable to dispatch SMS OTP right now. Please try Email OTP or retry.' });
        }
      } catch {
        return sendJson(res, 502, { error: 'SMS gateway unreachable. Please try Email OTP or retry.' });
      }
    }
    customerOtps.set(mobile, { code, expiresAt, nonce });
    const otpToken = createOtpChallengeToken(mobile, code, expiresAt, nonce);
    return sendJson(res, 200, {
      ok: true,
      mode: 'otp',
      channel: 'mobile',
      smsActive: Boolean(smsProvider),
      maskedPhone,
      otpToken,
      expiresIn: SMS_OTP_TTL_MS / 1000,
      resendIn: OTP_RESEND_GAP_MS / 1000,
      previewCode: smsProvider ? undefined : code
    });
  }

  if (req.method === 'POST' && pathname === '/api/auth/verify-otp') {
    const body = await parseJsonBody(req);
    const mobile = normalizePhone(body.mobile);
    const code = String(body.code || '').trim();
    const otpToken = body.otpToken;
    if (verifyPasscode(code, store.adminAuth)) {
      return sendJson(res, 403, { error: 'Owner passcode is only for the Owner Admin Portal. Enter your 6-digit customer OTP.' });
    }
    if (!/^\d{6}$/.test(code)) {
      return sendJson(res, 400, { error: 'Enter the 6-digit one-time verification code.' });
    }
    if (otpToken) {
      const check = verifyOtpChallengeToken(otpToken, mobile, code);
      if (!check.valid) return sendJson(res, check.reason === 'wrong' ? 401 : 400, { error: otpFailureMessage(check) });
      markOtpNonceUsed(check.nonce, check.expiresAt);
      customerOtps.delete(mobile);
      return sendJson(res, 200, { ok: true, mobile, label: `+91..${mobile.slice(-4)}` });
    }
    const record = customerOtps.get(mobile);
    if (!record || record.expiresAt < Date.now()) {
      customerOtps.delete(mobile);
      return sendJson(res, 400, { error: 'Verification code expired or not requested. Please resend.' });
    }
    if (record.code !== code) {
      // the token-less path gets the same wrong-guess limit as the token path
      record.tries = (record.tries || 0) + 1;
      if (record.tries >= OTP_MAX_TRIES) customerOtps.delete(mobile);
      return sendJson(res, 401, { error: otpFailureMessage({ reason: 'wrong', triesLeft: OTP_MAX_TRIES - record.tries }) });
    }
    if (record.nonce) markOtpNonceUsed(record.nonce, record.expiresAt);
    customerOtps.delete(mobile);
    return sendJson(res, 200, { ok: true, mobile, label: `+91..${mobile.slice(-4)}` });
  }

  // 9. Admin Auth & Dashboard Endpoints
  if (req.method === 'POST' && pathname === '/api/admin/login') {
    const ip = getClientIp(req);
    const attempts = adminLoginAttempts.get(ip) || { count: 0, blockedUntil: 0 };
    if (attempts.blockedUntil > Date.now()) {
      return sendJson(res, 429, { error: 'Too many failed attempts. Please wait 5 minutes before retrying.' });
    }
    const body = await parseJsonBody(req);
    const passcode = String(body.passcode || '');
    if (!verifyPasscode(passcode, store.adminAuth)) {
      attempts.count += 1;
      if (attempts.count >= 5) {
        attempts.blockedUntil = Date.now() + 5 * 60 * 1000;
        attempts.count = 0;
      }
      adminLoginAttempts.set(ip, attempts);
      return sendJson(res, 401, { error: 'Invalid administrator passcode.' });
    }
    adminLoginAttempts.delete(ip);
    const token = crypto.randomBytes(24).toString('hex');
    adminSessions.set(token, { createdAt: Date.now(), expiresAt: Date.now() + 12 * 3600 * 1000 });
    const cookieFlags = `rpb_admin_session=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=43200${isHttpsRequest(req) ? '; Secure' : ''}`;
    res.writeHead(200, securityHeaders({
      'Content-Type': 'application/json; charset=utf-8',
      'Set-Cookie': cookieFlags
    }));
    return res.end(JSON.stringify({ ok: true, token }));
  }

  if (req.method === 'POST' && pathname === '/api/admin/change-passcode') {
    if (!requireAdmin(req, res)) return;
    const body = await parseJsonBody(req);
    const currentPasscode = String(body.currentPasscode || '');
    const newPasscode = String(body.newPasscode || '');
    if (!verifyPasscode(currentPasscode, store.adminAuth)) {
      return sendJson(res, 401, { error: 'Current administrator passcode is incorrect.' });
    }
    if (newPasscode.length < 8) {
      return sendJson(res, 400, { error: 'New administrator passcode must be at least 8 characters.' });
    }
    const newSalt = crypto.randomBytes(16).toString('hex');
    store.adminAuth = { salt: newSalt, passcodeHash: hashPasscode(newPasscode, newSalt) };
    saveStore();
    return sendJson(res, 200, { ok: true });
  }

  if (req.method === 'POST' && pathname === '/api/admin/logout') {
    const session = getAdminSession(req);
    if (session) adminSessions.delete(session.token);
    const clearCookie = `rpb_admin_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${isHttpsRequest(req) ? '; Secure' : ''}`;
    res.writeHead(200, securityHeaders({
      'Content-Type': 'application/json; charset=utf-8',
      'Set-Cookie': clearCookie
    }));
    return res.end(JSON.stringify({ ok: true }));
  }

  if (req.method === 'GET' && pathname === '/api/admin/me') {
    const session = getAdminSession(req);
    return sendJson(res, 200, { authenticated: Boolean(session) });
  }

  if (req.method === 'GET' && pathname === '/api/admin/overview') {
    if (!requireAdmin(req, res)) return;
    return sendJson(res, 200, {
      analytics: buildAnalytics(),
      orders: store.orders,
      customOrders: store.customOrders,
      quotations: store.quotations,
      enquiries: store.enquiries,
      customers: store.customers,
      products: store.products,
      settings: store.settings,
      orderStatuses: ORDER_STATUSES,
      customStatuses: CUSTOM_STATUSES,
      quoteStatuses: QUOTE_STATUSES
    });
  }

  if (req.method === 'PATCH' && pathname.startsWith('/api/admin/orders/')) {
    if (!requireAdmin(req, res)) return;
    const id = decodeURIComponent(pathname.slice('/api/admin/orders/'.length));
    const order = store.orders.find((o) => o.id === id);
    if (!order) return sendJson(res, 404, { error: 'Order not found.' });
    const body = await parseJsonBody(req);
    const nextStatus = String(body.status || '').trim();
    if (!ORDER_STATUSES.includes(nextStatus)) {
      return sendJson(res, 400, { error: `Invalid order status: ${nextStatus}` });
    }
    const now = new Date().toISOString();
    order.status = nextStatus;
    order.updatedAt = now;
    order.timeline = order.timeline || [];
    order.timeline.push({
      status: nextStatus,
      note: String(body.note || `Updated to ${nextStatus} by Admin`).trim(),
      timestamp: now
    });
    saveStore();
    return sendJson(res, 200, { order });
  }

  if (req.method === 'PATCH' && pathname.startsWith('/api/admin/custom-orders/')) {
    if (!requireAdmin(req, res)) return;
    const id = decodeURIComponent(pathname.slice('/api/admin/custom-orders/'.length));
    const customOrder = store.customOrders.find((c) => c.id === id);
    if (!customOrder) return sendJson(res, 404, { error: 'Custom order not found.' });
    const body = await parseJsonBody(req);
    if (body.status !== undefined) {
      if (!CUSTOM_STATUSES.includes(body.status)) {
        return sendJson(res, 400, { error: `Invalid custom order status: ${body.status}` });
      }
      customOrder.status = body.status;
    }
    if (body.quotedAmount !== undefined && body.quotedAmount !== null && body.quotedAmount !== '') {
      customOrder.quotedAmount = Number(body.quotedAmount);
      if (customOrder.specs && customOrder.specs.quantity) {
        customOrder.estimatedUnitPrice = Number((customOrder.quotedAmount / customOrder.specs.quantity).toFixed(2));
      }
    }
    if (body.adminNotes !== undefined) {
      customOrder.adminNotes = String(body.adminNotes).trim();
    }
    customOrder.updatedAt = new Date().toISOString();
    saveStore();
    return sendJson(res, 200, { customOrder });
  }

  if (req.method === 'PATCH' && pathname.startsWith('/api/admin/quotations/')) {
    if (!requireAdmin(req, res)) return;
    const id = decodeURIComponent(pathname.slice('/api/admin/quotations/'.length));
    const quotation = store.quotations.find((q) => q.id === id);
    if (!quotation) return sendJson(res, 404, { error: 'Quotation not found.' });
    const body = await parseJsonBody(req);
    if (body.status !== undefined) {
      if (!QUOTE_STATUSES.includes(body.status)) {
        return sendJson(res, 400, { error: `Invalid quotation status: ${body.status}` });
      }
      quotation.status = body.status;
    }
    if (body.quotedAmount !== undefined && body.quotedAmount !== null && body.quotedAmount !== '') {
      quotation.quotedAmount = Number(body.quotedAmount);
      if (quotation.quantity) {
        quotation.quotedUnitPrice = Number((quotation.quotedAmount / quotation.quantity).toFixed(2));
      }
    }
    if (body.adminNotes !== undefined) {
      quotation.adminNotes = String(body.adminNotes).trim();
    }
    quotation.updatedAt = new Date().toISOString();
    saveStore();
    return sendJson(res, 200, { quotation });
  }

  if (req.method === 'POST' && pathname.startsWith('/api/admin/quotations/') && pathname.endsWith('/convert')) {
    if (!requireAdmin(req, res)) return;
    const rawId = pathname.slice('/api/admin/quotations/'.length, -'/convert'.length);
    const id = decodeURIComponent(rawId);
    const quotation = store.quotations.find((q) => q.id === id);
    if (!quotation) return sendJson(res, 404, { error: 'Quotation not found.' });

    // Prevent duplicate order records when converting quotations
    const existingOrder = store.orders.find((o) => o.sourceQuotationId === quotation.id);
    if (existingOrder || quotation.convertedOrderId) {
      return sendJson(res, 409, {
        error: `Quotation ${quotation.id} was already converted into order ${quotation.convertedOrderId || existingOrder.id}.`,
        order: existingOrder
      });
    }

    const total = Number(quotation.quotedAmount || 0);
    if (total <= 0) {
      return sendJson(res, 400, { error: 'Please enter a valid quoted amount before converting to an order.' });
    }

    const now = new Date().toISOString();
    const unitPrice = Number((total / quotation.quantity).toFixed(2));
    const order = {
      id: nextId('order', 'RPB'),
      orderType: 'quotation',
      sourceQuotationId: quotation.id,
      customerId: quotation.customerId,
      customer: {
        ...quotation.customer,
        address: quotation.deliveryLocation,
        pincode: ''
      },
      items: [
        {
          productId: quotation.productId || 'custom-quote',
          name: `${quotation.productDetails} (${quotation.dimensions})`,
          qty: quotation.quantity,
          unitPrice,
          lineTotal: total,
          printMode: quotation.printingRequirements,
          image: ''
        }
      ],
      subtotal: total,
      shippingEstimate: 0,
      totalAmount: total,
      paymentMethod: 'Approved Wholesale Quotation',
      notes: quotation.notes || quotation.adminNotes || '',
      status: 'Order Confirmed',
      timeline: [
        { status: 'Order Received', note: `Converted from Bulk Quotation ${quotation.id}.`, timestamp: now },
        { status: 'Order Confirmed', note: 'Approved quotation converted to active order.', timestamp: now }
      ],
      createdAt: now,
      updatedAt: now
    };
    store.orders.unshift(order);
    quotation.status = 'Converted';
    quotation.convertedOrderId = order.id;
    quotation.updatedAt = now;
    saveStore();
    return sendJson(res, 201, { order, quotation });
  }

  if (req.method === 'PATCH' && pathname.startsWith('/api/admin/enquiries/')) {
    if (!requireAdmin(req, res)) return;
    const id = decodeURIComponent(pathname.slice('/api/admin/enquiries/'.length));
    const enquiry = store.enquiries.find((e) => e.id === id);
    if (!enquiry) return sendJson(res, 404, { error: 'Enquiry not found.' });
    const body = await parseJsonBody(req);
    enquiry.status = String(body.status || 'Resolved').trim();
    saveStore();
    return sendJson(res, 200, { enquiry });
  }

  return sendJson(res, 404, { error: 'API route not found.' });
}

function serveStatic(req, res, pathname) {
  if (pathname.startsWith('/uploads/')) {
    const fname = path.basename(pathname.slice('/uploads/'.length));
    const upPath = path.resolve(UPLOADS_DIR, fname);
    if (!upPath.startsWith(path.resolve(UPLOADS_DIR)) || !fs.existsSync(upPath) || fs.statSync(upPath).isDirectory()) {
      res.writeHead(404, securityHeaders());
      return res.end('Not found');
    }
    const ext = path.extname(upPath).toLowerCase();
    res.writeHead(200, securityHeaders({ 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' }));
    return fs.createReadStream(upPath).pipe(res);
  }

  const cleanRel = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const resolved = path.resolve(ROOT_DIR, cleanRel);
  const safeRoots = [ROOT_DIR];

  if (!safeRoots.some((r) => resolved.startsWith(path.resolve(r)))) {
    res.writeHead(403, securityHeaders());
    return res.end('Forbidden');
  }
  // Do not expose server internals, env files, configs, docs, or raw db store directly
  const baseName = path.basename(resolved).toLowerCase();
  const hiddenFiles = new Set(['.env', '.env.example', '.gitignore', '.vercelignore', 'package.json', 'package-lock.json', 'vercel.json', 'render.yaml', 'readme.md']);
  if (
    resolved === path.resolve(__filename) ||
    resolved.startsWith(path.resolve(DB_DIR)) ||
    resolved.startsWith(path.join(ROOT_DIR, '.git')) ||
    resolved.startsWith(path.join(ROOT_DIR, '.github')) ||
    resolved.startsWith(path.join(ROOT_DIR, '.vercel')) ||
    resolved.startsWith(path.join(ROOT_DIR, 'api')) ||
    hiddenFiles.has(baseName) ||
    baseName.endsWith('.md')
  ) {
    res.writeHead(403, securityHeaders());
    return res.end('Forbidden');
  }

  if (!fs.existsSync(resolved) || fs.statSync(resolved).isDirectory()) {
    res.writeHead(404, securityHeaders());
    return res.end('Not found');
  }

  const ext = path.extname(resolved).toLowerCase();
  // Let Vercel's CDN serve repeat visitors instead of running this function for every file.
  // Each deploy clears the CDN, so page/CSS/JS changes still show immediately after a deploy.
  const isImage = ['.png', '.jpg', '.jpeg', '.webp', '.avif', '.svg'].includes(ext);
  const cacheControl = isImage
    ? 'public, max-age=86400, s-maxage=31536000, stale-while-revalidate=86400'
    : 'public, max-age=0, s-maxage=31536000, must-revalidate';
  res.writeHead(200, securityHeaders({ 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream', 'Cache-Control': cacheControl }));
  fs.createReadStream(resolved).pipe(res);
}

loadStore();

async function requestHandler(req, res) {
  try {
    if (!store) loadStore();
    const urlObj = new URL(req.url || '/', `http://${req.headers.host || '127.0.0.1'}`);
    const pathname = decodeURIComponent(urlObj.pathname);

    if (pathname.startsWith('/api/')) {
      return await handleApi(req, res, pathname, urlObj);
    }
    return serveStatic(req, res, pathname);
  } catch (err) {
    console.error('[server error]', err);
    if (!res.headersSent) {
      sendJson(res, 500, { error: err.message || 'Internal server error' });
    }
  }
}

module.exports = requestHandler;

if (require.main === module) {
  const server = http.createServer(requestHandler);
  server.listen(PORT, HOST, () => {
    console.log(`Rainbow Paper Bags full-stack server running at http://${HOST}:${PORT}/`);
    console.log(`Seeded ${store.products.length} products across ${store.categories.length} categories.`);
  });
}
