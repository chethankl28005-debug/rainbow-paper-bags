const HERO_SLIDES = [
  {
    id: 'slide-kraft',
    kicker: 'RAINBOW PAPER BAGS • CRAFTED FOR EVERY CARRY',
    title: 'Carry Pride, Protect Nature — Direct Paper Bag Manufacturing',
    subtitle: 'Order dependable plain packs from 25 pcs or brand your bags in vibrant eco-safe inks.',
    bg: 'linear-gradient(125deg, #0f1622 0%, #1e293b 56%, #7d5c22 100%)',
    ctaCategory: 'bags',
    ctaLabel: 'Shop Paper Bags',
    artKind: 'bag-kraft',
    image: './images/hero-kraft.jpg'
  },
  {
    id: 'slide-food',
    kicker: 'RAINBOW ECO DINING & TAKEAWAY LINE',
    title: 'Earth-First Meal Boxes, Paper Tubs & Compostable Trays',
    subtitle: 'Food-safe, grease-resistant restaurant and bakery packaging shipped straight from our floor.',
    bg: 'linear-gradient(125deg, #1b1824 0%, #2d2638 56%, #8f5338 100%)',
    ctaCategory: 'food-products',
    ctaLabel: 'Browse Food Line',
    artKind: 'meal-box',
    image: './images/hero-food.png'
  },
  {
    id: 'slide-print',
    kicker: 'FLEXIBLE SMALL-BATCH BRAND PRINTING',
    title: 'Turn Every Bag Into Your Signature Storefront From 50 Pieces',
    subtitle: 'Clear 5-slab factory pricing with instant PIN-code freight clarity before you commit.',
    bg: 'linear-gradient(125deg, #141c2b 0%, #24344d 58%, #b07f2e 100%)',
    ctaCategory: 'occasional',
    ctaLabel: 'View Gift & Custom Boxes',
    artKind: 'gift-box',
    image: './images/hero-print.png'
  }
];

const BENTO_FOOD_TILES = [
  { label: 'Paper Containers', category: 'food-products', subcategory: 'containers-with-lids', art: 'container', image: './images/bento-containers.jpg' },
  { label: 'Paper Meal Boxes', category: 'food-packaging-boxes', subcategory: 'snack-and-salad-box', art: 'meal-box', image: './images/bento-meal-boxes.webp' },
  { label: 'Bagasse Products', category: 'food-products', subcategory: 'mealtray-with-compartments-and-lids', art: 'tray', image: './images/bento-bagasse.jpg' },
  { label: 'Cornstarch Products', category: 'food-products', subcategory: 'clamshell-containers-and-trays', art: 'clamshell', image: './images/bento-cornstarch.png' }
];

const CATEGORIES = [
  {
    id: 'bags',
    name: 'Packaging Bags',
    subcategories: [
      { id: 'kraft-paper-bags', name: 'Kraft Paper Bags' },
      { id: 'laminated-paper-bags', name: 'Laminated Paper Bags' },
      { id: 'paper-basket-bags', name: 'Paper Basket Bags' },
      { id: 'paper-medical-bags', name: 'Paper Medical Bags' },
      { id: 'paper-wine-bags', name: 'Paper Wine Bags' },
      { id: 'paper-grocery-bags', name: 'Paper Grocery Bags' },
      { id: 'nonwoven-bags', name: 'Nonwoven Bags' },
      { id: 'newspaper-bags', name: 'Newspaper Bags' },
      { id: 'handmade-paper-bags', name: 'Handmade Paper Bags' },
      { id: 'garbage-bags', name: 'Garbage Bags' }
    ]
  },
  {
    id: 'stitch-bags',
    name: 'Stitch Reusable Bags',
    subcategories: [
      { id: 'cotton-bags', name: 'Cotton Bags' },
      { id: 'jute-bags', name: 'Jute Bags' },
      { id: 'canvas-totes', name: 'Canvas Totes' }
    ]
  },
  {
    id: 'pouches',
    name: 'Stitch Pouch & Covers',
    subcategories: [
      { id: 'cotton-pouches', name: 'Cotton Drawstring Pouches' },
      { id: 'jute-pouches', name: 'Jute Gift Pouches' }
    ]
  },
  {
    id: 'occasional',
    name: 'Occasional Packaging',
    subcategories: [
      { id: 'occasional-bags', name: 'Wedding Bags & Boxes' },
      { id: 'chocolate-boxes', name: 'Celebration Chocolate Box' },
      { id: 'occasional-boxes', name: 'Gift Hamper' },
      { id: 'designer-kraft-boxes', name: 'Gift Regular Boxes' },
      { id: 'rigid-cardboard-boxes', name: 'Celebrate Rigid Box' },
      { id: 'sweet-boxes', name: 'Celebrate Sweet Box' }
    ]
  },
  {
    id: 'food-products',
    name: 'Food Packaging',
    subcategories: [
      { id: 'cups-and-glasses', name: 'Cups and Glass' },
      { id: 'bowls-without-lids', name: 'Bowls and Containers' },
      { id: 'serving-plates-and-trays', name: 'Plates and Trays' },
      { id: 'tissue-paper-and-rolls', name: 'Tissue and Paper' },
      { id: 'bakeaway-and-accessories', name: 'Bakeaway & Accessories' },
      { id: 'bio-cutlery', name: 'Cutlery' },
      { id: 'containers-with-lids', name: 'Paper Containers' },
      { id: 'mealtray-with-compartments-and-lids', name: 'Bagasse Meal Trays' },
      { id: 'clamshell-containers-and-trays', name: 'Cornstarch Clamshells' }
    ]
  },
  {
    id: 'food-packaging-boxes',
    name: 'Food Packing Boxes',
    subcategories: [
      { id: 'cake-boxes', name: 'Cake and Pastry' },
      { id: 'chocolate-boxes-food', name: 'Sweet and Chocolate' },
      { id: 'pizza-boxes', name: 'Pizza and Burger' },
      { id: 'macaron-and-cookies-boxes', name: 'Cookies and Candy' },
      { id: 'burger-and-sandwich-boxes', name: 'Sandwich and Roll' },
      { id: 'maggi-and-noodles-boxes', name: 'Maggi and Noodles' },
      { id: 'snack-and-salad-box', name: 'Paper Meal Boxes' }
    ]
  },
  {
    id: 'pouch-and-bottles',
    name: 'Pouch & Bottles',
    subcategories: [
      { id: 'standup-kraft-pouch', name: 'Standup Kraft Pouch' },
      { id: 'food-grade-paper-pouch', name: 'Food Grade Paper Pouch' },
      { id: 'zipper-kraft-pouch', name: 'Zipper Kraft Pouch' },
      { id: 'eco-bottles', name: 'Eco Bottles & Flasks' },
      { id: 'heat-seal-pouch', name: 'Heat Seal Pouch' },
      { id: 'spout-pouch', name: 'Spout Liquid Pouch' }
    ]
  },
  {
    id: 'packing-and-shipping',
    name: 'Packing & Shipping',
    subcategories: [
      { id: 'shipping-boxes', name: 'Shipping Boxes' },
      { id: 'mono-carton-boxes', name: 'Mono Carton' },
      { id: 'shoe-and-sandal-boxes', name: 'Shoe Boxes' },
      { id: 'garment-boxes', name: 'Garment Boxes' },
      { id: 'courier-boxes', name: 'Courier Boxes' },
      { id: 'protective-packaging', name: 'Protective Packaging' }
    ]
  },
  {
    id: 'office-products',
    name: 'Office Packaging',
    subcategories: [
      { id: 'envelopes', name: 'Envelopes' },
      { id: 'files-and-folders', name: 'File and Folders' },
      { id: 'bio-pen-and-pencils', name: 'Bio Pen and Pencils' },
      { id: 'books-and-diaries', name: 'Books and Diaries' },
      { id: 'stationary-products', name: 'Card & Sticking Notes' }
    ]
  },
  {
    id: 'safety-products',
    name: 'Safety Products',
    subcategories: [
      { id: 'tamper-evident-bags', name: 'Tamper Evident Bags' },
      { id: 'paper-mailer-sleeves', name: 'Paper Mailer Sleeves' }
    ]
  }
];

