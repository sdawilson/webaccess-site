// Tabila site interactions:
// - Interactive 3-use-case hero stage & sub-view switchers ([data-usecase-tabs])
// - Unified 4-step coding spectrum ([data-spectrum])
// - Tabbed comparison & language panels ([data-panel-tabs])
// - Feature screenshot switchers ([data-views])
// - Bunny Stream video embeds (#tour & section[data-stream-id])
// - Contact (/api/request) & Feature suggestion (/api/feature) forms
// - Cookie-free visit & demo click counter (POST /api/hit)

const STREAM_LIBRARY_ID = '803383';
const STREAM_VIDEO_ID = '07a50406-be12-4786-a327-8754f8934bdc';
const DEMO_URL = 'https://demo.webaccessbuilder.com';

// ---------- Helper: keyboard arrow navigation for tablists ----------
function wireTabKeys(tabs, activate) {
  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => activate(tab));
    tab.addEventListener('keydown', (e) => {
      const dir = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 1
        : (e.key === 'ArrowLeft' || e.key === 'ArrowUp') ? -1 : 0;
      if (!dir) return;
      e.preventDefault();
      const next = tabs[(idx + dir + tabs.length) % tabs.length];
      next.focus();
      activate(next);
    });
  });
}

// ---------- Generic panel tabs (3-use-case stage, /access/ comparison, /vba/ language switcher) ----------
document.querySelectorAll('[data-panel-tabs]').forEach((root) => {
  const tabs = [...root.querySelectorAll(':scope > [role="tablist"] [role="tab"], :scope > .tab-bar [role="tab"], :scope > .usecase-tabs [role="tab"]')];
  const panels = [...root.querySelectorAll(':scope > [role="tabpanel"]')];
  if (!tabs.length || !panels.length) return;
  const activate = (tab) => {
    const targetId = tab.getAttribute('aria-controls');
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    panels.forEach((p) => {
      p.hidden = p.id !== targetId;
    });
  };
  wireTabKeys(tabs, activate);
  activate(tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0]);
});

// ---------- Sub-view screenshot switchers inside browser frames ([data-shot-views]) ----------
document.querySelectorAll('[data-shot-views]').forEach((pane) => {
  const tabs = [...pane.querySelectorAll('[data-shot-btn]')];
  const img = pane.querySelector('.browser-screen img');
  const link = pane.querySelector('.browser-screen a');
  const urlBar = pane.querySelector('.chrome-url');
  if (!tabs.length || !img) return;

  const activate = (tab) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    const name = tab.dataset.img;
    const w = Number(tab.dataset.w || 1136);
    const h = Number(tab.dataset.h || 682);
    img.classList.add('loading');
    img.onload = () => img.classList.remove('loading');
    img.width = w;
    img.height = h;
    img.srcset = `/img/${name}.webp ${w}w, /img/${name}@2x.webp ${w * 2}w`;
    img.src = `/img/${name}.webp`;
    img.alt = tab.dataset.alt || '';
    if (link) {
      link.href = `/img/${name}-full@2x.webp`;
      link.setAttribute('aria-label', `${tab.textContent.trim()}: open full size`);
    }
    if (urlBar && tab.dataset.url) urlBar.textContent = tab.dataset.url;
  };

  wireTabKeys(tabs, activate);
  const warm = () => tabs.slice(1).forEach((t) => { const im = new Image(); im.src = `/img/${t.dataset.img}.webp`; });
  ('requestIdleCallback' in window) ? requestIdleCallback(warm) : setTimeout(warm, 1800);
});

