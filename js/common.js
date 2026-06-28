/* =============================================
   Biz Tools LK — common.js
   Shared: dark mode, profile modal, toast, utils
   ============================================= */

'use strict';

/* --- XSS Safety Helpers --- */
function esc(str) {
  const d = document.createElement('div');
  d.textContent = String(str ?? '');
  return d.innerHTML;
}

function escAttr(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/* --- localStorage Keys --- */
const KEYS = {
  theme:    'biztools_theme',
  profile:  'biztools_profile',
  invoiceN: 'biztools_invoice_num',
  quoteN:   'biztools_quote_num',
};

/* --- Dark Mode --- */
function initTheme() {
  const saved = localStorage.getItem(KEYS.theme) || 'light';
  document.documentElement.setAttribute('data-theme', saved);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem(KEYS.theme, next);
}

/* --- Business Profile --- */
function getProfile() {
  try {
    return JSON.parse(localStorage.getItem(KEYS.profile)) || {};
  } catch { return {}; }
}

function saveProfile(profile) {
  localStorage.setItem(KEYS.profile, JSON.stringify(profile));
}

/* --- Toast Notification --- */
let toastTimer = null;
function showToast(msg) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
}

/* --- Format Currency (LKR) --- */
function formatLKR(amount) {
  const n = parseFloat(amount) || 0;
  return 'Rs. ' + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/* --- Profile Banner (used on tool pages) --- */
function renderProfileBanner() {
  const p = getProfile();
  const banner = document.getElementById('profile-banner');
  if (!banner) return;

  if (p.name) {
    const nameEl = banner.querySelector('.biz-name');
    const subEl  = banner.querySelector('.biz-sub');
    if (nameEl) nameEl.textContent = p.name;
    if (subEl)  subEl.textContent  = [p.phone, p.address].filter(Boolean).join(' · ');
  } else {
    const nameEl = banner.querySelector('.biz-name');
    if (nameEl) nameEl.textContent = 'Set up your business profile';
    const subEl = banner.querySelector('.biz-sub');
    if (subEl) subEl.textContent = 'Tap Edit to add your name, phone & address';
  }
}

/* --- Inject Navbar + Profile Modal into page --- */
function injectSharedUI() {
  /* Navbar */
  const navHtml = `
    <nav class="navbar">
      <a href="index.html" class="navbar-brand">
        🧾 Biz Tools <span class="brand-sub">LK</span>
      </a>
      <div class="navbar-actions">
        <button class="btn-profile" id="open-profile-btn">⚙ Profile</button>
        <button class="dark-toggle" id="dark-toggle-btn" aria-label="Toggle dark mode"></button>
      </div>
    </nav>`;

  /* Profile Modal */
  const modalHtml = `
    <div class="modal-backdrop" id="profile-modal">
      <div class="modal">
        <div class="modal-header">
          <h2>Business Profile</h2>
          <button class="modal-close" id="close-profile-btn">✕</button>
        </div>
        <div class="form-group">
          <label>Business Name</label>
          <input type="text" id="prof-name" placeholder="e.g. Kamal Stores" maxlength="80">
        </div>
        <div class="form-group">
          <label>Phone Number</label>
          <input type="tel" id="prof-phone" placeholder="e.g. 077 123 4567" maxlength="20">
        </div>
        <div class="form-group">
          <label>Address</label>
          <textarea id="prof-address" placeholder="Shop address..." maxlength="200"></textarea>
        </div>
        <div class="form-group">
          <label>Email (optional)</label>
          <input type="email" id="prof-email" placeholder="e.g. kamal@gmail.com" maxlength="80">
        </div>
        <button class="btn btn-primary btn-full" id="save-profile-btn">Save Profile</button>
      </div>
    </div>`;

  /* Toast container */
  const toastHtml = `<div class="toast" id="toast"></div>`;

  document.body.insertAdjacentHTML('afterbegin', navHtml);
  document.body.insertAdjacentHTML('beforeend', modalHtml);
  document.body.insertAdjacentHTML('beforeend', toastHtml);

  /* Wire dark mode */
  document.getElementById('dark-toggle-btn').addEventListener('click', toggleTheme);

  /* Wire profile modal */
  const modal   = document.getElementById('profile-modal');
  const openBtn = document.getElementById('open-profile-btn');
  const closeBtn = document.getElementById('close-profile-btn');

  function openProfile() {
    const p = getProfile();
    document.getElementById('prof-name').value    = p.name    || '';
    document.getElementById('prof-phone').value   = p.phone   || '';
    document.getElementById('prof-address').value = p.address || '';
    document.getElementById('prof-email').value   = p.email   || '';
    modal.classList.add('open');
  }

  function closeProfile() { modal.classList.remove('open'); }

  openBtn.addEventListener('click', openProfile);
  closeBtn.addEventListener('click', closeProfile);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeProfile(); });

  document.getElementById('save-profile-btn').addEventListener('click', () => {
    const profile = {
      name:    document.getElementById('prof-name').value.trim(),
      phone:   document.getElementById('prof-phone').value.trim(),
      address: document.getElementById('prof-address').value.trim(),
      email:   document.getElementById('prof-email').value.trim(),
    };
    saveProfile(profile);
    closeProfile();
    showToast('✅ Profile saved!');
    renderProfileBanner();
  });

  /* Also wire edit button on banner if exists */
  const editBtn = document.getElementById('edit-profile-banner-btn');
  if (editBtn) editBtn.addEventListener('click', openProfile);
}

/* --- Auto-run on DOM ready --- */
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  injectSharedUI();
  renderProfileBanner();
});