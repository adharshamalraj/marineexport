/* ==========================================================================
   Cape Kumari Marine Exports — Interactive B2B Portal Logic
   Handles: Access Gate validation & localStorage session, Welcome Toast,
            Dynamic Product Filtering & Search, Bulk Quote Pre-fill & Submit,
            Sticky Navigation & Active Section Tracking
   ========================================================================== */

(() => {
  'use strict';

  const API = {
    session: '/api/auth/session/',
    login: '/api/auth/login/',
    logout: '/api/auth/logout/',
    quotes: '/api/quotes/'
  };
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  // Minimal bespoke species silhouettes for ocean-graded placeholder cards
  const SPECIES_SVGS = {
    'seer-fish': `<svg viewBox="0 0 140 76" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M14 38C28 20 58 17 88 26C101 30 112 33 128 20L120 38L128 56C112 43 101 46 88 50C58 59 28 56 14 38Z" fill="rgba(25,198,178,0.18)" stroke="#6EECE0" stroke-width="2" stroke-linejoin="round"/>
      <path d="M52 22L64 10L70 22" stroke="#6EECE0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M56 54L66 64L72 53" stroke="#6EECE0" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M48 27C46 34 46 42 48 49M60 25C58 34 58 42 60 51M72 26C70 34 70 42 72 50M84 29C82 35 82 41 84 47" stroke="rgba(255,255,255,0.45)" stroke-width="1.6" stroke-linecap="round"/>
      <circle cx="30" cy="35" r="2.8" fill="#FFFFFF"/>
      <path d="M40 27C43 34 43 42 40 49" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`,
    'yellowfin-tuna': `<svg viewBox="0 0 140 76" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 38C26 16 62 12 92 26C106 32 116 28 128 14L118 38L128 62C116 48 106 44 92 50C62 64 26 60 12 38Z" fill="rgba(25,198,178,0.18)" stroke="#6EECE0" stroke-width="2" stroke-linejoin="round"/>
      <path d="M56 19L68 5L76 21" stroke="#FBBF24" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M58 57L70 71L76 55" stroke="#FBBF24" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M44 39L64 44L52 50" stroke="#6EECE0" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M38 24C42 33 42 43 38 52" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="27" cy="34" r="3" fill="#FFFFFF"/>
    </svg>`,
    'blue-crab': `<svg viewBox="0 0 140 76" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M42 42C42 29 54 22 70 22C86 22 98 29 98 42C98 53 86 59 70 59C54 59 42 53 42 42Z" fill="rgba(56,189,248,0.2)" stroke="#7DD3FC" stroke-width="2"/>
      <path d="M42 37C28 32 22 24 26 16C30 12 38 16 34 24L45 31" stroke="#7DD3FC" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M98 37C112 32 118 24 114 16C110 12 102 16 106 24L95 31" stroke="#7DD3FC" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M44 46L26 48L18 58M49 52L34 60L28 68M96 46L114 48L122 58M91 52L106 60L112 68" stroke="#6EECE0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="62" cy="24" r="2.2" fill="#FFFFFF"/>
      <circle cx="78" cy="24" r="2.2" fill="#FFFFFF"/>
      <path d="M56 41C61 37 79 37 84 41" stroke="rgba(255,255,255,0.45)" stroke-width="1.6" stroke-linecap="round"/>
    </svg>`,
    'silver-pomfret': `<svg viewBox="0 0 140 76" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M22 38C40 12 72 8 98 28L122 14L114 38L122 62L98 48C72 68 40 64 22 38Z" fill="rgba(226,232,240,0.18)" stroke="#E2F7F4" stroke-width="2" stroke-linejoin="round"/>
      <path d="M44 20C50 32 50 44 44 56" stroke="rgba(255,255,255,0.55)" stroke-width="1.7" stroke-linecap="round"/>
      <path d="M62 18C68 31 68 45 62 58" stroke="#6EECE0" stroke-width="1.4" stroke-linecap="round" stroke-dasharray="3 3"/>
      <circle cx="36" cy="35" r="2.8" fill="#FFFFFF"/>
    </svg>`
  };

  // Authentic Coastal Tamil Nadu B2B Seafood Catalog (Fresh & Frozen ONLY — No Live Fish)
  const PRODUCTS = [
    {
      id: 'prawns',
      name: 'Prawns / Shrimp',
      regional: 'White Vannamei & Tiger',
      image: '/static/assets/prod-prawns.jpg',
      origin: 'Thoothukudi Coast',
      formats: ['fresh', 'frozen'],
      cutOptions: 'HOSO, HLSO, PD / PDTO',
      grade: '16/20 to 41/50 count',
      moq: '100 kg'
    },
    {
      id: 'red-snapper',
      name: 'Red Snapper',
      regional: 'Sankara / Kilimeen',
      image: '/static/assets/prod-snapper.jpg',
      origin: 'Chinnamuttom',
      formats: ['fresh'],
      cutOptions: 'Whole, Gutted, Fillets',
      grade: '500 g – 3 kg / fish',
      moq: '100 kg'
    },
    {
      id: 'squid',
      name: 'Indian Squid',
      regional: 'Loligo / Kanava',
      image: '/static/assets/prod-squid.jpg',
      origin: 'Rameswaram',
      formats: ['frozen'],
      cutOptions: 'Cleaned Tubes, Rings, Whole',
      grade: 'U5, U10, 10/20 count',
      moq: '100 kg'
    },
    {
      id: 'mackerel',
      name: 'Indian Mackerel',
      regional: 'Ayila / Bangda',
      image: '/static/assets/prod-mackerel.jpg',
      origin: 'Nagapattinam',
      formats: ['fresh'],
      cutOptions: 'Whole Round, Gutted',
      grade: '6/8 to 10/12 per kg',
      moq: '150 kg'
    },
    {
      id: 'seer-fish',
      name: 'Seer Fish',
      regional: 'Vanjaram / King Fish',
      image: null,
      placeholderLabel: 'Spec Card • Image Soon',
      origin: 'Kanyakumari',
      formats: ['fresh', 'frozen'],
      cutOptions: 'Whole, Steaks (1" Cut)',
      grade: '2 kg – 8 kg / fish',
      moq: '100 kg'
    },
    {
      id: 'yellowfin-tuna',
      name: 'Yellowfin Tuna',
      regional: 'Choorai / Sashimi Grade',
      image: null,
      placeholderLabel: 'Spec Card • Image Soon',
      origin: 'Colachel Harbor',
      formats: ['frozen'],
      cutOptions: 'Loins, Saku, Steaks',
      grade: '15 kg – 40 kg catch',
      moq: '150 kg'
    },
    {
      id: 'blue-crab',
      name: 'Blue Swimmer Crab',
      regional: 'Nandu (Chilled / Frozen)',
      image: null,
      placeholderLabel: 'No Live • Frozen Pack',
      origin: 'Gulf of Mannar',
      formats: ['frozen'],
      cutOptions: 'Half-Cut, Whole Frozen (No Live)',
      grade: '150 g – 300 g+ / pc',
      moq: '100 kg'
    },
    {
      id: 'silver-pomfret',
      name: 'Silver Pomfret',
      regional: 'Vavval (White)',
      image: null,
      placeholderLabel: 'Spec Card • Image Soon',
      origin: 'Tamil Nadu Coast',
      formats: ['fresh', 'frozen'],
      cutOptions: 'Whole Cleaned, Steaks',
      grade: '300 g – 900 g+ / fish',
      moq: '100 kg'
    }
  ];

  // State
  let currentSession = null;
  let activeFilter = 'all';
  let searchQuery = '';
  let toastTimer = null;

  // DOM Elements
  const body = document.body;
  const accessGate = document.getElementById('accessGate');
  const gateForm = document.getElementById('gateForm');
  const gateName = document.getElementById('gateName');
  const gateCompany = document.getElementById('gateCompany');
  const gateEmail = document.getElementById('gateEmail');
  const siteShell = document.getElementById('siteShell');

  const welcomeToast = document.getElementById('welcomeToast');
  const toastTitle = document.getElementById('toastTitle');
  const toastSubtitle = document.getElementById('toastSubtitle');
  const toastClose = document.getElementById('toastClose');

  const navbar = document.getElementById('navbar');
  const navAvatar = document.getElementById('navAvatar');
  const navCompany = document.getElementById('navCompany');
  const mobileAvatar = document.getElementById('mobileAvatar');
  const mobileCompany = document.getElementById('mobileCompany');
  const logoutBtn = document.getElementById('logoutBtn');
  const mobileLogoutBtn = document.getElementById('mobileLogoutBtn');
  const navToggle = document.getElementById('navToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const heroGreetingText = document.getElementById('heroGreetingText');

  const productsGrid = document.getElementById('productsGrid');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const catalogSearch = document.getElementById('catalogSearch');
  const countAll = document.getElementById('countAll');
  const countFresh = document.getElementById('countFresh');
  const countFrozen = document.getElementById('countFrozen');

  const inquiryCard = document.getElementById('inquiryCard');
  const inquiryFormContainer = document.getElementById('inquiryFormContainer');
  const inquiryForm = document.getElementById('inquiryForm');
  const inqName = document.getElementById('inqName');
  const inqCompany = document.getElementById('inqCompany');
  const inqEmail = document.getElementById('inqEmail');
  const inquiryItemChips = document.getElementById('inquiryItemChips');
  const inqFormat = document.getElementById('inqFormat');
  const inqQty = document.getElementById('inqQty');
  const inqUnit = document.getElementById('inqUnit');
  const inqCity = document.getElementById('inqCity');
  const inqNotes = document.getElementById('inqNotes');
  const quoteSuccess = document.getElementById('quoteSuccess');
  const quoteRefId = document.getElementById('quoteRefId');
  const quoteSummaryBox = document.getElementById('quoteSummaryBox');
  const newQuoteBtn = document.getElementById('newQuoteBtn');

  // Helpers
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getInitials(company) {
    const parts = company.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'CK';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  function setGroupError(groupId, hasError, customMsg) {
    const group = document.getElementById(groupId);
    if (!group) return;
    group.classList.toggle('has-error', hasError);
    if (customMsg) {
      const errEl = group.querySelector('.form-error');
      if (errEl) errEl.textContent = customMsg;
    }
  }

  function getCookie(name) {
    const match = document.cookie.match(new RegExp(`(^|; )${name}=([^;]*)`));
    return match ? decodeURIComponent(match[2]) : '';
  }

  function getCsrfToken() {
    return (
      getCookie('csrftoken') ||
      document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') ||
      ''
    );
  }

  async function apiRequest(url, options = {}) {
    const headers = Object.assign(
      {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest'
      },
      options.headers || {}
    );
    if (options.method && options.method.toUpperCase() !== 'GET') {
      headers['X-CSRFToken'] = getCsrfToken();
    }
    const response = await fetch(url, {
      credentials: 'same-origin',
      ...options,
      headers
    });
    let payload = {};
    try {
      payload = await response.json();
    } catch {
      payload = {};
    }
    return { ok: response.ok, status: response.status, data: payload };
  }

  function readInitialUser() {
    const el = document.getElementById('initial-user-data');
    if (!el) return null;
    try {
      const parsed = JSON.parse(el.textContent || 'null');
      if (parsed && parsed.fullName && parsed.companyName && parsed.companyEmail) {
        return parsed;
      }
      return null;
    } catch {
      return null;
    }
  }

  // Apply logged-in session details throughout the website
  function applySessionUI(session, showWelcomeToast) {
    currentSession = session;

    const initials = getInitials(session.companyName);
    navAvatar.textContent = initials;
    navCompany.textContent = session.companyName;
    mobileAvatar.textContent = initials;
    mobileCompany.textContent = session.companyName;

    heroGreetingText.textContent = `Welcome, ${session.fullName} from ${session.companyName}`;

    // Auto-prefill inquiry form
    inqName.value = session.fullName;
    inqCompany.value = session.companyName;
    inqEmail.value = session.companyEmail;

    // Smooth unlock transition
    accessGate.classList.add('is-hidden');
    siteShell.classList.add('is-visible');
    siteShell.setAttribute('aria-hidden', 'false');
    body.classList.remove('gate-locked');

    if (showWelcomeToast) {
      showToast(
        `Welcome, ${session.fullName}`,
        `Logged in for ${session.companyName}. Full wholesale catalog unlocked.`
      );
    }
  }

  async function lockToGate() {
    try {
      await apiRequest(API.logout, { method: 'POST', body: '{}' });
    } catch {
      // Even if network fails, return UI safely to the gate
    }
    currentSession = null;
    hideToast();
    mobileDrawer.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');

    // Reset gate fields neatly
    gateForm.reset();
    ['gateNameGroup', 'gateCompanyGroup', 'gateEmailGroup'].forEach((id) => setGroupError(id, false));

    siteShell.classList.remove('is-visible');
    siteShell.setAttribute('aria-hidden', 'true');
    accessGate.classList.remove('is-hidden');
    body.classList.add('gate-locked');
    window.scrollTo({ top: 0, behavior: 'auto' });

    setTimeout(() => gateName.focus(), 250);
  }

  function showToast(title, subtitle) {
    toastTitle.textContent = title;
    toastSubtitle.textContent = subtitle;
    welcomeToast.classList.add('is-shown');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, 6500);
  }

  function hideToast() {
    welcomeToast.classList.remove('is-shown');
    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
  }

  // Gate Form Validation & Django/MySQL Submit
  gateForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const fullName = gateName.value.trim();
    const companyName = gateCompany.value.trim();
    const companyEmail = gateEmail.value.trim();

    let valid = true;

    if (fullName.length < 2) {
      setGroupError('gateNameGroup', true, 'Please enter your full name (at least 2 characters).');
      valid = false;
    } else {
      setGroupError('gateNameGroup', false);
    }

    if (companyName.length < 2) {
      setGroupError('gateCompanyGroup', true, 'Please enter your company or business name.');
      valid = false;
    } else {
      setGroupError('gateCompanyGroup', false);
    }

    if (!companyEmail) {
      setGroupError('gateEmailGroup', true, 'Please enter your company email address.');
      valid = false;
    } else if (!EMAIL_REGEX.test(companyEmail)) {
      setGroupError('gateEmailGroup', true, 'Please enter a valid email address (e.g., buyer@company.in).');
      valid = false;
    } else {
      setGroupError('gateEmailGroup', false);
    }

    if (!valid) {
      const firstInvalid = gateForm.querySelector('.has-error input');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const submitBtn = gateForm.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn.querySelector('span')?.textContent || 'Enter Website / Access Catalog';
    submitBtn.disabled = true;
    if (submitBtn.querySelector('span')) {
      submitBtn.querySelector('span').textContent = 'Verifying & Signing In...';
    }

    try {
      const { ok, data } = await apiRequest(API.login, {
        method: 'POST',
        body: JSON.stringify({ fullName, companyName, companyEmail })
      });

      if (!ok || !data.ok) {
        const errs = data.errors || {};
        if (errs.fullName) setGroupError('gateNameGroup', true, errs.fullName);
        if (errs.companyName) setGroupError('gateCompanyGroup', true, errs.companyName);
        if (errs.companyEmail) setGroupError('gateEmailGroup', true, errs.companyEmail);
        if (!errs.fullName && !errs.companyName && !errs.companyEmail) {
          setGroupError('gateEmailGroup', true, data.error || 'Could not sign in. Please try again.');
        }
        return;
      }

      applySessionUI(data.user, true);
      window.scrollTo({ top: 0, behavior: 'auto' });
    } catch {
      setGroupError('gateEmailGroup', true, 'Server unavailable. Please check that Django is running.');
    } finally {
      submitBtn.disabled = false;
      if (submitBtn.querySelector('span')) {
        submitBtn.querySelector('span').textContent = originalBtnText;
      }
    }
  });

  // Clear gate field errors on typing
  gateName.addEventListener('input', () => setGroupError('gateNameGroup', false));
  gateCompany.addEventListener('input', () => setGroupError('gateCompanyGroup', false));
  gateEmail.addEventListener('input', () => setGroupError('gateEmailGroup', false));

  toastClose.addEventListener('click', hideToast);
  logoutBtn.addEventListener('click', lockToGate);
  mobileLogoutBtn.addEventListener('click', lockToGate);

  // Mobile Menu Drawer
  navToggle.addEventListener('click', () => {
    const isOpen = mobileDrawer.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });

  document.querySelectorAll('.mobile-nav-link').forEach((link) => {
    link.addEventListener('click', () => {
      mobileDrawer.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  // Product Catalog Rendering & Counts
  function updateFilterCounts() {
    countAll.textContent = PRODUCTS.length;
    countFresh.textContent = PRODUCTS.filter((p) => p.formats.includes('fresh')).length;
    countFrozen.textContent = PRODUCTS.filter((p) => p.formats.includes('frozen')).length;
  }

  function formatBadgesHtml(formats) {
    return formats
      .map((fmt) =>
        fmt === 'fresh'
          ? '<span class="badge-fresh">● Fresh Chilled</span>'
          : '<span class="badge-frozen">❄ IQF Frozen</span>'
      )
      .join('');
  }

  function renderProducts() {
    const q = searchQuery.trim().toLowerCase();
    const filtered = PRODUCTS.filter((item) => {
      const matchesFormat = activeFilter === 'all' || item.formats.includes(activeFilter);
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.regional.toLowerCase().includes(q) ||
        item.origin.toLowerCase().includes(q);
      return matchesFormat && matchesQuery;
    });

    if (filtered.length === 0) {
      productsGrid.innerHTML = `
        <div class="catalog-empty">
          <strong>No matching seafood items found</strong>
          <span>Try switching back to "All" or searching for Seer Fish, Prawns, Tuna, or Crab.</span>
        </div>
      `;
      return;
    }

    productsGrid.innerHTML = filtered
      .map(
        (item) => {
          const mediaContent = item.image
            ? `<img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)} (${escapeHtml(item.regional)}) fresh and frozen wholesale" loading="lazy" />`
            : `<div class="product-placeholder" role="img" aria-label="${escapeHtml(item.name)} wholesale specification preview">
                <div class="placeholder-icon-ring">${SPECIES_SVGS[item.id] || ''}</div>
                <span class="placeholder-caption">${escapeHtml(item.placeholderLabel || 'Wholesale Spec Preview')}</span>
              </div>`;
          return `
      <article class="product-card" data-id="${escapeHtml(item.id)}">
        <div class="product-media">
          ${mediaContent}
          <span class="product-origin-tag">${escapeHtml(item.origin)}</span>
        </div>
        <div class="product-body">
          <div class="product-regional">${escapeHtml(item.regional)}</div>
          <h3 class="product-name">${escapeHtml(item.name)}</h3>
          <div class="format-badges">
            ${formatBadgesHtml(item.formats)}
          </div>
          <div class="product-specs">
            <div class="spec-row">
              <span>Formats / Cut</span>
              <span>${escapeHtml(item.cutOptions)}</span>
            </div>
            <div class="spec-row">
              <span>Grade / Size</span>
              <span class="tabular">${escapeHtml(item.grade)}</span>
            </div>
            <div class="spec-row">
              <span>Min. Order (MOQ)</span>
              <span class="tabular">${escapeHtml(item.moq)}</span>
            </div>
          </div>
          <button type="button" class="btn btn-navy product-cta" data-quote-product="${escapeHtml(item.id)}">
            <span>Request Bulk Quote</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
          </button>
        </div>
      </article>
    `;
        }
      )
      .join('');
  }

  // Render Inquiry Item Checkboxes
  function renderInquiryChips() {
    inquiryItemChips.innerHTML = PRODUCTS.map(
      (item, idx) => `
      <label class="item-chip-label">
        <input type="checkbox" name="selectedItems" value="${escapeHtml(item.name)}" data-id="${escapeHtml(item.id)}" ${idx === 0 ? 'checked' : ''} />
        <span class="item-chip-pill">${escapeHtml(item.name)}</span>
      </label>
    `
    ).join('');
  }

  // Category Filter Events
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const isCurrent = b === btn;
        b.classList.toggle('active', isCurrent);
        b.setAttribute('aria-selected', String(isCurrent));
      });
      renderProducts();
    });
  });

  catalogSearch.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderProducts();
  });

  // Delegate "Request Bulk Quote" clicks from Product Cards
  productsGrid.addEventListener('click', (e) => {
    const quoteBtn = e.target.closest('[data-quote-product]');
    if (!quoteBtn) return;

    const productId = quoteBtn.getAttribute('data-quote-product');
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) return;

    // Show form if user previously submitted
    quoteSuccess.classList.remove('is-shown');
    inquiryFormContainer.style.display = 'block';

    // Select that specific species chip (keep any already-checked items unchecked or just select clicked cleanly)
    const checkboxes = inquiryItemChips.querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach((cb) => {
      cb.checked = cb.dataset.id === productId;
    });
    setGroupError('inqItemsGroup', false);

    // Match format selector cleanly
    if (product.formats.length === 2) {
      inqFormat.value = activeFilter === 'frozen' ? 'IQF Frozen' : activeFilter === 'fresh' ? 'Fresh Chilled' : 'Mixed (Fresh & Frozen)';
    } else if (product.formats[0] === 'frozen') {
      inqFormat.value = 'IQF Frozen';
    } else {
      inqFormat.value = 'Fresh Chilled';
    }

    // Smooth scroll & visual pulse
    inquiryCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    inquiryCard.classList.add('is-highlighted');
    setTimeout(() => inquiryCard.classList.remove('is-highlighted'), 2200);
    setTimeout(() => {
      if (!inqQty.value) inqQty.focus({ preventScroll: true });
    }, 650);
  });

  // Bulk Inquiry Form Validation & Django/MySQL Submit
  inquiryForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = inqName.value.trim();
    const company = inqCompany.value.trim();
    const email = inqEmail.value.trim();
    const format = inqFormat.value;
    const qty = Number(inqQty.value);
    const unit = inqUnit.value;
    const city = inqCity.value.trim();
    const notes = inqNotes.value.trim();

    const checkedItems = Array.from(
      inquiryItemChips.querySelectorAll('input[type="checkbox"]:checked')
    ).map((cb) => cb.value);

    let valid = true;

    if (name.length < 2) {
      setGroupError('inqNameGroup', true);
      valid = false;
    } else {
      setGroupError('inqNameGroup', false);
    }

    if (company.length < 2) {
      setGroupError('inqCompanyGroup', true);
      valid = false;
    } else {
      setGroupError('inqCompanyGroup', false);
    }

    if (!EMAIL_REGEX.test(email)) {
      setGroupError('inqEmailGroup', true);
      valid = false;
    } else {
      setGroupError('inqEmailGroup', false);
    }

    if (checkedItems.length === 0) {
      setGroupError('inqItemsGroup', true);
      valid = false;
    } else {
      setGroupError('inqItemsGroup', false);
    }

    if (!inqQty.value || Number.isNaN(qty) || qty <= 0) {
      setGroupError('inqQtyGroup', true);
      valid = false;
    } else {
      setGroupError('inqQtyGroup', false);
    }

    if (city.length < 2) {
      setGroupError('inqCityGroup', true);
      valid = false;
    } else {
      setGroupError('inqCityGroup', false);
    }

    if (!valid) return;

    const submitBtn = inquiryForm.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn.querySelector('span')?.textContent || 'Submit Bulk Quote Request';
    submitBtn.disabled = true;
    if (submitBtn.querySelector('span')) {
      submitBtn.querySelector('span').textContent = 'Submitting Inquiry...';
    }

    try {
      const { ok, data } = await apiRequest(API.quotes, {
        method: 'POST',
        body: JSON.stringify({
          fullName: name,
          companyName: company,
          companyEmail: email,
          selectedItems: checkedItems,
          preferredFormat: format,
          quantity: qty,
          unit,
          deliveryCity: city,
          notes
        })
      });

      if (!ok || !data.ok) {
        const errs = data.errors || {};
        if (errs.fullName) setGroupError('inqNameGroup', true, errs.fullName);
        if (errs.companyName) setGroupError('inqCompanyGroup', true, errs.companyName);
        if (errs.companyEmail) setGroupError('inqEmailGroup', true, errs.companyEmail);
        if (errs.selectedItems) setGroupError('inqItemsGroup', true, errs.selectedItems);
        if (errs.quantity) setGroupError('inqQtyGroup', true, errs.quantity);
        if (errs.deliveryCity) setGroupError('inqCityGroup', true, errs.deliveryCity);
        if (!Object.keys(errs).length) {
          setGroupError('inqCityGroup', true, data.error || 'Could not submit inquiry. Please try again.');
        }
        return;
      }

      const q = data.quote;
      quoteRefId.textContent = `REF: ${q.refCode}`;
      quoteSummaryBox.innerHTML = `
        <div class="quote-summary-row"><span>Contact</span><span>${escapeHtml(q.fullName)}</span></div>
        <div class="quote-summary-row"><span>Company</span><span>${escapeHtml(q.companyName)}</span></div>
        <div class="quote-summary-row"><span>Email</span><span>${escapeHtml(q.companyEmail)}</span></div>
        <div class="quote-summary-row"><span>Items</span><span>${escapeHtml(q.selectedItems.join(', '))}</span></div>
        <div class="quote-summary-row"><span>Format</span><span>${escapeHtml(q.preferredFormat)}</span></div>
        <div class="quote-summary-row"><span>Estimated Qty</span><span class="tabular">${escapeHtml(q.quantity)} ${escapeHtml(q.unit)}</span></div>
        <div class="quote-summary-row"><span>Delivery City</span><span>${escapeHtml(q.deliveryCity)}</span></div>
        ${q.notes ? `<div class="quote-summary-row"><span>Notes</span><span>${escapeHtml(q.notes)}</span></div>` : ''}
      `;

      inquiryFormContainer.style.display = 'none';
      quoteSuccess.classList.add('is-shown');
      inquiryCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch {
      setGroupError('inqCityGroup', true, 'Server unavailable. Please check that Django is running.');
    } finally {
      submitBtn.disabled = false;
      if (submitBtn.querySelector('span')) {
        submitBtn.querySelector('span').textContent = originalBtnText;
      }
    }
  });

  // Reset form errors on input
  inquiryItemChips.addEventListener('change', () => setGroupError('inqItemsGroup', false));
  inqName.addEventListener('input', () => setGroupError('inqNameGroup', false));
  inqCompany.addEventListener('input', () => setGroupError('inqCompanyGroup', false));
  inqEmail.addEventListener('input', () => setGroupError('inqEmailGroup', false));
  inqQty.addEventListener('input', () => setGroupError('inqQtyGroup', false));
  inqCity.addEventListener('input', () => setGroupError('inqCityGroup', false));

  newQuoteBtn.addEventListener('click', () => {
    quoteSuccess.classList.remove('is-shown');
    inquiryFormContainer.style.display = 'block';
    inqQty.value = '';
    inqCity.value = '';
    inqNotes.value = '';
    if (currentSession) {
      inqName.value = currentSession.fullName;
      inqCompany.value = currentSession.companyName;
      inqEmail.value = currentSession.companyEmail;
    }
  });

  // Sticky Nav Scroll Shadow & Active Section Highlighting
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = Array.from(document.querySelectorAll('main section[id]'));

  function handleScroll() {
    const scrollY = window.scrollY;
    navbar.classList.toggle('is-scrolled', scrollY > 18);

    const probe = scrollY + 140;
    let activeId = sections[0]?.id || 'home';
    for (const sec of sections) {
      if (sec.offsetTop <= probe) {
        activeId = sec.id;
      }
    }

    navLinks.forEach((link) => {
      const target = link.getAttribute('href')?.slice(1);
      link.classList.toggle('active', target === activeId);
    });
  }

  window.addEventListener('scroll', handleScroll, { passive: true });

  // Initialize App
  updateFilterCounts();
  renderProducts();
  renderInquiryChips();
  handleScroll();

  // Check existing server session injected by Django
  const savedSession = readInitialUser();
  if (savedSession) {
    applySessionUI(savedSession, false);
  } else {
    body.classList.add('gate-locked');
    setTimeout(() => gateName.focus(), 200);
  }
})();
