// ================================================================
// SUPREMEX — Firebase Config & Shared Utilities
// ================================================================
// 🔥 REPLACE THESE VALUES with your Firebase project config
// Get them from: Firebase Console → Project Settings → Your Apps
// ================================================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut }
  from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { getFirestore }
  from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { getStorage }
  from "https://www.gstatic.com/firebasejs/10.12.0/firebase-storage.js";

// ── YOUR FIREBASE CONFIG ──────────────────────────────────────
const firebaseConfig = {
  apiKey:            "YOUR_API_KEY",
  authDomain:        "YOUR_PROJECT_ID.firebaseapp.com",
  projectId:         "YOUR_PROJECT_ID",
  storageBucket:     "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId:             "YOUR_APP_ID"
};
// ─────────────────────────────────────────────────────────────

const app     = initializeApp(firebaseConfig);
const auth    = getAuth(app);
const db      = getFirestore(app);
const storage = getStorage(app);

export { auth, db, storage };

// ── GUARD: redirect to login if not authenticated ──────────────
export function requireAuth(callback) {
  onAuthStateChanged(auth, user => {
    if (!user) {
      window.location.href = '/index.html';
    } else {
      callback(user);
    }
  });
}

// ── Set nav user email ─────────────────────────────────────────
export function setNavUser(user) {
  const el = document.getElementById('navUser');
  if (el && user) {
    el.textContent = user.email.length > 24
      ? user.email.slice(0, 22) + '…'
      : user.email;
  }
}

// ── Logout ─────────────────────────────────────────────────────
export function setupLogout() {
  const btn = document.getElementById('logoutBtn');
  if (btn) {
    btn.addEventListener('click', () => {
      signOut(auth).then(() => window.location.href = '/index.html');
    });
  }
}

// ── Generate Deal ID ───────────────────────────────────────────
export function genDealId() {
  return 'SX-' + Date.now().toString(36).toUpperCase()
       + '-' + Math.random().toString(36).slice(2,5).toUpperCase();
}

// ── Generate OTP (simulated, always 1234 for demo) ─────────────
export function generateOTP() {
  return '1234'; // In production: send via SMS/email
}

// ── Format currency ────────────────────────────────────────────
export function formatINR(amount) {
  return '₹' + Number(amount).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

// ── Format timestamp ───────────────────────────────────────────
export function formatDate(ts) {
  if (!ts) return '—';
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  return d.toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

// ── Show alert ─────────────────────────────────────────────────
export function showAlert(containerId, type, message) {
  const icons = { error: '✕', success: '✓', info: 'ℹ', warning: '⚠' };
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = `
    <div class="alert alert-${type}">
      <span>${icons[type] || '•'}</span>
      <span>${message}</span>
    </div>`;
  setTimeout(() => { el.innerHTML = ''; }, 5000);
}

// ── Deal status config ─────────────────────────────────────────
export const STATUS = {
  PENDING:   { label: 'Pending Payment', badge: 'badge-muted',  icon: '○' },
  LOCKED:    { label: 'Payment Locked',  badge: 'badge-gold',   icon: '🔒' },
  DELIVERED: { label: 'Delivered',       badge: 'badge-cyan',   icon: '📦' },
  VERIFYING: { label: 'Verifying',       badge: 'badge-amber',  icon: '⏳' },
  RELEASED:  { label: 'Payment Released',badge: 'badge-green',  icon: '✅' },
  DISPUTED:  { label: 'Disputed',        badge: 'badge-red',    icon: '⚠' },
};

// XSS Protection: Escapes untrusted user input before rendering to DOM
export function escapeHTML(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// XSS Protection Helper
export function escapeHTML(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
