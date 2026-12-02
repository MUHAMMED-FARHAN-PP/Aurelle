/**
 * Aurelia Atelier — Customer Storefront Logic
 */

(function () {
  const WISHLIST_KEY = 'aurelia_wishlist_v1';
  let activeCategory = 'All';
  let wishlist = JSON.parse(localStorage.getItem(WISHLIST_KEY) || '[]');
  let selectedReviewRating = 5;

  const els = {
    productGrid: document.getElementById('productGrid'),
    categoryPills: document.getElementById('categoryPills'),
    searchInput: document.getElementById('searchInput'),
    sortSelect: document.getElementById('sortSelect'),
    enqProduct: document.getElementById('enqProduct'),
    enquiryForm: document.getElementById('customerEnquiryForm'),
    productModal: document.getElementById('productModal'),
    productModalContent: document.getElementById('productModalContent'),
    closeProductModal: document.getElementById('closeProductModal'),
    wishlistModal: document.getElementById('wishlistModal'),
    wishlistItemsContainer: document.getElementById('wishlistItemsContainer'),
    wishlistToggleBtn: document.getElementById('wishlistToggleBtn'),
    closeWishlistModal: document.getElementById('closeWishlistModal'),
    wishlistCount: document.getElementById('wishlistCount'),
    toast: document.getElementById('toast')
  };

  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add('show');
    setTimeout(() => els.toast.classList.remove('show'), 2800);
  }

  function applySettings() {
    const s = AureliaStore.getSettings();
    const logoImg = document.getElementById('headerLogoImg');
    if (logoImg) {
      if (s.logoUrl) {
        logoImg.src = s.logoUrl;
        logoImg.style.display = 'block';
      } else {
        logoImg.style.display = 'none';
      }
    }
    document.getElementById('headerBrandName').textContent = s.brandName;
    document.getElementById('headerBrandTag').textContent = s.tagline;
    document.getElementById('footerBrandName').textContent = s.brandName;
    document.getElementById('footerCopyBrand').textContent = s.brandName;
    document.getElementById('footerAddress').textContent = s.address;
    document.getElementById('footerEmail').textContent = s.email;
    document.getElementById('footerInsta').textContent = '@' + s.instagramHandle.replace(/^@/, '');
    document.getElementById('displayWhatsapp').textContent = s.whatsappConnected !== false
      ? '+' + s.whatsappNumber.replace(/[^0-9]/g, '')
      : 'Currently Offline';
    document.getElementById('displayInstagram').textContent = s.instagramConnected !== false
      ? '@' + s.instagramHandle.replace(/^@/, '')
      : 'Currently Offline';
    document.title = `${s.brandName} — Ladies' Wear Boutique`;
  }

  function saveWishlist() {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    els.wishlistCount.textContent = wishlist.length;
  }

  function toggleWishlist(productId) {
    if (wishlist.includes(productId)) {
      wishlist = wishlist.filter(id => id !== productId);
      showToast('Removed from saved pieces');
    } else {
      wishlist.push(productId);
      showToast('Added to your saved pieces');
    }
    saveWishlist();
    renderProducts();
  }

  function triggerWhatsAppEnquiry(product, size = '') {
    AureliaStore.addEnquiry({
      channel: 'WhatsApp',
      customerName: 'WhatsApp Visitor',
      contact: 'Initiated via Storefront',
      productId: product ? product.id : '',
      productName: product ? product.name : 'General Styling Enquiry',
      size: size || (product && product.sizes[0]) || '-',
      message: product
        ? `Clicked WhatsApp Enquiry for ${product.name} (${product.sku})${size ? ` in size ${size}` : ''}.`
        : 'Clicked general WhatsApp Concierge.',
      status: 'New'
    });
    const url = AureliaStore.buildWhatsAppUrl(product, size);
    window.open(url, '_blank', 'noopener');
    showToast('Opening WhatsApp & logging enquiry...');
  }

  function triggerInstagramEnquiry(product) {
    const s = AureliaStore.getSettings();
    const dmText = product
      ? `Hi @${s.instagramHandle.replace(/^@/, '')}! I'd love to enquire about "${product.name}" (${product.sku}) priced at ${AureliaStore.formatPrice(product.price)}.`
      : `Hi @${s.instagramHandle.replace(/^@/, '')}! I'd love styling assistance.`;

    AureliaStore.addEnquiry({
      channel: 'Instagram',
      customerName: 'Instagram Visitor',
      contact: '@' + s.instagramHandle.replace(/^@/, ''),
      productId: product ? product.id : '',
      productName: product ? product.name : 'General Instagram Enquiry',
      size: (product && product.sizes[0]) || '-',
      message: dmText,
      status: 'New'
    });

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(dmText).catch(() => {});
    }
    window.open(AureliaStore.buildInstagramUrl(), '_blank', 'noopener');
    showToast('DM message copied! Opening Instagram...');
  }

  function populateEnquiryProductSelect() {
    const products = AureliaStore.getProducts();
    const optionsHtml = products.map(p => `<option value="${p.id}">${p.name} (${AureliaStore.formatPrice(p.price)})</option>`).join('');
    els.enqProduct.innerHTML = `<option value="">General Styling / Custom Order</option>` + optionsHtml;
    const revProdEl = document.getElementById('revProduct');
    if (revProdEl) {
      revProdEl.innerHTML = `<option value="">Boutique Experience</option>` + optionsHtml;
    }
    document.getElementById('metricStyles').textContent = `${products.length}`;
  }

  function renderUserAuth() {
    const user = AureliaStore.getCurrentUser();
    const area = document.getElementById('userAuthArea');
    if (!area) return;
    if (user) {
      const firstName = user.name.split(' ')[0];
      area.innerHTML = `
        <div class="user-pill-badge">
          <span>Hi, ${firstName}</span>
          <button type="button" id="userLogoutBtn" style="background:none; border:none; color:var(--gold-dark); font-weight:600; cursor:pointer; font-size:0.78rem;">Sign Out</button>
        </div>`;
      document.getElementById('userLogoutBtn').addEventListener('click', () => {
        AureliaStore.logoutCustomer();
        renderUserAuth();
        showToast('Signed out of your patron account.');
      });
      // Auto-fill enquiry & review fields
      const enqName = document.getElementById('enqName');
      const enqContact = document.getElementById('enqContact');
      const revName = document.getElementById('revName');
      if (enqName && !enqName.value) enqName.value = user.name;
      if (enqContact && !enqContact.value) enqContact.value = user.phone || user.email;
      if (revName && !revName.value) revName.value = user.name;
    } else {
      area.innerHTML = `<button class="btn btn-outline btn-sm" id="openUserAuthBtn">Sign In</button>`;
      document.getElementById('openUserAuthBtn').addEventListener('click', () => {
        document.getElementById('userAuthModal').classList.add('open');
      });
    }
  }

  function renderReviews() {
    const reviews = AureliaStore.getReviews();
    const listEl = document.getElementById('reviewsList');
    const avgEl = document.getElementById('avgRatingDisplay');
    if (!listEl) return;

    if (!reviews.length) {
      listEl.innerHTML = `<div class="review-card"><p>No reviews yet. Be the first patron to share your experience!</p></div>`;
      return;
    }

    const avg = (reviews.reduce((s, r) => s + Number(r.rating || 5), 0) / reviews.length).toFixed(1);
    if (avgEl) avgEl.textContent = `★★★★★ ${avg} Average (${reviews.length})`;

    listEl.innerHTML = reviews.map(r => {
      const stars = '★'.repeat(r.rating) + '☆'.repeat(5 - r.rating);
      const dateStr = new Date(r.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
      return `
        <article class="review-card">
          <div class="review-header">
            <div class="star-rating" aria-label="${r.rating} out of 5 stars">${stars}</div>
            <span class="badge badge-in">${r.productName}</span>
          </div>
          <p class="review-quote">“${r.comment}”</p>
          <div class="review-meta">
            <strong>${r.customerName}</strong>
            <span>${dateStr}</span>
          </div>
        </article>`;
    }).join('');
  }

  function getFilteredProducts() {
    const query = (els.searchInput.value || '').trim().toLowerCase();
    const sort = els.sortSelect.value;
    let list = AureliaStore.getProducts().filter(p => {
      const catMatch = activeCategory === 'All' || p.category === activeCategory;
      const textMatch = !query ||
        p.name.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query) ||
        p.fabric.toLowerCase().includes(query) ||
        p.sku.toLowerCase().includes(query);
      return catMatch && textMatch;
    });

    if (sort === 'price-asc') list.sort((a, b) => a.price - b.price);
    else if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);
    else if (sort === 'stock-desc') list.sort((a, b) => b.stock - a.stock);
    else list.sort((a, b) => Number(b.featured) - Number(a.featured));

    return list;
  }

  function renderTrending() {
    const track = document.getElementById('trendingTrack');
    if (!track) return;
    const products = AureliaStore.getProducts();
    if (!products.length) return;
    const featured = products.filter(p => p.featured);
    const source = featured.length >= 3 ? featured : products;
    const itemsHtml = source.map(p => {
      const photos = Array.isArray(p.images) && p.images.length ? p.images : [p.image];
      return `
        <div class="trending-card" data-open="${p.id}">
          <img src="${photos[0]}" alt="${p.name}" />
          <span class="trending-card-tag">${p.badge || p.category}</span>
          <div class="trending-card-overlay">
            <div class="trending-card-title">${p.name}</div>
            <div class="trending-card-price">${AureliaStore.formatPrice(p.price)}</div>
          </div>
        </div>`;
    }).join('');
    // Duplicate track items for seamless infinite auto-scroll
    track.innerHTML = itemsHtml + itemsHtml;

    track.addEventListener('click', e => {
      const card = e.target.closest('[data-open]');
      if (card) openProductModal(card.dataset.open);
    });
  }

  function renderProducts() {
    const list = getFilteredProducts();
    if (!list.length) {
      els.productGrid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 48px 20px; background: var(--bg-white); border-radius: var(--radius-md); border: 1px solid var(--border-soft);">
          <h3 style="font-family: var(--font-serif); font-size: 1.6rem;">No pieces match your filter</h3>
          <p style="color: var(--ink-secondary); margin-top: 6px;">Try clearing your search or selecting another category.</p>
        </div>`;
      return;
    }

    els.productGrid.innerHTML = list.map(p => {
      const stockInfo = AureliaStore.getStockStatus(p.stock);
      const isSaved = wishlist.includes(p.id);
      const photos = Array.isArray(p.images) && p.images.length ? p.images : [p.image];
      const mediaLabel = [
        photos.length > 1 ? `${photos.length} Photos` : '',
        p.videoUrl ? '▶ Video' : ''
      ].filter(Boolean).join(' • ');
      return `
        <article class="product-card">
          <div class="product-img-wrap" data-open="${p.id}">
            <img src="${photos[0]}" alt="${p.name}" loading="lazy" />
            ${p.badge ? `<span class="product-tag">${p.badge}</span>` : ''}
            ${mediaLabel ? `<span class="media-count-pill">${mediaLabel}</span>` : ''}
            <button class="wishlist-btn ${isSaved ? 'saved' : ''}" data-wish="${p.id}" title="Save piece">
              ${isSaved ? '♥' : '♡'}
            </button>
          </div>
          <div class="product-body">
            <div class="product-meta-row">
              <span class="product-cat">${p.category}</span>
              <span class="badge ${stockInfo.className}">${stockInfo.label}</span>
            </div>
            <h3 class="product-title" data-open="${p.id}">${p.name}</h3>
            <p class="product-fabric">${p.fabric} • ${p.color}</p>
            <div class="product-price-row">
              <span class="price-now">${AureliaStore.formatPrice(p.price)}</span>
              ${p.comparePrice > p.price ? `<span class="price-old">${AureliaStore.formatPrice(p.comparePrice)}</span>` : ''}
            </div>
            <div class="product-actions">
              <button class="btn btn-whatsapp btn-sm" data-wa="${p.id}">WhatsApp</button>
              <button class="btn btn-instagram btn-sm" data-ig="${p.id}">Instagram</button>
              <button class="btn btn-outline btn-sm btn-full" data-open="${p.id}">${p.videoUrl ? 'View Photos &amp; Video' : 'View Photos &amp; Details'}</button>
            </div>
          </div>
        </article>`;
    }).join('');
  }

  function renderVideoPlayer(url) {
    if (!url) return '';
    const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
    if (ytMatch) {
      return `<iframe src="https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&mute=1" allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
    }
    return `<video src="${url}" controls autoplay muted loop playsinline></video>`;
  }

  function openProductModal(productId) {
    const p = AureliaStore.getProductById(productId);
    if (!p) return;
    const stockInfo = AureliaStore.getStockStatus(p.stock);
    const photos = Array.isArray(p.images) && p.images.length ? p.images : [p.image];
    const mediaItems = photos.map((src, idx) => ({
      type: 'image',
      src,
      label: ['Front', 'Back', 'Detail', 'Angle'][idx] || `View ${idx + 1}`
    }));
    if (p.videoUrl) {
      mediaItems.push({ type: 'video', src: p.videoUrl, label: 'Video' });
    }
    let selectedSize = p.sizes[0] || 'Free Size';

    const related = AureliaStore.getProducts().filter(item => item.id !== p.id).slice(0, 2);
    const pairPhotos = photos.slice(0, 2);

    els.productModalContent.innerHTML = `
      <div class="detail-img">
        <div class="detail-pair-grid ${pairPhotos.length === 1 ? 'single' : ''}" id="detailStageWrap">
          ${pairPhotos.map((src, i) => `
            <div class="detail-stage-tile" data-zoom-tile>
              <img src="${src}" alt="${p.name} view ${i + 1}" />
              <span class="tile-plus-badge">+</span>
            </div>
          `).join('')}
        </div>
        ${mediaItems.length > 1 ? `
          <div class="detail-thumbs" id="detailThumbs">
            ${mediaItems.map((item, idx) => `
              <div class="detail-thumb-wrap">
                <button type="button" class="detail-thumb ${item.type === 'video' ? 'detail-thumb-video' : ''} ${idx === 0 ? 'active' : ''}" data-media-idx="${idx}" title="${item.label}">
                  ${item.type === 'video'
                    ? `<span style="font-size:1rem;">▶</span><span>Video</span>`
                    : `<img src="${item.src}" alt="${p.name} ${item.label}" />`}
                </button>
                <span class="detail-thumb-label">${item.label}</span>
              </div>
            `).join('')}
          </div>
        ` : ''}
      </div>

      <div class="detail-body">
        <div class="detail-breadcrumb">ALL / ${p.category} / ${p.name}</div>

        <div class="detail-title-price-row">
          <h2>${p.name}</h2>
          <span class="detail-price-text">${AureliaStore.formatPrice(p.price)}</span>
        </div>

        <div class="detail-info-tabs" id="detailInfoTabs">
          <button type="button" class="detail-tab-btn active" data-dtab="desc">Description</button>
          <button type="button" class="detail-tab-btn" data-dtab="mat">Material</button>
          <button type="button" class="detail-tab-btn" data-dtab="pay">Enquiry &amp; Fit</button>
        </div>
        <div class="detail-tab-panel" id="detailTabPanel">
          ${p.description}
        </div>

        <div class="detail-attr-row">
          <div class="detail-attr-group">
            <span class="detail-attr-label">Color</span>
            <span class="color-dot" style="background: #EAE4DA;" title="${p.color}"></span>
            <span style="font-size:0.74rem; color:var(--ink-secondary);">${p.color}</span>
          </div>
          <div class="detail-attr-group">
            <span class="detail-attr-label">Sizes</span>
            <div class="size-pills" id="modalSizePills">
              ${p.sizes.map((sz, i) => `<button type="button" class="size-pill ${i === 0 ? 'active' : ''}" data-size="${sz}">${sz}</button>`).join('')}
            </div>
          </div>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
          <span class="badge ${stockInfo.className}">${stockInfo.label}</span>
          <span style="font-size:0.7rem; color:var(--ink-muted);">SKU: ${p.sku}</span>
        </div>

        <div class="detail-actions-stack">
          <button class="btn btn-whatsapp" id="modalWaBtn">Enquire on WhatsApp (Size: ${selectedSize})</button>
          <div class="detail-actions-row">
            <button class="btn btn-instagram btn-sm" id="modalIgBtn">Instagram DM</button>
            <button class="btn btn-outline btn-sm" id="modalFormBtn">Website Enquiry</button>
          </div>
        </div>

        <div class="detail-accordions" id="detailAccordions">
          <div class="detail-acc-item">
            <button type="button" class="detail-acc-btn">⌄ Care</button>
            <div class="detail-acc-body">Dry clean only. Store wrapped in breathable muslin away from direct sunlight.</div>
          </div>
          <div class="detail-acc-item">
            <button type="button" class="detail-acc-btn">⌄ Shipping &amp; Tailoring</button>
            <div class="detail-acc-body">Ready pieces dispatch within 24–48 hours. Custom blouse &amp; sleeve tailoring takes 3–5 business days.</div>
          </div>
          <div class="detail-acc-item">
            <button type="button" class="detail-acc-btn">⌄ Returns &amp; Exchanges</button>
            <div class="detail-acc-body">Complimentary size exchange within 7 days on standard non-customized silhouettes.</div>
          </div>
        </div>

        ${related.length ? `
          <div class="complete-look-wrap">
            <div class="complete-look-title">Complete the Look With</div>
            <div class="complete-look-grid">
              ${related.map(r => `
                <div class="complete-look-card" data-open-rel="${r.id}">
                  <img src="${(Array.isArray(r.images) && r.images[0]) || r.image}" alt="${r.name}" />
                  <span>${r.name}</span>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;

    els.productModal.classList.add('open');

    const stageWrap = document.getElementById('detailStageWrap');
    const thumbsEl = document.getElementById('detailThumbs');

    if (stageWrap) {
      stageWrap.addEventListener('click', e => {
        const tile = e.target.closest('[data-zoom-tile]');
        if (!tile) return;
        tile.classList.toggle('zoomed');
      });
      stageWrap.addEventListener('mousemove', e => {
        const tile = e.target.closest('[data-zoom-tile]');
        if (!tile || !tile.classList.contains('zoomed')) return;
        const img = tile.querySelector('img');
        if (!img) return;
        const rect = tile.getBoundingClientRect();
        img.style.transformOrigin = `${((e.clientX - rect.left) / rect.width) * 100}% ${((e.clientY - rect.top) / rect.height) * 100}%`;
      });
    }

    if (thumbsEl && stageWrap) {
      thumbsEl.addEventListener('click', e => {
        const thumb = e.target.closest('.detail-thumb');
        if (!thumb) return;
        const idx = Number(thumb.dataset.mediaIdx);
        const item = mediaItems[idx];
        thumbsEl.querySelectorAll('.detail-thumb').forEach((t, i) => t.classList.toggle('active', i === idx));
        if (item.type === 'video') {
          stageWrap.className = 'detail-pair-grid single';
          stageWrap.innerHTML = `<div class="detail-stage-tile" style="cursor:default;">${renderVideoPlayer(item.src)}</div>`;
        } else {
          stageWrap.className = 'detail-pair-grid single';
          stageWrap.innerHTML = `<div class="detail-stage-tile" data-zoom-tile><img src="${item.src}" alt="${p.name} ${item.label}" /><span class="tile-plus-badge">+</span></div>`;
        }
      });
    }

    const tabPanel = document.getElementById('detailTabPanel');
    document.getElementById('detailInfoTabs').addEventListener('click', e => {
      const btn = e.target.closest('.detail-tab-btn');
      if (!btn) return;
      document.querySelectorAll('#detailInfoTabs .detail-tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      if (btn.dataset.dtab === 'desc') tabPanel.textContent = p.description;
      else if (btn.dataset.dtab === 'mat') tabPanel.textContent = `Crafted in ${p.fabric || 'artisanal fabric'} in ${p.color}. Hand-finished in our atelier.`;
      else tabPanel.textContent = 'Enquire directly via WhatsApp or Instagram DM for custom measurements, fabric swatches, and styling advice.';
    });

    document.getElementById('detailAccordions').addEventListener('click', e => {
      const btn = e.target.closest('.detail-acc-btn');
      if (!btn) return;
      btn.closest('.detail-acc-item').classList.toggle('open');
    });

    els.productModalContent.querySelectorAll('[data-open-rel]').forEach(card => {
      card.addEventListener('click', () => openProductModal(card.dataset.openRel));
    });

    const sizeContainer = document.getElementById('modalSizePills');
    const waBtn = document.getElementById('modalWaBtn');
    sizeContainer.addEventListener('click', e => {
      const btn = e.target.closest('.size-pill');
      if (!btn) return;
      sizeContainer.querySelectorAll('.size-pill').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedSize = btn.dataset.size;
      waBtn.textContent = `Enquire on WhatsApp (Size: ${selectedSize})`;
    });

    waBtn.addEventListener('click', () => triggerWhatsAppEnquiry(p, selectedSize));
    document.getElementById('modalIgBtn').addEventListener('click', () => triggerInstagramEnquiry(p));
    document.getElementById('modalFormBtn').addEventListener('click', () => {
      els.productModal.classList.remove('open');
      els.enqProduct.value = p.id;
      document.getElementById('enqMessage').value = `Hi, I am interested in ${p.name} (${p.sku}) in size ${selectedSize}.`;
      document.getElementById('enquire').scrollIntoView({ behavior: 'smooth' });
    });
  }

  function renderWishlistModal() {
    const savedProducts = wishlist.map(id => AureliaStore.getProductById(id)).filter(Boolean);
    if (!savedProducts.length) {
      els.wishlistItemsContainer.innerHTML = `<p style="color: var(--ink-secondary);">You haven't saved any pieces yet. Tap the heart icon on any silhouette to save it here.</p>`;
    } else {
      els.wishlistItemsContainer.innerHTML = savedProducts.map(p => `
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 0; border-bottom: 1px solid var(--border-soft);">
          <div style="display: flex; align-items: center; gap: 12px;">
            <img src="${p.image}" alt="${p.name}" class="thumb-sm" />
            <div>
              <strong style="display: block;">${p.name}</strong>
              <span style="font-size: 0.82rem; color: var(--ink-secondary);">${AureliaStore.formatPrice(p.price)}</span>
            </div>
          </div>
          <div style="display: flex; gap: 6px;">
            <button class="btn btn-whatsapp btn-sm" data-wish-wa="${p.id}">WhatsApp</button>
            <button class="btn btn-outline btn-sm" data-wish-rm="${p.id}">Remove</button>
          </div>
        </div>
      `).join('');
    }
    els.wishlistModal.classList.add('open');
  }

  // Event Listeners
  els.categoryPills.addEventListener('click', e => {
    const btn = e.target.closest('.pill');
    if (!btn) return;
    els.categoryPills.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    activeCategory = btn.dataset.cat;
    renderProducts();
  });

  els.searchInput.addEventListener('input', renderProducts);
  els.sortSelect.addEventListener('change', renderProducts);

  els.productGrid.addEventListener('click', e => {
    const wishBtn = e.target.closest('[data-wish]');
    if (wishBtn) {
      e.stopPropagation();
      toggleWishlist(wishBtn.dataset.wish);
      return;
    }
    const waBtn = e.target.closest('[data-wa]');
    if (waBtn) {
      triggerWhatsAppEnquiry(AureliaStore.getProductById(waBtn.dataset.wa));
      return;
    }
    const igBtn = e.target.closest('[data-ig]');
    if (igBtn) {
      triggerInstagramEnquiry(AureliaStore.getProductById(igBtn.dataset.ig));
      return;
    }
    const openBtn = e.target.closest('[data-open]');
    if (openBtn) {
      openProductModal(openBtn.dataset.open);
    }
  });

  els.closeProductModal.addEventListener('click', () => {
    els.productModal.classList.remove('open');
    els.productModalContent.innerHTML = '';
  });
  els.productModal.addEventListener('click', e => {
    if (e.target === els.productModal) {
      els.productModal.classList.remove('open');
      els.productModalContent.innerHTML = '';
    }
  });

  els.wishlistToggleBtn.addEventListener('click', renderWishlistModal);
  els.closeWishlistModal.addEventListener('click', () => els.wishlistModal.classList.remove('open'));
  els.wishlistModal.addEventListener('click', e => {
    if (e.target === els.wishlistModal) els.wishlistModal.classList.remove('open');
  });

  els.wishlistItemsContainer.addEventListener('click', e => {
    const wa = e.target.closest('[data-wish-wa]');
    if (wa) triggerWhatsAppEnquiry(AureliaStore.getProductById(wa.dataset.wishWa));
    const rm = e.target.closest('[data-wish-rm]');
    if (rm) {
      toggleWishlist(rm.dataset.wishRm);
      renderWishlistModal();
    }
  });

  els.enquiryForm.addEventListener('submit', e => {
    e.preventDefault();
    const prodId = els.enqProduct.value;
    const prod = prodId ? AureliaStore.getProductById(prodId) : null;
    AureliaStore.addEnquiry({
      channel: document.getElementById('enqChannel').value,
      customerName: document.getElementById('enqName').value.trim(),
      contact: document.getElementById('enqContact').value.trim(),
      productId: prod ? prod.id : '',
      productName: prod ? prod.name : 'General Styling / Custom Order',
      size: '-',
      message: document.getElementById('enqMessage').value.trim(),
      status: 'New'
    });
    els.enquiryForm.reset();
    showToast('Enquiry sent! Our stylists will reply shortly.');
  });

  // General WhatsApp & Instagram buttons
  ['heroWhatsappBtn', 'cardWhatsappBtn', 'floatWhatsapp'].forEach(id => {
    document.getElementById(id).addEventListener('click', () => triggerWhatsAppEnquiry(null));
  });
  ['heroInstaBtn', 'cardInstaBtn', 'floatInstagram'].forEach(id => {
    document.getElementById(id).addEventListener('click', () => triggerInstagramEnquiry(null));
  });

  // Customer Auth Modal Events
  const userAuthModal = document.getElementById('userAuthModal');
  const userSignInForm = document.getElementById('userSignInForm');
  const userRegisterForm = document.getElementById('userRegisterForm');

  document.getElementById('closeUserAuthModal').addEventListener('click', () => userAuthModal.classList.remove('open'));
  userAuthModal.addEventListener('click', e => {
    if (e.target === userAuthModal) userAuthModal.classList.remove('open');
  });

  document.querySelectorAll('.auth-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const isSignIn = tab.dataset.authtab === 'signin';
      userSignInForm.style.display = isSignIn ? 'block' : 'none';
      userRegisterForm.style.display = isSignIn ? 'none' : 'block';
    });
  });

  document.getElementById('fillDemoUserBtn').addEventListener('click', () => {
    document.getElementById('uLoginEmail').value = 'priya@aurelia.com';
    document.getElementById('uLoginPass').value = '123456';
  });

  userSignInForm.addEventListener('submit', e => {
    e.preventDefault();
    const res = AureliaStore.loginCustomer(
      document.getElementById('uLoginEmail').value,
      document.getElementById('uLoginPass').value
    );
    const errEl = document.getElementById('userLoginError');
    if (!res.ok) {
      errEl.textContent = res.error;
      errEl.style.display = 'block';
      return;
    }
    errEl.style.display = 'none';
    userAuthModal.classList.remove('open');
    renderUserAuth();
    showToast(`Welcome back, ${res.user.name}!`);
  });

  userRegisterForm.addEventListener('submit', e => {
    e.preventDefault();
    const res = AureliaStore.registerCustomer({
      name: document.getElementById('uRegName').value,
      email: document.getElementById('uRegEmail').value,
      phone: document.getElementById('uRegPhone').value,
      password: document.getElementById('uRegPass').value
    });
    const errEl = document.getElementById('userRegError');
    if (!res.ok) {
      errEl.textContent = res.error;
      errEl.style.display = 'block';
      return;
    }
    errEl.style.display = 'none';
    userAuthModal.classList.remove('open');
    renderUserAuth();
    showToast(`Welcome to Aurelia Atelier, ${res.user.name}!`);
  });

  // Customer Review Star Picker & Submission
  const starPicker = document.getElementById('reviewStarPicker');
  if (starPicker) {
    starPicker.addEventListener('click', e => {
      const btn = e.target.closest('.star-btn');
      if (!btn) return;
      selectedReviewRating = Number(btn.dataset.star);
      starPicker.querySelectorAll('.star-btn').forEach(s => {
        s.classList.toggle('active', Number(s.dataset.star) <= selectedReviewRating);
      });
    });
  }

  const reviewForm = document.getElementById('customerReviewForm');
  if (reviewForm) {
    reviewForm.addEventListener('submit', e => {
      e.preventDefault();
      const pid = document.getElementById('revProduct').value;
      const prod = pid ? AureliaStore.getProductById(pid) : null;
      AureliaStore.addReview({
        customerName: document.getElementById('revName').value,
        productId: prod ? prod.id : '',
        productName: prod ? prod.name : 'Boutique Experience',
        rating: selectedReviewRating,
        comment: document.getElementById('revComment').value
      });
      reviewForm.reset();
      selectedReviewRating = 5;
      starPicker.querySelectorAll('.star-btn').forEach(s => s.classList.add('active'));
      renderUserAuth();
      renderReviews();
      showToast('Thank you! Your review has been published.');
    });
  }

  // Mobile Drawer Toggle
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener('click', () => {
      mobileDrawer.classList.toggle('open');
      mobileMenuBtn.textContent = mobileDrawer.classList.contains('open') ? '✕' : '☰';
    });
    mobileDrawer.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileDrawer.classList.remove('open');
        mobileMenuBtn.textContent = '☰';
      });
    });
  }

  // Init
  applySettings();
  saveWishlist();
  populateEnquiryProductSelect();
  renderTrending();
  renderProducts();
  renderReviews();
  renderUserAuth();
})();
