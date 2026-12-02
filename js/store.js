/**
 * Aurelia Atelier — Shared Storefront & Admin Data Store
 * Persists inventory, enquiries (WhatsApp, Instagram, Website), and store settings in localStorage.
 */

const STORE_KEY = 'aurelia_atelier_store_v1';
const ADMIN_SESSION_KEY = 'aurelia_atelier_admin_session';
const USER_SESSION_KEY = 'aurelia_atelier_user_session';

const RUNTIME_ENV = (typeof window !== 'undefined' && window.__AURELIA_ENV__) ? window.__AURELIA_ENV__ : {};
function envOr(key, fallback) {
  return (RUNTIME_ENV[key] && String(RUNTIME_ENV[key]).trim() !== '') ? String(RUNTIME_ENV[key]).trim() : fallback;
}

const DEFAULT_STORE = {
  settings: {
    brandName: envOr('brandName', 'Aurelia Atelier'),
    tagline: envOr('tagline', 'Timeless Silhouettes & Artisanal Ladies’ Wear'),
    logoUrl: '',
    whatsappConnected: true,
    whatsappNumber: envOr('whatsappNumber', '919876543210'),
    whatsappGreeting: 'Hello Aurelia Atelier! I would like to enquire about:',
    instagramConnected: true,
    instagramHandle: envOr('instagramHandle', 'aurelia.atelier'),
    instagramTemplate: 'Hi @aurelia.atelier! I would love to enquire about:',
    email: envOr('email', 'concierge@aureliaatelier.com'),
    address: envOr('address', '14, Heritage Courtyard, Bandra West, Mumbai'),
    currency: envOr('currency', '₹'),
    adminUsername: envOr('adminUsername', 'admin'),
    adminPassword: envOr('adminPassword', 'admin123')
  },
  products: [
    {
      id: 'prod-1',
      sku: 'AUR-SR-001',
      name: 'Gulab Banarasi Silk Saree',
      category: 'Sarees & Ethnic',
      price: 14800,
      comparePrice: 17500,
      stock: 8,
      sizes: ['Free Size'],
      fabric: 'Pure Katan Banarasi Silk',
      color: 'Dusty Rose & Antique Gold',
      badge: 'Bestseller',
      featured: true,
      image: 'images/silk-saree.jpg',
      images: ['images/silk-saree.jpg', 'images/silk-saree-back.jpg', 'images/silk-saree-detail.jpg'],
      videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
      description: 'Handwoven in Varanasi using pure Katan silk and real zari motifs. Comes with an unstitched brocade blouse piece and delicate tassel finishing.'
    },
    {
      id: 'prod-2',
      sku: 'AUR-GW-002',
      name: 'Champagne Draped Silk Gown',
      category: 'Dresses & Gowns',
      price: 12400,
      comparePrice: 14900,
      stock: 4,
      sizes: ['XS', 'S', 'M', 'L'],
      fabric: '100% Mulberry Satin Silk',
      color: 'Warm Champagne',
      badge: 'New Arrival',
      featured: true,
      image: 'images/hero-atelier.jpg',
      images: ['images/hero-atelier.jpg'],
      videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
      description: 'Fluid bias-cut evening gown with architectural shoulder draping and a subtle floor-sweeping train. Designed for cocktail evenings and receptions.'
    },
    {
      id: 'prod-3',
      sku: 'AUR-CO-003',
      name: 'Sage Tailored Linen Co-ord Set',
      category: 'Co-ord Sets',
      price: 6850,
      comparePrice: 7900,
      stock: 14,
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      fabric: '100% European Flax Linen',
      color: 'Muted Sage',
      badge: 'Summer Edit',
      featured: true,
      image: 'images/hero-atelier.jpg',
      images: ['images/hero-atelier.jpg'],
      videoUrl: '',
      description: 'Breathable, relaxed-fit single-breasted blazer paired with high-waisted wide-leg trousers. Effortless polish from brunch to gallery evenings.'
    },
    {
      id: 'prod-4',
      sku: 'AUR-AN-004',
      name: 'Zardozi Emerald Anarkali Ensemble',
      category: 'Bridal & Festive',
      price: 22500,
      comparePrice: 26000,
      stock: 3,
      sizes: ['S', 'M', 'L', 'XL'],
      fabric: 'Chanderi Silk & Organza Dupatta',
      color: 'Deep Emerald & Gold',
      badge: 'Limited Edition',
      featured: true,
      image: 'images/anarkali-gown.jpg',
      images: ['images/anarkali-gown.jpg'],
      videoUrl: '',
      description: 'Hand-embroidered zardozi neckline and kalidar flare paired with a scalloped sheer organza dupatta. Custom tailoring available via enquiry.'
    },
    {
      id: 'prod-5',
      sku: 'AUR-KT-005',
      name: 'Ivory Chikankari Kurti & Palazzo',
      category: 'Kurtis & Tunics',
      price: 4950,
      comparePrice: 5800,
      stock: 0,
      sizes: ['S', 'M', 'L', 'XL'],
      fabric: 'Handloom Mulmul Cotton',
      color: 'Warm Ivory',
      badge: 'Restocking Soon',
      featured: false,
      image: 'images/silk-saree.jpg',
      images: ['images/silk-saree.jpg'],
      videoUrl: '',
      description: 'Intricate Lucknowi shadow-work chikankari on featherlight mulmul cotton with flared palazzo pants. Ideal for daytime festivities.'
    },
    {
      id: 'prod-6',
      sku: 'AUR-DR-006',
      name: 'Moonlight Organza Midi Dress',
      category: 'Dresses & Gowns',
      price: 8200,
      comparePrice: 9500,
      stock: 11,
      sizes: ['XS', 'S', 'M', 'L'],
      fabric: 'Silk Organza with Cotton Slip',
      color: 'Soft Pearl',
      badge: 'Atelier Pick',
      featured: false,
      image: 'images/anarkali-gown.jpg',
      images: ['images/anarkali-gown.jpg'],
      videoUrl: '',
      description: 'Romantic puff sleeves, sweetheart bodice, and layered silk organza skirt with a breathable pure cotton lining.'
    }
  ],
  enquiries: [
    {
      id: 'enq-101',
      channel: 'WhatsApp',
      customerName: 'Ananya Sharma',
      contact: '+91 98201 44512',
      productId: 'prod-1',
      productName: 'Gulab Banarasi Silk Saree',
      size: 'Free Size',
      message: 'Hi! Is the Gulab Banarasi Saree available for express delivery to Delhi before Friday?',
      status: 'New',
      notes: 'Check courier ETA for Delhi.',
      createdAt: '2026-12-02T10:15:00+05:30'
    },
    {
      id: 'enq-102',
      channel: 'Instagram',
      customerName: '@meera.kapoor',
      contact: '@meera.kapoor',
      productId: 'prod-4',
      productName: 'Zardozi Emerald Anarkali Ensemble',
      size: 'M',
      message: 'Saw this on your reel! Can the blouse sleeve length be customized to full sleeves?',
      status: 'Replied',
      notes: 'Confirmed custom sleeve tailoring (+3 days).',
      createdAt: '2026-12-01T18:40:00+05:30'
    },
    {
      id: 'enq-103',
      channel: 'Website',
      customerName: 'Riya Deshmukh',
      contact: '+91 97654 22109',
      productId: 'prod-3',
      productName: 'Sage Tailored Linen Co-ord Set',
      size: 'S',
      message: 'Looking for 2 sets (S and M) for a destination wedding brunch. Any group styling options?',
      status: 'Converted',
      notes: 'Order confirmed via payment link.',
      createdAt: '2026-11-30T14:20:00+05:30'
    },
    {
      id: 'enq-104',
      channel: 'WhatsApp',
      customerName: 'Kavya Nair',
      contact: '+91 99001 87321',
      productId: 'prod-2',
      productName: 'Champagne Draped Silk Gown',
      size: 'XS',
      message: 'Please share bust and waist measurements for size XS.',
      status: 'New',
      notes: '',
      createdAt: '2026-12-02T11:30:00+05:30'
    }
  ],
  users: [
    {
      id: 'usr-1',
      name: 'Priya Verma',
      email: 'priya@aurelia.com',
      phone: '+91 98201 55443',
      password: '123456',
      createdAt: '2026-11-20T10:00:00+05:30'
    }
  ],
  reviews: [
    {
      id: 'rev-1',
      customerName: 'Aishwarya Rao',
      productId: 'prod-1',
      productName: 'Gulab Banarasi Silk Saree',
      rating: 5,
      comment: 'The dusty rose silk has an understated antique gold sheen that photographed like a dream at my sister’s sangeet. Packaging felt truly couture.',
      createdAt: '2026-11-28T16:20:00+05:30'
    },
    {
      id: 'rev-2',
      customerName: 'Nandini Kapoor',
      productId: 'prod-2',
      productName: 'Champagne Draped Silk Gown',
      rating: 5,
      comment: 'Ordered after a quick WhatsApp sizing check — the bias cut drapes effortlessly without clinging. Received so many compliments!',
      createdAt: '2026-11-25T19:10:00+05:30'
    },
    {
      id: 'rev-3',
      customerName: 'Sana Merchant',
      productId: 'prod-4',
      productName: 'Zardozi Emerald Anarkali Ensemble',
      rating: 5,
      comment: 'Intricate zardozi work and the organza dupatta is featherlight. Their atelier customized the sleeve length in just 3 days.',
      createdAt: '2026-11-18T12:45:00+05:30'
    }
  ]
};

