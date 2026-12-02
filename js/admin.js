/**
 * Aurelia Atelier — Admin Dashboard Logic
 */

(function () {
  let activeTab = 'overview';
  let stockFilter = 'all';
  let enqChannelFilter = 'All';
  let enqStatusFilter = 'All';

  const loginView = document.getElementById('loginView');
  const dashboardView = document.getElementById('dashboardView');
  const toastEl = document.getElementById('toast');

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  function checkAuth() {
    if (AureliaStore.isAdminLoggedIn()) {
      loginView.style.display = 'none';
      dashboardView.style.display = 'grid';
      renderAll();
    } else {
      loginView.style.display = 'flex';
      dashboardView.style.display = 'none';
    }
  }

  function switchTab(tabName) {
    activeTab = tabName;
    document.querySelectorAll('.admin-nav-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
    document.querySelectorAll('.admin-tab').forEach(sec => {
      sec.style.display = sec.id === `tab-${tabName}` ? 'block' : 'none';
    });
    renderAll();
  }

  function renderOverview() {
    const products = AureliaStore.getProducts();
    const enquiries = AureliaStore.getEnquiries();
    const reviews = AureliaStore.getReviews();
    const users = AureliaStore.getUsers();
    const s = AureliaStore.getSettings();

    const totalStock = products.reduce((sum, p) => sum + Number(p.stock || 0), 0);
    const lowOrOutList = products.filter(p => Number(p.stock) <= 5);
    const lowOrOut = lowOrOutList.length;
    const inStockCount = products.filter(p => Number(p.stock) > 5).length;

    const waCount = enquiries.filter(e => e.channel === 'WhatsApp').length;
    const igCount = enquiries.filter(e => e.channel === 'Instagram').length;
    const webCount = enquiries.filter(e => e.channel === 'Website').length;
    const newCount = enquiries.filter(e => e.status === 'New').length;
    const avgRating = reviews.length
      ? (reviews.reduce((sum, r) => sum + Number(r.rating || 5), 0) / reviews.length).toFixed(1)
      : '5.0';

    const lowBadge = document.getElementById('lowStockBadge');
    lowBadge.textContent = lowOrOut;
    lowBadge.style.display = lowOrOut > 0 ? 'inline-block' : 'none';

    document.getElementById('newEnqBadge').textContent = newCount;
    document.getElementById('adminBrandTitle').textContent = s.brandName;

    const sideLogo = document.getElementById('adminSidebarLogo');
    if (sideLogo) {
      if (s.logoUrl) {
        sideLogo.src = s.logoUrl;
        sideLogo.style.display = 'block';
      } else {
        sideLogo.style.display = 'none';
      }
    }

    document.getElementById('overviewStats').innerHTML = `
      <div class="stat-card">
        <div class="stat-label">Catalog Items</div>
        <div class="stat-value">${products.length}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Units in Stock</div>
        <div class="stat-value">${totalStock}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Low / Out Alerts</div>
        <div class="stat-value" style="color: ${lowOrOut ? '#991B1B' : 'inherit'};">${lowOrOut}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">WhatsApp Leads</div>
        <div class="stat-value" style="color: var(--whatsapp-dark);">${waCount}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Instagram Leads</div>
        <div class="stat-value" style="color: var(--instagram-solid);">${igCount}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Patrons &amp; Rating</div>
        <div class="stat-value" style="font-size:1.75rem;">★ ${avgRating} <span style="font-size:0.9rem; color:var(--ink-muted);">(${users.length} users)</span></div>
      </div>
    `;

    const totalEnq = Math.max(1, enquiries.length);
    const totalProd = Math.max(1, products.length);
    document.getElementById('overviewAnalyticsBars').innerHTML = `
      <div class="metric-bar-row">
        <div class="metric-bar-label"><span>WhatsApp Enquiries</span><strong>${waCount} (${Math.round((waCount / totalEnq) * 100)}%)</strong></div>
        <div class="metric-bar-track"><div class="metric-bar-fill" style="width:${(waCount / totalEnq) * 100}%; background: var(--whatsapp);"></div></div>
      </div>
      <div class="metric-bar-row">
        <div class="metric-bar-label"><span>Instagram Enquiries</span><strong>${igCount} (${Math.round((igCount / totalEnq) * 100)}%)</strong></div>
        <div class="metric-bar-track"><div class="metric-bar-fill" style="width:${(igCount / totalEnq) * 100}%; background: var(--instagram-solid);"></div></div>
      </div>
      <div class="metric-bar-row">
        <div class="metric-bar-label"><span>Website Form Enquiries</span><strong>${webCount} (${Math.round((webCount / totalEnq) * 100)}%)</strong></div>
        <div class="metric-bar-track"><div class="metric-bar-fill" style="width:${(webCount / totalEnq) * 100}%; background: var(--gold-accent);"></div></div>
      </div>
      <div class="metric-bar-row" style="margin-top:18px; padding-top:12px; border-top:1px solid var(--border-soft);">
        <div class="metric-bar-label"><span>Healthy Stock (&gt;5 units)</span><strong>${inStockCount} / ${products.length} items</strong></div>
        <div class="metric-bar-track"><div class="metric-bar-fill" style="width:${(inStockCount / totalProd) * 100}%; background: #059669;"></div></div>
      </div>
    `;

    document.getElementById('overviewConnections').innerHTML = `
      <div class="connect-row">
        <div>
          <strong style="display:block; font-size:0.88rem;">Boutique Logo</strong>
          <span style="font-size:0.76rem; color:var(--ink-secondary);">${s.logoUrl ? 'Custom logo active' : 'Using serif wordmark'}</span>
        </div>
        <span class="badge ${s.logoUrl ? 'badge-in' : 'badge-low'}">${s.logoUrl ? 'Uploaded' : 'Add Logo'}</span>
      </div>
      <div class="connect-row">
        <div>
          <strong style="display:block; font-size:0.88rem;">WhatsApp Business</strong>
          <span style="font-size:0.76rem; color:var(--ink-secondary);">+${(s.whatsappNumber || '').replace(/[^0-9]/g, '')}</span>
        </div>
        <span class="badge ${s.whatsappConnected ? 'badge-in' : 'badge-out'}">${s.whatsappConnected ? 'Connected' : 'Paused'}</span>
      </div>
      <div class="connect-row">
        <div>
          <strong style="display:block; font-size:0.88rem;">Instagram Boutique</strong>
          <span style="font-size:0.76rem; color:var(--ink-secondary);">@${(s.instagramHandle || '').replace(/^@/, '')}</span>
        </div>
        <span class="badge ${s.instagramConnected ? 'badge-in' : 'badge-out'}">${s.instagramConnected ? 'Connected' : 'Paused'}</span>
      </div>
    `;

    const alertCard = document.getElementById('lowStockAlertCard');
    const alertList = document.getElementById('lowStockAlertList');
    if (lowOrOutList.length) {
      alertCard.style.display = 'block';
      alertList.innerHTML = lowOrOutList.map(p => {
        const st = AureliaStore.getStockStatus(p.stock);
        return `<span class="badge ${st.className}">${p.name} — ${st.label}</span>`;
      }).join('');
    } else {
      alertCard.style.display = 'none';
    }

    const recent = enquiries.slice(0, 5);
    document.getElementById('recentEnquiriesTable').innerHTML = renderEnquiriesTableHtml(recent, true);
  }

  function renderProductsTable() {
    const products = AureliaStore.getProducts();
    const html = `
      <table>
        <thead>
          <tr>
            <th>Item</th>
            <th>Category</th>
            <th>Price</th>
            <th>Stock</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${products.map(p => {
            const st = AureliaStore.getStockStatus(p.stock);
            return `
              <tr>
                <td>
                  <div style="display:flex; align-items:center; gap:12px;">
                    <img src="${p.image}" alt="${p.name}" class="thumb-sm" />
                    <div>
                      <strong>${p.name}</strong>
                      <div style="font-size:0.76rem; color:var(--ink-muted);">${p.sku} • ${p.fabric}</div>
                    </div>
                  </div>
                </td>
                <td>${p.category}</td>
                <td>${AureliaStore.formatPrice(p.price)}</td>
                <td><span class="badge ${st.className}">${st.label}</span></td>
                <td>
                  <div style="display:flex; gap:6px;">
                    <button class="btn btn-outline btn-sm" data-edit-prod="${p.id}">Edit</button>
                    <button class="btn btn-outline btn-sm" style="color:#991B1B;" data-del-prod="${p.id}">Delete</button>
                  </div>
                </td>
              </tr>`;
          }).join('')}
        </tbody>
      </table>`;
    document.getElementById('productsTableWrap').innerHTML = html;
  }

  function renderStockTable() {
    let products = AureliaStore.getProducts();
    if (stockFilter === 'in') products = products.filter(p => p.stock > 5);
    else if (stockFilter === 'low') products = products.filter(p => p.stock > 0 && p.stock <= 5);
    else if (stockFilter === 'out') products = products.filter(p => p.stock <= 0);

    document.getElementById('stockTableWrap').innerHTML = `
      <table>
        <thead>
          <tr>
            <th>SKU</th>
            <th>Product</th>
            <th>Sizes</th>
            <th>Status</th>
            <th>Units</th>
            <th>Quick Restock</th>
          </tr>
        </thead>
        <tbody>
          ${products.map(p => {
            const st = AureliaStore.getStockStatus(p.stock);
            return `
              <tr>
                <td><code>${p.sku}</code></td>
                <td><strong>${p.name}</strong></td>
                <td>${p.sizes.join(', ')}</td>
                <td><span class="badge ${st.className}">${st.label}</span></td>
                <td><strong>${p.stock}</strong></td>
                <td>
                  <div style="display:flex; gap:6px;">
                    <button class="btn btn-outline btn-sm" data-adj-stock="${p.id}" data-delta="-1">-1</button>
                    <button class="btn btn-outline btn-sm" data-adj-stock="${p.id}" data-delta="1">+1</button>
                    <button class="btn btn-gold btn-sm" data-adj-stock="${p.id}" data-delta="5">+5 Restock</button>
                  </div>
                </td>
              </tr>`;
          }).join('')}
        </tbody>
      </table>`;
  }

  function renderEnquiriesTableHtml(list, compact = false) {
    if (!list.length) {
      return `<p style="color:var(--ink-secondary); padding: 16px 0;">No enquiries match the selected filter.</p>`;
    }
    return `
      <table>
        <thead>
          <tr>
            <th>Channel</th>
            <th>Customer</th>
            <th>Product</th>
            <th>Message</th>
            <th>Status</th>
            ${compact ? '' : '<th>Action</th>'}
          </tr>
        </thead>
        <tbody>
          ${list.map(e => {
            const chClass = e.channel === 'WhatsApp' ? 'ch-whatsapp' : (e.channel === 'Instagram' ? 'ch-instagram' : 'ch-website');
            const dateStr = new Date(e.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
            return `
              <tr>
                <td>
                  <span class="channel-badge ${chClass}">${e.channel}</span>
                  <div style="font-size:0.72rem; color:var(--ink-muted); margin-top:4px;">${dateStr}</div>
                </td>
                <td>
                  <strong>${e.customerName}</strong>
                  <div style="font-size:0.76rem; color:var(--ink-secondary);">${e.contact}</div>
                </td>
                <td>
                  <div>${e.productName}</div>
                  <div style="font-size:0.74rem; color:var(--ink-muted);">Size: ${e.size || '-'}</div>
                </td>
                <td style="max-width: 280px;">${e.message}</td>
                <td>
                  ${compact ? `<span class="badge badge-in">${e.status}</span>` : `
                    <select class="form-input" style="padding:5px 8px; font-size:0.8rem;" data-enq-status="${e.id}">
                      ${['New', 'Replied', 'Converted', 'Closed'].map(st => `<option ${e.status === st ? 'selected' : ''}>${st}</option>`).join('')}
                    </select>
                  `}
                </td>
                ${compact ? '' : `
                  <td>
                    <button class="btn btn-outline btn-sm" style="color:#991B1B;" data-del-enq="${e.id}">Delete</button>
                  </td>
                `}
              </tr>`;
          }).join('')}
        </tbody>
      </table>`;
  }

  function renderEnquiries() {
    let list = AureliaStore.getEnquiries();
    if (enqChannelFilter !== 'All') list = list.filter(e => e.channel === enqChannelFilter);
    if (enqStatusFilter !== 'All') list = list.filter(e => e.status === enqStatusFilter);
    document.getElementById('enquiriesTableWrap').innerHTML = renderEnquiriesTableHtml(list, false);
  }

  function updateLogoPreview(url, brandName) {
    const box = document.getElementById('logoPreviewBox');
    if (!box) return;
    if (url) {
      box.innerHTML = `<img src="${url}" alt="Brand Logo" />`;
    } else {
      const initials = (brandName || 'AA').split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
      box.textContent = initials || 'AA';
    }
  }

  function loadSettingsForm() {
    const s = AureliaStore.getSettings();
    document.getElementById('setLogoUrl').value = s.logoUrl || '';
    updateLogoPreview(s.logoUrl, s.brandName);
    document.getElementById('setBrand').value = s.brandName;
    document.getElementById('setTagline').value = s.tagline;
    document.getElementById('setWaConnected').checked = s.whatsappConnected !== false;
    document.getElementById('setWhatsapp').value = s.whatsappNumber;
    document.getElementById('setWaGreeting').value = s.whatsappGreeting || '';
    document.getElementById('setIgConnected').checked = s.instagramConnected !== false;
    document.getElementById('setInstagram').value = s.instagramHandle;
    document.getElementById('setIgTemplate').value = s.instagramTemplate || '';
    document.getElementById('setEmail').value = s.email;
    document.getElementById('setCurrency').value = s.currency;
    document.getElementById('setAddress').value = s.address;
    document.getElementById('setAdminUser').value = s.adminUsername;
    document.getElementById('setAdminPass').value = s.adminPassword;
  }

  function renderReviewsAdmin() {
    const reviews = AureliaStore.getReviews();
    const wrap = document.getElementById('adminReviewsTableWrap');
    if (!wrap) return;
    if (!reviews.length) {
      wrap.innerHTML = `<p style="color:var(--ink-secondary);">No customer reviews yet.</p>`;
      return;
    }
    wrap.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>Patron</th>
            <th>Piece</th>
            <th>Rating</th>
            <th>Review</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          ${reviews.map(r => `
            <tr>
              <td><strong>${r.customerName}</strong></td>
              <td>${r.productName}</td>
              <td><span style="color:var(--gold-dark); font-weight:600;">${'★'.repeat(r.rating)}</span></td>
              <td style="max-width:300px;">${r.comment}</td>
              <td><button class="btn btn-outline btn-sm" style="color:#991B1B;" data-del-rev="${r.id}">Delete</button></td>
            </tr>`).join('')}
        </tbody>
      </table>`;
  }

  function renderAll() {
    renderOverview();
    renderProductsTable();
    renderStockTable();
    renderEnquiries();
    renderReviewsAdmin();
    loadSettingsForm();
  }

  // Item Add / Edit Modal
  const itemModal = document.getElementById('itemModal');
  const itemForm = document.getElementById('itemForm');
  let modalGalleryImages = [];

  function renderAdminGallery() {
    const listEl = document.getElementById('adminGalleryList');
    const countEl = document.getElementById('galleryCount');
    if (countEl) countEl.textContent = modalGalleryImages.length;
    if (!listEl) return;
    if (!modalGalleryImages.length) {
      listEl.innerHTML = `<span style="font-size:0.8rem; color:var(--ink-muted);">No photos added yet. Default atelier image will be used.</span>`;
      return;
    }
    listEl.innerHTML = modalGalleryImages.map((src, idx) => `
      <div class="admin-gallery-chip">
        <img src="${src}" alt="Photo ${idx + 1}" />
        <button type="button" class="admin-gallery-rm" data-rm-gal="${idx}" title="Remove photo">✕</button>
      </div>
    `).join('');
  }

  function openItemModal(product = null) {
    itemForm.reset();
    document.getElementById('itemId').value = product ? product.id : '';
    document.getElementById('itemModalTitle').textContent = product ? 'Edit Ladies\' Wear Item' : 'Add New Ladies\' Wear Item';
    if (product) {
      document.getElementById('itemName').value = product.name;
      document.getElementById('itemSku').value = product.sku;
      document.getElementById('itemCategory').value = product.category;
      document.getElementById('itemBadge').value = product.badge || '';
      document.getElementById('itemPrice').value = product.price;
      document.getElementById('itemComparePrice').value = product.comparePrice || '';
      document.getElementById('itemStock').value = product.stock;
      document.getElementById('itemSizes').value = product.sizes.join(', ');
      document.getElementById('itemFabric').value = product.fabric;
      document.getElementById('itemColor').value = product.color;
      modalGalleryImages = Array.isArray(product.images) && product.images.length
        ? [...product.images]
        : [product.image || 'images/hero-atelier.jpg'];
      document.getElementById('itemImageUrl').value = '';
      document.getElementById('itemVideoUrl').value = product.videoUrl || '';
      document.getElementById('itemDesc').value = product.description;
    } else {
      document.getElementById('itemSku').value = 'AUR-' + Math.floor(100 + Math.random() * 899);
      modalGalleryImages = ['images/hero-atelier.jpg'];
      document.getElementById('itemImageUrl').value = '';
      document.getElementById('itemVideoUrl').value = '';
    }
    renderAdminGallery();
    itemModal.classList.add('open');
  }

  document.getElementById('addGalleryUrlBtn').addEventListener('click', () => {
    const urlInput = document.getElementById('itemImageUrl');
    const url = urlInput.value.trim();
    if (!url) return;
    modalGalleryImages.push(url);
    urlInput.value = '';
    renderAdminGallery();
  });

  document.getElementById('adminGalleryList').addEventListener('click', e => {
    const rmBtn = e.target.closest('[data-rm-gal]');
    if (!rmBtn) return;
    modalGalleryImages.splice(Number(rmBtn.dataset.rmGal), 1);
    renderAdminGallery();
  });

  document.getElementById('itemImageFile').addEventListener('change', e => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    let loaded = 0;
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = () => {
        modalGalleryImages.push(reader.result);
        loaded++;
        if (loaded === files.length) {
          renderAdminGallery();
          showToast(`${files.length} photo(s) added to gallery!`);
        }
      };
      reader.readAsDataURL(file);
    });
  });

  document.getElementById('itemVideoFile').addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      document.getElementById('itemVideoUrl').value = reader.result;
      showToast('Product video loaded! Click Save Item to publish.');
    };
    reader.readAsDataURL(file);
  });

  itemForm.addEventListener('submit', e => {
    e.preventDefault();
    const id = document.getElementById('itemId').value;
    const pendingUrl = document.getElementById('itemImageUrl').value.trim();
    if (pendingUrl) modalGalleryImages.push(pendingUrl);
    const finalGallery = modalGalleryImages.length ? [...modalGalleryImages] : ['images/hero-atelier.jpg'];
    const payload = {
      name: document.getElementById('itemName').value.trim(),
      sku: document.getElementById('itemSku').value.trim(),
      category: document.getElementById('itemCategory').value,
      badge: document.getElementById('itemBadge').value.trim(),
      price: Number(document.getElementById('itemPrice').value),
      comparePrice: Number(document.getElementById('itemComparePrice').value) || 0,
      stock: Number(document.getElementById('itemStock').value),
      sizes: document.getElementById('itemSizes').value.split(',').map(s => s.trim()).filter(Boolean),
      fabric: document.getElementById('itemFabric').value.trim(),
      color: document.getElementById('itemColor').value.trim(),
      image: finalGallery[0],
      images: finalGallery,
      videoUrl: document.getElementById('itemVideoUrl').value.trim(),
      description: document.getElementById('itemDesc').value.trim(),
      featured: true
    };
    if (id) {
      AureliaStore.updateProduct(id, payload);
      showToast('Item updated!');
    } else {
      AureliaStore.addProduct(payload);
      showToast('New item published to Users Storefront!');
    }
    itemModal.classList.remove('open');
    renderAll();
  });

  // Manual Enquiry Modal
  const manualEnqModal = document.getElementById('manualEnqModal');
  document.getElementById('logManualEnquiryBtn').addEventListener('click', () => {
    const sel = document.getElementById('mEnqProduct');
    sel.innerHTML = `<option value="">General Styling Enquiry</option>` +
      AureliaStore.getProducts().map(p => `<option value="${p.id}">${p.name}</option>`).join('');
    manualEnqModal.classList.add('open');
  });
  document.getElementById('closeManualEnqModal').addEventListener('click', () => manualEnqModal.classList.remove('open'));
  document.getElementById('manualEnqForm').addEventListener('submit', e => {
    e.preventDefault();
    const pid = document.getElementById('mEnqProduct').value;
    const prod = pid ? AureliaStore.getProductById(pid) : null;
    AureliaStore.addEnquiry({
      channel: document.getElementById('mEnqChannel').value,
      customerName: document.getElementById('mEnqName').value.trim(),
      contact: document.getElementById('mEnqContact').value.trim(),
      productId: prod ? prod.id : '',
      productName: prod ? prod.name : 'General Styling Enquiry',
      message: document.getElementById('mEnqMsg').value.trim(),
      status: 'New'
    });
    e.target.reset();
    manualEnqModal.classList.remove('open');
    showToast('Enquiry logged!');
    renderAll();
  });

  // Event Listeners
  document.getElementById('adminLoginForm').addEventListener('submit', e => {
    e.preventDefault();
    const u = document.getElementById('loginUser').value.trim();
    const p = document.getElementById('loginPass').value;
    if (AureliaStore.loginAdmin(u, p)) {
      document.getElementById('loginError').style.display = 'none';
      checkAuth();
    } else {
      document.getElementById('loginError').style.display = 'block';
    }
  });

  document.getElementById('logoutBtn').addEventListener('click', () => {
    AureliaStore.logoutAdmin();
    checkAuth();
  });

  document.querySelectorAll('.admin-nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      switchTab(btn.dataset.tab);
      const sb = document.getElementById('adminSidebar');
      if (sb) sb.classList.remove('mobile-open');
    });
  });

  const adminMobileToggle = document.getElementById('adminMobileToggle');
  if (adminMobileToggle) {
    adminMobileToggle.addEventListener('click', () => {
      document.getElementById('adminSidebar').classList.toggle('mobile-open');
    });
  }

  document.querySelectorAll('[data-goto]').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.goto));
  });

  document.getElementById('openAddModalBtn').addEventListener('click', () => openItemModal());
  document.getElementById('quickAddBtn').addEventListener('click', () => {
    switchTab('products');
    openItemModal();
  });
  document.getElementById('closeItemModal').addEventListener('click', () => itemModal.classList.remove('open'));

  document.getElementById('productsTableWrap').addEventListener('click', e => {
    const editBtn = e.target.closest('[data-edit-prod]');
    if (editBtn) openItemModal(AureliaStore.getProductById(editBtn.dataset.editProd));
    const delBtn = e.target.closest('[data-del-prod]');
    if (delBtn && confirm('Delete this item from the catalog?')) {
      AureliaStore.deleteProduct(delBtn.dataset.delProd);
      showToast('Item deleted');
      renderAll();
    }
  });

  document.getElementById('stockFilterPills').addEventListener('click', e => {
    const pill = e.target.closest('.pill');
    if (!pill) return;
    document.querySelectorAll('#stockFilterPills .pill').forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
    stockFilter = pill.dataset.sfilter;
    renderStockTable();
  });

  document.getElementById('stockTableWrap').addEventListener('click', e => {
    const btn = e.target.closest('[data-adj-stock]');
    if (!btn) return;
    AureliaStore.adjustStock(btn.dataset.adjStock, Number(btn.dataset.delta));
    showToast('Stock updated');
    renderAll();
  });

  document.getElementById('enqChannelPills').addEventListener('click', e => {
    const pill = e.target.closest('.pill');
    if (!pill) return;
    document.querySelectorAll('#enqChannelPills .pill').forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
    enqChannelFilter = pill.dataset.ch;
    renderEnquiries();
  });

  document.getElementById('enqStatusFilter').addEventListener('change', e => {
    enqStatusFilter = e.target.value;
    renderEnquiries();
  });

  document.getElementById('enquiriesTableWrap').addEventListener('change', e => {
    const sel = e.target.closest('[data-enq-status]');
    if (!sel) return;
    AureliaStore.updateEnquiry(sel.dataset.enqStatus, { status: sel.value });
    showToast('Enquiry status updated');
    renderOverview();
  });

  document.getElementById('enquiriesTableWrap').addEventListener('click', e => {
    const del = e.target.closest('[data-del-enq]');
    if (del) {
      AureliaStore.deleteEnquiry(del.dataset.delEnq);
      showToast('Enquiry removed');
      renderAll();
    }
  });

  document.getElementById('adminReviewsTableWrap').addEventListener('click', e => {
    const del = e.target.closest('[data-del-rev]');
    if (del) {
      AureliaStore.deleteReview(del.dataset.delRev);
      showToast('Review deleted');
      renderAll();
    }
  });

  document.getElementById('setLogoFile').addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      document.getElementById('setLogoUrl').value = reader.result;
      updateLogoPreview(reader.result, document.getElementById('setBrand').value);
      showToast('Logo loaded! Click Save All Settings to publish.');
    };
    reader.readAsDataURL(file);
  });

  document.getElementById('setLogoUrl').addEventListener('input', e => {
    updateLogoPreview(e.target.value.trim(), document.getElementById('setBrand').value);
  });

  document.getElementById('removeLogoBtn').addEventListener('click', () => {
    document.getElementById('setLogoUrl').value = '';
    document.getElementById('setLogoFile').value = '';
    updateLogoPreview('', document.getElementById('setBrand').value);
    showToast('Logo cleared. Click Save All Settings to apply.');
  });

  document.getElementById('testWhatsappBtn').addEventListener('click', () => {
    const num = (document.getElementById('setWhatsapp').value || '').replace(/[^0-9]/g, '');
    const msg = document.getElementById('setWaGreeting').value || 'Hello!';
    window.open(`https://wa.me/${num}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  });

  document.getElementById('testInstagramBtn').addEventListener('click', () => {
    const handle = (document.getElementById('setInstagram').value || '').replace(/^@/, '');
    window.open(`https://www.instagram.com/${handle}/`, '_blank', 'noopener');
  });

  document.getElementById('settingsForm').addEventListener('submit', e => {
    e.preventDefault();
    AureliaStore.updateSettings({
      logoUrl: document.getElementById('setLogoUrl').value.trim(),
      brandName: document.getElementById('setBrand').value.trim(),
      tagline: document.getElementById('setTagline').value.trim(),
      whatsappConnected: document.getElementById('setWaConnected').checked,
      whatsappNumber: document.getElementById('setWhatsapp').value.trim(),
      whatsappGreeting: document.getElementById('setWaGreeting').value.trim(),
      instagramConnected: document.getElementById('setIgConnected').checked,
      instagramHandle: document.getElementById('setInstagram').value.trim(),
      instagramTemplate: document.getElementById('setIgTemplate').value.trim(),
      email: document.getElementById('setEmail').value.trim(),
      currency: document.getElementById('setCurrency').value.trim(),
      address: document.getElementById('setAddress').value.trim(),
      adminUsername: document.getElementById('setAdminUser').value.trim(),
      adminPassword: document.getElementById('setAdminPass').value
    });
    showToast('Logo, social connections & settings saved!');
    renderAll();
  });

  document.getElementById('resetDemoBtn').addEventListener('click', () => {
    if (confirm('Reset all products, enquiries, and settings to default demo data?')) {
      AureliaStore.resetDemoData();
      showToast('Demo data restored');
      renderAll();
    }
  });

  checkAuth();
})();