// ---------- 4-Stage Coding Spectrum ([data-spectrum]) ----------
document.querySelectorAll('[data-spectrum]').forEach((root) => {
  const tabs = [...root.querySelectorAll('.spec-card[role="tab"]')];
  const img = root.querySelector('[data-spec-img]');
  const link = root.querySelector('[data-spec-link]');
  const urlBar = root.querySelector('[data-spec-url]');
  const capTitle = root.querySelector('[data-spec-title]');
  const capDesc = root.querySelector('[data-spec-desc]');
  const capCta = root.querySelector('[data-spec-cta]');
  if (!tabs.length || !img) return;

  const activate = (tab) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    const name = tab.dataset.img;
    const w = Number(tab.dataset.w || 1136);
    const h = Number(tab.dataset.h || 682);
    img.classList.add('loading');
    img.onload = () => img.classList.remove('loading');
    img.width = w;
    img.height = h;
    img.srcset = `/img/${name}.webp ${w}w, /img/${name}@2x.webp ${w * 2}w`;
    img.src = `/img/${name}.webp`;
    img.alt = tab.dataset.alt || '';
    if (link) link.href = `/img/${name}-full@2x.webp`;
    if (urlBar && tab.dataset.url) urlBar.textContent = tab.dataset.url;
    if (capTitle && tab.dataset.title) capTitle.textContent = tab.dataset.title;
    if (capDesc && tab.dataset.desc) capDesc.textContent = tab.dataset.desc;
    if (capCta && tab.dataset.ctaHref) {
      capCta.href = tab.dataset.ctaHref;
      capCta.textContent = tab.dataset.ctaLabel || 'Learn more';
    }
  };

  wireTabKeys(tabs, activate);
  const warm = () => tabs.forEach((t) => { const im = new Image(); im.src = `/img/${t.dataset.img}.webp`; });
  ('requestIdleCallback' in window) ? requestIdleCallback(warm) : setTimeout(warm, 2000);
});

// ---------- View switchers on feature sections ([data-views]) ----------
document.querySelectorAll('[data-views]').forEach((fig) => {
  const tabs = [...fig.querySelectorAll('[role="tab"]')];
  const img = fig.querySelector('.frame img');
  const panel = fig.querySelector('[role="tabpanel"]');
  if (!tabs.length || !img || !panel) return;
  const id = Math.random().toString(36).slice(2, 8);
  panel.id = `panel-${id}`;
  const a = document.createElement('a');
  a.target = '_blank';
  a.rel = 'noopener';
  img.replaceWith(a);
  a.append(img);
  const sel = (tab) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    const name = tab.dataset.img;
    const w = Number(tab.dataset.w || 1136);
    const h = Number(tab.dataset.h || 682);
    img.classList.add('loading');
    img.onload = () => img.classList.remove('loading');
    img.width = w;
    img.height = h;
    img.srcset = `/img/${name}.webp ${w}w, /img/${name}@2x.webp ${w * 2}w`;
    img.src = `/img/${name}.webp`;
    img.alt = tab.dataset.alt || '';
    a.href = `/img/${name}@2x.webp`;
    a.setAttribute('aria-label', `${tab.textContent.trim()}: open full size`);
  };
  tabs.forEach((t, k) => {
    t.id = `tab-${id}-${k}`;
    t.setAttribute('aria-controls', panel.id);
    t.tabIndex = t.getAttribute('aria-selected') === 'true' ? 0 : -1;
  });
  wireTabKeys(tabs, sel);
  const warm = () => tabs.slice(1).forEach((t) => { const im = new Image(); im.src = `/img/${t.dataset.img}.webp`; });
  ('requestIdleCallback' in window) ? requestIdleCallback(warm) : setTimeout(warm, 1500);
  sel(tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0]);
});

// ---------- Get in touch form (/pricing/#contact) ----------
const form = document.getElementById('request-form');
if (form) {
  const status = document.getElementById('form-status');
  const want = new URLSearchParams(location.search).get('notify');
  const pick = want && form.querySelector(`input[name="intent"][value="${CSS.escape(want)}"]`);
  if (pick) pick.checked = true;
  const say = (msg, kind) => { status.textContent = msg; status.className = `form-status ${kind || ''}`; };
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
    const name = form.elements.name;
    const email = form.elements.email;
    if (!data.name.trim()) { name.setAttribute('aria-invalid', 'true'); name.focus(); say('Enter your name.', 'err'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) { email.setAttribute('aria-invalid', 'true'); email.focus(); say('Enter an email address we can reply to.', 'err'); return; }
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    say('Sending…');
    try {
      const res = await fetch(form.action, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || 'The message could not be sent.');
      form.classList.add('sent');
      const edition = { desktop: 'Desktop is', server: 'Server is', both: 'Desktop and Server are' }[data.intent];
      say(edition ? `Thank you. We'll email ${data.email.trim()} once, when ${edition} ready.` : `Message sent. We'll reply to ${data.email.trim()}.`, 'ok');
      button.textContent = 'Sent';
    } catch (err) {
      button.disabled = false;
      say(`${err.message} Please try again in a moment.`, 'err');
    }
  });
}