function buildTiers(minQty, minPrice, maxPrice, wccBase = 2.4) {
  const multipliers = [1, 2.5, 5, 10, 25];
  return multipliers.map((mult, idx) => {
    const qty = Math.round(minQty * mult);
    const ratio = idx / (multipliers.length - 1);
    const unitPrice = Number((maxPrice - (maxPrice - minPrice) * ratio).toFixed(2));
    const mrp = Number((unitPrice * (1.28 - idx * 0.02)).toFixed(2));
    const discountPct = Number((((mrp - unitPrice) / mrp) * 100).toFixed(2));
    return {
      qty,
      unitPrice,
      mrp,
      discountPct,
      wccCapacity: Number((wccBase * mult).toFixed(2))
    };
  });
}

const PRODUCTS = [
  // Packaging Bags (6 homepage + extra Kraft variants for faceted filtering)
  {
    id: 'pb-newspaper',
    title: 'Newspaper Carry Bag',
    category: 'bags',
    subcategory: 'newspaper-bags',
    minPrice: 3.25,
    maxPrice: 7.66,
    moq: 100,
    material: 'Recycled Newspaper',
    handle: 'Twisted Paper',
    gsm: '110-2kg',
    shape: 'Vertical',
    size: '10W x 12H x 4G',
    color: 'Natural',
    modes: ['ready', 'print'],
    art: 'bag-kraft',
    image: './images/pb-newspaper.jpg',
    tiers: buildTiers(100, 3.25, 7.66, 1.8)
  },
  {
    id: 'pb-kraft-brown-twisted',
    title: 'Brown Kraft Twisted Handle Bag',
    category: 'bags',
    subcategory: 'kraft-paper-bags',
    minPrice: 4.87,
    maxPrice: 29.37,
    moq: 100,
    material: 'Brown Kraft Paper',
    handle: 'Twisted Paper',
    gsm: '140-4kg',
    shape: 'Vertical',
    size: '10W x 12H x 4G',
    color: 'Brown',
    modes: ['ready', 'print', 'custom'],
    art: 'bag-kraft',
    image: './images/pb-kraft-brown-twisted.webp',
    tiers: buildTiers(100, 4.87, 29.37, 2.5)
  },
  {
    id: 'pb-kraft-white-rope',
    title: 'White Kraft Cotton Rope Bag',
    category: 'bags',
    subcategory: 'kraft-paper-bags',
    minPrice: 8.40,
    maxPrice: 24.50,
    moq: 100,
    material: 'White Kraft Paper',
    handle: 'Cotton Rope',
    gsm: '140-4kg',
    shape: 'Square',
    size: '12W x 12H x 4G',
    color: 'White',
    modes: ['ready', 'print', 'custom'],
    art: 'bag-white',
    image: './images/pb-kraft-white-rope.jpg',
    tiers: buildTiers(100, 8.40, 24.50, 2.8)
  },
  {
    id: 'pb-kraft-color-dcut',
    title: 'Rainbow Color Kraft D-Cut Bag',
    category: 'bags',
    subcategory: 'kraft-paper-bags',
    minPrice: 5.10,
    maxPrice: 16.80,
    moq: 100,
    material: 'Color Kraft Paper',
    handle: 'D-Cut',
    gsm: '110-2kg',
    shape: 'Horizontal',
    size: '12W x 10H x 4G',
    color: 'Teal',
    modes: ['ready', 'print', 'custom'],
    art: 'bag-rainbow',
    image: './images/pb-kraft-color-dcut.avif',
    tiers: buildTiers(100, 5.10, 16.80, 2.0)
  },
  {
    id: 'pb-kraft-folded',
    title: 'Brown Kraft Folded Handle Grocery Bag',
    category: 'bags',
    subcategory: 'kraft-paper-bags',
    minPrice: 6.20,
    maxPrice: 18.40,
    moq: 100,
    material: 'Brown Kraft Paper',
    handle: 'Folded Paper Handle',
    gsm: '140-4kg',
    shape: 'Square',
    size: '10W x 10H x 4G',
    color: 'Brown',
    modes: ['ready', 'print', 'custom'],
    art: 'bag-kraft',
    image: './images/pb-kraft-folded.jpg',
    tiers: buildTiers(100, 6.20, 18.40, 2.6)
  },
  {
    id: 'pb-nonwoven',
    title: 'Nonwoven Loop Carry Bag',
    category: 'bags',
    subcategory: 'nonwoven-bags',
    minPrice: 2.16,
    maxPrice: 5.96,
    moq: 500,
    material: 'Nonwoven',
    handle: 'D-Cut',
    gsm: '110-2kg',
    shape: 'Vertical',
    size: '12W x 14H x 4G',
    color: 'Green',
    modes: ['ready', 'print'],
    art: 'bag-green',
    image: './images/pb-nonwoven.jpg',
    tiers: buildTiers(500, 2.16, 5.96, 3.2)
  },
  {
    id: 'pb-handmade',
    title: 'Handmade Paper Boutique Bag',
    category: 'bags',
    subcategory: 'handmade-paper-bags',
    minPrice: 14.04,
    maxPrice: 27.10,
    moq: 100,
    material: 'Color Kraft Paper',
    handle: 'Cotton Rope',
    gsm: '140-4kg',
    shape: 'Vertical',
    size: '8W x 10H x 4G',
    color: 'Ivory',
    modes: ['ready', 'print', 'custom'],
    art: 'bag-white',
    image: './images/pb-handmade.jpg',
    tiers: buildTiers(100, 14.04, 27.10, 2.9)
  },
  {
    id: 'pb-cotton',
    title: 'Organic Cotton Tote Bag',
    category: 'stitch-bags',
    subcategory: 'cotton-bags',
    minPrice: 11.89,
    maxPrice: 76.00,
    moq: 25,
    material: 'Cotton Canvas',
    handle: 'Cotton Rope',
    gsm: '140-4kg',
    shape: 'Vertical',
    size: '14W x 16H x 4G',
    color: 'Natural',
    modes: ['ready', 'print', 'custom'],
    art: 'bag-tote',
    image: './images/pb-cotton.webp',
    tiers: buildTiers(25, 11.89, 76.00, 2.2)
  },
  {
    id: 'pb-jute',
    title: 'Laminated Jute Conference Bag',
    category: 'stitch-bags',
    subcategory: 'jute-bags',
    minPrice: 41.07,
    maxPrice: 119.20,
    moq: 25,
    material: 'Natural Jute',
    handle: 'Cotton Rope',
    gsm: '140-4kg',
    shape: 'Horizontal',
    size: '16W x 14H x 4G',
    color: 'Brown',
    modes: ['ready', 'print', 'custom'],
    art: 'bag-tote',
    image: './images/pb-jute.webp',
    tiers: buildTiers(25, 41.07, 119.20, 3.4)
  },

  // Occasional Packaging
  {
    id: 'occ-wedding',
    title: 'Wedding Bags & Boxes',
    category: 'occasional',
    subcategory: 'occasional-bags',
    minPrice: 18.50,
    maxPrice: 64.00,
    moq: 50,
    material: 'Color Kraft Paper',
    handle: 'Cotton Rope',
    gsm: '140-4kg',
    shape: 'Square',
    size: '10W x 10H x 4G',
    color: 'Gold',
    modes: ['ready', 'print', 'custom'],
    art: 'gift-box',
    image: './images/occ-wedding.jpg',
    tiers: buildTiers(50, 18.50, 64.00, 3.0)
  },
  {
    id: 'occ-choc',
    title: 'Celebration Chocolate Box',
    category: 'occasional',
    subcategory: 'chocolate-boxes',
    minPrice: 17.28,
    maxPrice: 89.84,
    moq: 50,
    material: 'White Kraft Paper',
    handle: 'Folded Paper',
    gsm: '140-4kg',
    shape: 'Horizontal',
    size: '8W x 8H x 4G',
    color: 'Brown',
    modes: ['ready', 'print', 'custom'],
    art: 'gift-box',
    image: './images/occ-choc.jpg',
    tiers: buildTiers(50, 17.28, 89.84, 2.6)
  },
  {
    id: 'occ-hamper',
    title: 'Festive Gift Hamper',
    category: 'occasional',
    subcategory: 'occasional-boxes',
    minPrice: 77.26,
    maxPrice: 136.82,
    moq: 50,
    material: 'Brown Kraft Paper',
    handle: 'Twisted Paper',
    gsm: '140-4kg',
    shape: 'Horizontal',
    size: '14W x 12H x 4G',
    color: 'Brown',
    modes: ['ready', 'custom'],
    art: 'gift-box',
    image: './images/occ-hamper.webp',
    tiers: buildTiers(50, 77.26, 136.82, 4.2)
  },
  {
    id: 'occ-regular',
    title: 'Gift Regular Kraft Box',
    category: 'occasional',
    subcategory: 'designer-kraft-boxes',
    minPrice: 14.50,
    maxPrice: 46.00,
    moq: 50,
    material: 'Brown Kraft Paper',
    handle: 'Folded Paper',
    gsm: '140-4kg',
    shape: 'Square',
    size: '10W x 10H x 4G',
    color: 'Brown',
    modes: ['ready', 'print'],
    art: 'gift-box',
    image: './images/occ-regular.webp',
    tiers: buildTiers(50, 14.50, 46.00, 2.5)
  },
  {
    id: 'occ-rigid',
    title: 'Celebrate Rigid Magnetic Box',
    category: 'occasional',
    subcategory: 'rigid-cardboard-boxes',
    minPrice: 68.00,
    maxPrice: 148.00,
    moq: 25,
    material: 'Rigid Board',
    handle: 'Folded Paper',
    gsm: '140-4kg',
    shape: 'Square',
    size: '12W x 12H x 4G',
    color: 'White',
    modes: ['ready', 'custom'],
    art: 'gift-box',
    image: './images/occ-rigid.webp',
    tiers: buildTiers(25, 68.00, 148.00, 4.0)
  },
  {
    id: 'occ-sweet',
    title: 'Celebrate Sweet Box',
    category: 'occasional',
    subcategory: 'sweet-boxes',
    minPrice: 11.40,
    maxPrice: 38.90,
    moq: 100,
    material: 'White Kraft Paper',
    handle: 'Folded Paper',
    gsm: '140-4kg',
    shape: 'Horizontal',
    size: '10W x 8H x 4G',
    color: 'Ivory',
    modes: ['ready', 'print', 'custom'],
    art: 'gift-box',
    image: './images/occ-sweet.webp',
    tiers: buildTiers(100, 11.40, 38.90, 2.3)
  },

  // Food Packing Boxes
  {
    id: 'fpb-cake',
    title: 'Cake and Pastry Box',
    category: 'food-packaging-boxes',
    subcategory: 'cake-boxes',
    minPrice: 5.35,
    maxPrice: 72.56,
    moq: 25,
    material: 'White Kraft Paper',
    handle: 'Folded Paper Handle',
    gsm: '140-4kg',
    shape: 'Square',
    size: '10W x 10H x 4G',
    color: 'White',
    modes: ['ready', 'print', 'custom'],
    art: 'cake-box',
    image: './images/fpb-cake.jpg',
    tiers: buildTiers(25, 5.35, 72.56, 2.8)
  },
  {
    id: 'fpb-sweet',
    title: 'Sweet and Chocolate Box',
    category: 'food-packaging-boxes',
    subcategory: 'chocolate-boxes-food',
    minPrice: 17.28,
    maxPrice: 89.84,
    moq: 50,
    material: 'White Kraft Paper',
    handle: 'Folded Paper',
    gsm: '140-4kg',
    shape: 'Horizontal',
    size: '8W x 8H x 4G',
    color: 'White',
    modes: ['ready', 'print', 'custom'],
    art: 'cake-box',
    image: './images/fpb-sweet.jpg',
    tiers: buildTiers(50, 17.28, 89.84, 2.4)
  },
  {
    id: 'fpb-pizza',
    title: 'Pizza and Burger Box',
    category: 'food-packaging-boxes',
    subcategory: 'pizza-boxes',
    minPrice: 3.78,
    maxPrice: 13.55,
    moq: 200,
    material: 'Brown Kraft Paper',
    handle: 'Folded Paper',
    gsm: '140-4kg',
    shape: 'Square',
    size: '12W x 12H x 4G',
    color: 'Brown',
    modes: ['ready', 'print', 'custom'],
    art: 'pizza-box',
    image: './images/fpb-pizza.avif',
    tiers: buildTiers(200, 3.78, 13.55, 3.2)
  },
  {
    id: 'fpb-cookies',
    title: 'Cookies and Candy Box',
    category: 'food-packaging-boxes',
    subcategory: 'macaron-and-cookies-boxes',
    minPrice: 7.02,
    maxPrice: 30.34,
    moq: 50,
    material: 'Brown Kraft Paper',
    handle: 'Folded Paper',
    gsm: '110-2kg',
    shape: 'Horizontal',
    size: '8W x 8H x 4G',
    color: 'Brown',
    modes: ['ready', 'print'],
    art: 'cake-box',
    image: './images/fpb-cookies.jpg',
    tiers: buildTiers(50, 7.02, 30.34, 1.9)
  },
  {
    id: 'fpb-sandwich',
    title: 'Sandwich and Roll Box',
    category: 'food-packaging-boxes',
    subcategory: 'burger-and-sandwich-boxes',
    minPrice: 10.83,
    maxPrice: 13.01,
    moq: 100,
    material: 'Brown Kraft Paper',
    handle: 'Folded Paper',
    gsm: '110-2kg',
    shape: 'Horizontal',
    size: '8W x 8H x 4G',
    color: 'Brown',
    modes: ['ready', 'print'],
    art: 'meal-box',
    image: './images/fpb-sandwich.jpg',
    tiers: buildTiers(100, 10.83, 13.01, 2.0)
  },
  {
    id: 'fpb-noodles',
    title: 'Noodles & Wok Paper Box',
    category: 'food-packaging-boxes',
    subcategory: 'maggi-and-noodles-boxes',
    minPrice: 9.51,
    maxPrice: 9.52,
    moq: 100,
    material: 'White Kraft Paper',
    handle: 'Folded Paper',
    gsm: '140-4kg',
    shape: 'Square',
    size: '8W x 8H x 4G',
    color: 'White',
    modes: ['ready', 'print'],
    art: 'meal-box',
    image: './images/fpb-noodles.webp',
    tiers: buildTiers(100, 9.51, 9.52, 2.1)
  },

  // Food Packaging
  {
    id: 'fp-cups',
    title: 'Ripple Paper Cups & Glass',
    category: 'food-products',
    subcategory: 'cups-and-glasses',
    minPrice: 0.24,
    maxPrice: 8.85,
    moq: 500,
    material: 'White Kraft Paper',
    handle: 'Folded Paper',
    gsm: '110-2kg',
    shape: 'Vertical',
    size: '8W x 8H x 4G',
    color: 'White',
    modes: ['ready', 'print', 'custom'],
    art: 'cup',
    image: './images/fp-cups.jpg',
    tiers: buildTiers(500, 0.24, 8.85, 2.2)
  },
  {
    id: 'fp-bowls',
    title: 'Kraft Bowls and Containers',
    category: 'food-products',
    subcategory: 'bowls-without-lids',
    minPrice: 1.20,
    maxPrice: 15.68,
    moq: 200,
    material: 'Brown Kraft Paper',
    handle: 'Folded Paper',
    gsm: '140-4kg',
    shape: 'Square',
    size: '8W x 8H x 4G',
    color: 'Brown',
    modes: ['ready', 'print'],
    art: 'container',
    image: './images/fp-bowls.jpg',
    tiers: buildTiers(200, 1.20, 15.68, 2.6)
  },
  {
    id: 'fp-plates',
    title: 'Bagasse Plates and Trays',
    category: 'food-products',
    subcategory: 'serving-plates-and-trays',
    minPrice: 1.25,
    maxPrice: 11.90,
    moq: 200,
    material: 'Sugarcane Bagasse',
    handle: 'Folded Paper',
    gsm: '140-4kg',
    shape: 'Square',
    size: '10W x 10H x 4G',
    color: 'White',
    modes: ['ready'],
    art: 'tray',
    image: './images/fp-plates.jpg',
    tiers: buildTiers(200, 1.25, 11.90, 2.9)
  },
  {
    id: 'fp-tissue',
    title: 'Virgin Tissue and Food Wrap',
    category: 'food-products',
    subcategory: 'tissue-paper-and-rolls',
    minPrice: 9.73,
    maxPrice: 71.54,
    moq: 100,
    material: 'White Kraft Paper',
    handle: 'Folded Paper',
    gsm: '110-2kg',
    shape: 'Square',
    size: '10W x 10H x 4G',
    color: 'White',
    modes: ['ready', 'print'],
    art: 'container',
    image: './images/fp-tissue.avif',
    tiers: buildTiers(100, 9.73, 71.54, 1.8)
  },
  {
    id: 'fp-bakeaway',
    title: 'Bakeaway & Muffin Liners',
    category: 'food-products',
    subcategory: 'bakeaway-and-accessories',
    minPrice: 2.42,
    maxPrice: 40.06,
    moq: 100,
    material: 'Brown Kraft Paper',
    handle: 'Folded Paper',
    gsm: '110-2kg',
    shape: 'Square',
    size: '8W x 8H x 4G',
    color: 'Brown',
    modes: ['ready', 'print'],
    art: 'cake-box',
    image: './images/fp-bakeaway.jpg',
    tiers: buildTiers(100, 2.42, 40.06, 2.0)
  },
  {
    id: 'fp-cutlery',
    title: 'Birchwood & Bio Cutlery',
    category: 'food-products',
    subcategory: 'bio-cutlery',
    minPrice: 0.09,
    maxPrice: 2.20,
    moq: 500,
    material: 'Birchwood',
    handle: 'Folded Paper',
    gsm: '110-2kg',
    shape: 'Vertical',
    size: '8W x 8H x 4G',
    color: 'Natural',
    modes: ['ready'],
    art: 'clamshell',
    image: './images/fp-cutlery.jpg',
    tiers: buildTiers(500, 0.09, 2.20, 1.5)
  },

  // Pouch & Bottles
  {
    id: 'pb-standup',
    title: 'Standup Window Kraft Pouch',
    category: 'pouch-and-bottles',
    subcategory: 'standup-kraft-pouch',
    minPrice: 3.10,
    maxPrice: 12.40,
    moq: 100,
    material: 'Brown Kraft Paper',
    handle: 'D-Cut',
    gsm: '110-2kg',
    shape: 'Vertical',
    size: '8W x 10H x 4G',
    color: 'Brown',
    modes: ['ready', 'print', 'custom'],
    art: 'pouch',
    image: './images/pb-standup.jpg',
    tiers: buildTiers(100, 3.10, 12.40, 1.6)
  },
  {
    id: 'pb-food-pouch',
    title: 'Food Grade Paper Pouch',
    category: 'pouch-and-bottles',
    subcategory: 'food-grade-paper-pouch',
    minPrice: 1.80,
    maxPrice: 8.90,
    moq: 200,
    material: 'White Kraft Paper',
    handle: 'Folded Paper',
    gsm: '110-2kg',
    shape: 'Vertical',
    size: '8W x 10H x 4G',
    color: 'White',
    modes: ['ready', 'print'],
    art: 'pouch',
    image: './images/pb-food-pouch.jpg',
    tiers: buildTiers(200, 1.80, 8.90, 1.4)
  },
  {
    id: 'pb-zipper',
    title: 'Resealable Zipper Kraft Pouch',
    category: 'pouch-and-bottles',
    subcategory: 'zipper-kraft-pouch',
    minPrice: 4.20,
    maxPrice: 15.60,
    moq: 100,
    material: 'Brown Kraft Paper',
    handle: 'D-Cut',
    gsm: '140-4kg',
    shape: 'Vertical',
    size: '8W x 12H x 4G',
    color: 'Brown',
    modes: ['ready', 'print', 'custom'],
    art: 'pouch',
    image: './images/pb-zipper.jpg',
    tiers: buildTiers(100, 4.20, 15.60, 1.8)
  },
  {
    id: 'pb-bottles',
    title: 'Compostable Beverage Bottle',
    category: 'pouch-and-bottles',
    subcategory: 'eco-bottles',
    minPrice: 9.50,
    maxPrice: 28.00,
    moq: 100,
    material: 'PLA Bioplastic',
    handle: 'Folded Paper',
    gsm: '110-2kg',
    shape: 'Vertical',
    size: '8W x 10H x 4G',
    color: 'Clear',
    modes: ['ready', 'print'],
    art: 'cup',
    image: './images/pb-bottles.jpg',
    tiers: buildTiers(100, 9.50, 28.00, 2.5)
  },
  {
    id: 'pb-heatseal',
    title: 'Heat-Seal Coffee & Tea Pouch',
    category: 'pouch-and-bottles',
    subcategory: 'heat-seal-pouch',
    minPrice: 3.90,
    maxPrice: 14.20,
    moq: 100,
    material: 'Color Kraft Paper',
    handle: 'Folded Paper',
    gsm: '140-4kg',
    shape: 'Vertical',
    size: '8W x 10H x 4G',
    color: 'Black',
    modes: ['ready', 'custom'],
    art: 'pouch',
    image: './images/pb-heatseal.jpg',
    tiers: buildTiers(100, 3.90, 14.20, 1.7)
  },
  {
    id: 'pb-spout',
    title: 'Kraft Spout Liquid Pouch',
    category: 'pouch-and-bottles',
    subcategory: 'spout-pouch',
    minPrice: 6.40,
    maxPrice: 19.50,
    moq: 200,
    material: 'Brown Kraft Paper',
    handle: 'Folded Paper',
    gsm: '140-4kg',
    shape: 'Vertical',
    size: '8W x 10H x 4G',
    color: 'Brown',
    modes: ['ready', 'print'],
    art: 'pouch',
    image: './images/pb-spout.jpg',
    tiers: buildTiers(200, 6.40, 19.50, 2.0)
  },

  // Packing & Shipping
  {
    id: 'ps-shipping',
    title: 'Corrugated Shipping Boxes',
    category: 'packing-and-shipping',
    subcategory: 'shipping-boxes',
    minPrice: 7.39,
    maxPrice: 78.88,
    moq: 50,
    material: 'Brown Kraft Paper',
    handle: 'Folded Paper',
    gsm: '140-4kg',
    shape: 'Square',
    size: '12W x 12H x 4G',
    color: 'Brown',
    modes: ['ready', 'print', 'custom'],
    art: 'shipping-box',
    image: './images/ps-shipping.jpg',
    tiers: buildTiers(50, 7.39, 78.88, 3.8)
  },
  {
    id: 'ps-mono',
    title: 'Mono Carton Packaging Box',
    category: 'packing-and-shipping',
    subcategory: 'mono-carton-boxes',
    minPrice: 2.01,
    maxPrice: 5.20,
    moq: 50,
    material: 'White Kraft Paper',
    handle: 'Folded Paper',
    gsm: '140-4kg',
    shape: 'Vertical',
    size: '8W x 10H x 4G',
    color: 'White',
    modes: ['ready', 'print', 'custom'],
    art: 'shipping-box',
    image: './images/ps-mono.webp',
    tiers: buildTiers(50, 2.01, 5.20, 1.6)
  },
  {
    id: 'ps-shoe',
    title: 'Shoe & Footwear Boxes',
    category: 'packing-and-shipping',
    subcategory: 'shoe-and-sandal-boxes',
    minPrice: 12.10,
    maxPrice: 18.12,
    moq: 50,
    material: 'Brown Kraft Paper',
    handle: 'Folded Paper',
    gsm: '140-4kg',
    shape: 'Horizontal',
    size: '14W x 10H x 4G',
    color: 'Brown',
    modes: ['ready', 'print'],
    art: 'shipping-box',
    image: './images/ps-shoe.jpg',
    tiers: buildTiers(50, 12.10, 18.12, 3.2)
  },
  {
    id: 'ps-garment',
    title: 'Apparel & Garment Boxes',
    category: 'packing-and-shipping',
    subcategory: 'garment-boxes',
    minPrice: 8.01,
    maxPrice: 18.25,
    moq: 50,
    material: 'White Kraft Paper',
    handle: 'Folded Paper',
    gsm: '140-4kg',
    shape: 'Horizontal',
    size: '14W x 12H x 4G',
    color: 'White',
    modes: ['ready', 'print', 'custom'],
    art: 'shipping-box',
    image: './images/ps-garment.jpg',
    tiers: buildTiers(50, 8.01, 18.25, 2.9)
  },
  {
    id: 'ps-courier',
    title: 'E-Commerce Courier Boxes',
    category: 'packing-and-shipping',
    subcategory: 'courier-boxes',
    minPrice: 7.39,
    maxPrice: 78.88,
    moq: 50,
    material: 'Brown Kraft Paper',
    handle: 'Folded Paper',
    gsm: '140-4kg',
    shape: 'Square',
    size: '10W x 10H x 4G',
    color: 'Brown',
    modes: ['ready', 'print'],
    art: 'shipping-box',
    image: './images/ps-courier.jpg',
    tiers: buildTiers(50, 7.39, 78.88, 3.5)
  },
  {
    id: 'ps-protective',
    title: 'Honeycomb Kraft Protective Wrap',
    category: 'packing-and-shipping',
    subcategory: 'protective-packaging',
    minPrice: 2.56,
    maxPrice: 8.21,
    moq: 100,
    material: 'Brown Kraft Paper',
    handle: 'Folded Paper',
    gsm: '110-2kg',
    shape: 'Horizontal',
    size: '16W x 12H x 4G',
    color: 'Brown',
    modes: ['ready'],
    art: 'shipping-box',
    image: './images/ps-protective.jpg',
    tiers: buildTiers(100, 2.56, 8.21, 2.1)
  },

  // Office Packaging
  {
    id: 'off-envelopes',
    title: 'Kraft & Document Envelopes',
    category: 'office-products',
    subcategory: 'envelopes',
    minPrice: 0.23,
    maxPrice: 12.17,
    moq: 500,
    material: 'Brown Kraft Paper',
    handle: 'Folded Paper',
    gsm: '110-2kg',
    shape: 'Horizontal',
    size: '10W x 8H x 4G',
    color: 'Brown',
    modes: ['ready', 'print'],
    art: 'envelope',
    image: './images/off-envelopes.jpg',
    tiers: buildTiers(500, 0.23, 12.17, 1.5)
  },
  {
    id: 'off-files',
    title: 'Kraft File and Folders',
    category: 'office-products',
    subcategory: 'files-and-folders',
    minPrice: 6.49,
    maxPrice: 92.48,
    moq: 10,
    material: 'Color Kraft Paper',
    handle: 'Folded Paper',
    gsm: '140-4kg',
    shape: 'Vertical',
    size: '10W x 12H x 4G',
    color: 'Green',
    modes: ['ready', 'print', 'custom'],
    art: 'envelope',
    image: './images/off-files.jpg',
    tiers: buildTiers(10, 6.49, 92.48, 1.9)
  },
  {
    id: 'off-pens',
    title: 'Seed Paper Bio Pen & Pencils',
    category: 'office-products',
    subcategory: 'bio-pen-and-pencils',
    minPrice: 2.95,
    maxPrice: 6.91,
    moq: 100,
    material: 'Brown Kraft Paper',
    handle: 'Folded Paper',
    gsm: '110-2kg',
    shape: 'Vertical',
    size: '8W x 8H x 4G',
    color: 'Natural',
    modes: ['ready', 'print'],
    art: 'envelope',
    image: './images/off-pens.jpg',
    tiers: buildTiers(100, 2.95, 6.91, 1.2)
  },
  {
    id: 'off-diaries',
    title: 'Recycled Books and Diaries',
    category: 'office-products',
    subcategory: 'books-and-diaries',
    minPrice: 12.10,
    maxPrice: 26.28,
    moq: 100,
    material: 'Brown Kraft Paper',
    handle: 'Folded Paper',
    gsm: '140-4kg',
    shape: 'Vertical',
    size: '8W x 10H x 4G',
    color: 'Brown',
    modes: ['ready', 'print', 'custom'],
    art: 'envelope',
    image: './images/off-diaries.jpg',
    tiers: buildTiers(100, 12.10, 26.28, 2.4)
  },
  {
    id: 'off-notes',
    title: 'Eco Card & Sticking Notes',
    category: 'office-products',
    subcategory: 'stationary-products',
    minPrice: 0.43,
    maxPrice: 0.48,
    moq: 1000,
    material: 'White Kraft Paper',
    handle: 'Folded Paper',
    gsm: '110-2kg',
    shape: 'Square',
    size: '8W x 8H x 4G',
    color: 'Yellow',
    modes: ['ready', 'print'],
    art: 'envelope',
    image: './images/off-notes.jpg',
    tiers: buildTiers(1000, 0.43, 0.48, 1.3)
  },
  {
    id: 'off-mailers',
    title: 'Padded Paper Office Mailer',
    category: 'office-products',
    subcategory: 'envelopes',
    minPrice: 3.15,
    maxPrice: 14.50,
    moq: 100,
    material: 'Brown Kraft Paper',
    handle: 'Folded Paper',
    gsm: '140-4kg',
    shape: 'Vertical',
    size: '10W x 12H x 4G',
    color: 'Brown',
    modes: ['ready', 'print'],
    art: 'envelope',
    image: './images/off-mailers.jpg',
    tiers: buildTiers(100, 3.15, 14.50, 2.0)
  }
];

