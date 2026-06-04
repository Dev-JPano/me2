// ── CURSOR ────────────────────────────────────────────────
const cursor = document.getElementById('cursor');
const cursorDot = document.getElementById('cursorDot');

function bindCursorHoverTargets(root = document) {
  if (!window.matchMedia('(hover: hover)').matches || !cursor) return;
  root.querySelectorAll('a, button, .skill-tag, .stat-card, .cert-card').forEach(el => {
    if (el.dataset.cursorBound === 'true') return;
    el.dataset.cursorBound = 'true';
    el.addEventListener('mouseenter', () => cursor.style.transform = 'translate(-50%,-50%) scale(1.6)');
    el.addEventListener('mouseleave', () => cursor.style.transform = 'translate(-50%,-50%) scale(1)');
  });
}

if (window.matchMedia('(hover: hover)').matches) {
  let mx = 0, my = 0, cx = 0, cy = 0;
  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
  (function animCursor() {
    cx += (mx - cx) * 0.18;
    cy += (my - cy) * 0.18;
    cursor.style.left = cx + 'px';
    cursor.style.top = cy + 'px';
    cursorDot.style.left = mx + 'px';
    cursorDot.style.top = my + 'px';
    requestAnimationFrame(animCursor);
  })();
  bindCursorHoverTargets();
}

// ── NAVBAR SCROLL ─────────────────────────────────────────
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 30);
});

// ── MOBILE NAV ────────────────────────────────────────────
const menuToggle = document.getElementById('menuToggle');
const mobileNav = document.getElementById('mobileNav');
menuToggle.addEventListener('click', () => mobileNav.classList.toggle('open'));
function closeMobileNav() { mobileNav.classList.remove('open'); }

// ── FOOTER YEAR ───────────────────────────────────────────
document.getElementById('footerYear').textContent = new Date().getFullYear();


// ── DATA.JSON CONTENT RENDERING ───────────────────────────
const DATA_JSON_URL = 'data.json';
const PROFILE_CHANGE_MIN_MS = 10_000;
const PROFILE_CHANGE_MAX_MS = 15_000;
let profileTimer = null;
let currentProfileIndex = -1;

function safeList(value) {
  return Array.isArray(value) ? value : [];
}

function titleCase(value) {
  return String(value || '')
    .split(' ')
    .map(word => word ? word.charAt(0).toUpperCase() + word.slice(1) : '')
    .join(' ');
}