// ---------- Suggest a feature form (/features/#suggest) ----------
const featureForm = document.getElementById('feature-form');
if (featureForm) {
  const status = document.getElementById('feature-status');
  const say = (msg, kind) => { status.textContent = msg; status.className = `form-status ${kind || ''}`; };
  featureForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(featureForm).entries());
    featureForm.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
    const feature = featureForm.elements.feature;
    const email = featureForm.elements.email;
    if (data.feature.trim().length < 5) { feature.setAttribute('aria-invalid', 'true'); feature.focus(); say('Describe the feature you\'d like.', 'err'); return; }
    if (data.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) { email.setAttribute('aria-invalid', 'true'); email.focus(); say('That email address doesn\'t look right. Leave it empty if you\'d rather not get a reply.', 'err'); return; }
    const button = featureForm.querySelector('button[type="submit"]');
    button.disabled = true;
    say('Sending…');
    try {
      const res = await fetch(featureForm.action, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || 'The suggestion could not be sent.');
      say(data.email.trim() ? `Thank you. Suggestion sent; we'll reply to ${data.email.trim()}.` : 'Thank you. Suggestion sent.', 'ok');
      featureForm.reset();
      button.disabled = false;
      button.textContent = 'Send another';
    } catch (err) {
      button.disabled = false;
      say(`${err.message} Please try again in a moment.`, 'err');
    }
  });
}

// ---------- Bunny Stream video ----------
const embedVideo = (section, id, title) => {
  const frame = section.querySelector('.tour-frame');
  if (!frame) return;
  const iframe = document.createElement('iframe');
  iframe.src = `https://iframe.mediadelivery.net/embed/${encodeURIComponent(STREAM_LIBRARY_ID)}/${encodeURIComponent(id)}?autoplay=false&preload=false&responsive=true`;
  iframe.title = title;
  iframe.loading = 'lazy';
  iframe.allow = 'accelerometer; gyroscope; encrypted-media; picture-in-picture; fullscreen';
  iframe.allowFullscreen = true;
  frame.append(iframe);
  section.hidden = false;
};
if (STREAM_LIBRARY_ID) {
  const tour = document.getElementById('tour');
  if (tour && STREAM_VIDEO_ID && !tour.dataset.streamId) embedVideo(tour, STREAM_VIDEO_ID, 'Tabila in use');
  for (const section of document.querySelectorAll('section[data-stream-id]')) {
    if (section.dataset.streamId) embedVideo(section, section.dataset.streamId, section.dataset.streamTitle || 'Tabila');
  }
}

// ---------- Demo links ----------
if (DEMO_URL) {
  document.querySelectorAll('[data-demo-link]').forEach((a) => { a.href = DEMO_URL; a.target = '_blank'; a.rel = 'noopener'; });
}

// ---------- Cookie-free visit, demo and download click counter ----------
const count = (event, file) => {
  try {
    const body = new Blob([JSON.stringify({ event, path: location.pathname, file })], { type: 'application/json' });
    if (!(navigator.sendBeacon && navigator.sendBeacon('/api/hit', body))) fetch('/api/hit', { method: 'POST', body, keepalive: true }).catch(() => {});
  } catch { /* counting must never get in the way */ }
};
if (!navigator.webdriver && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') count('view');
// 'auxclick' catches a middle click (open in a new tab), which is also a download.
const countClick = (e) => {
  if (e.type === 'auxclick' && e.button !== 1) return;
  const a = e.target.closest && e.target.closest('[data-hit]');
  if (a && !navigator.webdriver && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') count(a.dataset.hit, a.dataset.file);
};
document.addEventListener('click', countClick);
document.addEventListener('auxclick', countClick);