const HOME_SECTIONS = [
  { id: 'occasional', title: 'Occasional Packaging', category: 'occasional' },
  { id: 'bags', title: 'Packaging Bags', category: 'bags' },
  { id: 'food-packaging-boxes', title: 'Food Packing Boxes', category: 'food-packaging-boxes' },
  { id: 'food-products', title: 'Food Packaging', category: 'food-products' },
  { id: 'pouch-and-bottles', title: 'Pouch and Bottles', category: 'pouch-and-bottles' },
  { id: 'packing-and-shipping', title: 'Packing and Shipping', category: 'packing-and-shipping' },
  { id: 'office-products', title: 'Office Packaging', category: 'office-products' }
];

const COMBOS = [
  {
    title: 'Cups and Glass Combo',
    category: 'food-products',
    items: [
      { label: 'Single Wall Paper Glass', art: 'cup', image: './images/fp-cups.jpg' },
      { label: 'Bagasse Sipper Glass', art: 'cup', image: './images/pb-bottles.jpg' }
    ]
  },
  {
    title: 'Single Food Meal Combo',
    category: 'food-packaging-boxes',
    items: [
      { label: 'Cornstarch Clamshell Box', art: 'clamshell', image: './images/bento-cornstarch.png' },
      { label: 'Bamboo Clamshell Box', art: 'meal-box', image: './images/bento-meal-boxes.webp' }
    ]
  },
  {
    title: 'Full Food Meal Combo',
    category: 'food-products',
    items: [
      { label: 'Cornstarch Tray with Lid', art: 'tray', image: './images/bento-containers.jpg' },
      { label: 'Bagasse Tray with Lid', art: 'tray', image: './images/bento-bagasse.jpg' }
    ]
  },
  {
    title: 'Occasional Combo',
    category: 'occasional',
    items: [
      { label: 'Party & Wedding Set', art: 'gift-box', image: './images/occ-wedding.jpg' },
      { label: 'Areca Eco Plate Set', art: 'tray', image: './images/fp-plates.jpg' }
    ]
  }
];

