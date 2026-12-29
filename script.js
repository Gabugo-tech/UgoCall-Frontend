'use strict';

const API = 'https://ugocall-backend.onrender.com/api';

// ─── State ───
let selectedPlan = 'standard';
let selectedPrice = '2000';
let selectedEdition = 'standard';

// ─────────────────────────────────────────────
// NAVBAR
// ─────────────────────────────────────────────
const nav = document.getElementById('nav');
const burger = document.getElementById('burger');
const mobNav = document.getElementById('mobNav');

window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 20);
});

burger.addEventListener('click', () => {
  burger.classList.toggle('open');
  mobNav.classList.toggle('open');
});

function closeMob() {
  burger.classList.remove('open');
  mobNav.classList.remove('open');
}

document.querySelectorAll('.mc').forEach(a => {
  a.addEventListener('click', closeMob);
});

// ─────────────────────────────────────────────
// SCROLL ANIMATIONS
// ─────────────────────────────────────────────
const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('vis');
      // Counter animation for stats
      const nums = e.target.querySelectorAll('.sn[data-t]');
      nums.forEach(animateCounter);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('[data-s]').forEach(el => observer.observe(el));

// ─────────────────────────────────────────────
// COUNTER ANIMATION
// ─────────────────────────────────────────────
function animateCounter(el) {
  if (el.dataset.animated) return;
  el.dataset.animated = '1';
  const target = parseInt(el.dataset.t);
  const duration = 1600;
  const start = performance.now();
  const update = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(ease * target).toLocaleString();
    if (progress < 1) requestAnimationFrame(update);
    else el.textContent = target.toLocaleString();
  };
  requestAnimationFrame(update);
}

// Also observe stats independently
document.querySelectorAll('.stat[data-s]').forEach(el => observer.observe(el));

// ─────────────────────────────────────────────
// BILLING TOGGLE — removed (now monthly only)
// ─────────────────────────────────────────────

// Open license modal for a specific plan
function openLicModal(plan) {
  selectedPlan = plan || 'standard';
  selectedPrice = plan === 'pro' ? '10000' : '2000';
  // highlight correct plan in modal
  document.querySelectorAll('.plan').forEach(p => {
    p.classList.remove('plan-on');
    p.querySelector('.pr').classList.remove('pr-on');
  });
  const target = document.querySelector(`.plan[data-plan="${selectedPlan}"]`);
  if (target) {
    target.classList.add('plan-on');
    target.querySelector('.pr').classList.add('pr-on');
  }
  openModal('licModal');
}

// ─────────────────────────────────────────────
// FAQ ACCORDION
// ─────────────────────────────────────────────
document.querySelectorAll('.fq').forEach(btn => {
  btn.addEventListener('click', () => {
    const item = btn.parentElement;
    const isOpen = item.classList.contains('open');
    document.querySelectorAll('.fi').forEach(f => f.classList.remove('open'));
    if (!isOpen) item.classList.add('open');
  });
});

// ─────────────────────────────────────────────
// MODALS
// ─────────────────────────────────────────────
function openModal(id) {
  document.getElementById(id).classList.add('show');
  document.body.style.overflow = 'hidden';
}

function closeModal(id) {
  document.getElementById(id).classList.remove('show');
  document.body.style.overflow = '';
}

// Close on overlay click
document.querySelectorAll('.overlay').forEach(ov => {
  ov.addEventListener('click', e => {
    if (e.target === ov) closeModal(ov.id);
  });
});

// Close on Escape
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.overlay.show').forEach(ov => closeModal(ov.id));
  }
});

// ─────────────────────────────────────────────
// DOWNLOAD MODAL
// ─────────────────────────────────────────────
function openDlModal(edition) {
  selectedEdition = edition;
  const isPro = edition === 'pro';
  document.getElementById('dlTitle').textContent = isPro ? 'Download UgoCall Pro' : 'Download UgoCall';
  document.getElementById('dlDesc').textContent = isPro
    ? 'Pro edition — requires a license key to unlock all features.'
    : 'Free edition — no license required. Install and start immediately.';
  openModal('dlModal');
}

function startDownload() {
  const btn = document.getElementById('dlBtn');
  btn.classList.add('btn-loading');

  // Log download on backend then redirect
  fetch(`${API}/downloads/${selectedEdition}`)
    .then(r => r.json())
    .then(data => {
      btn.classList.remove('btn-loading');
      if (data.success && !data.filename) {
        // Actual file download triggered
      } else if (data.filename) {
        // APK not yet uploaded
        showToast('APK coming soon! Check back shortly.');
      }
      closeModal('dlModal');
    })
    .catch(() => {
      btn.classList.remove('btn-loading');
      // Fallback: just close modal
      showToast('Download started!');
      closeModal('dlModal');
    });
}