function randomDelay(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function createSkillTag(skill) {
  const tag = document.createElement('span');
  tag.className = 'skill-tag';

  const name = String(skill?.name || '').trim();
  const imgUrl = String(skill?.img || '').trim();

  if (imgUrl) {
    const img = document.createElement('img');
    img.src = imgUrl;
    img.alt = `${name} icon`;
    img.loading = 'lazy';
    img.addEventListener('error', () => img.remove());
    tag.appendChild(img);
  } else {
    tag.classList.add('iot-tag');
    const marker = document.createElement('span');
    marker.className = 'skill-dot';
    marker.setAttribute('aria-hidden', 'true');
    marker.textContent = '⬡';
    tag.appendChild(marker);
  }

  tag.append(document.createTextNode(name));
  return tag;
}

function renderSkills(skills) {
  const grid = document.getElementById('skillsGrid');
  if (!grid) return;

  grid.innerHTML = '';
  safeList(skills).forEach(group => {
    Object.entries(group || {}).forEach(([category, items]) => {
      const card = document.createElement('div');
      card.className = 'skill-category';

      const title = document.createElement('h3');
      title.className = 'skill-cat-title';
      title.textContent = titleCase(category);

      const tags = document.createElement('div');
      tags.className = 'skill-tags';
      safeList(items).forEach(skill => {
        if (skill?.name) tags.appendChild(createSkillTag(skill));
      });

      card.append(title, tags);
      grid.appendChild(card);
    });
  });
}

function buildCertFallback(source) {
  const fallback = document.createElement('div');
  fallback.className = 'cert-logo-fb';
  fallback.textContent = source || 'Cert';
  return fallback;
}

function renderCertifications(certifications) {
  const grid = document.getElementById('certsGrid');
  if (!grid) return;

  grid.innerHTML = '';
  safeList(certifications).forEach(cert => {
    const source = String(cert?.source || '').trim();
    const title = String(cert?.title || '').trim();
    const imgUrl = String(cert?.img || '').trim();

    const card = document.createElement('div');
    card.className = 'cert-card';

    const logo = document.createElement('div');
    logo.className = 'cert-logo';

    if (imgUrl) {
      const img = document.createElement('img');
      img.src = imgUrl;
      img.alt = `${source || title} logo`;
      img.loading = 'lazy';
      img.addEventListener('error', () => {
        logo.innerHTML = '';
        logo.appendChild(buildCertFallback(source));
      });
      logo.appendChild(img);
    } else {
      logo.appendChild(buildCertFallback(source));
    }

    const info = document.createElement('div');
    info.className = 'cert-info';

    const year = document.createElement('span');
    year.className = 'cert-year';
    year.textContent = cert?.date || '';

    const heading = document.createElement('h4');
    heading.textContent = title;

    const issuer = document.createElement('p');
    issuer.className = 'cert-issuer';
    issuer.textContent = source;

    const type = document.createElement('span');
    type.className = 'cert-type';
    type.textContent = cert?.type || 'Credential';

    info.append(year, heading, issuer, type);
    card.append(logo, info);
    grid.appendChild(card);
  });
}

function setHeroProfileImage(url) {
  const heroPhoto = document.getElementById('heroPhoto');
  if (!heroPhoto || !url) return;

  heroPhoto.classList.add('profile-changing');

  const img = new Image();
  img.src = url;
  img.alt = 'Jhon Anthony Pano profile photo';
  img.onload = () => {
    heroPhoto.innerHTML = '';
    heroPhoto.appendChild(img);
    requestAnimationFrame(() => heroPhoto.classList.remove('profile-changing'));
  };
  img.onerror = () => heroPhoto.classList.remove('profile-changing');
}

function scheduleNextProfileChange(profileImages) {
  clearTimeout(profileTimer);
  if (profileImages.length <= 1) return;

  profileTimer = setTimeout(() => {
    let nextIndex = Math.floor(Math.random() * profileImages.length);
    if (nextIndex === currentProfileIndex) {
      nextIndex = (nextIndex + 1) % profileImages.length;
    }
    currentProfileIndex = nextIndex;
    setHeroProfileImage(profileImages[currentProfileIndex]);
    scheduleNextProfileChange(profileImages);
  }, randomDelay(PROFILE_CHANGE_MIN_MS, PROFILE_CHANGE_MAX_MS));
}

function renderHeroProfiles(profile) {
  const profileImages = safeList(profile).map(url => String(url || '').trim()).filter(Boolean);
  if (!profileImages.length) return;

  currentProfileIndex = Math.floor(Math.random() * profileImages.length);
  setHeroProfileImage(profileImages[currentProfileIndex]);
  scheduleNextProfileChange(profileImages);
}

async function loadPortfolioData() {
  try {
    const response = await fetch(DATA_JSON_URL, { cache: 'no-cache' });
    if (!response.ok) throw new Error(`Unable to load ${DATA_JSON_URL}`);

    const data = await response.json();
    renderHeroProfiles(data.profile);
    renderSkills(data.skills);
    renderCertifications(data.certifications);
    bindCursorHoverTargets();
  } catch (err) {
    console.warn('Portfolio data failed to load:', err);
  }
}

loadPortfolioData();

// ── SCROLL ANIMATIONS ─────────────────────────────────────
const observer = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); } });
}, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });
document.querySelectorAll('[data-aos]').forEach(el => observer.observe(el));

// ── EMAIL PREVIEW & SEND ──────────────────────────────────
let formData = {};