const SERVICES = [
  {
    title: 'Strength & GSM Advisory',
    desc: 'Exact paper weight, handle reinforcement, and dimension matching for your product load.'
  },
  {
    title: 'Scheduled Supply Cycles',
    desc: 'Automated monthly or seasonal dispatches so your stores never run short of bags or boxes.'
  },
  {
    title: 'Dedicated Trade Desk',
    desc: 'Direct factory guidance led by founder Dhanashekar — from starter bundles to full pallets.'
  },
  {
    title: 'Custom Print Studio',
    desc: 'Print-ready dielines, crisp offset & foil finishes, and digital proof checks before pressing.'
  }
];

const TESTIMONIALS = [
  {
    initials: 'DH',
    quote: 'Strong bags build memorable brands. At Rainbow Paper Bags, every kraft carry bag and box is checked for GSM durability and clean printing before it leaves our floor.',
    author: 'Dhanashekar — Founder, Rainbow Paper Bags'
  },
  {
    initials: 'RP',
    quote: 'Carry pride, protect nature — transparent 5-tier factory pricing from 50 pieces paired with instant PIN-code freight clarity across India.',
    author: 'Trade & Dispatch Commitment — Rainbow Paper Bags'
  },
  {
    initials: 'QC',
    quote: 'Built around real retail loads: bespoke widths, deep gussets, food-safe bagasse tableware, and festive rigid hampers crafted under one roof.',
    author: 'Custom Bag Engineering — Rainbow Paper Bags'
  }
];