const AureliaStore = {
  _load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) {
        this._save(DEFAULT_STORE);
        return JSON.parse(JSON.stringify(DEFAULT_STORE));
      }
      const parsed = JSON.parse(raw);
      const rawProducts = Array.isArray(parsed.products) ? parsed.products : DEFAULT_STORE.products;
      const migratedProducts = rawProducts.map(p => {
        const def = DEFAULT_STORE.products.find(d => d.id === p.id);
        const hasMixedSeedImages = def && Array.isArray(p.images) && p.id !== 'prod-1' && p.images.length > 1 && p.images.every(img => img.startsWith('images/'));
        const hasPlaceholderGallery = p.id === 'prod-1' && Array.isArray(p.images) && p.images.includes('images/hero-atelier.jpg');
        const images = (!hasPlaceholderGallery && !hasMixedSeedImages && Array.isArray(p.images) && p.images.length)
          ? p.images
          : (def && Array.isArray(def.images) ? def.images : [p.image || 'images/hero-atelier.jpg']);
        const videoUrl = p.videoUrl !== undefined && p.videoUrl !== ''
          ? p.videoUrl
          : (def && def.videoUrl ? def.videoUrl : '');
        return { ...p, image: images[0], images, videoUrl };
      });
      return {
        settings: { ...DEFAULT_STORE.settings, ...(parsed.settings || {}) },
        products: migratedProducts,
        enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : DEFAULT_STORE.enquiries,
        users: Array.isArray(parsed.users) ? parsed.users : DEFAULT_STORE.users,
        reviews: Array.isArray(parsed.reviews) ? parsed.reviews : DEFAULT_STORE.reviews
      };
    } catch (e) {
      return JSON.parse(JSON.stringify(DEFAULT_STORE));
    }
  },

  _save(data) {
    localStorage.setItem(STORE_KEY, JSON.stringify(data));
  },

  getSettings() {
    return this._load().settings;
  },

  updateSettings(newSettings) {
    const data = this._load();
    data.settings = { ...data.settings, ...newSettings };
    this._save(data);
    return data.settings;
  },

  getProducts() {
    return this._load().products;
  },

  getProductById(id) {
    return this.getProducts().find(p => p.id === id) || null;
  },

  addProduct(product) {
    const data = this._load();
    const gallery = Array.isArray(product.images) && product.images.length
      ? product.images.filter(Boolean)
      : [product.image || 'images/hero-atelier.jpg'];
    const newProd = {
      id: 'prod-' + Date.now(),
      sku: product.sku || 'AUR-' + Math.floor(1000 + Math.random() * 9000),
      name: product.name,
      category: product.category || 'Dresses & Gowns',
      price: Number(product.price) || 0,
      comparePrice: Number(product.comparePrice) || 0,
      stock: Math.max(0, Number(product.stock) || 0),
      sizes: Array.isArray(product.sizes) && product.sizes.length ? product.sizes : ['S', 'M', 'L'],
      fabric: product.fabric || 'Artisanal Blend',
      color: product.color || 'Classic Ivory',
      badge: product.badge || '',
      featured: Boolean(product.featured),
      image: gallery[0],
      images: gallery,
      videoUrl: product.videoUrl || '',
      description: product.description || ''
    };
    data.products.unshift(newProd);
    this._save(data);
    return newProd;
  },

  updateProduct(id, updates) {
    const data = this._load();
    const idx = data.products.findIndex(p => p.id === id);
    if (idx === -1) return null;
    const merged = { ...data.products[idx], ...updates };
    if (Array.isArray(merged.images) && merged.images.length) {
      merged.image = merged.images[0];
    } else if (merged.image) {
      merged.images = [merged.image];
    }
    data.products[idx] = merged;
    this._save(data);
    return data.products[idx];
  },

  adjustStock(id, delta) {
    const data = this._load();
    const prod = data.products.find(p => p.id === id);
    if (!prod) return null;
    prod.stock = Math.max(0, Number(prod.stock) + Number(delta));
    this._save(data);
    return prod;
  },

  deleteProduct(id) {
    const data = this._load();
    data.products = data.products.filter(p => p.id !== id);
    this._save(data);
  },

  getEnquiries() {
    return this._load().enquiries.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  addEnquiry(enquiry) {
    const data = this._load();
    const newEnq = {
      id: 'enq-' + Date.now(),
      channel: enquiry.channel || 'Website',
      customerName: enquiry.customerName || 'Guest Shopper',
      contact: enquiry.contact || 'Not provided',
      productId: enquiry.productId || '',
      productName: enquiry.productName || 'General Enquiry',
      size: enquiry.size || '-',
      message: enquiry.message || '',
      status: enquiry.status || 'New',
      notes: enquiry.notes || '',
      createdAt: new Date().toISOString()
    };
    data.enquiries.unshift(newEnq);
    this._save(data);
    return newEnq;
  },

  updateEnquiry(id, updates) {
    const data = this._load();
    const idx = data.enquiries.findIndex(e => e.id === id);
    if (idx === -1) return null;
    data.enquiries[idx] = { ...data.enquiries[idx], ...updates };
    this._save(data);
    return data.enquiries[idx];
  },

  deleteEnquiry(id) {
    const data = this._load();
    data.enquiries = data.enquiries.filter(e => e.id !== id);
    this._save(data);
  },

  resetDemoData() {
    this._save(DEFAULT_STORE);
  },

  formatPrice(amount) {
    const { currency } = this.getSettings();
    return `${currency}${Number(amount || 0).toLocaleString('en-IN')}`;
  },

  getStockStatus(stock) {
    const qty = Number(stock) || 0;
    if (qty <= 0) return { label: 'Out of Stock', code: 'out', className: 'badge-out' };
    if (qty <= 5) return { label: `Low Stock (${qty} left)`, code: 'low', className: 'badge-low' };
    return { label: `In Stock (${qty})`, code: 'in', className: 'badge-in' };
  },

  buildWhatsAppUrl(product, size = '', customMessage = '') {
    const settings = this.getSettings();
    const cleanNum = (settings.whatsappNumber || '').replace(/[^0-9]/g, '');
    let text = settings.whatsappGreeting || `Hello ${settings.brandName}! I would like to enquire about:`;
    if (product) {
      const photos = Array.isArray(product.images) && product.images.length ? product.images : [product.image];
      const primaryImg = photos[0] || '';
      text += `\n• Item: ${product.name} (${product.sku})`;
      text += `\n• Price: ${this.formatPrice(product.price)}`;
      if (size) text += `\n• Preferred Size: ${size}`;
      if (primaryImg && !primaryImg.startsWith('data:')) {
        try {
          const absImgUrl = new URL(primaryImg, window.location.href).href;
          text += `\n• Product Image: ${absImgUrl}`;
        } catch (e) {
          text += `\n• Product Image: ${primaryImg}`;
        }
      } else if (typeof window !== 'undefined' && window.location) {
        text += `\n• Store Link: ${window.location.origin}${window.location.pathname}`;
      }
    }
    if (customMessage) {
      text += `\n• Note: ${customMessage}`;
    }
    return `https://wa.me/${cleanNum}?text=${encodeURIComponent(text)}`;
  },

  buildInstagramUrl() {
    const settings = this.getSettings();
    const handle = (settings.instagramHandle || '').replace(/^@/, '');
    return `https://www.instagram.com/${handle}/`;
  },

  isAdminLoggedIn() {
    return sessionStorage.getItem(ADMIN_SESSION_KEY) === 'true';
  },

  loginAdmin(username, password) {
    const settings = this.getSettings();
    if (username === settings.adminUsername && password === settings.adminPassword) {
      sessionStorage.setItem(ADMIN_SESSION_KEY, 'true');
      return true;
    }
    return false;
  },

  logoutAdmin() {
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
  },

  // Customer Users Authentication
  getUsers() {
    return this._load().users;
  },

  getCurrentUser() {
    try {
      const raw = sessionStorage.getItem(USER_SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  loginCustomer(email, password) {
    const cleanEmail = (email || '').trim().toLowerCase();
    const user = this.getUsers().find(
      u => u.email.toLowerCase() === cleanEmail && u.password === password
    );
    if (!user) return { ok: false, error: 'Invalid email or password.' };
    const safeUser = { id: user.id, name: user.name, email: user.email, phone: user.phone };
    sessionStorage.setItem(USER_SESSION_KEY, JSON.stringify(safeUser));
    return { ok: true, user: safeUser };
  },

  registerCustomer({ name, email, phone, password }) {
    const data = this._load();
    const cleanEmail = (email || '').trim().toLowerCase();
    if (data.users.some(u => u.email.toLowerCase() === cleanEmail)) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const newUser = {
      id: 'usr-' + Date.now(),
      name: (name || '').trim(),
      email: cleanEmail,
      phone: (phone || '').trim(),
      password,
      createdAt: new Date().toISOString()
    };
    data.users.push(newUser);
    this._save(data);
    const safeUser = { id: newUser.id, name: newUser.name, email: newUser.email, phone: newUser.phone };
    sessionStorage.setItem(USER_SESSION_KEY, JSON.stringify(safeUser));
    return { ok: true, user: safeUser };
  },

  logoutCustomer() {
    sessionStorage.removeItem(USER_SESSION_KEY);
  },

  // Customer Reviews
  getReviews() {
    return this._load().reviews.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  addReview({ customerName, productId, productName, rating, comment }) {
    const data = this._load();
    const newRev = {
      id: 'rev-' + Date.now(),
      customerName: (customerName || 'Verified Client').trim(),
      productId: productId || '',
      productName: productName || 'Boutique Experience',
      rating: Math.min(5, Math.max(1, Number(rating) || 5)),
      comment: (comment || '').trim(),
      createdAt: new Date().toISOString()
    };
    data.reviews.unshift(newRev);
    this._save(data);
    return newRev;
  },

  deleteReview(id) {
    const data = this._load();
    data.reviews = data.reviews.filter(r => r.id !== id);
    this._save(data);
  }
};
