// app.js — Card & Voucher Vault + Variants + Billing/Fees + Lounge/Priority Pass

const STORAGE_KEY = 'my_card_vault_v1';
const SYNC_STORAGE_KEY = 'my_card_vault_sync_v1';
const THEME_KEY = 'my_card_vault_theme';
const AUTO_LOCK_KEY = 'my_card_vault_autolock_sec';
const ALLOWED_LOCK_SECS = [30, 60, 120, 300];
const DEFAULT_LOCK_SEC = 60;
const REVEAL_MS = 45 * 1000;
const CLIPBOARD_CLEAR_MS = 45 * 1000;

const DEFAULT_RELATIONS = ['Self', 'Spouse', 'Father', 'Mother', 'Sibling', 'Other'];

const NETWORK_VARIANTS = {
  Visa: ['Classic', 'Gold', 'Platinum', 'Rewards', 'Signature', 'Infinite', 'Infinite Privilege', 'Other'],
  Mastercard: ['Standard', 'Titanium', 'Platinum', 'World', 'World Elite', 'Other'],
  RuPay: ['Classic', 'Platinum', 'Select', 'Ekaa', 'Other'],
  Amex: ['Standard', 'Gold', 'Platinum', 'Centurion', 'Other'],
  'Diners Club': ['Standard', 'Premium', 'Black', 'Black+', 'Other'],
  Other: ['Other']
};

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const EYE_OPEN_SVG =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYE_OFF_SVG =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-7 0-11-7-11-7a21.8 21.8 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a21.8 21.8 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';

const BANKS = [
  { name: 'HDFC Bank', short: 'HDFC', code: 'HDFC', gradient: 'linear-gradient(135deg, #1d4ed8, #1e3a8a)', color: '#1d4ed8' },
  { name: 'SBI', short: 'SBI', code: 'SBI', gradient: 'linear-gradient(135deg, #0284c7, #1d4ed8)', color: '#0284c7' },
  { name: 'HSBC', short: 'HSBC', code: 'HSBC', gradient: 'linear-gradient(135deg, #dc2626, #991b1b)', color: '#dc2626' },
  { name: 'Punjab National Bank', short: 'PNB', code: 'PNB', gradient: 'linear-gradient(135deg, #881337, #be123c)', color: '#9f1239' },
  { name: 'Union Bank of India', short: 'UBI', code: 'UBI', gradient: 'linear-gradient(135deg, #1e40af, #b91c1c)', color: '#1e40af' },
  { name: 'ICICI Bank', short: 'ICICI', code: 'ICICI', gradient: 'linear-gradient(135deg, #ea580c, #9a3412)', color: '#ea580c' },
  { name: 'Axis Bank', short: 'Axis', code: 'AXIS', gradient: 'linear-gradient(135deg, #be123c, #881337)', color: '#be123c' },
  { name: 'Kotak Mahindra Bank', short: 'Kotak', code: 'KTK', gradient: 'linear-gradient(135deg, #ef4444, #b91c1c)', color: '#dc2626' },
  { name: 'Amex', short: 'Amex', code: 'AMEX', gradient: 'linear-gradient(135deg, #1e3a8a, #0f172a)', color: '#1e3a8a' },
  { name: 'AU Small Finance Bank', short: 'AU', code: 'AU', gradient: 'linear-gradient(135deg, #7e22ce, #581c87)', color: '#7e22ce' },
  { name: 'Bank of Baroda', short: 'BoB', code: 'BOB', gradient: 'linear-gradient(135deg, #f97316, #c2410c)', color: '#ea580c' },
  { name: 'Federal Bank', short: 'Federal', code: 'FED', gradient: 'linear-gradient(135deg, #16a34a, #15803d)', color: '#16a34a' },
  { name: 'IDFC FIRST Bank', short: 'IDFC', code: 'IDFC', gradient: 'linear-gradient(135deg, #9f1239, #701a3c)', color: '#9f1239' },
  { name: 'IndusInd Bank', short: 'IndusInd', code: 'IND', gradient: 'linear-gradient(135deg, #7f1d1d, #450a0a)', color: '#7f1d1d' },
  { name: 'RBL Bank', short: 'RBL', code: 'RBL', gradient: 'linear-gradient(135deg, #2563eb, #1e40af)', color: '#2563eb' },
  { name: 'Yes Bank', short: 'Yes', code: 'YES', gradient: 'linear-gradient(135deg, #1d4ed8, #dc2626)', color: '#1d4ed8' },
  { name: 'Standard Chartered', short: 'StanChart', code: 'SC', gradient: 'linear-gradient(135deg, #0d9488, #0f766e)', color: '#0d9488' },
  { name: 'Bajaj Finserv', short: 'Bajaj', code: 'BF', gradient: 'linear-gradient(135deg, #2563eb, #312e81)', color: '#2563eb' },
  { name: 'OneCard', short: 'OneCard', code: 'ONE', gradient: 'linear-gradient(135deg, #334155, #0f172a)', color: '#1e293b' }
];

const BRAND_STYLES = {
  'amazon': 'linear-gradient(135deg, #f59e0b, #b45309)',
  'flipkart': 'linear-gradient(135deg, #2563eb, #1d4ed8)',
  'myntra': 'linear-gradient(135deg, #ec4899, #be185d)',
  'ajio': 'linear-gradient(135deg, #334155, #0f172a)',
  'swiggy': 'linear-gradient(135deg, #f97316, #ea580c)',
  'zomato': 'linear-gradient(135deg, #ef4444, #b91c1c)',
  'uber': 'linear-gradient(135deg, #1e293b, #020617)',
  'nykaa': 'linear-gradient(135deg, #db2777, #9d174d)',
  'bookmyshow': 'linear-gradient(135deg, #dc2626, #991b1b)',
  'blinkit': 'linear-gradient(135deg, #eab308, #16a34a)',
  'zepto': 'linear-gradient(135deg, #7c3aed, #db2777)',
  'bigbasket': 'linear-gradient(135deg, #65a30d, #3f6212)',
  'croma': 'linear-gradient(135deg, #0d9488, #0f766e)',
  'makemytrip': 'linear-gradient(135deg, #dc2626, #1d4ed8)'
};

let currentVault = null;
let masterPassword = null;
let syncConfig = null;
let isSyncing = false;
let syncQueued = false;
let pendingSync = false;
let syncDebounceTimer = null;

let lockTimer = null;
let lastActiveAt = Date.now();
let hiddenAt = null;
let clipboardTimer = null;
let toastTimer = null;
let deferredInstallPrompt = null;

let activeTab = 'credit'; // 'credit' | 'debit' | 'vouchers' | 'lounge'
let showArchive = false;
let searchQuery = '';
let selectedBankFilter = 'all';
let selectedOwnerFilter = 'all';
let selectedNetworkFilter = 'all';
let selectedVoucherFilter = 'all';
let modalCardType = 'credit';

const revealedUntil = {};

// Auth DOM
const authScreen = document.getElementById('auth-screen');
const vaultScreen = document.getElementById('vault-screen');
const authTitle = document.getElementById('auth-title');
const authSubtitle = document.getElementById('auth-subtitle');
const authForm = document.getElementById('auth-form');
const passwordInput = document.getElementById('password-input');
const confirmGroup = document.getElementById('confirm-group');
const confirmInput = document.getElementById('confirm-input');
const authError = document.getElementById('auth-error');
const authBtn = document.getElementById('auth-btn');
const resetBtn = document.getElementById('reset-btn');

const setupSyncToggle = document.getElementById('setup-sync-toggle');
const setupSyncForm = document.getElementById('setup-sync-form');
const setupSyncOwner = document.getElementById('setup-sync-owner');
const setupSyncRepo = document.getElementById('setup-sync-repo');
const setupSyncToken = document.getElementById('setup-sync-token');
const setupSyncPass = document.getElementById('setup-sync-pass');
const setupSyncError = document.getElementById('setup-sync-error');
const setupSyncBtn = document.getElementById('setup-sync-btn');

const setupRestoreToggle = document.getElementById('setup-restore-toggle');
const setupRestoreForm = document.getElementById('setup-restore-form');
const setupRestoreFile = document.getElementById('setup-restore-file');
const setupRestorePass = document.getElementById('setup-restore-pass');
const setupRestoreError = document.getElementById('setup-restore-error');
const setupRestoreBtn = document.getElementById('setup-restore-btn');

// Top bar & tabs DOM
const syncStatusPill = document.getElementById('sync-status-pill');
const searchToggleBtn = document.getElementById('search-toggle-btn');
const settingsBtn = document.getElementById('settings-btn');
const archiveToggleBtn = document.getElementById('archive-toggle-btn');
const themeToggleBtn = document.getElementById('theme-toggle-btn');
const lockBtn = document.getElementById('lock-btn');
const addBtn = document.getElementById('add-btn');

const searchBarWrap = document.getElementById('search-bar-wrap');
const searchInput = document.getElementById('search-input');
const searchClearBtn = document.getElementById('search-clear-btn');
const archiveBanner = document.getElementById('archive-banner');
const exitArchiveBtn = document.getElementById('exit-archive-btn');

const tabBtns = document.querySelectorAll('.tab-btn');
const countCreditEl = document.getElementById('count-credit');
const countDebitEl = document.getElementById('count-debit');
const countVouchersEl = document.getElementById('count-vouchers');
const countLoungeEl = document.getElementById('count-lounge');

const dueAlertStrip = document.getElementById('due-alert-strip');
const cardFiltersEl = document.getElementById('card-filters');
const voucherSummaryEl = document.getElementById('voucher-summary');
const vsumBalanceEl = document.getElementById('vsum-balance');
const vsumExpiringBtn = document.getElementById('vsum-expiring-btn');
const vsumExpiringEl = document.getElementById('vsum-expiring');
const voucherFiltersEl = document.getElementById('voucher-filters');
const bankFilterBtn = document.getElementById('bank-filter-btn');
const bankFilterIcon = document.getElementById('bank-filter-icon');
const bankFilterLabel = document.getElementById('bank-filter-label');
const bankFilterCount = document.getElementById('bank-filter-count');
const ownerFilterBtn = document.getElementById('owner-filter-btn');
const ownerFilterLabel = document.getElementById('owner-filter-label');
const ownerFilterCount = document.getElementById('owner-filter-count');
const networkFilterBtn = document.getElementById('network-filter-btn');
const networkFilterLabel = document.getElementById('network-filter-label');
const voucherFilterBtns = document.querySelectorAll('[data-vfilter]');
const vaultListEl = document.getElementById('vault-list');

const ownerModal = document.getElementById('owner-modal');
const ownerModalClose = document.getElementById('owner-modal-close');
const ownerSheetList = document.getElementById('owner-sheet-list');
const manageRelationsLink = document.getElementById('manage-relations-link');

const filterModal = document.getElementById('filter-modal');
const filterModalClose = document.getElementById('filter-modal-close');
const bankSheetGrid = document.getElementById('bank-sheet-grid');
const networkSheetPills = document.getElementById('network-sheet-pills');

// Card Modal DOM
const cardModal = document.getElementById('card-modal');
const cardModalTitle = document.getElementById('card-modal-title');
const cardModalClose = document.getElementById('card-modal-close');
const cardForm = document.getElementById('card-form');
const cardIdInput = document.getElementById('card-id');
const cardBankInput = document.getElementById('card-bank-input');
const bankDropdown = document.getElementById('bank-dropdown');
const cardNameInput = document.getElementById('card-name');
const typeCreditBtn = document.getElementById('type-credit-btn');
const typeDebitBtn = document.getElementById('type-debit-btn');
const cardNicknameInput = document.getElementById('card-nickname');
const cardOwnerInput = document.getElementById('card-owner');
const cardNetworkInput = document.getElementById('card-network');
const cardVariantInput = document.getElementById('card-variant');
const cardPrimaryToggle = document.getElementById('card-primary-toggle');
const cardVirtualToggle = document.getElementById('card-virtual-toggle');
const cardDualToggle = document.getElementById('card-dual-toggle');
const cardNumberInput = document.getElementById('card-number');
const cardExpiryInput = document.getElementById('card-expiry');
const cardCvvInput = document.getElementById('card-cvv');
const cardHolderInput = document.getElementById('card-holder');
const cardNotesInput = document.getElementById('card-notes');

// Card Billing, Fee & Lounge DOM
const billingAccordion = document.getElementById('billing-accordion');
const billingDatesRow = document.getElementById('billing-dates-row');
const cardBillDayInput = document.getElementById('card-bill-day');
const cardDueDayInput = document.getElementById('card-due-day');
const cardFeeTypeInput = document.getElementById('card-fee-type');
const feeRenewalWrap = document.getElementById('fee-renewal-wrap');
const cardRenewalMonthInput = document.getElementById('card-renewal-month');
const paidFeeFields = document.getElementById('paid-fee-fields');
const cardAnnualFeeInput = document.getElementById('card-annual-fee');
const cardWaiverSpendInput = document.getElementById('card-waiver-spend');

const loungeAccordion = document.getElementById('lounge-accordion');
const cardDomPeriodInput = document.getElementById('card-dom-period');
const domLimitWrap = document.getElementById('dom-limit-wrap');
const cardDomTotalInput = document.getElementById('card-dom-total');
const domUsedWrap = document.getElementById('dom-used-wrap');
const cardDomUsedInput = document.getElementById('card-dom-used');
const cardPpToggle = document.getElementById('card-pp-toggle');
const ppFields = document.getElementById('pp-fields');
const cardPpNumberInput = document.getElementById('card-pp-number');
const cardPpExpiryInput = document.getElementById('card-pp-expiry');
const cardIntlPeriodInput = document.getElementById('card-intl-period');
const intlCountsRow = document.getElementById('intl-counts-row');
const cardIntlTotalInput = document.getElementById('card-intl-total');
const cardIntlUsedInput = document.getElementById('card-intl-used');

const cardDeleteBtn = document.getElementById('card-delete-btn');
const cardSaveBtn = document.getElementById('card-save-btn');

