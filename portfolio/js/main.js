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
  const mobileNav = window.matchMedia('(max-width: 800px)');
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

  form.addEventListener('input', (event) => {
    event.target.setCustomValidity('');
  });

  form.addEventListener('submit', (event) => {
    for (const [field, value] of new FormData(form)) {
      if (!value.trim()) {
        event.preventDefault();
        const input = form.elements.namedItem(field);
        input.setCustomValidity('Please complete this field.');
        input.reportValidity();
        return;
      }
    }
  });

  loadCerts();
})();
