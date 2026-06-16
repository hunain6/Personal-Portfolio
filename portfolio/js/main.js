/**
 * MAIN.JS
 * Core portfolio logic: nav, typed text, counters, certs, contact form, scroll reveal.
 */

(function () {
  'use strict';

  /* ── Navbar ──────────────────────────────────────────────── */
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('nav-links');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 30);
    updateActiveLink();
  }, { passive: true });

  hamburger && hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
    document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
  });

  navLinks && navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  function updateActiveLink() {
    const sections = document.querySelectorAll('section[id]');
    let current = '';
    sections.forEach(section => {
      const top = section.offsetTop - 100;
      if (window.scrollY >= top) current = section.id;
    });

    document.querySelectorAll('.nav-links a').forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
    });
  }

  /* ── Typed Text Animation ─────────────────────────────────── */
  const typedEl = document.getElementById('typed-text');
  const phrases = [
    'AI Engineer',
    'ML Enthusiast',
    'Full-Stack Developer',
    'RAG Architect',
    'Problem Solver',
  ];

  let phraseIdx = 0;
  let charIdx = 0;
  let deleting = false;
  let typingPaused = false;

  function type() {
    if (!typedEl) return;
    const phrase = phrases[phraseIdx];

    if (!deleting) {
      charIdx++;
      typedEl.textContent = phrase.slice(0, charIdx);
      if (charIdx === phrase.length) {
        typingPaused = true;
        setTimeout(() => { typingPaused = false; deleting = true; }, 2000);
      }
    } else {
      charIdx--;
      typedEl.textContent = phrase.slice(0, charIdx);
      if (charIdx === 0) {
        deleting = false;
        phraseIdx = (phraseIdx + 1) % phrases.length;
      }
    }

    const speed = deleting ? 55 : (typingPaused ? 0 : 110);
    if (!typingPaused) setTimeout(type, speed);
    else setTimeout(type, 2100);
  }

  setTimeout(type, 600);

  /* ── Animated Counters ───────────────────────────────────── */
  function animateCounter(el) {
    const target = parseInt(el.dataset.target || el.textContent, 10);
    const duration = 2000;
    const start = performance.now();
    const suffix = el.dataset.suffix || '';

    function tick(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out expo
      const eased = 1 - Math.pow(2, -10 * progress);
      el.textContent = Math.floor(eased * target) + suffix;
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = target + suffix;
    }

    requestAnimationFrame(tick);
  }

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.stat-number[data-target]').forEach(el => {
    counterObserver.observe(el);
  });

  /* ── Certifications ──────────────────────────────────────── */
  async function loadCerts() {
    const grid = document.getElementById('certs-grid');
    if (!grid) return;

    try {
      const res = await fetch('certifications.json');
      const certs = await res.json();
      grid.innerHTML = certs.map(renderCert).join('');

      // Filter buttons
      document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          const filter = btn.dataset.filter;
          document.querySelectorAll('.cert-card').forEach(card => {
            const show = filter === 'all' || card.dataset.category === filter;
            card.classList.toggle('hidden', !show);
          });
        });
      });

      observeItems('.cert-card');
    } catch (err) {
      console.warn('Could not load certificates.json', err);
    }
  }

  function renderCert(c) {
    return `
      <article class="glass-card cert-card reveal" data-category="${c.category}">
        <img class="cert-image" src="${c.image}" alt="${c.title}" loading="lazy"
             onerror="this.src='assets/certificates/cert-placeholder.svg'"/>
        <div class="cert-body">
          <span class="cert-category">${c.category}</span>
          <h3 class="cert-title">${c.title}</h3>
          <div class="cert-meta">
            <span>${c.issuer}</span>
            <span>${c.date}</span>
          </div>
          <a href="${c.credential}" target="_blank" rel="noopener" class="cert-link">
            View Credential ↗
          </a>
        </div>
      </article>
    `;
  }

  /* ── Scroll Reveal ───────────────────────────────────────── */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('visible'), i * 60);
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  function observeItems(selector) {
    document.querySelectorAll(selector).forEach(el => revealObserver.observe(el));
  }

  /* ── Contact Form ────────────────────────────────────────── */
  const form = document.getElementById('contact-form');
  const status = document.getElementById('form-status');

  form && form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const subject = form.subject.value.trim();
    const message = form.message.value.trim();

    const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;
    const mailto = `mailto:hunainfarhat9@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    status.textContent = 'Opening mail client to send your message...';
    status.className = 'form-status success';

    window.location.href = mailto;
  });

  /* ── Init ────────────────────────────────────────────────── */
  document.addEventListener('DOMContentLoaded', () => {
    loadCerts();

    // Observe static reveal elements
    observeItems('.reveal:not(#projects-grid .reveal):not(.cert-card)');

    // Skills chips stagger
    document.querySelectorAll('.skill-chip').forEach((chip, i) => {
      chip.style.transitionDelay = `${i * 30}ms`;
    });
  });

  /* ── Background Star Canvas ──────────────────────────────── */
  const starCanvas = document.createElement('canvas');
  starCanvas.style.cssText = 'position:fixed;inset:0;z-index:0;pointer-events:none;';
  document.body.prepend(starCanvas);

  const ctx = starCanvas.getContext('2d');
  let stars = [];

  function initStars() {
    starCanvas.width = window.innerWidth;
    starCanvas.height = window.innerHeight;
    stars = Array.from({ length: 100 }, () => ({
      x: Math.random() * starCanvas.width,
      y: Math.random() * starCanvas.height,
      r: Math.random() * 1.2,
      a: Math.random(),
      speed: 0.002 + Math.random() * 0.003,
    }));
  }

  function drawStars() {
    ctx.clearRect(0, 0, starCanvas.width, starCanvas.height);
    stars.forEach(s => {
      s.a += s.speed;
      const alpha = (Math.sin(s.a) * 0.5 + 0.5) * 0.5;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0, 212, 255, ${alpha})`;
      ctx.fill();
    });
    requestAnimationFrame(drawStars);
  }

  initStars();
  drawStars();
  window.addEventListener('resize', initStars, { passive: true });

})();