// Voucher Modal + Smart Paste DOM
const voucherModal = document.getElementById('voucher-modal');
const voucherModalTitle = document.getElementById('voucher-modal-title');
const voucherModalClose = document.getElementById('voucher-modal-close');
const smartPasteWrap = document.getElementById('smart-paste-wrap');
const smartPasteClipBtn = document.getElementById('smart-paste-clip-btn');
const smartPasteInput = document.getElementById('smart-paste-input');
const smartPasteChips = document.getElementById('smart-paste-chips');
const smartPasteClearBtn = document.getElementById('smart-paste-clear-btn');
const smartPasteExtractBtn = document.getElementById('smart-paste-extract-btn');
const voucherForm = document.getElementById('voucher-form');
const voucherIdInput = document.getElementById('voucher-id');
const voucherBrandInput = document.getElementById('voucher-brand');
const voucherCodeInput = document.getElementById('voucher-code');
const voucherPinInput = document.getElementById('voucher-pin');
const voucherTotalInput = document.getElementById('voucher-total');
const voucherRemainingInput = document.getElementById('voucher-remaining');
const voucherExpiryInput = document.getElementById('voucher-expiry');
const voucherStatusInput = document.getElementById('voucher-status');
const voucherNotesInput = document.getElementById('voucher-notes');
const voucherDeleteBtn = document.getElementById('voucher-delete-btn');
const voucherSaveBtn = document.getElementById('voucher-save-btn');

// Settings Modal DOM
const settingsModal = document.getElementById('settings-modal');
const settingsModalClose = document.getElementById('settings-modal-close');

const syncDisconnectedView = document.getElementById('sync-disconnected-view');
const syncExpandBtn = document.getElementById('sync-expand-btn');
const syncConnectForm = document.getElementById('sync-connect-form');
const syncOwnerInput = document.getElementById('sync-owner-input');
const syncRepoInput = document.getElementById('sync-repo-input');
const syncTokenInput = document.getElementById('sync-token-input');
const syncConnectError = document.getElementById('sync-connect-error');
const syncCancelBtn = document.getElementById('sync-cancel-btn');
const syncConnectBtn = document.getElementById('sync-connect-btn');

const syncConnectedView = document.getElementById('sync-connected-view');
const syncRepoDisplay = document.getElementById('sync-repo-display');
const syncLastTimeEl = document.getElementById('sync-last-time');
const syncBadgeEl = document.getElementById('sync-badge');
const syncAutosyncToggle = document.getElementById('sync-autosync-toggle');
const syncNowBtn = document.getElementById('sync-now-btn');
const syncDisconnectBtn = document.getElementById('sync-disconnect-btn');

const autolockGrid = document.getElementById('autolock-grid');
const cpExpandBtn = document.getElementById('cp-expand-btn');
const changePassForm = document.getElementById('change-pass-form');
const cpCurrentInput = document.getElementById('cp-current');
const cpNewInput = document.getElementById('cp-new');
const cpConfirmInput = document.getElementById('cp-confirm');
const cpErrorEl = document.getElementById('cp-error');
const cpCancelBtn = document.getElementById('cp-cancel-btn');
const cpBtn = document.getElementById('cp-btn');
const settingsRelationsSection = document.getElementById('settings-relations-section');
const relationsChipList = document.getElementById('relations-chip-list');
const addRelationForm = document.getElementById('add-relation-form');
const newRelationInput = document.getElementById('new-relation-input');
const exportVaultBtn = document.getElementById('export-vault-btn');
const importExpandBtn = document.getElementById('import-expand-btn');
const importVaultForm = document.getElementById('import-vault-form');
const importFileInput = document.getElementById('import-file-input');
const importPasswordInput = document.getElementById('import-password-input');
const importModeSelect = document.getElementById('import-mode-select');
const importErrorEl = document.getElementById('import-error');
const importCancelBtn = document.getElementById('import-cancel-btn');
const importVaultBtn = document.getElementById('import-vault-btn');
const offlineStatusBadge = document.getElementById('offline-status-badge');
const pwaInstallBtn = document.getElementById('pwa-install-btn');

const toastEl = document.getElementById('toast');

// ---------- AUTO-LOCK PREFERENCE & BACKGROUND TRACKING ----------
function getAutoLockSec() {
  const saved = Number(localStorage.getItem(AUTO_LOCK_KEY));
  return ALLOWED_LOCK_SECS.includes(saved) ? saved : DEFAULT_LOCK_SEC;
}

function getAutoLockMs() {
  return getAutoLockSec() * 1000;
}

function formatLockLabel(sec) {
  if (sec < 60) return `${sec} seconds`;
  const mins = sec / 60;
  return mins === 1 ? '1 minute' : `${mins} minutes`;
}

function renderAutoLockPills() {
  const activeSec = getAutoLockSec();
  autolockGrid.querySelectorAll('[data-lock-sec]').forEach((btn) => {
    btn.classList.toggle('active', Number(btn.dataset.lockSec) === activeSec);
  });
}

autolockGrid.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-lock-sec]');
  if (!btn) return;
  const sec = Number(btn.dataset.lockSec);
  if (!ALLOWED_LOCK_SECS.includes(sec)) return;
  localStorage.setItem(AUTO_LOCK_KEY, String(sec));
  renderAutoLockPills();
  resetInactivityTimer();
  showToast(`Auto-lock set to ${formatLockLabel(sec)}`);
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (Object.keys(revealedUntil).length > 0) {
      Object.keys(revealedUntil).forEach((k) => delete revealedUntil[k]);
      if (currentVault) renderList();
    }
    if (currentVault) hiddenAt = Date.now();
  } else {
    if (!currentVault) return;
    const refTime = hiddenAt || lastActiveAt;
    hiddenAt = null;
    if (Date.now() - refTime >= getAutoLockMs()) {
      lockVault('Vault auto-locked');
    } else {
      resetInactivityTimer();
    }
  }
});

window.addEventListener('focus', () => {
  if (!currentVault) return;
  if (Date.now() - lastActiveAt >= getAutoLockMs()) {
    lockVault('Vault auto-locked');
  }
});

window.addEventListener('online', () => {
  if (currentVault && syncConfig && (pendingSync || syncConfig.autoSync !== false)) {
    runGithubSync({ silent: true });
  }
});

// ---------- SERVICE WORKER & PWA INSTALL ----------
if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      await navigator.serviceWorker.register('./sw.js');
      offlineStatusBadge.textContent = 'Offline Ready';
    } catch {
      offlineStatusBadge.textContent = 'Online Only';
    }
  });
} else {
  offlineStatusBadge.textContent = 'Unsupported';
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  pwaInstallBtn.classList.remove('hidden');
});

pwaInstallBtn.addEventListener('click', async () => {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  const result = await deferredInstallPrompt.userChoice;
  if (result.outcome === 'accepted') {
    showToast('App installed!');
    pwaInstallBtn.classList.add('hidden');
  }
  deferredInstallPrompt = null;
});

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  closeAllModals();
});

// ---------- HELPERS ----------
function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function makeId(prefix) {
  if (crypto.randomUUID) return `${prefix}_${crypto.randomUUID()}`;
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 3000);
}