function previewEmail(e) {
  e.preventDefault();
  formData = {
    name: document.getElementById('senderName').value.trim(),
    email: document.getElementById('returnEmail').value.trim(),
    subject: document.getElementById('subject').value.trim(),
    message: document.getElementById('message').value.trim()
  };

  const now = new Date();
  const dateStr = now.toLocaleDateString('en-PH', { weekday:'long', year:'numeric', month:'long', day:'numeric' });
  const timeStr = now.toLocaleTimeString('en-PH', { hour:'2-digit', minute:'2-digit' });

  document.getElementById('emailPreview').innerHTML = `
    <div style="background:#f8f8fa;padding:12px 20px;border-bottom:1px solid #e8e8ec;font-family:sans-serif;font-size:13px;color:#666">
      <div style="margin-bottom:4px"><strong>From:</strong> ${escHtml(formData.name)} &lt;${escHtml(formData.email)}&gt;</div>
      <div style="margin-bottom:4px"><strong>To:</strong> Jhon Anthony Pano &lt;jacpano@gmail.com&gt;</div>
      <div style="margin-bottom:4px"><strong>Subject:</strong> ${escHtml(formData.subject)}</div>
      <div><strong>Date:</strong> ${dateStr} at ${timeStr}</div>
    </div>
    <div style="padding:28px 24px;font-family:Georgia,serif;color:#1a1a1a;line-height:1.75;background:#fff">
      <p style="margin:0 0 20px;font-size:15px">Hello Jhon,</p>
      <p style="margin:0 0 20px;font-size:15px;white-space:pre-line">${escHtml(formData.message)}</p>
      <hr style="border:none;border-top:1px solid #e8e8ec;margin:24px 0"/>
      <table style="font-size:13px;color:#666;width:100%">
        <tr><td style="padding:2px 0"><strong style="color:#333">Name:</strong></td><td>${escHtml(formData.name)}</td></tr>
        <tr><td style="padding:2px 0"><strong style="color:#333">Reply to:</strong></td><td><a href="mailto:${escHtml(formData.email)}" style="color:#7c6eff">${escHtml(formData.email)}</a></td></tr>
      </table>
      <div style="margin-top:24px;padding:14px 18px;background:#f0eeff;border-radius:8px;border-left:3px solid #7c6eff;font-size:13px;color:#555">
        <p style="margin:0">📬 <strong>Reply-to:</strong> This email was sent from the contact form on <strong>jhon-anthony-pano.dev</strong>. Reply directly to this email to reach <strong>${escHtml(formData.name)}</strong> at <strong>${escHtml(formData.email)}</strong>.</p>
      </div>
    </div>
    <div style="background:#f8f8fa;padding:14px 24px;border-top:1px solid #e8e8ec;text-align:center;font-size:12px;color:#999;font-family:sans-serif">
      Jhon Anthony Pano · Full Stack Developer · Buenavista, Bohol, Philippines
    </div>
  `;

  document.getElementById('modalOverlay').classList.add('open');
  document.getElementById('sendBtnText').textContent = 'Send Email';
  document.getElementById('sendBtn').disabled = false;
}

function escHtml(str) {
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function closeModal() {
  document.getElementById('modalOverlay').classList.remove('open');
}

async function sendEmail() {
  const btn = document.getElementById('sendBtn');
  const btnText = document.getElementById('sendBtnText');
  btn.disabled = true;
  btnText.textContent = 'Sending…';

  try {
    const res = await fetch('/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });
    const result = await res.json();

    if (result.success) {
      closeModal();
      document.getElementById('contactForm').reset();
      showToast('✅ Message sent! Jhon will reply soon.', 'success');
    } else {
      showToast('❌ ' + (result.error || 'Send failed. Try emailing directly.'), 'error');
      btn.disabled = false;
      btnText.textContent = 'Try Again';
    }
  } catch (err) {
    showToast('❌ Network error. Please email jacpano@gmail.com directly.', 'error');
    btn.disabled = false;
    btnText.textContent = 'Try Again';
  }
}

// ── TOAST ─────────────────────────────────────────────────
function showToast(msg, type = 'success') {
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.textContent = msg;
  document.body.appendChild(t);
  requestAnimationFrame(() => { requestAnimationFrame(() => { t.classList.add('show'); }); });
  setTimeout(() => {
    t.classList.remove('show');
    setTimeout(() => t.remove(), 400);
  }, 4500);
}

// ── CLOSE MODAL ON ESC ────────────────────────────────────
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

// ── ACTIVE NAV LINK ON SCROLL ─────────────────────────────
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-links a');
window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(s => { if (window.scrollY >= s.offsetTop - 120) current = s.id; });
  navLinks.forEach(a => {
    a.style.color = a.getAttribute('href') === `#${current}` ? 'var(--accent)' : '';
  });
}, { passive: true });
