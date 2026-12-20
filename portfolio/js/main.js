(function () {
  'use strict';

  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('nav-links');
  const navbar = document.getElementById('navbar');
  const hero = document.getElementById('hero');
  const backToTop = document.getElementById('back-to-top');

  backToTop.addEventListener('click', () => {
    hero.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  });

  function setMenuOpen(open) {
    hamburger.setAttribute('aria-expanded', String(open));
    navLinks.classList.toggle('open', open);
  }

  hamburger.addEventListener('click', () => {
    setMenuOpen(hamburger.getAttribute('aria-expanded') === 'false');
  });

  const links = [...navLinks.querySelectorAll('a')];
  const sections = links.map(link => document.querySelector(link.hash));
  links.forEach(link => link.addEventListener('click', () => {
    if (navLinks.classList.contains('open')) {
      setMenuOpen(false);
      document.querySelector(link.hash).focus({ preventScroll: true });
    }
  }));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navLinks.classList.contains('open')) {
      setMenuOpen(false);
      hamburger.focus();
    }
  });
  const mobileNav = window.matchMedia('(max-width: 900px)');
  mobileNav.addEventListener('change', () => setMenuOpen(false));

  function updateScrollNavigation() {
    const navBottom = navbar.getBoundingClientRect().bottom;
    backToTop.hidden = hero.getBoundingClientRect().bottom > navBottom;
    let activeIndex = 0;
    sections.forEach((section, index) => {
      if (section.getBoundingClientRect().top <= navBottom + 24) activeIndex = index;
    });
    links.forEach((link, index) => {
      link.classList.toggle('active', index === activeIndex);
      if (index === activeIndex) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  window.addEventListener('scroll', updateScrollNavigation, { passive: true });
  window.addEventListener('resize', updateScrollNavigation);
  updateScrollNavigation();

  async function loadCerts() {
    const grid = document.getElementById('certs-grid');
    try {
      const response = await fetch('certifications.json');
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const certs = await response.json();
      grid.innerHTML = certs.map(renderCert).join('');
    } catch (error) {
      grid.textContent = 'Certifications are unavailable right now.';
      console.warn('Could not load certifications.json', error);
    }
  }

  function renderCert(cert) {
    return `
      <article class="cert-card">
        <img class="cert-image" src="${cert.image}" alt="${cert.title}" loading="lazy"
             onerror="this.onerror=null; this.src='assets/cert-placeholder.svg';" />
        <div class="cert-body">
          <span class="cert-category">${cert.category}</span>
          <h3 class="cert-title">${cert.title}</h3>
          <div class="cert-meta"><span>${cert.issuer}</span><span>${cert.date}</span></div>
          <a href="${cert.credential}" target="_blank" rel="noopener" class="cert-link">View Credential ↗</a>
        </div>
      </article>
    `;
  }

  document.fonts.load('1em devicon').then(faces => {
    if (!faces.length) return;
    document.querySelectorAll('.skill-icon i').forEach(icon => {
      if (getComputedStyle(icon, '::before').content !== 'none') {
        icon.parentElement.classList.add('has-logo');
      }
    });
  }).catch(() => {
    // The skill abbreviations remain visible if the icon font fails to load.
  });

  const form = document.getElementById('contact-form');
  const contactStatus = document.getElementById('contact-status');
  const sendButton = form.querySelector('button[type="submit"]');
  const contactFields = [...form.querySelectorAll('.form-group input, .form-group textarea')];

  function emailDraft(data) {
    const address = document.getElementById('contact-email').getAttribute('href');
    const subject = encodeURIComponent(data.get('subject')?.trim() || 'Portfolio contact');
    const body = encodeURIComponent(
      'Name: ' + data.get('name') + '\r\nReply to: ' + data.get('email') + '\r\n\r\n' + data.get('message')
    );
    return address + '?subject=' + subject + '&body=' + body;
  }

  function showEmailFallback(data, message) {
    const draft = document.createElement('a');
    draft.href = emailDraft(data);
    draft.textContent = 'Open your draft in email';
    contactStatus.replaceChildren(message + ' ', draft, '.');
  }

  form.addEventListener('input', (event) => {
    event.target.setCustomValidity('');
    const draft = contactStatus.querySelector('a');
    if (draft) draft.href = emailDraft(new FormData(form));
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (sendButton.disabled) return;
    const data = new FormData(form);
    if (data.has('botcheck')) return;

    for (const input of contactFields) {
      const value = input.value.trim();
      if (input.required && !value) {
        input.setCustomValidity('Please complete this field.');
        input.reportValidity();
        return;
      }
      data.set(input.name, value);
    }
    if (!data.get('subject')) data.set('subject', 'Portfolio contact');

    if (!data.get('access_key').trim()) {
      showEmailFallback(data, 'Direct delivery is currently unavailable.');
      return;
    }

    sendButton.disabled = true;
    const buttonLabel = sendButton.textContent;
    sendButton.textContent = 'Sending…';
    contactFields.forEach(field => { field.readOnly = true; });
    contactStatus.textContent = 'Sending your message…';

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: data,
        signal: AbortSignal.timeout(12000)
      });
      const result = await response.json();
      if (!response.ok || result.success !== true) {
        throw new Error('Submission was not confirmed');
      }
      form.reset();
      contactStatus.textContent = 'Thanks! Your message was submitted.';
    } catch {
      showEmailFallback(data, 'Delivery could not be confirmed.');
    } finally {
      contactFields.forEach(field => { field.readOnly = false; });
      sendButton.textContent = buttonLabel;
      sendButton.disabled = false;
    }
  });

  loadCerts();
})();

{
  const root = document.documentElement;
  const toggle = document.querySelector('.theme-toggle');
  toggle.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
  toggle.addEventListener('click', () => {
    const dark = root.dataset.theme !== 'dark';
    root.dataset.theme = dark ? 'dark' : 'light';
    toggle.setAttribute('aria-pressed', String(dark));
    try { localStorage.setItem('portfolio-theme', root.dataset.theme); } catch {}
  });

  if ('IntersectionObserver' in window) {
    const arrivals = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('slide-in');
          arrivals.unobserve(entry.target);
        }
      }
    });
    document.querySelectorAll('.section-header, .about-content, .about-image-wrap, .experience-entry, .constellation, .contact-form, .contact-details')
      .forEach(element => arrivals.observe(element));
    for (const grid of document.querySelectorAll('.projects-grid, .certs-grid')) {
      const observeCards = () => grid.querySelectorAll('.project-card, .cert-card')
        .forEach(card => arrivals.observe(card));
      observeCards();
      new MutationObserver(observeCards).observe(grid, { childList: true });
    }
  }
}