function ordinalDay(n) {
  const num = Number(n);
  if (!num || num < 1 || num > 31) return '';
  const mod100 = num % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${num}th`;
  const mod10 = num % 10;
  if (mod10 === 1) return `${num}st`;
  if (mod10 === 2) return `${num}nd`;
  if (mod10 === 3) return `${num}rd`;
  return `${num}th`;
}

function getDaysUntilMonthlyDay(dayNum) {
  const day = Number(dayNum);
  if (!day || day < 1 || day > 31) return null;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const daysInThisMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  let target = new Date(now.getFullYear(), now.getMonth(), Math.min(day, daysInThisMonth));
  if (target < today) {
    const daysInNextMonth = new Date(now.getFullYear(), now.getMonth() + 2, 0).getDate();
    target = new Date(now.getFullYear(), now.getMonth() + 1, Math.min(day, daysInNextMonth));
  }
  return Math.round((target - today) / (1000 * 60 * 60 * 24));
}

function parseMmYyExpiry(mmyy) {
  const m = String(mmyy || '').match(/^(\d{2})\/(\d{2})$/);
  if (!m) return null;
  const month = Number(m[1]);
  const year = 2000 + Number(m[2]);
  if (month < 1 || month > 12) return null;
  const endOfMonth = new Date(year, month, 0, 23, 59, 59);
  return {
    expired: endOfMonth < new Date(),
    label: `${MONTH_SHORT[month - 1]} ${year}`
  };
}

function formatCompactINR(val) {
  const num = Number(val) || 0;
  if (num >= 100000) {
    const lakhs = num / 100000;
    return '₹' + (Number.isInteger(lakhs) ? lakhs : lakhs.toFixed(1).replace(/\.0$/, '')) + 'L';
  }
  if (num >= 10000) {
    const k = num / 1000;
    return '₹' + (Number.isInteger(k) ? k : k.toFixed(1).replace(/\.0$/, '')) + 'k';
  }
  return '₹' + num.toLocaleString('en-IN', { maximumFractionDigits: 0 });
}

function formatNetworkBadge(card) {
  const net = (card.network || '').trim();
  const variant = (card.variant || '').trim();
  if (!net) return '';
  if (!variant || variant === 'Other' || variant === 'Standard') return net;
  return `${net} ${variant}`;
}

function cardHasLounge(card) {
  const dom = card.lounge?.domestic;
  const pp = card.lounge?.priorityPass;
  const hasDom = dom && dom.period && dom.period !== 'none' && (dom.period === 'unlimited' || Number(dom.total) > 0);
  const hasPp = Boolean(pp && pp.enabled);
  return Boolean(hasDom || hasPp);
}

function formatSyncTime(iso) {
  if (!iso) return 'Not synced yet';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Synced';
  return `Last synced ${d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  })}`;
}

function normalizeRelations(savedRelations, cards) {
  const base =
    Array.isArray(savedRelations) && savedRelations.length > 0
      ? [...savedRelations]
      : [...DEFAULT_RELATIONS];

  const seen = new Set(['self']);
  const result = ['Self'];

  const addUnique = (name) => {
    const clean = String(name || '').trim();
    if (!clean) return;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(clean);
    }
  };

  base.forEach(addUnique);
  (cards || []).forEach((c) => addUnique(c.owner));
  return result;
}

function getAllRelationCounts() {
  const counts = {};
  (currentVault?.cards || []).forEach((c) => {
    const owner = c.owner || 'Self';
    counts[owner] = (counts[owner] || 0) + 1;
  });
  return counts;
}

function getBankStyle(bankName) {
  const lower = (bankName || '').trim().toLowerCase();
  const match = BANKS.find(
    (b) =>
      b.name.toLowerCase() === lower ||
      b.short.toLowerCase() === lower ||
      b.code.toLowerCase() === lower
  );
  if (match) return match;

  const initials = (bankName || 'BK')
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 3)
    .toUpperCase();

  return {
    name: bankName || 'Bank',
    short: bankName || 'Bank',
    code: initials || 'BK',
    gradient: 'linear-gradient(135deg, #4f46e5, #312e81)',
    color: '#4f46e5'
  };
}

function getBrandGradient(brandName) {
  const lower = (brandName || '').toLowerCase();
  for (const key of Object.keys(BRAND_STYLES)) {
    if (lower.includes(key)) return BRAND_STYLES[key];
  }
  return 'linear-gradient(135deg, #6d28d9, #4338ca)';
}

function formatCardNumber(raw) {
  const digits = String(raw || '').replace(/\D/g, '').slice(0, 19);
  if (digits.length === 15) {
    return `${digits.slice(0, 4)} ${digits.slice(4, 10)} ${digits.slice(10)}`;
  }
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

function maskCardNumber(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length <= 4) return digits;
  const last4 = digits.slice(-4);
  if (digits.length === 15) return `•••• •••••• •${last4}`;
  return `•••• •••• •••• ${last4}`;
}

function maskName(name) {
  return String(name || '')
    .trim()
    .split(/\s+/)
    .map((part) => (part.length <= 1 ? part : part[0] + '•'.repeat(Math.min(part.length - 1, 5))))
    .join(' ');
}

function maskCode(code) {
  const clean = String(code || '').trim();
  if (clean.length <= 4) return '••••';
  return `•••• •••• ${clean.slice(-4)}`;
}

function formatINR(val) {
  const num = Number(val) || 0;
  return '₹' + num.toLocaleString('en-IN', { maximumFractionDigits: 2 });
}

function getDaysUntil(dateStr) {
  if (!dateStr) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dateStr + 'T00:00:00');
  if (Number.isNaN(target.getTime())) return null;
  return Math.ceil((target - today) / (1000 * 60 * 60 * 24));
}

function isRevealed(id) {
  return Boolean(revealedUntil[id] && revealedUntil[id] > Date.now());
}

async function copySecret(value, label) {
  const text = String(value || '').trim();
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }
  showToast(`Copied ${label} · auto-clears in 45s`);

  clearTimeout(clipboardTimer);
  clipboardTimer = setTimeout(async () => {
    try {
      if (document.hasFocus()) await navigator.clipboard.writeText(' ');
    } catch {
      // Browser may restrict background clipboard writes
    }
  }, CLIPBOARD_CLEAR_MS);
}

// ---------- THEME ----------
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  themeToggleBtn.textContent = theme === 'dark' ? '☀️' : '🌙';
  localStorage.setItem(THEME_KEY, theme);
}

applyTheme(localStorage.getItem(THEME_KEY) || 'light');

themeToggleBtn.addEventListener('click', () => {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  applyTheme(next);
});

// ---------- GITHUB ENCRYPTED SYNC ENGINE ----------
async function saveEncryptedSyncConfig(cfg) {
  if (!masterPassword) return;
  if (!cfg) {
    localStorage.removeItem(SYNC_STORAGE_KEY);
    return;
  }
  const encrypted = await encryptVault(cfg, masterPassword);
  localStorage.setItem(SYNC_STORAGE_KEY, encrypted);
}

async function loadEncryptedSyncConfig(password) {
  const raw = localStorage.getItem(SYNC_STORAGE_KEY);
  if (!raw) return null;
  try {
    const cfg = await decryptVault(raw, password);
    if (cfg && cfg.owner && cfg.repo && cfg.token) return cfg;
  } catch {
    // Ignore unreadable stale sync config
  }
  return null;
}

function setSyncPillState(state, label) {
  if (!syncConfig) {
    syncStatusPill.classList.add('hidden');
    return;
  }
  syncStatusPill.classList.remove('hidden', 'is-synced', 'is-syncing', 'is-pending', 'is-error');
  if (state) syncStatusPill.classList.add(`is-${state}`);
  syncStatusPill.textContent = label;
}

function renderSyncSettingsUI() {
  if (syncConfig) {
    syncDisconnectedView.classList.add('hidden');
    syncConnectedView.classList.remove('hidden');
    syncRepoDisplay.textContent = `${syncConfig.owner}/${syncConfig.repo}`;
    syncLastTimeEl.textContent = formatSyncTime(syncConfig.lastSyncedAt);
    syncAutosyncToggle.checked = syncConfig.autoSync !== false;
    syncBadgeEl.textContent = pendingSync ? 'Pending' : 'Connected';
  } else {
    syncConnectedView.classList.add('hidden');
    syncDisconnectedView.classList.remove('hidden');
    collapseSyncConnectForm();
  }
}

function collapseSyncConnectForm() {
  syncConnectForm.reset();
  syncRepoInput.value = 'card-vault-data';
  syncConnectError.classList.add('hidden');
  syncConnectForm.classList.add('hidden');
  syncExpandBtn.classList.remove('hidden');
}

function scheduleAutoSync() {
  if (!syncConfig || syncConfig.autoSync === false) return;
  if (!navigator.onLine) {
    pendingSync = true;
    setSyncPillState('pending', '☁️ Pending');
    renderSyncSettingsUI();
    return;
  }
  clearTimeout(syncDebounceTimer);
  syncDebounceTimer = setTimeout(() => runGithubSync({ silent: true }), 1400);
}

async function runGithubSync({ silent = false, forcePush = false } = {}) {
  if (!currentVault || !masterPassword || !syncConfig) return;

  if (!navigator.onLine) {
    pendingSync = true;
    setSyncPillState('pending', '☁️ Offline');
    if (!silent) showToast('Offline — changes will sync when back online');
    return;
  }

  if (isSyncing) {
    syncQueued = true;
    return;
  }

  isSyncing = true;
  setSyncPillState('syncing', '↻ Syncing');
  syncNowBtn.disabled = true;
  syncNowBtn.textContent = 'Syncing...';

  try {
    let attempts = 0;
    let done = false;

    while (!done && attempts < 2) {
      attempts += 1;
      const remote = await fetchRemoteVaultFile(syncConfig);

      if (!remote) {
        const encryptedLocal = await encryptVault(currentVault, masterPassword);
        localStorage.setItem(STORAGE_KEY, encryptedLocal);
        const pushed = await pushRemoteVaultFile(syncConfig, encryptedLocal, null);
        syncConfig.lastSha = pushed.sha;
        syncConfig.lastSyncedAt = new Date().toISOString();
        await saveEncryptedSyncConfig(syncConfig);
        done = true;
        if (!silent) showToast('Encrypted vault uploaded to GitHub');
        break;
      }

      if (forcePush) {
        const encryptedLocal = await encryptVault(currentVault, masterPassword);
        localStorage.setItem(STORAGE_KEY, encryptedLocal);
        const pushed = await pushRemoteVaultFile(syncConfig, encryptedLocal, remote.sha);
        syncConfig.lastSha = pushed.sha;
        syncConfig.lastSyncedAt = new Date().toISOString();
        await saveEncryptedSyncConfig(syncConfig);
        done = true;
        if (!silent) showToast('Re-encrypted vault synced to GitHub');
        break;
      }

      let remoteVault;
      try {
        remoteVault = await decryptVault(remote.encryptedText, masterPassword);
      } catch {
        throw new Error('Remote vault uses a different Master Password. Update password or check repo.');
      }

      const { merged, localChanged, remoteChanged } = mergeVaultPayloads(
        currentVault,
        remoteVault,
        normalizeRelations
      );

      if (localChanged) {
        currentVault = merged;
        const encryptedMerged = await encryptVault(currentVault, masterPassword);
        localStorage.setItem(STORAGE_KEY, encryptedMerged);
        renderAll();
      }

      if (remoteChanged) {
        try {
          const encryptedMerged = await encryptVault(merged, masterPassword);
          localStorage.setItem(STORAGE_KEY, encryptedMerged);
          const pushed = await pushRemoteVaultFile(syncConfig, encryptedMerged, remote.sha);
          syncConfig.lastSha = pushed.sha;
        } catch (err) {
          if (err.code === 409 && attempts < 2) continue;
          throw err;
        }
      } else {
        syncConfig.lastSha = remote.sha;
      }

      syncConfig.lastSyncedAt = new Date().toISOString();
      await saveEncryptedSyncConfig(syncConfig);
      done = true;

      if (!silent) {
        showToast(localChanged ? 'Synced & pulled latest changes' : 'Vault is up to date');
      }
    }

    pendingSync = false;
    setSyncPillState('synced', '☁️ Synced');
    renderSyncSettingsUI();
  } catch (err) {
    setSyncPillState('error', '⚠ Sync err');
    if (!silent) showToast(err.message || 'GitHub sync failed');
  } finally {
    isSyncing = false;
    syncNowBtn.disabled = false;
    syncNowBtn.textContent = 'Sync now';

    if (syncQueued) {
      syncQueued = false;
      runGithubSync({ silent: true });
    }
  }
}

syncStatusPill.addEventListener('click', () => runGithubSync({ silent: false }));
syncNowBtn.addEventListener('click', () => runGithubSync({ silent: false }));

syncExpandBtn.addEventListener('click', () => {
  syncExpandBtn.classList.add('hidden');
  syncConnectForm.classList.remove('hidden');
  syncOwnerInput.focus();
});

syncCancelBtn.addEventListener('click', collapseSyncConnectForm);

syncConnectForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  syncConnectError.classList.add('hidden');

  const owner = syncOwnerInput.value.trim();
  const repo = syncRepoInput.value.trim();
  const token = syncTokenInput.value.trim();
  if (!owner || !repo || !token) return;

  syncConnectBtn.disabled = true;
  syncConnectBtn.textContent = 'Verifying...';

  const candidate = {
    owner,
    repo,
    path: 'vault.enc',
    token,
    autoSync: true,
    lastSha: null,
    lastSyncedAt: null
  };

  try {
    await verifyGithubRepo(candidate);
    syncConfig = candidate;
    await saveEncryptedSyncConfig(syncConfig);
    collapseSyncConnectForm();
    renderSyncSettingsUI();
    await runGithubSync({ silent: false });
  } catch (err) {
    syncConnectError.textContent = err.message || 'Could not connect to GitHub repo.';
    syncConnectError.classList.remove('hidden');
  } finally {
    syncConnectBtn.disabled = false;
    syncConnectBtn.textContent = 'Connect & sync';
  }
});

syncAutosyncToggle.addEventListener('change', async () => {
  if (!syncConfig) return;
  syncConfig.autoSync = syncAutosyncToggle.checked;
  await saveEncryptedSyncConfig(syncConfig);
  showToast(syncConfig.autoSync ? 'Auto-sync enabled' : 'Auto-sync paused (manual sync only)');
});

syncDisconnectBtn.addEventListener('click', async () => {
  if (!confirm('Disconnect GitHub Sync on this device? Your local vault and GitHub file remain untouched.')) {
    return;
  }
  syncConfig = null;
  pendingSync = false;
  clearTimeout(syncDebounceTimer);
  localStorage.removeItem(SYNC_STORAGE_KEY);
  setSyncPillState(null, '');
  renderSyncSettingsUI();
  showToast('GitHub Sync disconnected');
});

// ---------- AUTH & STORAGE ----------
function isSetupMode() {
  return !localStorage.getItem(STORAGE_KEY);
}

function showError(msg) {
  authError.textContent = msg;
  authError.classList.remove('hidden');
}

function clearError() {
  authError.textContent = '';
  authError.classList.add('hidden');
}

function closeAllModals() {
  [ownerModal, filterModal, cardModal, voucherModal, settingsModal].forEach((m) =>
    m.classList.add('hidden')
  );
  collapseChangePassword();
  collapseImportForm();
  collapseSyncConnectForm();
}

function renderAuthScreen() {
  authScreen.classList.remove('hidden');
  vaultScreen.classList.add('hidden');
  closeAllModals();
  passwordInput.value = '';
  confirmInput.value = '';
  setupSyncForm.classList.add('hidden');
  setupSyncForm.reset();
  setupSyncRepo.value = 'card-vault-data';
  setupSyncError.classList.add('hidden');
  setupRestoreForm.classList.add('hidden');
  setupRestoreForm.reset();
  setupRestoreError.classList.add('hidden');
  clearError();

  if (isSetupMode()) {
    authTitle.textContent = 'Create Your Vault';
    authSubtitle.textContent =
      'Set a strong Master Password. It encrypts every card and voucher on this device and cannot be recovered if lost.';
    confirmGroup.classList.remove('hidden');
    confirmInput.required = true;
    authBtn.textContent = 'Create & Encrypt Vault';
    resetBtn.classList.add('hidden');
    setupSyncToggle.classList.remove('hidden');
    setupRestoreToggle.classList.remove('hidden');
  } else {
    authTitle.textContent = 'Welcome Back';
    authSubtitle.textContent = 'Enter your Master Password to unlock your cards and vouchers.';
    confirmGroup.classList.add('hidden');
    confirmInput.required = false;
    authBtn.textContent = 'Unlock Vault';
    resetBtn.classList.remove('hidden');
    setupSyncToggle.classList.add('hidden');
    setupRestoreToggle.classList.add('hidden');
  }

  if (!window.crypto || !window.crypto.subtle) {
    showError('Encryption requires HTTPS (GitHub Pages) or localhost.');
    authBtn.disabled = true;
  }
}

async function saveVault({ skipSync = false } = {}) {
  if (!currentVault || !masterPassword) return;
  currentVault.updatedAt = new Date().toISOString();
  const encrypted = await encryptVault(currentVault, masterPassword);
  localStorage.setItem(STORAGE_KEY, encrypted);
  if (!skipSync) scheduleAutoSync();
}

async function openVault(vaultData, password, preloadedSyncCfg = null) {
  const cards = Array.isArray(vaultData.cards) ? vaultData.cards : [];
  const vouchers = Array.isArray(vaultData.vouchers) ? vaultData.vouchers : [];
  currentVault = {
    cards,
    vouchers,
    relations: normalizeRelations(vaultData.relations, cards),
    deletedIds: vaultData.deletedIds && typeof vaultData.deletedIds === 'object' ? vaultData.deletedIds : {},
    updatedAt: vaultData.updatedAt || new Date().toISOString()
  };
  masterPassword = password;
  lastActiveAt = Date.now();
  hiddenAt = null;
  pendingSync = false;

  syncConfig = preloadedSyncCfg || (await loadEncryptedSyncConfig(password));
  if (syncConfig) {
    setSyncPillState('synced', '☁️ Synced');
  } else {
    setSyncPillState(null, '');
  }

  authScreen.classList.add('hidden');
  vaultScreen.classList.remove('hidden');

  renderAll();
  resetInactivityTimer();

  if (syncConfig && syncConfig.autoSync !== false && !preloadedSyncCfg) {
    runGithubSync({ silent: true });
  }
}

function lockVault(toastMsg = '') {
  currentVault = null;
  masterPassword = null;
  syncConfig = null;
  isSyncing = false;
  syncQueued = false;
  pendingSync = false;
  hiddenAt = null;
  clearTimeout(lockTimer);
  clearTimeout(syncDebounceTimer);
  Object.keys(revealedUntil).forEach((k) => delete revealedUntil[k]);
  vaultListEl.innerHTML = '';
  setSyncPillState(null, '');
  renderAuthScreen();
  if (toastMsg) showToast(toastMsg);
}

function resetInactivityTimer() {
  if (!currentVault) return;
  lastActiveAt = Date.now();
  clearTimeout(lockTimer);
  lockTimer = setTimeout(() => lockVault('Vault auto-locked'), getAutoLockMs());
}

authForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearError();
  const password = passwordInput.value;

  if (isSetupMode()) {
    if (password.length < 8) {
      showError('Use at least 8 characters for your Master Password.');
      return;
    }
    if (password !== confirmInput.value) {
      showError('Passwords do not match.');
      return;
    }

    authBtn.disabled = true;
    authBtn.textContent = 'Encrypting...';
    try {
      const emptyVault = {
        cards: [],
        vouchers: [],
        relations: [...DEFAULT_RELATIONS],
        deletedIds: {},
        updatedAt: new Date().toISOString()
      };
      const encrypted = await encryptVault(emptyVault, password);
      localStorage.setItem(STORAGE_KEY, encrypted);
      await openVault(emptyVault, password);
    } catch {
      showError('Could not initialize vault.');
    } finally {
      authBtn.disabled = false;
    }
  } else {
    authBtn.disabled = true;
    authBtn.textContent = 'Decrypting...';
    try {
      const encrypted = localStorage.getItem(STORAGE_KEY);
      const decrypted = await decryptVault(encrypted, password);
      await openVault(decrypted, password);
    } catch {
      showError('Incorrect password. Please try again.');
      authBtn.textContent = 'Unlock Vault';
    } finally {
      authBtn.disabled = false;
    }
  }
});

setupSyncToggle.addEventListener('click', () => {
  setupSyncForm.classList.toggle('hidden');
  setupRestoreForm.classList.add('hidden');
});

setupSyncForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  setupSyncError.classList.add('hidden');

  const owner = setupSyncOwner.value.trim();
  const repo = setupSyncRepo.value.trim();
  const token = setupSyncToken.value.trim();
  const pass = setupSyncPass.value;
  if (!owner || !repo || !token || !pass) return;

  setupSyncBtn.disabled = true;
  setupSyncBtn.textContent = 'Connecting to GitHub...';

  const cfg = {
    owner,
    repo,
    path: 'vault.enc',
    token,
    autoSync: true,
    lastSha: null,
    lastSyncedAt: null
  };

  try {
    await verifyGithubRepo(cfg);
    const remote = await fetchRemoteVaultFile(cfg);
    if (!remote) {
      throw new Error('No vault.enc found in this repo yet. Connect and sync from your first device first.');
    }

    let decrypted;
    try {
      decrypted = await decryptVault(remote.encryptedText, pass);
    } catch {
      throw new Error('Incorrect Master Password for the remote vault.');
    }

    const reEncrypted = await encryptVault(decrypted, pass);
    localStorage.setItem(STORAGE_KEY, reEncrypted);

    cfg.lastSha = remote.sha;
    cfg.lastSyncedAt = new Date().toISOString();
    const encCfg = await encryptVault(cfg, pass);
    localStorage.setItem(SYNC_STORAGE_KEY, encCfg);

    await openVault(decrypted, pass, cfg);
    showToast('Synced & unlocked from GitHub!');
  } catch (err) {
    setupSyncError.textContent = err.message || 'Could not pull vault from GitHub.';
    setupSyncError.classList.remove('hidden');
  } finally {
    setupSyncBtn.disabled = false;
    setupSyncBtn.textContent = 'Pull & Unlock from GitHub';
  }
});

setupRestoreToggle.addEventListener('click', () => {
  setupRestoreForm.classList.toggle('hidden');
  setupSyncForm.classList.add('hidden');
});

setupRestoreForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  setupRestoreError.classList.add('hidden');

  const file = setupRestoreFile.files[0];
  const pass = setupRestorePass.value;
  if (!file || !pass) return;

  setupRestoreBtn.disabled = true;
  setupRestoreBtn.textContent = 'Decrypting backup...';

  try {
    const rawText = await file.text();
    const decrypted = await decryptVault(rawText, pass);
    if (!decrypted || (!Array.isArray(decrypted.cards) && !Array.isArray(decrypted.vouchers))) {
      throw new Error('Invalid vault format');
    }
    const reEncrypted = await encryptVault(decrypted, pass);
    localStorage.setItem(STORAGE_KEY, reEncrypted);
    await openVault(decrypted, pass);
    showToast('Backup restored & unlocked!');
  } catch {
    setupRestoreError.textContent = 'Wrong password or invalid .vault file.';
    setupRestoreError.classList.remove('hidden');
  } finally {
    setupRestoreBtn.disabled = false;
    setupRestoreBtn.textContent = 'Decrypt & Restore Vault';
  }
});

lockBtn.addEventListener('click', () => lockVault());

resetBtn.addEventListener('click', () => {
  if (confirm('Delete the local vault and sync config from this browser? Your GitHub backup (if enabled) stays safe.')) {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(SYNC_STORAGE_KEY);
    renderAuthScreen();
  }
});

// ---------- SETTINGS: PASSWORD EYE TOGGLES, COLLAPSIBLES & RELATIONS ----------
function initPasswordEyeButtons() {
  document.querySelectorAll('.pw-eye-btn').forEach((btn) => {
    btn.innerHTML = EYE_OPEN_SVG;
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.togglePw);
      if (!target) return;
      const showing = target.type === 'text';
      target.type = showing ? 'password' : 'text';
      btn.innerHTML = showing ? EYE_OPEN_SVG : EYE_OFF_SVG;
      btn.setAttribute('aria-label', showing ? 'Show' : 'Hide');
    });
  });
}

initPasswordEyeButtons();

function resetPasswordInputTypes() {
  ['cp-current', 'cp-new', 'cp-confirm', 'sync-token-input'].forEach((id) => {
    const input = document.getElementById(id);
    if (input) input.type = 'password';
  });
  document.querySelectorAll('.pw-eye-btn').forEach((btn) => {
    btn.innerHTML = EYE_OPEN_SVG;
  });
}

function collapseChangePassword() {
  changePassForm.reset();
  resetPasswordInputTypes();
  cpErrorEl.classList.add('hidden');
  changePassForm.classList.add('hidden');
  cpExpandBtn.classList.remove('hidden');
}

function collapseImportForm() {
  importVaultForm.reset();
  importErrorEl.classList.add('hidden');
  importVaultForm.classList.add('hidden');
  importExpandBtn.classList.remove('hidden');
}

cpExpandBtn.addEventListener('click', () => {
  cpExpandBtn.classList.add('hidden');
  changePassForm.classList.remove('hidden');
  cpCurrentInput.focus();
});

cpCancelBtn.addEventListener('click', collapseChangePassword);

importExpandBtn.addEventListener('click', () => {
  importExpandBtn.classList.add('hidden');
  importVaultForm.classList.remove('hidden');
});

importCancelBtn.addEventListener('click', collapseImportForm);

function renderSettingsRelations() {
  if (!currentVault) return;
  const counts = getAllRelationCounts();

  relationsChipList.innerHTML = currentVault.relations
    .map((rel) => {
      const count = counts[rel] || 0;
      const isSelf = rel.toLowerCase() === 'self';
      return `
        <span class="rel-chip ${isSelf ? 'is-self' : ''}">
          <span>${esc(rel)}</span>
          <span class="rel-chip-count">${count}</span>
          ${
            isSelf
              ? ''
              : `<button type="button" class="rel-chip-del ${count > 0 ? 'is-locked' : ''}" data-remove-rel="${esc(rel)}" aria-label="Remove ${esc(rel)}" title="${count > 0 ? 'Move cards off this relation first' : 'Remove relation'}">✕</button>`
          }
        </span>`;
    })
    .join('');
}

relationsChipList.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-remove-rel]');
  if (!btn || !currentVault) return;

  const rel = btn.dataset.removeRel;
  if (rel.toLowerCase() === 'self') return;

  const counts = getAllRelationCounts();
  const usedCount = counts[rel] || 0;
  if (usedCount > 0) {
    showToast(`Move ${usedCount} card${usedCount > 1 ? 's' : ''} off "${rel}" before removing`);
    return;
  }

  currentVault.relations = currentVault.relations.filter((r) => r !== rel);
  if (selectedOwnerFilter === rel) selectedOwnerFilter = 'all';
  await saveVault();
  renderSettingsRelations();
  renderAll();
  showToast(`Removed "${rel}"`);
});

addRelationForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!currentVault) return;

  const raw = newRelationInput.value.trim();
  if (!raw) return;

  const exists = currentVault.relations.some((r) => r.toLowerCase() === raw.toLowerCase());
  if (exists) {
    showToast(`"${raw}" already exists`);
    return;
  }

  currentVault.relations.push(raw);
  newRelationInput.value = '';
  await saveVault();
  renderSettingsRelations();
  renderAll();
  showToast(`Added "${raw}"`);
});

function openSettingsModal(scrollToRelations = false) {
  collapseChangePassword();
  collapseImportForm();
  renderSyncSettingsUI();
  newRelationInput.value = '';
  renderAutoLockPills();
  renderSettingsRelations();
  settingsModal.classList.remove('hidden');

  if (scrollToRelations) {
    setTimeout(() => {
      settingsRelationsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  }
}

settingsBtn.addEventListener('click', () => openSettingsModal(false));

manageRelationsLink.addEventListener('click', () => {
  ownerModal.classList.add('hidden');
  openSettingsModal(true);
});

settingsModalClose.addEventListener('click', () => {
  settingsModal.classList.add('hidden');
  collapseChangePassword();
  collapseImportForm();
  collapseSyncConnectForm();
});
settingsModal.addEventListener('click', (e) => {
  if (e.target === settingsModal) {
    settingsModal.classList.add('hidden');
    collapseChangePassword();
    collapseImportForm();
    collapseSyncConnectForm();
  }
});

exportVaultBtn.addEventListener('click', async () => {
  if (!currentVault || !masterPassword) return;
  try {
    await saveVault({ skipSync: true });
    const rawStored = localStorage.getItem(STORAGE_KEY);
    const payload = JSON.parse(rawStored);
    payload.app = 'card-voucher-vault';
    payload.exportedAt = new Date().toISOString();

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const today = new Date().toISOString().slice(0, 10);

    const a = document.createElement('a');
    a.href = url;
    a.download = `card-vault-backup-${today}.vault`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    showToast('Encrypted .vault backup downloaded');
  } catch {
    showToast('Could not export backup');
  }
});

function mergeById(existingList, incomingList) {
  const map = new Map();
  existingList.forEach((item) => map.set(item.id, item));
  let addedCount = 0;
  incomingList.forEach((item) => {
    if (!item || !item.id) return;
    if (!map.has(item.id)) addedCount += 1;
    map.set(item.id, item);
  });
  return { merged: Array.from(map.values()), addedCount };
}

importVaultForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  importErrorEl.classList.add('hidden');

  const file = importFileInput.files[0];
  const backupPass = importPasswordInput.value;
  const mode = importModeSelect.value;
  if (!file || !backupPass) return;

  if (mode === 'replace' && !confirm('Replace ALL current cards and vouchers on this device with the backup?')) {
    return;
  }

  importVaultBtn.disabled = true;
  importVaultBtn.textContent = 'Decrypting...';

  try {
    const text = await file.text();
    const incoming = await decryptVault(text, backupPass);
    const inCards = Array.isArray(incoming.cards) ? incoming.cards : [];
    const inVouchers = Array.isArray(incoming.vouchers) ? incoming.vouchers : [];
    const inRelations = Array.isArray(incoming.relations) ? incoming.relations : [];

    if (mode === 'replace') {
      currentVault.cards = inCards;
      currentVault.vouchers = inVouchers;
      currentVault.relations = normalizeRelations(inRelations, inCards);
      currentVault.deletedIds = incoming.deletedIds || {};
      await saveVault();
      showToast(`Vault replaced (${inCards.length} cards, ${inVouchers.length} vouchers)`);
    } else {
      const mergedCards = mergeById(currentVault.cards, inCards);
      const mergedVouchers = mergeById(currentVault.vouchers, inVouchers);
      currentVault.cards = mergedCards.merged;
      currentVault.vouchers = mergedVouchers.merged;
      currentVault.relations = normalizeRelations(
        [...currentVault.relations, ...inRelations],
        currentVault.cards
      );
      await saveVault();
      showToast(`Merged: +${mergedCards.addedCount} cards, +${mergedVouchers.addedCount} vouchers`);
    }

    collapseImportForm();
    settingsModal.classList.add('hidden');
    renderAll();
  } catch {
    importErrorEl.textContent = 'Incorrect backup password or corrupted .vault file.';
    importErrorEl.classList.remove('hidden');
  } finally {
    importVaultBtn.disabled = false;
    importVaultBtn.textContent = 'Import backup';
  }
});

changePassForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  cpErrorEl.classList.add('hidden');

  const curr = cpCurrentInput.value;
  const next = cpNewInput.value;
  const conf = cpConfirmInput.value;

  if (curr !== masterPassword) {
    cpErrorEl.textContent = 'Current password is incorrect.';
    cpErrorEl.classList.remove('hidden');
    return;
  }
  if (next.length < 8) {
    cpErrorEl.textContent = 'New password must be at least 8 characters.';
    cpErrorEl.classList.remove('hidden');
    return;
  }
  if (next !== conf) {
    cpErrorEl.textContent = 'New passwords do not match.';
    cpErrorEl.classList.remove('hidden');
    return;
  }

  cpBtn.disabled = true;
  cpBtn.textContent = 'Updating...';

  try {
    masterPassword = next;
    await saveVault({ skipSync: true });
    if (syncConfig) {
      await saveEncryptedSyncConfig(syncConfig);
      await runGithubSync({ silent: false, forcePush: true });
    }
    collapseChangePassword();
    showToast('Master password updated!');
  } catch {
    cpErrorEl.textContent = 'Could not update password.';
    cpErrorEl.classList.remove('hidden');
  } finally {
    cpBtn.disabled = false;
    cpBtn.textContent = 'Change password';
  }
});

// ---------- MODERN BOTTOM-SHEET FILTERS ----------
function getCardsInActiveTab() {
  if (!currentVault) return [];
  if (activeTab === 'lounge') {
    return currentVault.cards.filter((c) => Boolean(c.archived) === showArchive && cardHasLounge(c));
  }
  return currentVault.cards.filter(
    (c) => (c.type || 'credit') === activeTab && Boolean(c.archived) === showArchive
  );
}

function updateFilterTriggers() {
  const cardsInTab = getCardsInActiveTab();

  const validOwners = new Set([
    ...currentVault.relations,
    ...cardsInTab.map((c) => c.owner || 'Self')
  ]);
  if (selectedOwnerFilter !== 'all' && !validOwners.has(selectedOwnerFilter)) {
    selectedOwnerFilter = 'all';
  }

  const cardsForOwner =
    selectedOwnerFilter === 'all'
      ? cardsInTab
      : cardsInTab.filter((c) => (c.owner || 'Self') === selectedOwnerFilter);

  const validBanks = new Set(cardsForOwner.map((c) => c.bank).filter(Boolean));
  if (selectedBankFilter !== 'all' && !validBanks.has(selectedBankFilter)) {
    selectedBankFilter = 'all';
  }

  const validNetworks = new Set(cardsForOwner.map((c) => c.network || 'Other'));
  if (selectedNetworkFilter !== 'all' && !validNetworks.has(selectedNetworkFilter)) {
    selectedNetworkFilter = 'all';
  }

  if (selectedBankFilter === 'all') {
    bankFilterIcon.textContent = '▤';
    bankFilterIcon.style.background = '';
    bankFilterIcon.classList.remove('has-brand');
    bankFilterLabel.textContent = 'All banks';
    bankFilterCount.textContent = cardsForOwner.length;
    bankFilterBtn.classList.remove('is-filtered');
  } else {
    const style = getBankStyle(selectedBankFilter);
    const bankCount = cardsForOwner.filter((c) => c.bank === selectedBankFilter).length;
    bankFilterIcon.textContent = style.code.slice(0, 3);
    bankFilterIcon.style.background = style.color;
    bankFilterIcon.classList.add('has-brand');
    bankFilterLabel.textContent = style.short;
    bankFilterCount.textContent = bankCount;
    bankFilterBtn.classList.add('is-filtered');
  }

  if (selectedOwnerFilter === 'all') {
    ownerFilterLabel.textContent = 'Everyone';
    ownerFilterCount.textContent = cardsInTab.length;
    ownerFilterBtn.classList.remove('is-filtered');
  } else {
    ownerFilterLabel.textContent = selectedOwnerFilter;
    ownerFilterCount.textContent = cardsForOwner.length;
    ownerFilterBtn.classList.add('is-filtered');
  }

  if (selectedNetworkFilter === 'all') {
    networkFilterLabel.textContent = 'Network';
    networkFilterBtn.classList.remove('is-filtered');
  } else {
    networkFilterLabel.textContent = selectedNetworkFilter;
    networkFilterBtn.classList.add('is-filtered');
  }
}

function openOwnerSheet() {
  const cardsInTab = getCardsInActiveTab();
  const counts = {};
  cardsInTab.forEach((c) => {
    const owner = c.owner || 'Self';
    counts[owner] = (counts[owner] || 0) + 1;
  });

  const ordered = currentVault.relations.filter(
    (rel) => counts[rel] > 0 || selectedOwnerFilter === rel
  );
  const displayOwners = ordered.length > 0 ? ordered : currentVault.relations;

  let html = displayOwners
    .map((owner) => {
      const isSelected = selectedOwnerFilter === owner;
      return `
        <button type="button" class="owner-row ${isSelected ? 'active' : ''}" data-owner-pick="${esc(owner)}">
          <span class="owner-row-left">
            <span class="owner-icon-box">👤</span>
            <span>${esc(owner)}</span>
          </span>
          <span class="owner-row-right">
            <span class="row-count">${counts[owner] || 0}</span>
            ${isSelected ? '<span class="row-check">✓</span>' : ''}
          </span>
        </button>`;
    })
    .join('');

  const isEveryone = selectedOwnerFilter === 'all';
  html += `
    <button type="button" class="owner-row ${isEveryone ? 'active' : ''}" data-owner-pick="all">
      <span class="owner-row-left">
        <span class="owner-icon-box">▤</span>
        <span>Everyone</span>
      </span>
      <span class="owner-row-right">
        <span class="row-count">${cardsInTab.length}</span>
        ${isEveryone ? '<span class="row-check">✓</span>' : ''}
      </span>
    </button>`;

  ownerSheetList.innerHTML = html;
  ownerModal.classList.remove('hidden');
}

function openFilterSheet() {
  const cardsInTab = getCardsInActiveTab();
  const cardsForOwner =
    selectedOwnerFilter === 'all'
      ? cardsInTab
      : cardsInTab.filter((c) => (c.owner || 'Self') === selectedOwnerFilter);

  const bankCounts = {};
  cardsForOwner.forEach((c) => {
    const bank = c.bank || 'Other';
    bankCounts[bank] = (bankCounts[bank] || 0) + 1;
  });

  const sortedBanks = Object.keys(bankCounts).sort((a, b) =>
    getBankStyle(a).short.localeCompare(getBankStyle(b).short)
  );

  let bankHtml = `
    <button type="button" class="bank-pill-btn ${selectedBankFilter === 'all' ? 'active' : ''}" data-bank-filter-pick="all">
      <span class="bank-pill-all-icon">▤</span>
      <span class="bank-pill-name">All</span>
      <span class="bank-pill-count">${cardsForOwner.length}</span>
    </button>`;

  bankHtml += sortedBanks
    .map((bankName) => {
      const style = getBankStyle(bankName);
      const isSelected = selectedBankFilter === bankName;
      return `
        <button type="button" class="bank-pill-btn ${isSelected ? 'active' : ''}" data-bank-filter-pick="${esc(bankName)}">
          <span class="bank-badge" style="background:${style.color}">${esc(style.code)}</span>
          <span class="bank-pill-name">${esc(style.short)}</span>
          <span class="bank-pill-count">${bankCounts[bankName]}</span>
        </button>`;
    })
    .join('');

  bankSheetGrid.innerHTML = bankHtml;

  const netCounts = {};
  cardsForOwner.forEach((c) => {
    const net = c.network || 'Other';
    netCounts[net] = (netCounts[net] || 0) + 1;
  });

  const sortedNets = Object.keys(netCounts).sort();
  let netHtml = `
    <button type="button" class="net-pill-btn ${selectedNetworkFilter === 'all' ? 'active' : ''}" data-net-pick="all">
      <span>All networks</span>
      <span class="bank-pill-count">${cardsForOwner.length}</span>
    </button>`;

  netHtml += sortedNets
    .map((net) => {
      const isSelected = selectedNetworkFilter === net;
      return `
        <button type="button" class="net-pill-btn ${isSelected ? 'active' : ''}" data-net-pick="${esc(net)}">
          <span>${esc(net)}</span>
          <span class="bank-pill-count">${netCounts[net]}</span>
        </button>`;
    })
    .join('');

  networkSheetPills.innerHTML = netHtml;
  filterModal.classList.remove('hidden');
}

bankFilterBtn.addEventListener('click', openFilterSheet);
networkFilterBtn.addEventListener('click', openFilterSheet);
ownerFilterBtn.addEventListener('click', openOwnerSheet);

ownerModalClose.addEventListener('click', () => ownerModal.classList.add('hidden'));
ownerModal.addEventListener('click', (e) => {
  if (e.target === ownerModal) ownerModal.classList.add('hidden');
});

filterModalClose.addEventListener('click', () => filterModal.classList.add('hidden'));
filterModal.addEventListener('click', (e) => {
  if (e.target === filterModal) filterModal.classList.add('hidden');
});

ownerSheetList.addEventListener('click', (e) => {
  const row = e.target.closest('[data-owner-pick]');
  if (!row) return;
  selectedOwnerFilter = row.dataset.ownerPick;
  ownerModal.classList.add('hidden');
  renderAll();
});

bankSheetGrid.addEventListener('click', (e) => {
  const pill = e.target.closest('[data-bank-filter-pick]');
  if (!pill) return;
  selectedBankFilter = pill.dataset.bankFilterPick;
  filterModal.classList.add('hidden');
  renderAll();
});

networkSheetPills.addEventListener('click', (e) => {
  const pill = e.target.closest('[data-net-pick]');
  if (!pill) return;
  selectedNetworkFilter = pill.dataset.netPick;
  filterModal.classList.add('hidden');
  renderAll();
});

// ---------- UPCOMING DUE DATES BANNER & VOUCHER SUMMARY ----------
function renderDueAlertStrip() {
  if (!currentVault || activeTab !== 'credit' || showArchive) {
    dueAlertStrip.classList.add('hidden');
    return;
  }

  const upcoming = currentVault.cards
    .filter((c) => (c.type || 'credit') === 'credit' && !c.archived && c.dueDay)
    .map((c) => ({ card: c, days: getDaysUntilMonthlyDay(c.dueDay) }))
    .filter((x) => x.days !== null && x.days <= 5)
    .sort((a, b) => a.days - b.days);

  if (upcoming.length === 0) {
    dueAlertStrip.classList.add('hidden');
    return;
  }

  const first = upcoming[0];
  const label = first.card.nickname || first.card.name;
  const when = first.days === 0 ? 'due today' : first.days === 1 ? 'due tomorrow' : `due in ${first.days}d`;
  const extra = upcoming.length > 1 ? ` (+${upcoming.length - 1} more)` : '';
  dueAlertStrip.innerHTML = `<span>⏰ ${esc(first.card.bank)} ${esc(label)} ${when}${extra}</span>`;
  dueAlertStrip.classList.remove('hidden');
}

function renderVoucherSummary() {
  const show = activeTab === 'vouchers' && !showArchive;
  voucherSummaryEl.classList.toggle('hidden', !show);
  if (!show || !currentVault) return;

  let totalBalance = 0;
  let expiringCount = 0;

  currentVault.vouchers.forEach((v) => {
    if (v.archived) return;
    const rem = Math.max(0, Number(v.remaining) || 0);
    const isUsed = v.status === 'used' || rem <= 0;
    const days = getDaysUntil(v.expiry);
    const isExpired = days !== null && days < 0;

    if (!isUsed && !isExpired) {
      totalBalance += rem;
      if (days !== null && days <= 15) expiringCount += 1;
    }
  });

  vsumBalanceEl.textContent = formatINR(totalBalance);
  vsumExpiringEl.textContent = expiringCount === 1 ? '1 voucher' : `${expiringCount} vouchers`;
  vsumExpiringBtn.classList.toggle('has-alert', expiringCount > 0);
}

vsumExpiringBtn.addEventListener('click', () => {
  selectedVoucherFilter = selectedVoucherFilter === 'expiring' ? 'all' : 'expiring';
  voucherFilterBtns.forEach((b) =>
    b.classList.toggle('active', b.dataset.vfilter === selectedVoucherFilter)
  );
  renderList();
});

// ---------- RENDERING ----------
function updateTabCounts() {
  const creditCount = currentVault.cards.filter(
    (c) => (c.type || 'credit') === 'credit' && Boolean(c.archived) === showArchive
  ).length;
  const debitCount = currentVault.cards.filter(
    (c) => c.type === 'debit' && Boolean(c.archived) === showArchive
  ).length;
  const voucherCount = currentVault.vouchers.filter(
    (v) => Boolean(v.archived) === showArchive
  ).length;
  const loungeCount = currentVault.cards.filter(
    (c) => Boolean(c.archived) === showArchive && cardHasLounge(c)
  ).length;

  countCreditEl.textContent = creditCount;
  countDebitEl.textContent = debitCount;
  countVouchersEl.textContent = voucherCount;
  countLoungeEl.textContent = loungeCount;
}

function renderAll() {
  if (!currentVault) return;

  archiveBanner.classList.toggle('hidden', !showArchive);
  archiveToggleBtn.classList.toggle('active', showArchive);

  tabBtns.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === activeTab);
  });

  const isCardTab = activeTab === 'credit' || activeTab === 'debit';
  const isVoucherTab = activeTab === 'vouchers';
  cardFiltersEl.classList.toggle('hidden', !isCardTab);
  voucherFiltersEl.classList.toggle('hidden', !isVoucherTab);

  updateTabCounts();
  renderDueAlertStrip();
  renderVoucherSummary();
  if (isCardTab) updateFilterTriggers();
  renderList();
}

function renderList() {
  if (!currentVault) return;
  if (activeTab === 'vouchers') {
    renderVouchersList();
  } else if (activeTab === 'lounge') {
    renderLoungeList();
  } else {
    renderCardsList(activeTab);
  }
}

function renderCardIntelPills(c) {
  const pills = [];

  // Billing / Due pill (credit cards)
  if ((c.type || 'credit') === 'credit' && (c.billDay || c.dueDay)) {
    const dueDays = c.dueDay ? getDaysUntilMonthlyDay(c.dueDay) : null;
    const parts = [];
    if (c.billDay) parts.push(`Bill ${ordinalDay(c.billDay)}`);
    if (c.dueDay) {
      if (dueDays === 0) parts.push('Due Today');
      else if (dueDays === 1) parts.push('Due Tomorrow');
      else if (dueDays !== null && dueDays <= 5) parts.push(`Due in ${dueDays}d`);
      else parts.push(`Due ${ordinalDay(c.dueDay)}`);
    }
    const cls = dueDays === 0 ? 'due-today' : dueDays !== null && dueDays <= 5 ? 'due-soon' : '';
    pills.push(`<span class="intel-pill ${cls}">📅 ${esc(parts.join(' · '))}</span>`);
  }

  // Fee status pill
  if (c.feeType === 'LTF') {
    pills.push(`<span class="intel-pill ltf">✓ LTF</span>`);
  } else if (c.feeType === 'FYF' || c.feeType === 'Paid') {
    const parts = [c.feeType];
    if (c.annualFee) parts.push(`${formatCompactINR(c.annualFee)}/yr`);
    if (c.renewalMonth) parts.push(`Renews ${c.renewalMonth}`);
    if (c.waiverSpend) parts.push(`Waiver ${formatCompactINR(c.waiverSpend)}`);
    pills.push(`<span class="intel-pill">🏷️ ${esc(parts.join(' · '))}</span>`);
  }

  // Lounge summary pill
  if (cardHasLounge(c)) {
    const dom = c.lounge?.domestic;
    const pp = c.lounge?.priorityPass;
    const bits = [];
    if (dom && dom.period && dom.period !== 'none') {
      if (dom.period === 'unlimited') {
        bits.push('Dom ∞');
      } else if (Number(dom.total) > 0) {
        const left = Math.max(0, Number(dom.total) - (Number(dom.used) || 0));
        bits.push(`Dom ${left}/${dom.total}`);
      }
    }
    if (pp && pp.enabled) {
      if (pp.intlPeriod === 'unlimited') bits.push('PP ∞');
      else if (Number(pp.intlTotal) > 0) {
        const left = Math.max(0, Number(pp.intlTotal) - (Number(pp.intlUsed) || 0));
        bits.push(`PP ${left}/${pp.intlTotal}`);
      } else {
        bits.push('Priority Pass');
      }
    }
    if (bits.length > 0) {
      pills.push(`<span class="intel-pill lounge-tag">✈️ ${esc(bits.join(' · '))}</span>`);
    }
  }

  if (pills.length === 0) return '';
  return `<div class="card-intel-row">${pills.join('')}</div>`;
}

function renderCardsList(type) {
  const q = searchQuery.trim().toLowerCase();
  const filtered = currentVault.cards.filter((c) => {
    if ((c.type || 'credit') !== type) return false;
    if (Boolean(c.archived) !== showArchive) return false;
    if (selectedBankFilter !== 'all' && c.bank !== selectedBankFilter) return false;
    if (selectedOwnerFilter !== 'all' && (c.owner || 'Self') !== selectedOwnerFilter) return false;
    if (selectedNetworkFilter !== 'all' && (c.network || 'Other') !== selectedNetworkFilter) return false;
    if (q) {
      const hay = `${c.bank} ${c.name} ${c.nickname || ''} ${c.owner || ''} ${c.network || ''} ${c.variant || ''} ${c.feeType || ''} ${c.holder || ''} ${c.number || ''} ${c.notes || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (filtered.length === 0) {
    const label = type === 'credit' ? 'Credit Cards' : 'Debit Cards';
    const hasFilter =
      q || selectedBankFilter !== 'all' || selectedOwnerFilter !== 'all' || selectedNetworkFilter !== 'all';
    vaultListEl.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">${type === 'credit' ? '💳' : '🏧'}</div>
        <h3>No ${showArchive ? 'archived ' : ''}${label} found</h3>
        <p>${hasFilter
          ? 'Try clearing your search or filters.'
          : `Tap the + button to add your first ${type} card.`}</p>
        ${hasFilter
          ? `<button type="button" class="btn-primary" data-action="clear-filters">Reset Filters</button>`
          : !showArchive
            ? `<button type="button" class="btn-primary" data-action="quick-add-card">+ Add ${type === 'credit' ? 'Credit' : 'Debit'} Card</button>`
            : ''}
      </div>`;
    return;
  }

  const grouped = {};
  filtered.forEach((card) => {
    const key = card.bank || 'Other';
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(card);
  });

  const bankNames = Object.keys(grouped).sort();
  vaultListEl.innerHTML = bankNames
    .map((bankName) => {
      const style = getBankStyle(bankName);
      const cardsHtml = grouped[bankName].map((c) => renderCardTile(c, style)).join('');
      return `
        <div class="bank-group">
          <div class="bank-group-head">
            <span class="bank-badge" style="background:${style.color}">${esc(style.code)}</span>
            <span class="bank-group-name">${esc(bankName)}</span>
            <span class="bank-group-count">${grouped[bankName].length}</span>
          </div>
          ${cardsHtml}
        </div>`;
    })
    .join('');
}

function renderCardTile(c, style) {
  const revealed = isRevealed(c.id);
  const secsLeft = revealed ? Math.max(1, Math.ceil((revealedUntil[c.id] - Date.now()) / 1000)) : 0;

  const displayNumber = revealed ? formatCardNumber(c.number) : maskCardNumber(c.number);
  const displayHolder = revealed ? c.holder : maskName(c.holder);
  const displayCvv = revealed ? c.cvv : '•'.repeat((c.cvv || '123').length);

  const primaryLabel = c.isPrimary === false ? 'ADD-ON' : 'PRIMARY';
  const netLabel = formatNetworkBadge(c);
  const titleMain = c.nickname ? c.nickname : c.name;
  const subtitleMain = c.nickname ? c.name : '';

  return `
    <article class="vault-card">
      <div class="card-top" style="background:${style.gradient}">
        <div class="card-top-row">
          <div class="card-bank-label">
            <span>${esc(c.bank)}</span>
          </div>
          <div class="card-top-chips">
            <span class="glass-chip">${primaryLabel}</span>
            ${netLabel ? `<span class="glass-chip">${esc(netLabel)}</span>` : ''}
          </div>
        </div>

        <div class="card-title-main">${esc(titleMain)}</div>
        ${subtitleMain ? `<div class="card-subtitle-main">${esc(subtitleMain)}</div>` : ''}

        <div class="card-tag-row">
          <span class="glass-chip">${c.type === 'debit' ? 'DEBIT CARD' : 'CREDIT CARD'}</span>
          <span class="glass-chip">👤 ${esc(c.owner || 'Self')}</span>
          ${c.isVirtual ? `<span class="glass-chip">VIRTUAL</span>` : ''}
          ${c.isDual ? `<span class="glass-chip">DUAL</span>` : ''}
        </div>
      </div>

      <div class="card-bottom">
        <div class="number-row">
          <span class="card-number-text">${esc(displayNumber)}</span>
          <button type="button" class="chip-btn primary-action" data-action="copy-number" data-id="${esc(c.id)}">Copy No.</button>
        </div>

        <div class="card-meta-row">
          <div>
            <span class="meta-label">Cardholder</span>
            <span class="meta-val">${esc(displayHolder)}</span>
          </div>
          <div class="meta-right">
            <div>
              <span class="meta-label">Expiry</span>
              <span class="meta-val">${esc(c.expiry)}</span>
            </div>
            <div>
              <span class="meta-label">CVV</span>
              <span class="meta-val">${esc(displayCvv)}</span>
            </div>
          </div>
        </div>

        ${renderCardIntelPills(c)}
        ${c.notes ? `<div class="card-notes-bar">📝 ${esc(c.notes)}</div>` : ''}

        <div class="card-actions-bar">
          <div class="action-group">
            <button type="button" class="chip-btn" data-action="reveal" data-id="${esc(c.id)}">
              👁️ <span class="reveal-label" data-id="${esc(c.id)}">${revealed ? `Hide ${secsLeft}s` : 'Reveal'}</span>
            </button>
            <button type="button" class="chip-btn" data-action="copy-cvv" data-id="${esc(c.id)}">CVV</button>
            <button type="button" class="chip-btn" data-action="copy-exp" data-id="${esc(c.id)}">Exp</button>
            <button type="button" class="chip-btn" data-action="copy-name" data-id="${esc(c.id)}">Name</button>
          </div>
          <div class="action-group">
            <button type="button" class="chip-btn" data-action="edit-card" data-id="${esc(c.id)}" title="Edit">✏️</button>
            <button type="button" class="chip-btn" data-action="toggle-archive-card" data-id="${esc(c.id)}" title="${c.archived ? 'Unarchive' : 'Archive'}">${c.archived ? '♻️' : '🗄️'}</button>
          </div>
        </div>
      </div>
    </article>`;
}

// ---------- DEDICATED LOUNGE & PRIORITY PASS TAB ----------
function renderLoungeList() {
  const q = searchQuery.trim().toLowerCase();
  const loungeCards = currentVault.cards.filter((c) => {
    if (Boolean(c.archived) !== showArchive) return false;
    if (!cardHasLounge(c)) return false;
    if (q) {
      const hay = `${c.bank} ${c.name} ${c.nickname || ''} ${c.owner || ''} ${c.lounge?.priorityPass?.number || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const headerHtml = `
    <div class="lounge-intro">
      <div class="lounge-intro-icon">✈️</div>
      <div>
        <h3>Lounge passes, by card</h3>
        <p>See Priority Pass numbers and remaining domestic/international lounge visits at a glance.</p>
      </div>
    </div>`;

  if (loungeCards.length === 0) {
    vaultListEl.innerHTML =
      headerHtml +
      `<div class="empty-state">
        <div class="empty-icon">🛫</div>
        <h3>No lounge passes added yet</h3>
        <p>Edit any Credit or Debit card and expand <strong>✈️ Lounge &amp; Priority Pass</strong> to track free visits and Priority Pass membership numbers.</p>
        ${!showArchive ? `<button type="button" class="btn-primary" data-action="quick-add-card">+ Add Card with Lounge</button>` : ''}
      </div>`;
    return;
  }

  vaultListEl.innerHTML = headerHtml + loungeCards.map((c) => renderLoungeTile(c)).join('');
}

function renderLoungeTile(c) {
  const style = getBankStyle(c.bank);
  const titleMain = c.nickname || c.name;
  const subLabel = `${c.bank} · ${c.nickname ? c.name + ' · ' : ''}${c.type === 'debit' ? 'Debit card' : 'Credit card'}`;
  const dom = c.lounge?.domestic;
  const pp = c.lounge?.priorityPass;

  let ppSection = '';
  if (pp && pp.enabled) {
    const expInfo = parseMmYyExpiry(pp.expiry);
    const statusPill = expInfo
      ? expInfo.expired
        ? `<span class="status-pill expired">EXPIRED</span>`
        : `<span class="status-pill active">ACTIVE</span>`
      : `<span class="status-pill active">ACTIVE</span>`;

    const ppNumHtml = pp.number
      ? `<div class="pp-row">
          <span class="pp-number">${esc(pp.number)}</span>
          <button type="button" class="chip-btn primary-action" data-action="copy-pp" data-id="${esc(c.id)}">Copy PP</button>
        </div>`
      : '';

    const intlRow =
      pp.intlPeriod === 'unlimited'
        ? `<div class="visit-tracker-row">
            <div>
              <span class="visit-label">Priority Pass / Int'l</span>
              <span class="visit-count">Unlimited free visits</span>
            </div>
          </div>`
        : Number(pp.intlTotal) > 0
          ? (() => {
              const used = Number(pp.intlUsed) || 0;
              const total = Number(pp.intlTotal) || 0;
              const left = Math.max(0, total - used);
              const per = pp.intlPeriod === 'quarter' ? 'quarter' : 'year';
              return `
                <div class="visit-tracker-row">
                  <div>
                    <span class="visit-label">Priority Pass / Int'l (${per})</span>
                    <span class="visit-count">${left} of ${total} visits left</span>
                  </div>
                  <div class="action-group">
                    ${left > 0 ? `<button type="button" class="chip-btn primary-action" data-action="use-intl-visit" data-id="${esc(c.id)}">-1 Use</button>` : ''}
                    ${used > 0 ? `<button type="button" class="chip-btn" data-action="reset-intl-visit" data-id="${esc(c.id)}">Reset</button>` : ''}
                  </div>
                </div>`;
            })()
          : '';

    ppSection = `
      ${ppNumHtml}
      <div class="lounge-meta-line">
        ${statusPill}
        ${expInfo ? `<span>Expires ${esc(expInfo.label)}</span>` : pp.expiry ? `<span>Expires ${esc(pp.expiry)}</span>` : ''}
      </div>
      ${intlRow}`;
  }

  let domSection = '';
  if (dom && dom.period && dom.period !== 'none') {
    if (dom.period === 'unlimited') {
      domSection = `
        <div class="visit-tracker-row">
          <div>
            <span class="visit-label">Domestic Airport Lounge</span>
            <span class="visit-count">Unlimited free visits</span>
          </div>
        </div>`;
    } else if (Number(dom.total) > 0) {
      const used = Number(dom.used) || 0;
      const total = Number(dom.total) || 0;
      const left = Math.max(0, total - used);
      const per = dom.period === 'quarter' ? 'quarter' : 'year';
      domSection = `
        <div class="visit-tracker-row">
          <div>
            <span class="visit-label">Domestic Lounge (${per})</span>
            <span class="visit-count">${left} of ${total} visits left</span>
          </div>
          <div class="action-group">
            ${left > 0 ? `<button type="button" class="chip-btn primary-action" data-action="use-dom-visit" data-id="${esc(c.id)}">-1 Use</button>` : ''}
            ${used > 0 ? `<button type="button" class="chip-btn" data-action="reset-dom-visit" data-id="${esc(c.id)}">Reset</button>` : ''}
          </div>
        </div>`;
    }
  }

  return `
    <article class="lounge-card">
      <div class="lounge-head" style="background:${style.gradient}">
        <div>
          <div class="lounge-card-title">${esc(titleMain)}</div>
          <div class="lounge-card-sub">${esc(subLabel)}</div>
        </div>
        <span class="glass-chip">👤 ${esc(c.owner || 'Self')}</span>
      </div>

      <div class="lounge-body">
        ${ppSection}
        ${domSection}
        ${c.notes ? `<div class="card-notes-bar">📝 ${esc(c.notes)}</div>` : ''}
        <div class="card-actions-bar">
          <span class="meta-label" style="margin:0;">Card •••• ${esc(String(c.number || '').slice(-4))}</span>
          <button type="button" class="chip-btn" data-action="edit-card-lounge" data-id="${esc(c.id)}">✏️ Edit Lounge</button>
        </div>
      </div>
    </article>`;
}

// ---------- VOUCHERS LIST ----------
function renderVouchersList() {
  const q = searchQuery.trim().toLowerCase();

  let filtered = currentVault.vouchers.filter((v) => {
    if (Boolean(v.archived) !== showArchive) return false;
    const days = getDaysUntil(v.expiry);
    const isUsed = v.status === 'used' || Number(v.remaining) <= 0;
    const isExpiring = !isUsed && days !== null && days >= 0 && days <= 15;

    if (selectedVoucherFilter === 'active' && isUsed) return false;
    if (selectedVoucherFilter === 'used' && !isUsed) return false;
    if (selectedVoucherFilter === 'expiring' && !isExpiring) return false;

    if (q) {
      const hay = `${v.brand} ${v.code} ${v.notes || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  filtered.sort((a, b) => {
    const aUsed = a.status === 'used' || Number(a.remaining) <= 0 ? 1 : 0;
    const bUsed = b.status === 'used' || Number(b.remaining) <= 0 ? 1 : 0;
    if (aUsed !== bUsed) return aUsed - bUsed;
    const aDays = getDaysUntil(a.expiry);
    const bDays = getDaysUntil(b.expiry);
    if (aDays === null && bDays === null) return 0;
    if (aDays === null) return 1;
    if (bDays === null) return -1;
    return aDays - bDays;
  });

  if (filtered.length === 0) {
    vaultListEl.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🎟️</div>
        <h3>No ${showArchive ? 'archived ' : ''}vouchers found</h3>
        <p>${q || selectedVoucherFilter !== 'all'
          ? 'Try switching filters or clearing your search.'
          : 'Paste a GyFTR, SmartBuy, Amazon, or Flipkart message to add your first voucher in seconds.'}</p>
        ${!showArchive ? `<button type="button" class="btn-primary" data-action="quick-add-voucher">+ Add Brand Voucher</button>` : ''}
      </div>`;
    return;
  }

  vaultListEl.innerHTML = filtered.map((v) => renderVoucherTile(v)).join('');
}

function renderVoucherTile(v) {
  const revealed = isRevealed(v.id);
  const secsLeft = revealed ? Math.max(1, Math.ceil((revealedUntil[v.id] - Date.now()) / 1000)) : 0;

  const total = Math.max(0, Number(v.total) || 0);
  const remaining = Math.max(0, Number(v.remaining) || 0);
  const pct = total > 0 ? Math.min(100, Math.round((remaining / total) * 100)) : 0;
  const isUsed = v.status === 'used' || remaining <= 0;

  const days = getDaysUntil(v.expiry);
  let expiryBadge = '';
  if (isUsed) {
    expiryBadge = `<span class="status-pill used">Used</span>`;
  } else if (days !== null && days < 0) {
    expiryBadge = `<span class="status-pill expired">Expired ${Math.abs(days)}d ago</span>`;
  } else if (days !== null && days <= 15) {
    expiryBadge = `<span class="status-pill expiring">⚠ Expires in ${days}d (${esc(v.expiry)})</span>`;
  } else if (v.expiry) {
    expiryBadge = `<span class="status-pill active">Valid till ${esc(v.expiry)}</span>`;
  } else {
    expiryBadge = `<span class="status-pill active">Active</span>`;
  }

  const displayCode = revealed ? v.code : maskCode(v.code);
  const displayPin = v.pin ? (revealed ? v.pin : '••••••') : '';

  return `
    <article class="voucher-card ${isUsed ? 'is-used' : ''}">
      <div class="voucher-head" style="background:${getBrandGradient(v.brand)}">
        <div>
          <div class="voucher-brand-name">${esc(v.brand)}</div>
          <div class="card-subtitle-main">Brand Voucher</div>
        </div>
        <div>
          <div class="voucher-amount-big">${formatINR(remaining)}</div>
          <div class="voucher-amount-sub">of ${formatINR(total)} left</div>
        </div>
      </div>

      <div class="voucher-body">
        <div class="balance-track">
          <div class="balance-fill" style="width:${pct}%"></div>
        </div>

        <div class="voucher-badges">
          ${expiryBadge}
          ${v.pin ? `<span class="status-pill used">PIN: ${esc(displayPin)}</span>` : ''}
        </div>

        <div class="number-row">
          <span class="card-number-text">${esc(displayCode)}</span>
          <button type="button" class="chip-btn primary-action" data-action="copy-code" data-id="${esc(v.id)}">Copy Code</button>
        </div>

        ${v.notes ? `<div class="card-notes-bar">📝 ${esc(v.notes)}</div>` : ''}

        <div class="card-actions-bar">
          <div class="action-group">
            <button type="button" class="chip-btn" data-action="reveal" data-id="${esc(v.id)}">
              👁️ <span class="reveal-label" data-id="${esc(v.id)}">${revealed ? `Hide ${secsLeft}s` : 'Reveal'}</span>
            </button>
            ${v.pin ? `<button type="button" class="chip-btn" data-action="copy-pin" data-id="${esc(v.id)}">PIN</button>` : ''}
            ${!isUsed ? `<button type="button" class="chip-btn" data-action="spend-voucher" data-id="${esc(v.id)}">- Spend ₹</button>` : ''}
            <button type="button" class="chip-btn" data-action="toggle-voucher-status" data-id="${esc(v.id)}">
              ${isUsed ? 'Reactivate' : 'Mark Used'}
            </button>
          </div>
          <div class="action-group">
            <button type="button" class="chip-btn" data-action="edit-voucher" data-id="${esc(v.id)}" title="Edit">✏️</button>
            <button type="button" class="chip-btn" data-action="toggle-archive-voucher" data-id="${esc(v.id)}" title="${v.archived ? 'Unarchive' : 'Archive'}">${v.archived ? '♻️' : '🗄️'}</button>
          </div>
        </div>
      </div>
    </article>`;
}

// ---------- REVEAL COUNTDOWN TICK ----------
setInterval(() => {
  const keys = Object.keys(revealedUntil);
  if (keys.length === 0) return;

  let expiredAny = false;
  const now = Date.now();

  keys.forEach((id) => {
    const remainingMs = revealedUntil[id] - now;
    if (remainingMs <= 0) {
      delete revealedUntil[id];
      expiredAny = true;
    } else {
      const label = document.querySelector(`.reveal-label[data-id="${CSS.escape(id)}"]`);
      if (label) label.textContent = `Hide ${Math.ceil(remainingMs / 1000)}s`;
    }
  });

  if (expiredAny) renderList();
}, 1000);

// ---------- LIST DELEGATED ACTIONS ----------
vaultListEl.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn || !currentVault) return;

  const action = btn.dataset.action;
  const id = btn.dataset.id;

  if (action === 'clear-filters') {
    searchQuery = '';
    searchInput.value = '';
    selectedBankFilter = 'all';
    selectedOwnerFilter = 'all';
    selectedNetworkFilter = 'all';
    renderAll();
    return;
  }

  if (action === 'quick-add-card') {
    openCardModal(null, activeTab === 'debit' ? 'debit' : 'credit', activeTab === 'lounge');
    return;
  }
  if (action === 'quick-add-voucher') {
    openVoucherModal(null);
    return;
  }

  if (action === 'reveal') {
    if (isRevealed(id)) {
      delete revealedUntil[id];
    } else {
      revealedUntil[id] = Date.now() + REVEAL_MS;
    }
    renderList();
    return;
  }

  const card = currentVault.cards.find((c) => c.id === id);
  if (card) {
    if (action === 'copy-number') return copySecret(card.number.replace(/\s+/g, ''), 'Card Number');
    if (action === 'copy-cvv') return copySecret(card.cvv, 'CVV');
    if (action === 'copy-exp') return copySecret(card.expiry, 'Expiry');
    if (action === 'copy-name') return copySecret(card.holder, 'Cardholder Name');
    if (action === 'copy-pp') return copySecret(card.lounge?.priorityPass?.number || '', 'Priority Pass No.');
    if (action === 'edit-card') return openCardModal(card, card.type || 'credit', false);
    if (action === 'edit-card-lounge') return openCardModal(card, card.type || 'credit', true);

    if (action === 'use-dom-visit' && card.lounge?.domestic) {
      const total = Number(card.lounge.domestic.total) || 0;
      const used = Number(card.lounge.domestic.used) || 0;
      if (used < total) {
        card.lounge.domestic.used = used + 1;
        card.updatedAt = new Date().toISOString();
        await saveVault();
        showToast(`Domestic lounge: ${total - card.lounge.domestic.used} of ${total} left`);
        renderAll();
      }
      return;
    }
    if (action === 'reset-dom-visit' && card.lounge?.domestic) {
      card.lounge.domestic.used = 0;
      card.updatedAt = new Date().toISOString();
      await saveVault();
      showToast('Domestic lounge visits reset');
      renderAll();
      return;
    }
    if (action === 'use-intl-visit' && card.lounge?.priorityPass) {
      const total = Number(card.lounge.priorityPass.intlTotal) || 0;
      const used = Number(card.lounge.priorityPass.intlUsed) || 0;
      if (used < total) {
        card.lounge.priorityPass.intlUsed = used + 1;
        card.updatedAt = new Date().toISOString();
        await saveVault();
        showToast(`Priority Pass: ${total - card.lounge.priorityPass.intlUsed} of ${total} left`);
        renderAll();
      }
      return;
    }
    if (action === 'reset-intl-visit' && card.lounge?.priorityPass) {
      card.lounge.priorityPass.intlUsed = 0;
      card.updatedAt = new Date().toISOString();
      await saveVault();
      showToast('Priority Pass visits reset');
      renderAll();
      return;
    }

    if (action === 'toggle-archive-card') {
      card.archived = !card.archived;
      card.updatedAt = new Date().toISOString();
      await saveVault();
      showToast(card.archived ? 'Card moved to Archive' : 'Card restored to Active');
      renderAll();
      return;
    }
  }

  const voucher = currentVault.vouchers.find((v) => v.id === id);
  if (voucher) {
    if (action === 'copy-code') return copySecret(voucher.code, 'Voucher Code');
    if (action === 'copy-pin') return copySecret(voucher.pin, 'Voucher PIN');
    if (action === 'edit-voucher') return openVoucherModal(voucher);
    if (action === 'spend-voucher') {
      const input = prompt(`How much did you spend from ${voucher.brand}? (Current balance: ${formatINR(voucher.remaining)})`);
      if (input === null) return;
      const spent = parseFloat(input);
      if (Number.isNaN(spent) || spent <= 0) {
        showToast('Enter a valid amount');
        return;
      }
      voucher.remaining = Math.max(0, Number((Number(voucher.remaining) - spent).toFixed(2)));
      if (voucher.remaining === 0) voucher.status = 'used';
      voucher.updatedAt = new Date().toISOString();
      await saveVault();
      showToast(`Updated balance: ${formatINR(voucher.remaining)}`);
      renderAll();
      return;
    }
    if (action === 'toggle-voucher-status') {
      const currentlyUsed = voucher.status === 'used' || Number(voucher.remaining) <= 0;
      if (currentlyUsed) {
        voucher.status = 'active';
        if (Number(voucher.remaining) <= 0) voucher.remaining = voucher.total;
      } else {
        voucher.status = 'used';
        voucher.remaining = 0;
      }
      voucher.updatedAt = new Date().toISOString();
      await saveVault();
      showToast(voucher.status === 'used' ? 'Voucher marked as Used' : 'Voucher reactivated');
      renderAll();
      return;
    }
    if (action === 'toggle-archive-voucher') {
      voucher.archived = !voucher.archived;
      voucher.updatedAt = new Date().toISOString();
      await saveVault();
      showToast(voucher.archived ? 'Voucher archived' : 'Voucher restored');
      renderAll();
    }
  }
});

// ---------- TABS & SEARCH ----------
tabBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    activeTab = btn.dataset.tab;
    selectedBankFilter = 'all';
    selectedNetworkFilter = 'all';
    renderAll();
  });
});

