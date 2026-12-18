/* Pratik Walunj — portfolio interactions. No dependencies. */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasIO = 'IntersectionObserver' in window;

  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------------- Nav: scrolled state, progress bar, back-to-top ---------------- */
  const nav = $('#nav');
  const progress = $('#progress');
  const toTop = $('#toTop');
  let ticking = false;

  function onScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    nav.classList.toggle('is-scrolled', y > 20);
    toTop.classList.toggle('is-visible', y > 700);
    progress.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
    ticking = false;
  }
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  toTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    $('.logo').focus({ preventScroll: true });
  });

  /* ---------------- Mobile menu ---------------- */
  const menuBtn = $('#menuBtn');
  const mobileMenu = $('#mobileMenu');

  function setMenu(open) {
    document.body.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (open) {
      mobileMenu.removeAttribute('inert');
      setTimeout(() => { const first = $('a', mobileMenu); if (first) first.focus({ preventScroll: true }); }, 60);
    } else {
      mobileMenu.setAttribute('inert', '');
    }
  }
  mobileMenu.setAttribute('inert', '');
  menuBtn.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  mobileMenu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { setMenu(false); menuBtn.focus(); }
  });
  window.matchMedia('(min-width: 1080px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });

  /* ---------------- Active section tracking ---------------- */
  const navLinks = $$('[data-nav]');
  const tracked = ['home', 'about', 'skills', 'experience', 'projects', 'github', 'services', 'contact']
    .map((id) => document.getElementById(id)).filter(Boolean);

  function setActive(id) {
    navLinks.forEach((a) => {
      const on = a.getAttribute('href') === '#' + id;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  if (hasIO) {
    const visible = new Map();
    const sectionObs = new IntersectionObserver((entries) => {
      entries.forEach((en) => visible.set(en.target.id, en.isIntersecting ? en.intersectionRatio : 0));
      // Pick the section whose top is closest to (but above) 35% of the viewport.
      const line = window.innerHeight * 0.35;
      let current = 'home';
      tracked.forEach((s) => { if (s.getBoundingClientRect().top - line <= 0) current = s.id; });
      setActive(current);
    }, { threshold: [0, 0.25, 0.5, 0.75, 1] });
    tracked.forEach((s) => sectionObs.observe(s));
  }

  /* ---------------- Scroll reveal ---------------- */
  const reveals = $$('.reveal');
  if (!hasIO || reducedMotion) {
    reveals.forEach((el) => el.classList.add('is-in'));
  } else {
    const revealObs = new IntersectionObserver((entries, obs) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('is-in'); obs.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach((el) => revealObs.observe(el));
    // Safety net: on slow devices IO callbacks can lag behind fast scrolling or anchor jumps.
    // Anything at or above the viewport bottom is always shown.
    let pending = reveals.slice();
    const sweep = () => {
      const limit = window.innerHeight;
      pending = pending.filter((el) => {
        if (el.classList.contains('is-in')) return false;
        if (el.getBoundingClientRect().top < limit) { el.classList.add('is-in'); return false; }
        return true;
      });
      if (!pending.length) window.removeEventListener('scroll', onSweep);
    };
    let sweepQueued = false;
    const onSweep = () => {
      if (sweepQueued) return;
      sweepQueued = true;
      setTimeout(() => { sweepQueued = false; sweep(); }, 150);
    };
    window.addEventListener('scroll', onSweep, { passive: true });
    window.addEventListener('beforeprint', () => reveals.forEach((el) => el.classList.add('is-in')));
  }

  /* ---------------- Animated counters ----------------
     The final values are already in the HTML, so if this never runs the stats are still correct. */
  const counters = $$('[data-count]');
  const fmt = (n) => n.toLocaleString('en-IN');

  function runCounter(el) {
    const target = parseInt(el.dataset.count, 10);
    if (!Number.isFinite(target)) return;
    const duration = 1600;
    let start = null;
    const tick = (now) => {
      if (start === null) start = now;
      const t = Math.max(0, Math.min((now - start) / duration, 1));
      const eased = 1 - Math.pow(1 - t, 4);
      el.textContent = fmt(Math.round(eased * target));
      if (t < 1) requestAnimationFrame(tick); else el.textContent = fmt(target);
    };
    requestAnimationFrame(tick);
    // Guarantee the real value lands even if rAF is throttled (background tab, low-power mode).
    setTimeout(() => { el.textContent = fmt(target); }, duration + 250);
  }
  if (hasIO && !reducedMotion) {
    const countObs = new IntersectionObserver((entries, obs) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { runCounter(en.target); obs.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach((el) => countObs.observe(el));
  }

  /* ---------------- Service CTA → prefill subject ---------------- */
  $$('[data-subject]').forEach((a) => {
    a.addEventListener('click', () => {
      const input = $('#f-subject');
      if (input && !input.value) input.value = 'Freelance: ' + a.dataset.subject;
    });
  });

  /* ---------------- GitHub (public API, cached) ---------------- */
  const GH_USER = 'pratik-walunj';
  const CACHE_KEY = 'gh-cache-v2';
  const TTL = 6 * 60 * 60 * 1000;
  const ghRoot = $('#ghRoot');

  function readCache() {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      return Date.now() - data.t < TTL ? data : null;
    } catch { return null; }
  }
  function writeCache(data) {
    try { localStorage.setItem(CACHE_KEY, JSON.stringify({ ...data, t: Date.now() })); } catch { /* storage full or blocked */ }
  }
  async function getJSON(url) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 9000);
    try {
      const res = await fetch(url, { signal: ctrl.signal, headers: { Accept: 'application/vnd.github+json' } });
      if (!res.ok) throw new Error(res.status + ' ' + url);
      return await res.json();
    } finally { clearTimeout(timer); }
  }

  function setStat(key, value) {
    const el = $(`[data-gh="${key}"]`);
    if (el && value !== undefined && value !== null) el.textContent = value;
  }

  function renderProfile(user, repos) {
    if (user) setStat('repos', fmt(user.public_repos));
    if (!repos) return;
    const own = repos.filter((r) => !r.fork);
    setStat('stars', fmt(repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0)));

    const counts = {};
    own.forEach((r) => { if (r.language) counts[r.language] = (counts[r.language] || 0) + 1; });
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    const total = sorted.reduce((s, [, n]) => s + n, 0);
    if (sorted.length) setStat('toplang', sorted[0][0]);

    const list = $('#langList');
    if (list && total) {
      list.innerHTML = '';
      sorted.slice(0, 6).forEach(([lang, n]) => {
        const pct = Math.round((n / total) * 100);
        const row = document.createElement('div');
        row.className = 'lang-row';
        row.innerHTML = '<span></span><span class="lang-track"><span class="lang-fill"></span></span><span></span>';
        row.children[0].textContent = lang;
        row.children[2].textContent = pct + '%';
        list.appendChild(row);
        requestAnimationFrame(() => requestAnimationFrame(() => row.querySelector('.lang-fill').style.setProperty('--w', pct + '%')));
      });
      $('#langNote').textContent = `${total} original repos`;
    }

    const byName = Object.fromEntries(repos.map((r) => [r.name, r]));
    $$('[data-repo]').forEach((card) => {
      const r = byName[card.dataset.repo];
      if (!r) return;
      if (r.language) card.querySelector('[data-f="lang"]').textContent = r.language;
      card.querySelector('[data-f="stars"]').textContent = r.stargazers_count;
      const d = new Date(r.pushed_at);
      card.querySelector('[data-f="updated"]').textContent = 'Updated ' + d.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
    });
  }

  function renderContributions(data) {
    const grid = $('#contribGrid');
    const note = $('#contribNote');
    const days = data && Array.isArray(data.contributions) ? data.contributions : null;
    if (!grid || !days || !days.length) return false;
    const total = data.total && (data.total.lastYear ?? Object.values(data.total)[0]);
    const frag = document.createDocumentFragment();
    const firstDow = new Date(days[0].date + 'T00:00:00').getDay();
    for (let i = 0; i < firstDow; i++) { const pad = document.createElement('i'); pad.className = 'pad'; frag.appendChild(pad); }
    days.forEach((d) => {
      const cell = document.createElement('i');
      if (d.level) cell.dataset.l = d.level;
      cell.title = `${d.count} contribution${d.count === 1 ? '' : 's'} on ${d.date}`;
      frag.appendChild(cell);
    });
    grid.innerHTML = '';
    grid.appendChild(frag);
    grid.parentElement.scrollLeft = grid.scrollWidth;
    if (typeof total === 'number') {
      setStat('contribs', fmt(total));
      note.textContent = `${fmt(total)} public contributions in the last 12 months`;
    } else {
      note.textContent = 'Public contributions, last 12 months';
    }
    return true;
  }

  function ghFallback() {
    $('#ghStatus').textContent = 'Live GitHub data is unavailable right now. The repositories above link straight to GitHub.';
    const list = $('#langList');
    if (list && list.querySelector('.contrib-note')) list.innerHTML = '<p class="contrib-note">Language data unavailable. See the GitHub profile.</p>';
  }

  async function loadGitHub() {
    const cached = readCache();
    if (cached) {
      renderProfile(cached.user, cached.repos);
      if (!renderContributions(cached.contrib)) $('#contribNote').textContent = 'Contribution graph unavailable.';
      $('#ghStatus').textContent = 'Data from the GitHub public API (cached for up to 6 hours).';
      return;
    }
    const [user, repos, contrib] = await Promise.allSettled([
      getJSON(`https://api.github.com/users/${GH_USER}`),
      getJSON(`https://api.github.com/users/${GH_USER}/repos?per_page=100&sort=pushed`),
      getJSON(`https://github-contributions-api.jogruber.de/v4/${GH_USER}?y=last`),
    ]);
    const u = user.status === 'fulfilled' ? user.value : null;
    // Keep only the fields we use, so the cache stays small.
    const r = repos.status === 'fulfilled' && Array.isArray(repos.value)
      ? repos.value.map(({ name, fork, language, stargazers_count, pushed_at }) => ({ name, fork, language, stargazers_count, pushed_at }))
      : null;
    const c = contrib.status === 'fulfilled' ? contrib.value : null;

    renderProfile(u && { public_repos: u.public_repos }, r);
    const contribOk = renderContributions(c);
    if (!contribOk) {
      $('#contribNote').textContent = 'Contribution graph is unavailable right now.';
      $('#contribGrid').innerHTML = '';
    }
    if (u || r) {
      writeCache({ user: u && { public_repos: u.public_repos }, repos: r, contrib: contribOk ? { total: c.total, contributions: c.contributions } : null });
      $('#ghStatus').textContent = 'Data from the GitHub public API (cached for up to 6 hours).';
    } else {
      ghFallback();
    }
  }

  if (ghRoot) {
    if (hasIO) {
      const ghObs = new IntersectionObserver((entries, obs) => {
        if (entries.some((e) => e.isIntersecting)) { obs.disconnect(); loadGitHub().catch(ghFallback); }
      }, { rootMargin: '600px 0px' });
      ghObs.observe(ghRoot);
    } else {
      loadGitHub().catch(ghFallback);
    }
  }

  /* ---------------- Contact form (Web3Forms) ---------------- */
  const form = $('#contactForm');
  if (form) {
    const status = $('#formStatus');
    const btn = $('#submitBtn');
    const label = $('.btn-label', btn);
    const btnIcon = $('svg use', btn);
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    const rules = {
      name: (v) => v.length >= 2 || 'Please enter your name.',
      email: (v) => emailRe.test(v) || 'Please enter a valid email address.',
      topic: (v) => v.length >= 3 || 'Please add a short subject.',
      message: (v) => v.length >= 20 || 'Please write at least 20 characters so I can help properly.',
    };

    function validateField(input) {
      const rule = rules[input.name];
      if (!rule) return true;
      const result = rule(input.value.trim());
      const field = input.closest('.field');
      const err = field.querySelector('.field-error');
      const ok = result === true;
      field.classList.toggle('is-invalid', !ok);
      input.setAttribute('aria-invalid', String(!ok));
      err.textContent = ok ? '' : result;
      return ok;
    }

    $$('input, textarea', form).forEach((input) => {
      input.addEventListener('blur', () => { if (input.value) validateField(input); });
      input.addEventListener('input', () => { if (input.closest('.field')?.classList.contains('is-invalid')) validateField(input); });
    });

    function showStatus(type, html) {
      status.className = 'form-status is-' + type;
      status.innerHTML = `<svg class="icon" aria-hidden="true"><use href="#i-${type === 'success' ? 'check' : 'circle-alert'}"/></svg><div>${html}</div>`;
    }
    function setLoading(on) {
      btn.disabled = on;
      label.textContent = on ? 'Sending…' : 'Send message';
      btnIcon.setAttribute('href', on ? '#i-loader-circle' : '#i-send');
      btnIcon.parentElement.classList.toggle('spin', on);
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      status.className = 'form-status';
      const fields = $$('input[name="name"], input[name="email"], input[name="topic"], textarea', form);
      const valid = fields.map(validateField).every(Boolean);
      if (!valid) { fields.find((f) => f.getAttribute('aria-invalid') === 'true')?.focus(); return; }
      if (form.botcheck.checked) return; // honeypot: silently drop bots

      const data = Object.fromEntries(new FormData(form));
      data.subject = 'Portfolio: ' + data.topic.trim();
      data.replyto = data.email;
      setLoading(true);
      try {
        const res = await fetch(form.action, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(data),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || json.success === false) throw new Error(json.message || 'Request failed');
        form.reset();
        showStatus('success', '<strong>Thanks, your message has been sent.</strong> I\u2019ll reply to the email address you gave.');
      } catch (err) {
        showStatus('error', 'Sorry, the message couldn\u2019t be sent. Please email me directly at <a href="mailto:pratikwalunj487@gmail.com">pratikwalunj487@gmail.com</a>.');
      } finally {
        setLoading(false);
      }
    });
  }
  /* ================= Eye-catching layer ================= */
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Hero headline: split into words for a staggered entrance
  const heroTitle = $('.hero-title');
  if (heroTitle && !reducedMotion) {
    let i = 0;
    const wrap = (text, isEm) => {
      const frag = document.createDocumentFragment();
      text.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
        const w = document.createElement('span');
        w.className = isEm ? 'w w-em' : 'w';
        w.style.setProperty('--i', i++);
        w.textContent = part;
        frag.appendChild(w);
      });
      return frag;
    };
    heroTitle.setAttribute('aria-label', heroTitle.textContent.replace(/\s+/g, ' ').trim());
    Array.from(heroTitle.childNodes).forEach((node) => {
      if (node.nodeType === 3) node.replaceWith(wrap(node.textContent, false));
      else if (node.nodeName === 'EM') node.replaceWith(wrap(node.textContent, true));
    });
    heroTitle.querySelectorAll('.w').forEach((w) => w.setAttribute('aria-hidden', 'true'));
    heroTitle.classList.add('split');
  }

  // Typewriter for the role line
  const rotator = $('.rotator');
  if (rotator && !reducedMotion) {
    const words = rotator.dataset.words.split('|');
    let wi = 0, ci = words[0].length, deleting = true;
    const step = () => {
      const word = words[wi];
      if (deleting) {
        ci--;
        rotator.textContent = word.slice(0, ci);
        if (ci === 0) { deleting = false; wi = (wi + 1) % words.length; }
        setTimeout(step, 45);
      } else {
        const next = words[wi];
        ci++;
        rotator.textContent = next.slice(0, ci);
        if (ci === next.length) { deleting = true; setTimeout(step, 2200); return; }
        setTimeout(step, 85);
      }
    };
    setTimeout(step, 2600);
  }

  // Big outlined numbers behind each project
  $$('.project').forEach((p) => {
    const num = $('.project-num', p);
    const info = $('.project-info', p);
    if (num && info) info.dataset.num = num.textContent.trim();
  });

  // Timeline beam fills as you scroll through experience
  const timeline = $('.timeline');
  if (timeline) {
    const fillBeam = () => {
      const r = timeline.getBoundingClientRect();
      const progress = (window.innerHeight * 0.6 - r.top) / r.height;
      timeline.style.setProperty('--fill', Math.max(0, Math.min(1, progress)).toFixed(3));
    };
    window.addEventListener('scroll', () => requestAnimationFrame(fillBeam), { passive: true });
    fillBeam();
  }

  if (finePointer && !reducedMotion) {
    // Cursor light
    const glow = $('.cursor-glow');
    let gx = innerWidth / 2, gy = innerHeight / 2, tx = gx, ty = gy, glowRaf = null;
    const moveGlow = () => {
      gx += (tx - gx) * 0.18; gy += (ty - gy) * 0.18;
      glow.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
      glowRaf = (Math.abs(tx - gx) + Math.abs(ty - gy) > 0.5) ? requestAnimationFrame(moveGlow) : null;
    };
    window.addEventListener('pointermove', (e) => {
      tx = e.clientX; ty = e.clientY;
      document.body.classList.add('has-cursor');
      if (!glowRaf) glowRaf = requestAnimationFrame(moveGlow);
    }, { passive: true });
    document.addEventListener('mouseleave', () => document.body.classList.remove('has-cursor'));

    // Spotlight cards
    document.addEventListener('pointermove', (e) => {
      const card = e.target.closest && e.target.closest('.spot');
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    }, { passive: true });

    // 3D tilt on project screenshots
    $$('.tilt').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        el.classList.add('is-tilting');
        el.style.setProperty('--ry', `${(px * 8).toFixed(2)}deg`);
        el.style.setProperty('--rx', `${(-py * 6).toFixed(2)}deg`);
      });
      el.addEventListener('pointerleave', () => {
        el.classList.remove('is-tilting');
        el.style.setProperty('--rx', '0deg');
        el.style.setProperty('--ry', '0deg');
      });
    });

    // Magnetic primary buttons
    $$('.btn-primary').forEach((btn) => {
      btn.classList.add('magnetic');
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        btn.style.transform = `translate(${dx * 0.18}px, ${dy * 0.28}px)`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });
  }
})();
