// app.js — Vault state, lock/unlock flow, and auto-lock timer

const STORAGE_KEY = 'my_card_vault_v1';
const AUTO_LOCK_MS = 2 * 60 * 1000; // 2 minutes

let currentVault = null;
let masterPassword = null;
let lockTimer = null;

// DOM elements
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
const lockBtn = document.getElementById('lock-btn');
const cardCountEl = document.getElementById('card-count');
const voucherCountEl = document.getElementById('voucher-count');
const toggleCipherBtn = document.getElementById('toggle-cipher-btn');
const rawCipherEl = document.getElementById('raw-cipher');

function isSetupMode() {
  return !localStorage.getItem(STORAGE_KEY);
}

function showError(message) {
  authError.textContent = message;
  authError.classList.remove('hidden');
}

function clearError() {
  authError.textContent = '';
  authError.classList.add('hidden');
}

function renderAuthScreen() {
  authScreen.classList.remove('hidden');
  vaultScreen.classList.add('hidden');
  passwordInput.value = '';
  confirmInput.value = '';
  clearError();

  if (isSetupMode()) {
    authTitle.textContent = 'Create Your Vault';
    authSubtitle.textContent =
      'Set a strong Master Password. It encrypts everything locally and cannot be recovered if lost.';
    confirmGroup.classList.remove('hidden');
    confirmInput.required = true;
    authBtn.textContent = 'Create & Encrypt Vault';
    resetBtn.classList.add('hidden');
  } else {
    authTitle.textContent = 'Unlock Vault';
    authSubtitle.textContent =
      'Enter your Master Password to decrypt your cards and vouchers.';
    confirmGroup.classList.add('hidden');
    confirmInput.required = false;
    authBtn.textContent = 'Unlock';
    resetBtn.classList.remove('hidden');
  }

  if (!window.crypto || !window.crypto.subtle) {
    showError('Encryption requires HTTPS (GitHub Pages) or localhost.');
    authBtn.disabled = true;
  }
}

function openVault(vaultData, password) {
  currentVault = vaultData;
  masterPassword = password;

  authScreen.classList.add('hidden');
  vaultScreen.classList.remove('hidden');
  rawCipherEl.classList.add('hidden');
  toggleCipherBtn.textContent = 'Inspect Encrypted Storage';

  cardCountEl.textContent = vaultData.cards.length;
  voucherCountEl.textContent = vaultData.vouchers.length;
  rawCipherEl.textContent = localStorage.getItem(STORAGE_KEY);

  resetInactivityTimer();
}

function lockVault() {
  currentVault = null;
  masterPassword = null;
  clearTimeout(lockTimer);
  rawCipherEl.textContent = '';
  renderAuthScreen();
}

function resetInactivityTimer() {
  if (!currentVault) return;
  clearTimeout(lockTimer);
  lockTimer = setTimeout(lockVault, AUTO_LOCK_MS);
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
        updatedAt: new Date().toISOString()
      };
      const encrypted = await encryptVault(emptyVault, password);
      localStorage.setItem(STORAGE_KEY, encrypted);
      openVault(emptyVault, password);
    } catch (err) {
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
      openVault(decrypted, password);
    } catch (err) {
      showError('Incorrect password. Please try again.');
      authBtn.textContent = 'Unlock';
    } finally {
      authBtn.disabled = false;
    }
  }
});

lockBtn.addEventListener('click', lockVault);

resetBtn.addEventListener('click', () => {
  const ok = confirm(
    'Delete the encrypted vault from this browser? This cannot be undone.'
  );
  if (ok) {
    localStorage.removeItem(STORAGE_KEY);
    renderAuthScreen();
  }
});

toggleCipherBtn.addEventListener('click', () => {
  const isHidden = rawCipherEl.classList.toggle('hidden');
  toggleCipherBtn.textContent = isHidden
    ? 'Inspect Encrypted Storage'
    : 'Hide Encrypted Storage';
});

['click', 'keydown', 'touchstart'].forEach((evt) => {
  document.addEventListener(evt, resetInactivityTimer);
});

renderAuthScreen();