searchToggleBtn.addEventListener('click', () => {
  const hidden = searchBarWrap.classList.toggle('hidden');
  searchToggleBtn.classList.toggle('active', !hidden);
  if (!hidden) {
    searchInput.focus();
  } else {
    searchInput.value = '';
    searchQuery = '';
    renderList();
  }
});

searchInput.addEventListener('input', (e) => {
  searchQuery = e.target.value;
  renderList();
});

searchClearBtn.addEventListener('click', () => {
  searchInput.value = '';
  searchQuery = '';
  renderList();
  searchInput.focus();
});

archiveToggleBtn.addEventListener('click', () => {
  showArchive = !showArchive;
  renderAll();
});

exitArchiveBtn.addEventListener('click', () => {
  showArchive = false;
  renderAll();
});

voucherFilterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    selectedVoucherFilter = btn.dataset.vfilter;
    voucherFilterBtns.forEach((b) => b.classList.toggle('active', b === btn));
    renderList();
  });
});

addBtn.addEventListener('click', () => {
  if (activeTab === 'vouchers') {
    openVoucherModal(null);
  } else {
    openCardModal(null, activeTab === 'debit' ? 'debit' : 'credit', activeTab === 'lounge');
  }
});

// ---------- CARD MODAL: VARIANTS, BILLING, FEE & LOUNGE CONTROLS ----------
function populateCardOwnerSelect(selectedValue = 'Self') {
  const list = normalizeRelations(currentVault?.relations, currentVault?.cards);
  if (selectedValue && !list.includes(selectedValue)) list.push(selectedValue);
  cardOwnerInput.innerHTML = list
    .map((rel) => `<option value="${esc(rel)}">${esc(rel)}</option>`)
    .join('');
  cardOwnerInput.value = selectedValue || 'Self';
}

