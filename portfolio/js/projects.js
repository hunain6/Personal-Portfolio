/**
 * PROJECTS.JS
 * Loads projects from data/projects.json and renders cards.
 */

(function () {
  'use strict';

  async function loadProjects() {
    const grid = document.getElementById('projects-grid');
    if (!grid) return;

    try {
      const res = await fetch('projects.json');
      const projects = await res.json();
      grid.innerHTML = projects.map(renderCard).join('');
      observeCards();
    } catch (err) {
      console.warn('Could not load projects.json', err);
    }
  }

  function renderCard(p) {
    const tags = p.technologies.map(t => `<span class="project-tag">${t}</span>`).join('');
    const demoBtn = p.demo && p.demo !== '#'
      ? `<a href="${p.demo}" target="_blank" rel="noopener" class="project-link demo">Live Demo ↗</a>`
      : '';

    return `
      <article class="glass-card project-card reveal">
        <div class="project-card-image">
          <img src="${p.image}" alt="${p.title}" loading="lazy" onerror="this.src='assets/images/project-placeholder.svg'"/>
          <div class="project-card-overlay">
            <div class="project-card-links">
              <a href="${p.github}" target="_blank" rel="noopener" class="project-link github">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/></svg>
                GitHub
              </a>
              ${demoBtn}
            </div>
          </div>
        </div>
        <div class="project-card-body">
          <span class="project-category">${p.category}</span>
          <h3 class="project-title">${p.title}</h3>
          <p class="project-desc">${p.description}</p>
          <div class="project-tags">${tags}</div>
        </div>
      </article>
    `;
  }

  function observeCards() {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          setTimeout(() => entry.target.classList.add('visible'), i * 80);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('#projects-grid .reveal').forEach(el => io.observe(el));
  }

  document.addEventListener('DOMContentLoaded', loadProjects);
})();