const KNOWLEDGE_TOPICS = [
  { title: 'About Rainbow Paper Bags', body: 'Founded by Dhanashekar, Rainbow Paper Bags manufactures recyclable carry bags, takeaway food containers, shipping boxes, and custom printed packs.' },
  { title: 'Twisted, Flat & Stitch Handles', body: 'Match handle tensile strength to load capacity with twisted paper, flat tape, D-cut, or stitched cotton and jute grips.' },
  { title: 'Food-Contact Safe Materials', body: 'Leak-resistant paper tubs, natural bagasse trays, and grease-shield meal boxes built for warm takeaways and cafes.' },
  { title: 'Small-Batch Brand Printing', body: 'Put your logo cleanly on every customer carry starting from 50 reusable bags or 100 printed paper bags.' },
  { title: 'Built-to-Measure Dimensions', body: 'Specify exact width, height, gusset, paper GSM, and matte or gloss finishes tailored to your unboxing style.' },
  { title: 'Factory-Direct Tier Slabs', body: 'Automatic unit cost reductions across 5 quantity slabs plus scheduled replenishment dispatches nationwide.' }
];

function renderMedia(item, size = 88, className = 'media-photo') {
  if (item && item.image) {
    const alt = String(item.title || item.label || 'Packaging product').replace(/"/g, '&quot;');
    return `<img src="${item.image}" alt="${alt}" class="${className}" width="${size}" height="${size}" loading="lazy" decoding="async" />`;
  }
  return renderArtworkSvg((item && (item.art || item.artKind)) || 'bag-kraft', size);
}

function renderArtworkSvg(kind = 'bag-kraft', size = 88) {
  const palette = {
    'bag-kraft': { body: '#c6935d', dark: '#9e6d3b', stripe1: '#71a436', stripe2: '#fbcf00' },
    'bag-white': { body: '#f5f5f2', dark: '#d8d8d0', stripe1: '#71a436', stripe2: '#37bbec' },
    'bag-rainbow': { body: '#e8b97c', dark: '#c08b4a', stripe1: '#e91e63', stripe2: '#37bbec' },
    'bag-green': { body: '#8bc34a', dark: '#64ab05', stripe1: '#ffffff', stripe2: '#282727' },
    'bag-tote': { body: '#d8c39e', dark: '#a89068', stripe1: '#71a436', stripe2: '#e91e63' },
    'gift-box': { body: '#e91e63', dark: '#ad1457', stripe1: '#fbcf00', stripe2: '#ffffff' },
    'cake-box': { body: '#ffffff', dark: '#dcdcdc', stripe1: '#71a436', stripe2: '#e91e63' },
    'pizza-box': { body: '#d19c66', dark: '#a37140', stripe1: '#e91e63', stripe2: '#fbcf00' },
    'meal-box': { body: '#cba070', dark: '#9d7244', stripe1: '#26a541', stripe2: '#fbcf00' },
    'container': { body: '#f7f3eb', dark: '#d6cbb8', stripe1: '#71a436', stripe2: '#37bbec' },
    'tray': { body: '#ebe5d8', dark: '#c6bda9', stripe1: '#26a541', stripe2: '#71a436' },
    'clamshell': { body: '#f1ede3', dark: '#cfc8b8', stripe1: '#71a436', stripe2: '#fbcf00' },
    'cup': { body: '#d6a574', dark: '#a87849', stripe1: '#ffffff', stripe2: '#71a436' },
    'pouch': { body: '#c99b68', dark: '#9c6e3c', stripe1: '#37bbec', stripe2: '#71a436' },
    'shipping-box': { body: '#c7955d', dark: '#9b6b37', stripe1: '#282727', stripe2: '#71a436' },
    'envelope': { body: '#deb37e', dark: '#b58750', stripe1: '#71a436', stripe2: '#37bbec' },
    'print-less': { body: '#71a436', dark: '#4d7720', stripe1: '#fbcf00', stripe2: '#37bbec' },
    'custom-lab': { body: '#37bbec', dark: '#1e88b5', stripe1: '#fbcf00', stripe2: '#e91e63' },
    'jute-50': { body: '#b89463', dark: '#8c6b3d', stripe1: '#71a436', stripe2: '#ffffff' },
    'paper-100': { body: '#d5a36e', dark: '#a67442', stripe1: '#e91e63', stripe2: '#fbcf00' }
  }[kind] || { body: '#c6935d', dark: '#9e6d3b', stripe1: '#71a436', stripe2: '#fbcf00' };

  if (kind.includes('box') || kind === 'tray' || kind === 'clamshell' || kind === 'container') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 96 96" fill="none" aria-hidden="true">
      <polygon points="16,34 48,18 80,34 48,50" fill="${palette.body}" stroke="${palette.dark}" stroke-width="2"/>
      <polygon points="16,34 48,50 48,78 16,62" fill="${palette.body}" stroke="${palette.dark}" stroke-width="2"/>
      <polygon points="48,50 80,34 80,62 48,78" fill="${palette.dark}" opacity="0.88" stroke="${palette.dark}" stroke-width="2"/>
      <path d="M24 44l16 8M24 52l16 8" stroke="${palette.stripe1}" stroke-width="3" stroke-linecap="round"/>
      <circle cx="64" cy="54" r="6" fill="${palette.stripe2}"/>
    </svg>`;
  }

  if (kind === 'cup') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 96 96" fill="none" aria-hidden="true">
      <rect x="28" y="18" width="40" height="8" rx="3" fill="${palette.dark}"/>
      <polygon points="31,26 65,26 59,78 37,78" fill="${palette.body}" stroke="${palette.dark}" stroke-width="2"/>
      <rect x="34" y="42" width="28" height="16" rx="2" fill="${palette.stripe2}"/>
      <path d="M36 50h24" stroke="${palette.stripe1}" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`;
  }

  return `<svg width="${size}" height="${size}" viewBox="0 0 96 96" fill="none" aria-hidden="true">
    <path d="M34 28V22a14 14 0 0 1 28 0v6" stroke="#282727" stroke-width="3" stroke-linecap="round"/>
    <rect x="20" y="28" width="56" height="52" rx="5" fill="${palette.body}" stroke="${palette.dark}" stroke-width="2"/>
    <polygon points="76,28 84,35 84,74 76,80" fill="${palette.dark}" opacity="0.8"/>
    <rect x="28" y="42" width="40" height="6" rx="3" fill="${palette.stripe1}"/>
    <rect x="28" y="53" width="30" height="5" rx="2.5" fill="${palette.stripe2}"/>
    <rect x="28" y="63" width="20" height="5" rx="2.5" fill="#ffffff" opacity="0.75"/>
  </svg>`;
}