function populateVariantOptions(network, selectedVariant = '') {
  const variants = NETWORK_VARIANTS[network];
  if (!network || !variants) {
    cardVariantInput.disabled = true;
    cardVariantInput.innerHTML = '<option value="">Pick a network first</option>';
    return;
  }

  cardVariantInput.disabled = false;
  const list = [...variants];
  if (selectedVariant && !list.includes(selectedVariant)) list.push(selectedVariant);

  cardVariantInput.innerHTML =
    '<option value="">Choose...</option>' +
    list.map((v) => `<option value="${esc(v)}">${esc(v)}</option>`).join('');
  cardVariantInput.value = selectedVariant || '';
}

cardNetworkInput.addEventListener('change', () => {
  populateVariantOptions(cardNetworkInput.value, '');
});

function updateFeeFieldsVisibility() {
  const ft = cardFeeTypeInput.value;
  const showPaid = ft === 'Paid' || ft === 'FYF';
  paidFeeFields.classList.toggle('hidden', !showPaid);
  feeRenewalWrap.classList.toggle('hidden', !showPaid);
}

cardFeeTypeInput.addEventListener('change', updateFeeFieldsVisibility);

function updateLoungeFieldsVisibility() {
  const domPeriod = cardDomPeriodInput.value;
  const limitedDom = domPeriod === 'quarter' || domPeriod === 'year';
  domLimitWrap.classList.toggle('hidden', !limitedDom);
  domUsedWrap.classList.toggle('hidden', !limitedDom);

  const ppOn = cardPpToggle.checked;
  ppFields.classList.toggle('hidden', !ppOn);
  const intlLimited = cardIntlPeriodInput.value !== 'unlimited';
  intlCountsRow.classList.toggle('hidden', !intlLimited);
}

