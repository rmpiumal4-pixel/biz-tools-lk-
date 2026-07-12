'use strict';

function esc(str) { const d=document.createElement('div'); d.textContent=String(str??''); return d.innerHTML; }
function escAttr(str) { return String(str??'').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/'/g,'&#39;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

const KEYS = {
  theme:'biztools_theme', profile:'biztools_profile',
  invoiceN:'biztools_invoice_num', quoteN:'biztools_quote_num',
  noticed:'biztools_noticed',
};

function initTheme() {
  const saved = localStorage.getItem(KEYS.theme) || 'light';
  document.documentElement.setAttribute('data-theme', saved);
}
function toggleTheme() {
  const next = document.documentElement.getAttribute('data-theme')==='dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem(KEYS.theme, next);
}

function getProfile() { try { return JSON.parse(localStorage.getItem(KEYS.profile))||{}; } catch { return {}; } }
function saveProfile(p) { localStorage.setItem(KEYS.profile, JSON.stringify(p)); }

let _toastTimer = null;
function showToast(msg) {
  let t = document.getElementById('toast');
  if (!t) { t=document.createElement('div'); t.id='toast'; t.className='toast'; document.body.appendChild(t); }
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
}

function formatLKR(n) { return 'Rs. '+(parseFloat(n)||0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g,','); }

function renderProfileBanner() {
  const p = getProfile();
  const banner = document.getElementById('profile-banner');
  if (!banner) return;
  const nameEl = banner.querySelector('.biz-name');
  const subEl  = banner.querySelector('.biz-sub');
  if (nameEl) nameEl.textContent = p.name || 'Set up your business profile';
  if (subEl)  subEl.textContent  = p.name ? [p.phone,p.address].filter(Boolean).join(' · ') : 'Tap Edit to add your name, phone & address';
}

function injectNavbar() {
  const nav = document.createElement('nav');
  nav.className = 'navbar';
  nav.innerHTML = `
    <a href="index.html" class="navbar-brand">🧾 Biz Tools <span class="brand-sub">LK</span></a>
    <div class="navbar-actions">
      <button class="btn-profile" id="open-profile-btn">⚙ Profile</button>
      <button class="dark-toggle" id="dark-toggle-btn" aria-label="Toggle dark mode"></button>
    </div>`;
  document.body.prepend(nav);
  document.getElementById('dark-toggle-btn').addEventListener('click', toggleTheme);
}

function injectProfileModal() {
  const wrap = document.createElement('div');
  wrap.innerHTML = `
    <div class="modal-backdrop" id="profile-modal">
      <div class="modal">
        <div class="modal-header">
          <h2>Business Profile</h2>
          <button class="modal-close" id="close-profile-btn">✕</button>
        </div>
        <div class="form-group"><label>Business Name</label><input type="text" id="prof-name" placeholder="e.g. Kamal Stores" maxlength="80"></div>
        <div class="form-group"><label>Phone Number</label><input type="tel" id="prof-phone" placeholder="e.g. 077 123 4567" maxlength="20"></div>
        <div class="form-group"><label>Address</label><textarea id="prof-address" placeholder="Shop address..." maxlength="200"></textarea></div>
        <div class="form-group"><label>Email (optional)</label><input type="email" id="prof-email" placeholder="e.g. kamal@gmail.com" maxlength="80"></div>
        <button class="btn btn-primary btn-full" id="save-profile-btn">Save Profile</button>
      </div>
    </div>`;
  document.body.appendChild(wrap.firstElementChild);

  const modal = document.getElementById('profile-modal');
  const openBtn = document.getElementById('open-profile-btn');
  const closeBtn = document.getElementById('close-profile-btn');
  const editBtn = document.getElementById('edit-profile-banner-btn');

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
  if (editBtn) editBtn.addEventListener('click', openProfile);
  modal.addEventListener('click', e => { if (e.target===modal) closeProfile(); });

  document.getElementById('save-profile-btn').addEventListener('click', () => {
    saveProfile({
      name:    document.getElementById('prof-name').value.trim(),
      phone:   document.getElementById('prof-phone').value.trim(),
      address: document.getElementById('prof-address').value.trim(),
      email:   document.getElementById('prof-email').value.trim(),
    });
    closeProfile();
    showToast('✅ Profile saved!');
    renderProfileBanner();
  });
}

function injectDonateFAB() {
  const fab = document.createElement('a');
  fab.className = 'donate-fab';
  fab.href = 'index.html#donate';
  fab.innerHTML = `<span class="fab-icon">🙏</span><span>Support</span>`;
  document.body.appendChild(fab);
}

function injectDataNotice() {
  if (localStorage.getItem(KEYS.noticed)) return;
  const wrap = document.createElement('div');
  wrap.innerHTML = `
    <div class="notice-backdrop" id="data-notice">
      <div class="notice-box">
        <span class="notice-icon">🔒</span>
        <h3>Your Data Stays on Your Device</h3>
        <p>Biz Tools LK does <strong>not save any data</strong> to the internet or any server.<br><br>
        All information you enter is stored <strong>only on this device</strong> using your browser's local storage.<br><br>
        Clearing your browser data will erase everything.</p>
        <button class="btn btn-primary" id="notice-ok-btn" style="min-width:140px;">Got it ✓</button>
      </div>
    </div>`;
  document.body.appendChild(wrap.firstElementChild);
  const backdrop = document.getElementById('data-notice');
  setTimeout(() => backdrop.classList.add('open'), 400);
  document.getElementById('notice-ok-btn').addEventListener('click', () => {
    backdrop.classList.remove('open');
    localStorage.setItem(KEYS.noticed, '1');
    setTimeout(() => backdrop.remove(), 300);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  injectNavbar();
  injectProfileModal();
  const t = document.createElement('div'); t.id='toast'; t.className='toast'; document.body.appendChild(t);
  injectDonateFAB();
  injectDataNotice();
  renderProfileBanner();
});