// ─────────────────────────────────────────────
// LICENSE / PLAN SELECTION
// ─────────────────────────────────────────────
function pickPlan(el, plan, price) {
  document.querySelectorAll('.plan').forEach(p => {
    p.classList.remove('plan-on');
    p.querySelector('.pr').classList.remove('pr-on');
  });
  el.classList.add('plan-on');
  el.querySelector('.pr').classList.add('pr-on');
  selectedPlan = plan;
  selectedPrice = price;
}

function goCheckout() {
  const labels = { standard: 'Standard · ₦2,000', pro: 'Pro · ₦10,000' };
  document.getElementById('coSum').textContent = `UgoCall ${labels[selectedPlan]} — Monthly`;
  document.getElementById('coTotal').textContent = `₦${Number(selectedPrice).toLocaleString()}`;
  closeModal('licModal');
  openModal('coModal');
}

// ─────────────────────────────────────────────
// PLACE ORDER → backend
// ─────────────────────────────────────────────
async function placeOrder(e) {
  e.preventDefault();
  const btn = document.getElementById('coBtn');
  const btnTxt = document.getElementById('coBtnTxt');
  btn.classList.add('btn-loading');
  btnTxt.textContent = 'Processing...';

  const payload = {
    email:      document.getElementById('coEmail').value.trim(),
    first_name: document.getElementById('coFirst').value.trim(),
    last_name:  document.getElementById('coLast').value.trim(),
    plan:       selectedPlan,
    payment:    document.getElementById('coPay').value
  };

  try {
    const res = await fetch(`${API}/licenses/purchase`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();

    btn.classList.remove('btn-loading');
    btnTxt.textContent = 'Place Order & Get Key';

    if (data.success && data.key) {
      document.getElementById('keyVal').textContent = data.key;
      closeModal('coModal');
      openModal('successModal');
    } else {
      showToast(data.error || 'Order failed — please try again');
    }
  } catch (err) {
    btn.classList.remove('btn-loading');
    btnTxt.textContent = 'Place Order & Get Key';
    showToast('Network error — check your connection');
  }
}

// ─────────────────────────────────────────────
// VALIDATE KEY → backend
// ─────────────────────────────────────────────
async function checkKey() {
  const key = document.getElementById('valKey').value.trim().toUpperCase();
  const resultEl = document.getElementById('valRes');

  if (key.length < 10) {
    resultEl.innerHTML = '<div class="verr">⚠ Please enter a valid license key</div>';
    return;
  }

  resultEl.innerHTML = '<div style="color:#8b92a5;font-size:14px">Checking...</div>';

  try {
    const res = await fetch(`${API}/licenses/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key })
    });
    const data = await res.json();

    if (data.valid) {
      const expires = data.expires_at
        ? `Expires: ${new Date(data.expires_at).toLocaleDateString()}`
        : 'Lifetime license';
      resultEl.innerHTML = `<div class="vok">✓ Valid ${data.plan || 'Pro'} license — ${expires}</div>`;
    } else {
      resultEl.innerHTML = `<div class="verr">✗ ${data.message || 'Invalid key'}</div>`;
    }
  } catch {
    resultEl.innerHTML = '<div class="verr">✗ Network error — could not verify</div>';
  }
}

// ─────────────────────────────────────────────
// CONTACT FORM → backend
// ─────────────────────────────────────────────
async function sendContact(e) {
  e.preventDefault();
  const btn = document.getElementById('ctBtn');
  const btnTxt = document.getElementById('ctBtnTxt');
  btn.classList.add('btn-loading');
  btnTxt.textContent = '';

  const payload = {
    name:    document.getElementById('ctName').value.trim(),
    email:   document.getElementById('ctEmail').value.trim(),
    subject: document.getElementById('ctSub').value,
    message: document.getElementById('ctMsg').value.trim()
  };

  try {
    const res = await fetch(`${API}/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();

    btn.classList.remove('btn-loading');
    btnTxt.textContent = 'Send Message';

    if (data.success) {
      closeModal('ctModal');
      showToast('✓ Message sent! We\'ll respond within a few hours.');
      e.target.reset();
    } else {
      showToast(data.error || 'Failed to send — please try again');
    }
  } catch {
    btn.classList.remove('btn-loading');
    btnTxt.textContent = 'Send Message';
    showToast('Network error — check your connection');
  }
}

// ─────────────────────────────────────────────
// COPY KEY
// ─────────────────────────────────────────────
function copyKey() {
  const key = document.getElementById('keyVal').textContent;
  navigator.clipboard.writeText(key).then(() => {
    showToast('✓ License key copied to clipboard');
  }).catch(() => {
    showToast('Could not copy — please copy manually');
  });
}

// ─────────────────────────────────────────────
// TOAST
// ─────────────────────────────────────────────
let toastTimer;
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
}

// ─────────────────────────────────────────────
// SMOOTH SCROLL for anchor links
// ─────────────────────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});