cardDomPeriodInput.addEventListener('change', updateLoungeFieldsVisibility);
cardPpToggle.addEventListener('change', updateLoungeFieldsVisibility);
cardIntlPeriodInput.addEventListener('change', updateLoungeFieldsVisibility);

function setModalCardType(type) {
  modalCardType = type === 'debit' ? 'debit' : 'credit';
  typeCreditBtn.classList.toggle('active', modalCardType === 'credit');
  typeDebitBtn.classList.toggle('active', modalCardType === 'debit');
  billingDatesRow.classList.toggle('hidden', modalCardType === 'debit');
}

typeCreditBtn.addEventListener('click', () => setModalCardType('credit'));
typeDebitBtn.addEventListener('click', () => setModalCardType('debit'));

function renderBankDropdown(query) {
  const q = (query || '').trim().toLowerCase();
  const matches = BANKS.filter(
    (b) =>
      b.name.toLowerCase().includes(q) ||
      b.short.toLowerCase().includes(q) ||
      b.code.toLowerCase().includes(q)
  );

  let html = matches
    .map(
      (b) => `
      <div class="dropdown-item" data-bank-pick="${esc(b.name)}">
        <span class="bank-badge" style="background:${b.color}">${esc(b.code)}</span>
        <span>${esc(b.name)}</span>
      </div>`
    )
    .join('');

  if (q && !matches.some((b) => b.name.toLowerCase() === q)) {
    html += `
      <div class="dropdown-item" data-bank-pick="${esc(query.trim())}">
        <span class="bank-badge" style="background:#64748b">+</span>
        <span>Add "${esc(query.trim())}" as a new bank</span>
      </div>`;
  }

  bankDropdown.innerHTML = html;
  bankDropdown.classList.toggle('hidden', !html);
}

