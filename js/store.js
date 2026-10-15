/* ===========================
   LuxeHer – store.js
   Central localStorage-backed data layer used by both the storefront
   (js/script.js) and the admin panel (js/admin.js).
   =========================== */

(function (global) {
  'use strict';

  /* ── Storage keys ── */
  const KEYS = {
    products:      'lh_products',
    categories:    'lh_categories',
    discounts:     'lh_discounts',
    tax:           'lh_tax',
    deals:         'lh_deals',
    settings:      'lh_settings',
    orders:        'lh_orders',
    cart:          'lh_cart',
    wishlist:      'lh_wishlist',
    adminAuth:     'lh_admin_auth',
    notifications: 'lh_notifications',
    seenOrders:    'lh_seen_orders'   /* IDs of orders the admin has already seen */
  };

  /* ── Default categories ── */
  const DEFAULT_CATEGORIES = [
    { id: 'all',                label: 'All' },
    { id: 'smart-watches',      label: 'Smart Watches' },
    { id: 'headphones-earbuds', label: 'Headphones & Earbuds' },
    { id: 'power-banks',        label: 'Power Banks' },
    { id: 'phone-cases',        label: 'Phone Cases' },
    { id: 'chargers',           label: 'Chargers' },
    { id: 'cables',             label: 'Cables & Adapters' },
    { id: 'speakers',           label: 'Speakers' },
    { id: 'computer-accessories', label: 'Computer Accessories' },
    { id: 'vr-gaming',          label: 'VR & Gaming' }
  ];

  /* ── Default products — Mobile Accessories & Smart Watches ── */
  const DEFAULT_PRODUCTS = [
    /* ── SMART WATCHES ── */
    { id:'1',  name:'Pulse Pro Smartwatch',        category:'smart-watches', price:12500, oldPrice:null, rating:5, reviews:84, popular:97, badge:'New',  image:'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80', description:'Premium AMOLED display smartwatch with heart-rate monitor, SpO2 sensor, GPS tracking, and 7-day battery life. Water-resistant up to 50m.' },
    { id:'2',  name:'Aura Rose Gold Watch',        category:'smart-watches', price:9800,  oldPrice:11500, rating:5, reviews:62, popular:94, badge:'Sale', image:'https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?auto=format&fit=crop&w=800&q=80', description:'Elegant rose-gold smartwatch with rectangular AMOLED display, period tracking, sleep monitoring, and interchangeable bands.' },
    { id:'3',  name:'Steel Fit Tracker',           category:'smart-watches', price:6500,  oldPrice:null, rating:4, reviews:48, popular:88, badge:'New',  image:'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=800&q=80', description:'Stainless steel fitness tracker with 30+ workout modes, sleep tracking, and notifications. 10-day battery life on a single charge.' },
    { id:'4',  name:'Sport GPS Watch',             category:'smart-watches', price:15200, oldPrice:null, rating:5, reviews:71, popular:92, badge:'New',  image:'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80', description:'Rugged GPS sport watch with multi-band GNSS, training metrics, and 14-day battery in smart mode. Built for marathoners and triathletes.' },
    { id:'5',  name:'Luxury Hybrid Watch',         category:'smart-watches', price:22000, oldPrice:25000, rating:5, reviews:29, popular:90, badge:'Sale', image:'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80', description:'Hybrid smartwatch with classic analog design and smart notifications. Mother-of-pearl dial and genuine leather strap.' },
    { id:'6',  name:'Kids Smart Watch',            category:'smart-watches', price:4200,  oldPrice:null, rating:4, reviews:55, popular:82, badge:'',     image:'https://images.unsplash.com/photo-1617043786394-f977fa12eddf?auto=format&fit=crop&w=800&q=80', description:'Kid-friendly smartwatch with GPS tracking, SOS button, voice calls, and parental controls. Perfect for safety and fun.' },

    /* ── EARBUDS ── */
    { id:'7',  name:'AirSound Pro Earbuds',        category:'headphones-earbuds', price:6800, oldPrice:null, rating:5, reviews:128, popular:98, badge:'New',  image:'https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?auto=format&fit=crop&w=800&q=80', description:'True wireless earbuds with active noise cancellation, transparency mode, and 30-hour total battery with charging case.' },
    { id:'8',  name:'BassBuds Wireless',           category:'headphones-earbuds', price:3200, oldPrice:4200, rating:4, reviews:96, popular:91, badge:'Sale', image:'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=80', description:'Deep bass wireless earbuds with touch controls, IPX5 water resistance, and 24-hour playtime. Perfect for workouts.' },
    { id:'9',  name:'Gaming Earbuds Pro',          category:'headphones-earbuds', price:5500, oldPrice:null, rating:5, reviews:74, popular:89, badge:'New',  image:'https://images.unsplash.com/photo-1631176093617-63490a3d785a?auto=format&fit=crop&w=800&q=80', description:'Low-latency gaming earbuds with detachable boom mic, RGB lighting, and 7.1 surround sound for immersive gameplay.' },
    { id:'10', name:'Over-Ear Noise Cancel',       category:'headphones-earbuds', price:11500, oldPrice:13500, rating:5, reviews:102, popular:95, badge:'Sale', image:'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80', description:'Premium over-ear headphones with hybrid active noise cancellation, 40-hour battery, and plush memory-foam cushions.' },
    { id:'11', name:'Sport Hook Earbuds',          category:'headphones-earbuds', price:2800, oldPrice:null, rating:4, reviews:67, popular:84, badge:'',     image:'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=800&q=80', description:'Secure-fit sport earbuds with ear hooks, IPX7 waterproof rating, and powerful bass. Stay in place during any workout.' },
    { id:'12', name:'Budget Wireless Buds',        category:'headphones-earbuds', price:1800, oldPrice:2200, rating:4, reviews:154, popular:79, badge:'Sale', image:'https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?auto=format&fit=crop&w=800&q=80', description:'Affordable true wireless earbuds with decent sound, touch controls, and 18-hour total battery. Great value for everyday use.' },

    /* ── POWER BANKS ── */
    { id:'13', name:'Slim 10000mAh Power Bank',    category:'power-banks', price:3500, oldPrice:null, rating:5, reviews:89, popular:96, badge:'New',  image:'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=800&q=80', description:'Ultra-slim 10000mAh power bank with dual USB-A output, USB-C input, and fast charging. Aluminium finish, fits in your pocket.' },
    { id:'14', name:'Digital Display 20000mAh',    category:'power-banks', price:4800, oldPrice:5500, rating:4, reviews:73, popular:90, badge:'Sale', image:'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=800&q=80', description:'High-capacity 20000mAh power bank with LED digital battery display, 3 outputs, and 18W fast charging for phones and tablets.' },
    { id:'15', name:'MagSafe Wireless Power Bank', category:'power-banks', price:6200, oldPrice:null, rating:5, reviews:57, popular:88, badge:'New',  image:'https://images.unsplash.com/photo-1633269540827-728aabbb7646?auto=format&fit=crop&w=800&q=80', description:'Magnetic wireless power bank that snaps onto your MagSafe-compatible iPhone. 5000mAh with 7.5W wireless charging.' },
    { id:'16', name:'Solar Power Bank 30000mAh',   category:'power-banks', price:7500, oldPrice:null, rating:4, reviews:42, popular:82, badge:'',     image:'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=800&q=80', description:'Rugged solar-powered 30000mAh power bank with dual USB outputs, flashlight, and IP67 waterproof rating for outdoor adventures.' },
    { id:'17', name:'Mini 5000mAh Keychain',       category:'power-banks', price:2200, oldPrice:2800, rating:4, reviews:118, popular:86, badge:'Sale', image:'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=800&q=80', description:'Tiny 5000mAh power bank that fits on your keychain. Perfect emergency backup for when your phone hits 1%.' },

    /* ── PHONE CASES ── */
    { id:'18', name:'Crystal Clear Case',          category:'phone-cases', price:1200, oldPrice:null, rating:5, reviews:142, popular:97, badge:'New',  image:'https://images.unsplash.com/photo-1601593346740-925612772716?auto=format&fit=crop&w=800&q=80', description:'Ultra-clear transparent case with anti-yellowing technology, 12-foot drop protection, and precise cutouts for all ports.' },
    { id:'19', name:'Leather Wallet Case',         category:'phone-cases', price:2800, oldPrice:3500, rating:5, reviews:88, popular:93, badge:'Sale', image:'https://images.unsplash.com/photo-1601593346740-925612772716?auto=format&fit=crop&w=800&q=80', description:'Premium genuine leather wallet case with 3 card slots, magnetic closure, and kickstand. Aged beautifully with use.' },
    { id:'20', name:'Silicone Soft Case',          category:'phone-cases', price:950,  oldPrice:null, rating:4, reviews:106, popular:85, badge:'',     image:'https://images.unsplash.com/photo-1601593346740-925612772716?auto=format&fit=crop&w=800&q=80', description:'Soft-touch silicone case in pastel pink with microfiber interior lining. Wireless charging compatible and easy to grip.' },
    { id:'21', name:'Rugged Armor Case',           category:'phone-cases', price:1800, oldPrice:null, rating:5, reviews:79, popular:91, badge:'New',  image:'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=800&q=80', description:'Military-grade rugged armor case with reinforced corners, raised lip protection, and textured grip. 15-foot drop tested.' },
    { id:'22', name:'Glitter Sparkle Case',        category:'phone-cases', price:1500, oldPrice:1900, rating:4, reviews:67, popular:78, badge:'Sale', image:'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?auto=format&fit=crop&w=800&q=80', description:'Sparkling glitter case with floating sequins inside. Slim fit with shock-absorbing TPU bumper. Perfect gift for any occasion.' },

    /* ── CHARGERS ── */
    { id:'23', name:'USB-C 30W Fast Charger',      category:'chargers', price:2200, oldPrice:null, rating:5, reviews:184, popular:98, badge:'New',  image:'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=800&q=80', description:'Compact 30W USB-C PD wall charger with GaN technology. Charges iPhone, Android, and even small laptops at full speed.' },
    { id:'24', name:'Wireless Charging Pad',       category:'chargers', price:1800, oldPrice:2400, rating:4, reviews:96, popular:87, badge:'Sale', image:'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=800&q=80', description:'10W Qi-certified wireless charging pad with non-slip surface and LED indicator. Works with all Qi-enabled phones and earbuds.' },
    { id:'25', name:'Car Charger Dual USB',        category:'chargers', price:1200, oldPrice:null, rating:4, reviews:124, popular:83, badge:'',     image:'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=800&q=80', description:'Dual-port car charger with 36W total output. One USB-C PD port and one USB-A QC 3.0 port. Charge two devices at full speed.' },
    { id:'26', name:'65W GaN Desktop Charger',     category:'chargers', price:4500, oldPrice:null, rating:5, reviews:62, popular:89, badge:'New',  image:'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=800&q=80', description:'4-port 65W GaN desktop charger with 2 USB-C and 2 USB-A ports. Charge your laptop, phone, tablet, and earbuds simultaneously.' },
    { id:'27', name:'Magnetic Wireless Stand',     category:'chargers', price:3200, oldPrice:3800, rating:5, reviews:71, popular:84, badge:'Sale', image:'https://images.unsplash.com/photo-1633269540827-728aabbb7646?auto=format&fit=crop&w=800&q=80', description:'Magnetic wireless charging stand for MagSafe iPhones. Adjustable viewing angle, 15W fast charging, and aluminum build.' },

    /* ── SCREEN PROTECTORS ── */
    { id:'28', name:'Tempered Glass 9H',           category:'phone-cases', price:850,  oldPrice:null, rating:5, reviews:215, popular:97, badge:'New',  image:'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?auto=format&fit=crop&w=800&q=80', description:'Premium 9H tempered glass screen protector with oleophobic coating. Scratch-resistant, easy bubble-free installation kit included.' },
    { id:'29', name:'Privacy Glass Protector',     category:'phone-cases', price:1200, oldPrice:1500, rating:4, reviews:88, popular:86, badge:'Sale', image:'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80', description:'Anti-spy privacy screen protector keeps your screen invisible from side angles. Perfect for public transport and offices.' },
    { id:'30', name:'Matte Anti-Glare Protector',  category:'phone-cases', price:950,  oldPrice:null, rating:4, reviews:67, popular:79, badge:'',     image:'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?auto=format&fit=crop&w=800&q=80', description:'Matte anti-glare screen protector reduces fingerprints and reflections. Smooth matte finish feels like writing on paper.' },
    { id:'31', name:'UV Full-Coverage Glass',      category:'phone-cases', price:1800, oldPrice:null, rating:5, reviews:54, popular:82, badge:'New',  image:'https://images.unsplash.com/photo-1592890288564-76628a30a657?auto=format&fit=crop&w=800&q=80', description:'Full-coverage UV-cured tempered glass with perfect edge-to-edge fit. Installer tray included for flawless application.' },

    /* ── CABLES ── */
    { id:'32', name:'USB-C Braided Cable 1m',      category:'cables', price:650,  oldPrice:null, rating:5, reviews:248, popular:96, badge:'New',  image:'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=800&q=80', description:'Durable nylon-braided USB-C to USB-C cable, 1 meter. Supports 60W charging and high-speed data transfer. Tangle-free design.' },
    { id:'33', name:'Lightning Cable Apple',       category:'cables', price:1200, oldPrice:1500, rating:5, reviews:187, popular:94, badge:'Sale', image:'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=800&q=80', description:'MFi-certified Lightning cable for iPhone, iPad, and AirPods. Braided nylon exterior, 1.2m length, supports fast charging.' },
    { id:'34', name:'3-in-1 Multi Cable',          category:'cables', price:950,  oldPrice:null, rating:4, reviews:142, popular:88, badge:'',     image:'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=800&q=80', description:'3-in-1 charging cable with USB-C, Lightning, and micro-USB connectors. Perfect travel companion for multi-device households.' },
    { id:'35', name:'HDMI to USB-C Cable 2m',      category:'cables', price:1800, oldPrice:null, rating:5, reviews:74, popular:81, badge:'New',  image:'https://images.unsplash.com/photo-1592890288564-76628a30a657?auto=format&fit=crop&w=800&q=80', description:'4K@60Hz HDMI to USB-C cable for connecting your phone, tablet, or laptop to any HDMI display. 2 meters, plug-and-play.' },

    /* ── SPEAKERS ── */
    { id:'36', name:'Portable Bluetooth Speaker',  category:'speakers', price:4500, oldPrice:null, rating:5, reviews:128, popular:95, badge:'New',  image:'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80', description:'Compact Bluetooth 5.3 speaker with 360° sound, 20W output, IPX7 waterproof, and 24-hour battery. Perfect for any adventure.' },
    { id:'37', name:'Mini Speaker Waterproof',     category:'speakers', price:2200, oldPrice:2800, rating:4, reviews:96, popular:84, badge:'Sale', image:'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=800&q=80', description:'Tiny waterproof Bluetooth speaker with surprising sound. Floats on water, 10-hour battery, and carabiner clip included.' },
    { id:'38', name:'Smart Speaker with Alexa',    category:'speakers', price:7800, oldPrice:null, rating:5, reviews:84, popular:90, badge:'New',  image:'https://images.unsplash.com/photo-1543512214-318c7553f230?auto=format&fit=crop&w=800&q=80', description:'Smart speaker with built-in voice assistant, premium 360° audio, and smart home control. Stream music, check weather, and more.' },

    /* ── HEADPHONES (over-ear, on-ear, gaming) ── */
    { id:'39', name:'Studio Over-Ear Headphones',  category:'headphones-earbuds', price:14500, oldPrice:null, rating:5, reviews:142, popular:96, badge:'New',  image:'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80', description:'Studio-grade over-ear headphones with 40mm drivers, deep bass, and plush ear cushions. 30-hour battery, foldable design for travel.' },
    { id:'40', name:'Gaming Headset RGB',          category:'headphones-earbuds', price:8500, oldPrice:10500, rating:5, reviews:118, popular:93, badge:'Sale', image:'https://images.unsplash.com/photo-1599669454699-248893623440?auto=format&fit=crop&w=800&q=80', description:'Surround-sound gaming headset with noise-cancelling boom mic, RGB lighting, and memory-foam ear cups. Compatible with PC, PS5, and Xbox.' },
    { id:'41', name:'Wireless On-Ear Headphones',  category:'headphones-earbuds', price:5200, oldPrice:null, rating:4, reviews:87, popular:85, badge:'New',  image:'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=800&q=80', description:'Lightweight on-ear wireless headphones with 20-hour battery, deep bass, and quick charge. Perfect for commuting and daily use.' },
    { id:'42', name:'Bone Conduction Headphones',  category:'headphones-earbuds', price:7800, oldPrice:null, rating:5, reviews:64, popular:88, badge:'New',  image:'https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?auto=format&fit=crop&w=800&q=80', description:'Open-ear bone conduction headphones for safe outdoor listening. Sweatproof, 8-hour battery, and comfortable titanium frame.' },

    /* ── COMPUTER ACCESSORIES ── */
    { id:'43', name:'Mechanical Keyboard RGB',     category:'computer-accessories', price:9500, oldPrice:null, rating:5, reviews:204, popular:97, badge:'New',  image:'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80', description:'Hot-swappable mechanical keyboard with RGB backlight, blue switches, and aluminum frame. Perfect for typing and gaming.' },
    { id:'44', name:'Wireless Mouse Pro',          category:'computer-accessories', price:3800, oldPrice:4500, rating:5, reviews:176, popular:94, badge:'Sale', image:'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=800&q=80', description:'Ergonomic wireless mouse with 2.4GHz + Bluetooth, 6 programmable buttons, and 12-month battery. Silent clicks for office use.' },
    { id:'45', name:'USB-C Hub 7-in-1',            category:'computer-accessories', price:4500, oldPrice:null, rating:5, reviews:132, popular:91, badge:'New',  image:'https://images.unsplash.com/photo-1625948515291-69613efd103f?auto=format&fit=crop&w=800&q=80', description:'7-in-1 USB-C hub with 4K HDMI, 3 USB-A 3.0 ports, SD/microSD readers, and 100W PD charging. Slim aluminum design.' },
    { id:'46', name:'Laptop Cooling Pad',          category:'computer-accessories', price:2800, oldPrice:3500, rating:4, reviews:89, popular:83, badge:'Sale', image:'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80', description:'Ergonomic laptop cooling pad with 5 quiet fans, RGB lighting, and 7 height adjustments. Fits laptops up to 17 inches.' },
    { id:'47', name:'Webcam 1080p HD',             category:'computer-accessories', price:3500, oldPrice:null, rating:5, reviews:156, popular:89, badge:'New',  image:'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80', description:'Full HD 1080p webcam with auto-focus, low-light correction, and dual stereo microphones. Perfect for Zoom, streaming, and calls.' },

    /* ── VR & GAMING ── */
    { id:'48', name:'VR Headset Standalone',       category:'vr-gaming', price:45000, oldPrice:52000, rating:5, reviews:78, popular:95, badge:'Sale', image:'https://images.unsplash.com/photo-1622979135225-d2ba269cf1ac?auto=format&fit=crop&w=800&q=80', description:'Standalone VR headset with 4K per-eye display, inside-out tracking, and 2-hour battery. No PC required. Includes 2 controllers.' },
    { id:'49', name:'Gaming Controller Pro',       category:'vr-gaming', price:6500, oldPrice:null, rating:5, reviews:194, popular:96, badge:'New',  image:'https://images.unsplash.com/photo-1592840496694-26d035b52b48?auto=format&fit=crop&w=800&q=80', description:'Premium wireless gaming controller with hall-effect sticks, mappable back paddles, and 40-hour battery. Works with PC, Switch, and mobile.' },
    { id:'50', name:'Gaming Mouse Pad XL',         category:'vr-gaming', price:1800, oldPrice:2200, rating:5, reviews:142, popular:88, badge:'Sale', image:'https://images.unsplash.com/photo-1592840496694-26d035b52b48?auto=format&fit=crop&w=800&q=80', description:'XL gaming mouse pad with RGB edge lighting, anti-slip base, and waterproof surface. 80x30cm — fits keyboard and mouse.' },
    { id:'51', name:'Streaming Ring Light',        category:'vr-gaming', price:3200, oldPrice:null, rating:4, reviews:67, popular:82, badge:'New',  image:'https://images.unsplash.com/photo-1543512214-318c7553f230?auto=format&fit=crop&w=800&q=80', description:'10-inch LED ring light with 3 color temperatures, 10 brightness levels, and phone mount. Perfect for streaming, makeup, and video calls.' },

    /* ── MORE CABLES & ADAPTERS ── */
    { id:'52', name:'USB-C to HDMI Adapter',       category:'cables', price:2200, oldPrice:null, rating:5, reviews:108, popular:90, badge:'New',  image:'https://images.unsplash.com/photo-1625948515291-69613efd103f?auto=format&fit=crop&w=800&q=80', description:'Compact USB-C to HDMI adapter supporting 4K@60Hz. Plug-and-play, no drivers needed. Aluminum body for better heat dissipation.' },
    { id:'53', name:'USB-A to USB-C Adapter 2pk',  category:'cables', price:950, oldPrice:1200, rating:4, reviews:84, popular:79, badge:'Sale', image:'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=800&q=80', description:'Pack of 2 USB-A to USB-C adapters. Small, durable, OTG compatible. Connect USB-C devices to older USB-A ports effortlessly.' }
  ];


  /* ── Default settings ── */
  const DEFAULT_SETTINGS = {
    storeName:           'PulseTech',
    currency:            'PKR',
    freeShippingThreshold: 5000,
    shippingCost:        250,
    adminPin:            '1234',   /* legacy — kept for backward compat */
    adminUsername:       'admin',
    adminPassword:       'admin123',
    /* Moving headline bar (marquee) — customizable from admin */
    headlineEnabled:     true,
    headlineText:        '🔥 FLASH SALE: Up to 40% OFF Smart Watches & Earbuds  •  FREE Delivery on orders over PKR 5,000  •  New Arrivals Every Week  •  Genuine Products Only  •  ',
    headlineSpeed:       30,        /* animation duration in seconds */
    headlineBg:          '#2563EB', /* blue background */
    headlineColor:       '#ffffff'  /* white text */
  };

  /* ── Default tax config ── */
  const DEFAULT_TAX = {
    enabled:   false,
    rate:      5,         /* percentage */
    inclusive: false,     /* if true, tax is already in the listed price */
    label:     'Sales Tax'
  };

  /* ── Helpers ── */
  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw == null) return fallback;
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); }
    catch (e) { console.warn('store.write failed:', key, e); }
    return value;
  }
  function uid(prefix) {
    return (prefix || 'id') + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }
  function nowISO() { return new Date().toISOString(); }

  /* ── Image helpers ── */
  /* Convert a File to a base64 data URL, resizing if too large.
     Returns a Promise<string>. */
  /* ── Security: Input sanitization & validation ── */
  /* Sanitize HTML to prevent XSS — strips all tags and dangerous chars */
  function sanitizeInput(str) {
    if (str == null) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;')
      .replace(/\//g, '&#x2F;')
      .substring(0, 2000); /* max length */
  }

  /* Sanitize for use in HTML attributes */
  function sanitizeAttribute(str) {
    if (str == null) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .substring(0, 500);
  }

  /* Validate email format */
  function isValidEmail(email) {
    if (!email || typeof email !== 'string') return false;
    const re = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
    return re.test(email) && email.length <= 254;
  }

  /* Validate phone number (Pakistani format: +92XXXXXXXXXXX) */
  function isValidPhone(phone) {
    if (!phone || typeof phone !== 'string') return false;
    const cleaned = phone.replace(/[\s\-\(\)]/g, '');
    const re = /^(\+92|0)?3[0-9]{9}$/;
    return re.test(cleaned) && cleaned.length <= 15;
  }

  /* Validate price (positive number, max 10 million) */
  function isValidPrice(price) {
    const n = Number(price);
    return !isNaN(n) && n >= 0 && n <= 10000000;
  }

  /* Validate URL (only allow http/https and relative paths) */
  function isValidURL(url) {
    if (!url || typeof url !== 'string') return false;
    if (url.length > 2048) return false;
    try {
      const parsed = new URL(url, window.location.origin);
      return ['http:', 'https:'].includes(parsed.protocol) || url.startsWith('Assets/') || url.startsWith('/');
    } catch {
      return false;
    }
  }

  /* Rate limiter — prevents brute force attacks */
  const rateLimitStore = {};
  function checkRateLimit(key, maxAttempts, windowMs) {
    const now = Date.now();
    if (!rateLimitStore[key]) rateLimitStore[key] = [];
    /* Remove expired entries */
    rateLimitStore[key] = rateLimitStore[key].filter((t) => now - t < windowMs);
    if (rateLimitStore[key].length >= maxAttempts) {
      const oldest = rateLimitStore[key][0];
      const waitMs = windowMs - (now - oldest);
      return { allowed: false, waitMs: Math.max(waitMs, 0) };
    }
    rateLimitStore[key].push(now);
    return { allowed: true, waitMs: 0 };
  }

  function fileToResizedDataURL(file, maxSize, maxDim) {
    return new Promise((resolve, reject) => {
      if (!file) { reject(new Error('No file')); return; }
      if (!file.type.startsWith('image/')) { reject(new Error('Not an image')); return; }

      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Read failed'));
      reader.onload = () => {
        /* If file is small enough, return as-is */
        if (file.size <= (maxSize || 200 * 1024)) {
          resolve(reader.result);
          return;
        }
        /* Otherwise resize via canvas */
        const img = new Image();
        img.onerror = () => reject(new Error('Image load failed'));
        img.onload = () => {
          const max = maxDim || 800;
          let { width, height } = img;
          if (width > max || height > max) {
            if (width > height) {
              height = Math.round(height * max / width);
              width  = max;
            } else {
              width  = Math.round(width * max / height);
              height = max;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width  = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          /* Try JPEG at 0.8 quality for smaller size; fall back to PNG */
          let out = canvas.toDataURL('image/jpeg', 0.82);
          resolve(out);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  /* ── Public API ── */
  const Store = {
    KEYS,
    uid,
    nowISO,
    fileToResizedDataURL,
    sanitizeInput,
    sanitizeAttribute,
    isValidEmail,
    isValidPhone,
    isValidPrice,
    isValidURL,
    checkRateLimit,

    /* Products */
    getProducts() {
      const stored = read(KEYS.products, null);
      if (stored && Array.isArray(stored) && stored.length > 0) {
        /* MIGRATION: detect old fashion products and replace with tech products.
           If any stored product uses a clothing category, the data is stale. */
        const clothingCats = ['desi-dress','floral-frock','tops','jackets','long-coat','bags','heels','sneakers'];
        const hasClothing = stored.some((p) => clothingCats.includes(p.category));
        if (hasClothing) {
          /* Old fashion data detected — replace with tech defaults */
          write(KEYS.products, DEFAULT_PRODUCTS);
          /* Also reset categories if they're old fashion categories */
          const storedCats = read(KEYS.categories, null);
          if (storedCats && Array.isArray(storedCats)) {
            const oldCatIds = ['desi-dress','floral-frock','tops','jackets','long-coat','bags','heels','sneakers'];
            const hasOldCats = storedCats.some((c) => oldCatIds.includes(c.id));
            if (hasOldCats) {
              write(KEYS.categories, DEFAULT_CATEGORIES);
            }
          }
          return DEFAULT_PRODUCTS.slice();
        }
        return stored;
      }
      /* First run — seed */
      write(KEYS.products, DEFAULT_PRODUCTS);
      return DEFAULT_PRODUCTS.slice();
    },
    saveProducts(list) { return write(KEYS.products, list); },
    getProductById(id) { return this.getProducts().find((p) => String(p.id) === String(id)); },
    upsertProduct(product) {
      const list = this.getProducts();
      const idx  = list.findIndex((p) => String(p.id) === String(product.id));
      const stamp = nowISO();
      if (idx >= 0) { product.updatedAt = stamp; list[idx] = { ...list[idx], ...product }; }
      else          { product.id = product.id || uid('p'); product.createdAt = stamp; product.updatedAt = stamp; list.push(product); }
      this.saveProducts(list);
      return product;
    },
    deleteProduct(id) {
      const list = this.getProducts().filter((p) => String(p.id) !== String(id));
      this.saveProducts(list);
    },

    /* Categories */
    getCategories() {
      const stored = read(KEYS.categories, null);
      if (stored && Array.isArray(stored) && stored.length > 0) {
        /* MIGRATION: detect old fashion categories and replace with tech categories */
        const oldCatIds = ['desi-dress','floral-frock','tops','jackets','long-coat','bags','heels','sneakers'];
        const hasOldCats = stored.some((c) => oldCatIds.includes(c.id));
        if (hasOldCats) {
          write(KEYS.categories, DEFAULT_CATEGORIES);
          return DEFAULT_CATEGORIES.slice();
        }
        return stored;
      }
      write(KEYS.categories, DEFAULT_CATEGORIES);
      return DEFAULT_CATEGORIES.slice();
    },
    saveCategories(list) { return write(KEYS.categories, list); },
    upsertCategory(cat) {
      const list = this.getCategories();
      const idx  = list.findIndex((c) => c.id === cat.id);
      if (idx >= 0) list[idx] = { ...list[idx], ...cat };
      else         { cat.id = cat.id || uid('c'); cat.createdAt = nowISO(); list.push(cat); }
      this.saveCategories(list);
      return cat;
    },
    deleteCategory(id) {
      /* Preserve the special 'all' category */
      if (id === 'all') return false;
      const list = this.getCategories().filter((c) => c.id !== id);
      this.saveCategories(list);
      return true;
    },
    categoryLabel(id) {
      const c = this.getCategories().find((c) => c.id === id);
      return c ? c.label : id;
    },

    /* Discounts */
    getDiscounts() {
      const stored = read(KEYS.discounts, null);
      if (stored && Array.isArray(stored)) return stored;
      write(KEYS.discounts, []);
      return [];
    },
    saveDiscounts(list) { return write(KEYS.discounts, list); },
    upsertDiscount(d) {
      const list = this.getDiscounts();
      const idx  = list.findIndex((x) => x.id === d.id);
      if (idx >= 0) list[idx] = { ...list[idx], ...d };
      else         { d.id = d.id || uid('d'); d.createdAt = nowISO(); d.usesCount = 0; list.push(d); }
      this.saveDiscounts(list);
      return d;
    },
    deleteDiscount(id) {
      const list = this.getDiscounts().filter((d) => d.id !== id);
      this.saveDiscounts(list);
    },
    validateDiscountCode(code, cartSubtotal) {
      if (!code) return { ok: false, message: 'Enter a code.' };
      const list = this.getDiscounts();
      const d = list.find((x) => x.code.toUpperCase() === code.toUpperCase());
      if (!d)                       return { ok: false, message: 'Invalid code.' };
      if (!d.active)                return { ok: false, message: 'This code is inactive.' };
      const now = Date.now();
      if (d.startDate && new Date(d.startDate).getTime() > now) return { ok: false, message: 'This code is not yet active.' };
      if (d.endDate   && new Date(d.endDate).getTime()   < now) return { ok: false, message: 'This code has expired.' };
      if (d.maxUses && d.usesCount >= d.maxUses)         return { ok: false, message: 'This code has reached its usage limit.' };
      if (d.minOrder && cartSubtotal < d.minOrder)       return { ok: false, message: `Minimum order is PKR ${Number(d.minOrder).toLocaleString('en-PK')}.` };
      let amount = 0;
      if (d.type === 'percent') amount = Math.round(cartSubtotal * Number(d.value) / 100);
      else                      amount = Number(d.value);
      return { ok: true, discount: d, amount };
    },
    incrementDiscountUse(id) {
      const list = this.getDiscounts();
      const idx  = list.findIndex((d) => d.id === id);
      if (idx >= 0) { list[idx].usesCount = (list[idx].usesCount || 0) + 1; this.saveDiscounts(list); }
    },

    /* Tax */
    getTax() {
      const stored = read(KEYS.tax, null);
      if (stored && typeof stored === 'object') return { ...DEFAULT_TAX, ...stored };
      write(KEYS.tax, DEFAULT_TAX);
      return DEFAULT_TAX;
    },
    saveTax(t) { return write(KEYS.tax, { ...DEFAULT_TAX, ...t }); },

    /* Deals */
    getDeals() {
      const stored = read(KEYS.deals, null);
      if (stored && Array.isArray(stored)) return stored;
      write(KEYS.deals, []);
      return [];
    },
    saveDeals(list) { return write(KEYS.deals, list); },
    upsertDeal(deal) {
      const list = this.getDeals();
      const idx  = list.findIndex((x) => x.id === deal.id);
      if (idx >= 0) list[idx] = { ...list[idx], ...deal };
      else         { deal.id = deal.id || uid('deal'); deal.createdAt = nowISO(); list.push(deal); }
      this.saveDeals(list);
      return deal;
    },
    deleteDeal(id) {
      const list = this.getDeals().filter((d) => d.id !== id);
      this.saveDeals(list);
    },
    getActiveDeals() {
      const now = Date.now();
      return this.getDeals().filter((d) => {
        if (!d.active) return false;
        if (d.startDate && new Date(d.startDate).getTime() > now) return false;
        if (d.endDate   && new Date(d.endDate).getTime()   < now) return false;
        return true;
      });
    },

    /* Settings */
    getSettings() {
      const stored = read(KEYS.settings, null);
      if (stored && typeof stored === 'object') return { ...DEFAULT_SETTINGS, ...stored };
      write(KEYS.settings, DEFAULT_SETTINGS);
      return DEFAULT_SETTINGS;
    },
    saveSettings(s) { return write(KEYS.settings, { ...DEFAULT_SETTINGS, ...s }); },

    /* Orders (used by checkout + track-order + admin dashboard) */
    getOrders() {
      try { return JSON.parse(localStorage.getItem(KEYS.orders) || '[]'); }
      catch { return []; }
    },
    saveOrders(list) { return write(KEYS.orders, list); },
    updateOrderStatus(id, status, label) {
      const list = this.getOrders();
      const idx  = list.findIndex((o) => o.id === id);
      if (idx < 0) return null;
      list[idx].status = status;
      (list[idx].statusHistory ||= []).push({ status, label: label || status, time: nowISO(), done: true });
      this.saveOrders(list);
      return list[idx];
    },
    deleteOrder(id) {
      const list = this.getOrders().filter((o) => o.id !== id);
      this.saveOrders(list);
    },

    /* ── Seen orders (for badge "new" count) ── */
    getSeenOrderIds() {
      try { return new Set(JSON.parse(localStorage.getItem(KEYS.seenOrders) || '[]')); }
      catch { return new Set(); }
    },
    markOrderSeen(id) {
      const set = this.getSeenOrderIds();
      set.add(String(id));
      write(KEYS.seenOrders, Array.from(set));
    },
    markAllOrdersSeen() {
      const ids = this.getOrders().map((o) => String(o.id));
      write(KEYS.seenOrders, ids);
    },
    getUnseenOrderCount() {
      const seen = this.getSeenOrderIds();
      return this.getOrders().filter((o) => !seen.has(String(o.id))).length;
    },

    /* ── Notifications (persisted log) ── */
    getNotifications() {
      try { return JSON.parse(localStorage.getItem(KEYS.notifications) || '[]'); }
      catch { return []; }
    },
    saveNotifications(list) { return write(KEYS.notifications, list); },
    addNotification(notif) {
      const list = this.getNotifications();
      const entry = {
        id:         notif.id || uid('notif'),
        type:       notif.type || 'info',         /* order|product|system|info */
        title:      notif.title || '',
        message:    notif.message || '',
        time:       notif.time || nowISO(),
        read:       false,
        meta:       notif.meta || {}
      };
      list.unshift(entry);
      /* Keep only latest 50 */
      if (list.length > 50) list.length = 50;
      this.saveNotifications(list);
      return entry;
    },
    markNotificationRead(id) {
      const list = this.getNotifications();
      const idx  = list.findIndex((n) => n.id === id);
      if (idx >= 0) { list[idx].read = true; this.saveNotifications(list); }
    },
    markAllNotificationsRead() {
      const list = this.getNotifications().map((n) => ({ ...n, read: true }));
      this.saveNotifications(list);
    },
    clearNotifications() { this.saveNotifications([]); },
    getUnreadNotificationCount() {
      return this.getNotifications().filter((n) => !n.read).length;
    },

    /* Cart / Wishlist passthroughs (kept in localStorage by storefront) */
    getCart()     { try { return JSON.parse(localStorage.getItem(KEYS.cart)     || '[]'); } catch { return []; } },
    getWishlist() { try { return JSON.parse(localStorage.getItem(KEYS.wishlist) || '[]'); } catch { return []; } },

    /* Reset everything to defaults (used by admin → Settings → Reset) */
    resetAll() {
      [KEYS.products, KEYS.categories, KEYS.discounts, KEYS.tax, KEYS.deals, KEYS.settings, KEYS.notifications, KEYS.seenOrders].forEach((k) => localStorage.removeItem(k));
      return true;
    }
  };

  /* Expose */
  global.LuxeStore = Store;

  /* Backward-compat: storefront reads `window.LUXE_PRODUCTS` / `LUXE_CATEGORIES`.
     We populate these lazily on script load. They are snapshots — admin edits
     will be visible after a page reload. */
  global.LUXE_CATEGORIES = Store.getCategories();
  global.LUXE_PRODUCTS   = Store.getProducts();

})(window);