cardBankInput.addEventListener('focus', () => renderBankDropdown(cardBankInput.value));
cardBankInput.addEventListener('input', () => renderBankDropdown(cardBankInput.value));
cardBankInput.addEventListener('blur', () => {
  setTimeout(() => bankDropdown.classList.add('hidden'), 120);
});

bankDropdown.addEventListener('mousedown', (e) => {
  const item = e.target.closest('[data-bank-pick]');
  if (!item) return;
  e.preventDefault();
  cardBankInput.value = item.dataset.bankPick;
  bankDropdown.classList.add('hidden');
});

cardNumberInput.addEventListener('input', (e) => {
  e.target.value = formatCardNumber(e.target.value);
});

function formatMmYyInput(e) {
  let digits = e.target.value.replace(/\D/g, '').slice(0, 4);
  if (digits.length >= 3) digits = `${digits.slice(0, 2)}/${digits.slice(2)}`;
  e.target.value = digits;
}

cardExpiryInput.addEventListener('input', formatMmYyInput);
cardPpExpiryInput.addEventListener('input', formatMmYyInput);

function openCardModal(card = null, defaultType = 'credit', focusLounge = false) {
  cardForm.reset();
  bankDropdown.classList.add('hidden');
  billingAccordion.open = false;
  loungeAccordion.open = Boolean(focusLounge);

  if (card) {
    cardModalTitle.textContent = 'Edit Card';
    cardIdInput.value = card.id;
    cardBankInput.value = card.bank || '';
    cardNameInput.value = card.name || '';
    setModalCardType(card.type || 'credit');
    cardNicknameInput.value = card.nickname || '';
    populateCardOwnerSelect(card.owner || 'Self');

    cardNetworkInput.value = card.network || '';
    populateVariantOptions(card.network || '', card.variant || '');

    cardPrimaryToggle.checked = card.isPrimary !== false;
    cardVirtualToggle.checked = Boolean(card.isVirtual);
    cardDualToggle.checked = Boolean(card.isDual);
    cardNumberInput.value = formatCardNumber(card.number || '');
    cardExpiryInput.value = card.expiry || '';
    cardCvvInput.value = card.cvv || '';
    cardHolderInput.value = card.holder || '';
    cardNotesInput.value = card.notes || '';

    // Billing & Fee
    cardBillDayInput.value = card.billDay || '';
    cardDueDayInput.value = card.dueDay || '';
    cardFeeTypeInput.value = card.feeType || '';
    cardRenewalMonthInput.value = card.renewalMonth || '';
    cardAnnualFeeInput.value = card.annualFee ?? '';
    cardWaiverSpendInput.value = card.waiverSpend ?? '';
    if (card.billDay || card.dueDay || card.feeType) billingAccordion.open = true;

    // Lounge & Priority Pass
    const dom = card.lounge?.domestic || {};
    const pp = card.lounge?.priorityPass || {};
    cardDomPeriodInput.value = dom.period || 'none';
    cardDomTotalInput.value = dom.total ?? '';
    cardDomUsedInput.value = dom.used ?? 0;
    cardPpToggle.checked = Boolean(pp.enabled);
    cardPpNumberInput.value = pp.number || '';
    cardPpExpiryInput.value = pp.expiry || '';
    cardIntlPeriodInput.value = pp.intlPeriod || 'year';
    cardIntlTotalInput.value = pp.intlTotal ?? '';
    cardIntlUsedInput.value = pp.intlUsed ?? 0;
    if (cardHasLounge(card)) loungeAccordion.open = true;

    cardDeleteBtn.classList.remove('hidden');
  } else {
    cardModalTitle.textContent = 'Add Card';
    cardIdInput.value = '';
    setModalCardType(defaultType);
    populateCardOwnerSelect('Self');
    cardNetworkInput.value = '';
    populateVariantOptions('', '');
    cardPrimaryToggle.checked = true;
    cardDomPeriodInput.value = 'none';
    cardDomUsedInput.value = 0;
    cardPpToggle.checked = false;
    cardIntlPeriodInput.value = 'year';
    cardIntlUsedInput.value = 0;
    cardDeleteBtn.classList.add('hidden');
  }

  updateFeeFieldsVisibility();
  updateLoungeFieldsVisibility();
  cardModal.classList.remove('hidden');

  if (focusLounge) {
    setTimeout(() => loungeAccordion.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
  }
}

cardModalClose.addEventListener('click', () => cardModal.classList.add('hidden'));
cardModal.addEventListener('click', (e) => {
  if (e.target === cardModal) cardModal.classList.add('hidden');
});

cardForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  cardSaveBtn.disabled = true;

  const existingId = cardIdInput.value;
  const nowIso = new Date().toISOString();

  const billDay = modalCardType === 'credit' && cardBillDayInput.value ? Math.min(31, Math.max(1, parseInt(cardBillDayInput.value, 10))) : null;
  const dueDay = modalCardType === 'credit' && cardDueDayInput.value ? Math.min(31, Math.max(1, parseInt(cardDueDayInput.value, 10))) : null;
  const feeType = cardFeeTypeInput.value;
  const showPaid = feeType === 'Paid' || feeType === 'FYF';
  const annualFee = showPaid && cardAnnualFeeInput.value !== '' ? Number(cardAnnualFeeInput.value) : null;
  const waiverSpend = showPaid && cardWaiverSpendInput.value !== '' ? Number(cardWaiverSpendInput.value) : null;
  const renewalMonth = showPaid ? cardRenewalMonthInput.value : '';

  const domPeriod = cardDomPeriodInput.value || 'none';
  const domTotal = domPeriod === 'quarter' || domPeriod === 'year' ? Math.max(0, parseInt(cardDomTotalInput.value, 10) || 0) : null;
  const domUsed = domPeriod === 'quarter' || domPeriod === 'year' ? Math.max(0, parseInt(cardDomUsedInput.value, 10) || 0) : 0;

  const ppEnabled = cardPpToggle.checked;
  const intlPeriod = cardIntlPeriodInput.value || 'year';
  const intlTotal = ppEnabled && intlPeriod !== 'unlimited' ? Math.max(0, parseInt(cardIntlTotalInput.value, 10) || 0) : null;
  const intlUsed = ppEnabled && intlPeriod !== 'unlimited' ? Math.max(0, parseInt(cardIntlUsedInput.value, 10) || 0) : 0;

  const payload = {
    id: existingId || makeId('card'),
    bank: cardBankInput.value.trim(),
    name: cardNameInput.value.trim(),
    type: modalCardType,
    nickname: cardNicknameInput.value.trim(),
    owner: cardOwnerInput.value || 'Self',
    network: cardNetworkInput.value || 'Other',
    variant: cardVariantInput.disabled ? '' : cardVariantInput.value,
    isPrimary: cardPrimaryToggle.checked,
    isVirtual: cardVirtualToggle.checked,
    isDual: cardDualToggle.checked,
    number: cardNumberInput.value.replace(/\D/g, ''),
    expiry: cardExpiryInput.value.trim(),
    cvv: cardCvvInput.value.trim(),
    holder: cardHolderInput.value.trim(),
    notes: cardNotesInput.value.trim(),
    billDay,
    dueDay,
    feeType,
    renewalMonth,
    annualFee,
    waiverSpend,
    lounge: {
      domestic: { period: domPeriod, total: domTotal, used: domUsed },
      priorityPass: {
        enabled: ppEnabled,
        number: ppEnabled ? cardPpNumberInput.value.trim() : '',
        expiry: ppEnabled ? cardPpExpiryInput.value.trim() : '',
        intlPeriod,
        intlTotal,
        intlUsed
      }
    },
    archived: false,
    updatedAt: nowIso
  };

  if (existingId) {
    const idx = currentVault.cards.findIndex((c) => c.id === existingId);
    if (idx !== -1) {
      payload.archived = Boolean(currentVault.cards[idx].archived);
      currentVault.cards[idx] = payload;
    }
  } else {
    currentVault.cards.unshift(payload);
    if (activeTab !== 'lounge') activeTab = payload.type;
  }

  delete currentVault.deletedIds[payload.id];
  currentVault.relations = normalizeRelations(currentVault.relations, currentVault.cards);

  await saveVault();
  cardSaveBtn.disabled = false;
  cardModal.classList.add('hidden');
  showToast(existingId ? 'Card updated & encrypted' : 'Card saved & encrypted');
  renderAll();
});

cardDeleteBtn.addEventListener('click', async () => {
  const id = cardIdInput.value;
  if (!id) return;
  if (!confirm('Permanently delete this card from your vault?')) return;
  currentVault.cards = currentVault.cards.filter((c) => c.id !== id);
  currentVault.deletedIds[id] = new Date().toISOString();
  await saveVault();
  cardModal.classList.add('hidden');
  showToast('Card deleted');
  renderAll();
});

// ---------- VOUCHER MODAL & SMART PASTE ----------
function resetSmartPasteUI() {
  smartPasteInput.value = '';
  smartPasteChips.innerHTML = '';
  smartPasteClearBtn.classList.add('hidden');
}

function applySmartVoucherParse(rawText) {
  const text = String(rawText ?? smartPasteInput.value).trim();
  smartPasteClearBtn.classList.toggle('hidden', !text);
  if (!text || typeof parseVoucherText !== 'function') {
    smartPasteChips.innerHTML = '';
    return;
  }

  const parsed = parseVoucherText(text);
  let filled = 0;

  if (parsed.brand) {
    voucherBrandInput.value = parsed.brand;
    filled += 1;
  }
  if (parsed.code) {
    voucherCodeInput.value = parsed.code;
    filled += 1;
  }
  if (parsed.pin) {
    voucherPinInput.value = parsed.pin;
    filled += 1;
  }
  if (parsed.total !== null) {
    voucherTotalInput.value = parsed.total;
    voucherRemainingInput.value = parsed.total;
    filled += 1;
  }
  if (parsed.expiry) {
    voucherExpiryInput.value = parsed.expiry;
    filled += 1;
  }
  if (parsed.notes && !voucherNotesInput.value.trim()) {
    voucherNotesInput.value = parsed.notes;
  }

  const chips = [
    { ok: Boolean(parsed.brand), text: parsed.brand ? `✓ ${parsed.brand}` : 'Brand?' },
    { ok: Boolean(parsed.code), text: parsed.code ? '✓ Code' : 'Code?' },
    { ok: parsed.total !== null, text: parsed.total !== null ? `✓ ${formatINR(parsed.total)}` : 'Value?' }
  ];
  if (parsed.pin) chips.push({ ok: true, text: '✓ PIN' });
  if (parsed.expiry) chips.push({ ok: true, text: `✓ ${parsed.expiry}` });

  smartPasteChips.innerHTML = chips
    .map((c) => `<span class="parse-chip ${c.ok ? 'ok' : 'miss'}">${esc(c.text)}</span>`)
    .join('');

  if (filled > 0) {
    showToast(`Extracted ${filled} field${filled > 1 ? 's' : ''} — review & save`);
  } else {
    showToast('Could not detect voucher fields — fill manually');
  }
}

smartPasteInput.addEventListener('paste', () => {
  setTimeout(() => applySmartVoucherParse(), 20);
});

smartPasteInput.addEventListener('input', () => {
  smartPasteClearBtn.classList.toggle('hidden', !smartPasteInput.value.trim());
});

smartPasteExtractBtn.addEventListener('click', () => applySmartVoucherParse());

smartPasteClearBtn.addEventListener('click', () => {
  resetSmartPasteUI();
  smartPasteInput.focus();
});

smartPasteClipBtn.addEventListener('click', async () => {
  try {
    if (!navigator.clipboard || !navigator.clipboard.readText) {
      throw new Error('Clipboard read unavailable');
    }
    const text = await navigator.clipboard.readText();
    if (!text || !text.trim()) {
      showToast('Clipboard is empty');
      return;
    }
    smartPasteInput.value = text;
    applySmartVoucherParse(text);
  } catch {
    smartPasteInput.focus();
    showToast('Tap the box and paste your voucher message');
  }
});

voucherTotalInput.addEventListener('input', () => {
  if (!voucherIdInput.value) {
    voucherRemainingInput.value = voucherTotalInput.value;
  }
});

function openVoucherModal(voucher = null) {
  voucherForm.reset();
  resetSmartPasteUI();

  if (voucher) {
    voucherModalTitle.textContent = 'Edit Voucher';
    smartPasteWrap.classList.add('hidden');
    voucherIdInput.value = voucher.id;
    voucherBrandInput.value = voucher.brand || '';
    voucherCodeInput.value = voucher.code || '';
    voucherPinInput.value = voucher.pin || '';
    voucherTotalInput.value = voucher.total ?? '';
    voucherRemainingInput.value = voucher.remaining ?? '';
    voucherExpiryInput.value = voucher.expiry || '';
    voucherStatusInput.value = voucher.status || 'active';
    voucherNotesInput.value = voucher.notes || '';
    voucherDeleteBtn.classList.remove('hidden');
  } else {
    voucherModalTitle.textContent = 'Add Brand Voucher';
    smartPasteWrap.classList.remove('hidden');
    voucherIdInput.value = '';
    voucherStatusInput.value = 'active';
    voucherDeleteBtn.classList.add('hidden');
  }

  voucherModal.classList.remove('hidden');
}

voucherModalClose.addEventListener('click', () => voucherModal.classList.add('hidden'));
voucherModal.addEventListener('click', (e) => {
  if (e.target === voucherModal) voucherModal.classList.add('hidden');
});

voucherForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  voucherSaveBtn.disabled = true;

  const existingId = voucherIdInput.value;
  const total = parseFloat(voucherTotalInput.value) || 0;
  let remaining = parseFloat(voucherRemainingInput.value);
  if (Number.isNaN(remaining)) remaining = total;
  let status = voucherStatusInput.value;
  if (remaining <= 0) status = 'used';

  const payload = {
    id: existingId || makeId('vch'),
    brand: voucherBrandInput.value.trim(),
    code: voucherCodeInput.value.trim(),
    pin: voucherPinInput.value.trim(),
    total,
    remaining,
    expiry: voucherExpiryInput.value,
    status,
    notes: voucherNotesInput.value.trim(),
    archived: false,
    updatedAt: new Date().toISOString()
  };

  if (existingId) {
    const idx = currentVault.vouchers.findIndex((v) => v.id === existingId);
    if (idx !== -1) {
      payload.archived = Boolean(currentVault.vouchers[idx].archived);
      currentVault.vouchers[idx] = payload;
    }
  } else {
    currentVault.vouchers.unshift(payload);
    activeTab = 'vouchers';
  }

  delete currentVault.deletedIds[payload.id];

  await saveVault();
  voucherSaveBtn.disabled = false;
  voucherModal.classList.add('hidden');
  showToast(existingId ? 'Voucher updated & encrypted' : 'Voucher saved & encrypted');
  renderAll();
});

voucherDeleteBtn.addEventListener('click', async () => {
  const id = voucherIdInput.value;
  if (!id) return;
  if (!confirm('Permanently delete this voucher from your vault?')) return;
  currentVault.vouchers = currentVault.vouchers.filter((v) => v.id !== id);
  currentVault.deletedIds[id] = new Date().toISOString();
  await saveVault();
  voucherModal.classList.add('hidden');
  showToast('Voucher deleted');
  renderAll();
});

['click', 'keydown', 'touchstart', 'pointerdown'].forEach((evt) => {
  document.addEventListener(evt, resetInactivityTimer);
});

renderAuthScreen();
// END OF APP
