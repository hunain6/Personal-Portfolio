/**
 * PROJECTS.JS
 * Loads projects from projects.json and renders cards.
 */

(function () {
  'use strict';

  const grid = document.getElementById('projects-grid');
  const dialog = document.getElementById('portfolio-detail');
  const panel = dialog.querySelector('.detail-panel');
  const title = document.getElementById('detail-title');
  const content = dialog.querySelector('.detail-content');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let projects = [];

  async function loadProjects() {
    try {
      const res = await fetch('projects.json');
      if (!res.ok) throw new Error('HTTP ' + res.status);
      projects = await res.json();
      grid.innerHTML = projects.map(renderCard).join('');
    } catch (err) {
      grid.textContent = 'Projects are unavailable right now.';
      console.warn('Could not load projects.json', err);
    }
  }

  function renderCard(p) {
    const tags = p.technologies.map(t => `<span class="project-tag">${t}</span>`).join('');
    return `
      <article class="project-card">
        <div class="project-card-body">
          <h3 class="project-title">
            <button type="button" class="project-open" data-project="${p.id}" aria-haspopup="dialog">${p.title}</button>
          </h3>
          <p class="project-desc">${p.description}</p>
          <div class="project-tags">${tags}</div>
          <div class="project-card-links">
            <a href="${p.github}" target="_blank" rel="noopener" class="project-link github">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/></svg>
              View on GitHub
            </a>
          </div>

        </div>
      </article>
    `;
  }

  function showDetail(heading, nodes, tilt = false) {
    title.textContent = heading;
    content.replaceChildren(...nodes);
    dialog.classList.toggle('can-tilt', tilt);
    dialog.showModal();
  }

  grid.addEventListener('click', event => {
    const button = event.target.closest('.project-open');
    if (!button) return;
    const card = button.closest('.project-card');
    const project = projects.find(item => String(item.id) === button.dataset.project);
    const nodes = [...card.querySelectorAll('.project-desc, .project-tags, .project-card-links')];
    showDetail(project.title, nodes.map(node => node.cloneNode(true)), true);
  });

  const skillsGrid = document.querySelector('.skills-grid');
  const skillUsage = document.getElementById('skill-usage');
  const skillTitle = document.getElementById('skill-usage-title');
  const skillContent = skillUsage.querySelector('.skill-usage-content');
  const skillNotes = new Map([
    ['Git / GitHub', 'I use Git and GitHub to keep track of all my projects and their changes.'],
    ['Linux', 'Practicing Rocky Linux.']
  ]);
  const additionalSkillUses = [
    {
      title: 'Personal Portfolio',
      skillUsage: {
        HTML5: 'Structures the portfolio sections, project content, and contact form.',
        CSS3: 'Styles the responsive layout, skills constellation, and project cards.',
        JavaScript: 'Loads project data and powers the skills constellation, detail bar, and project previews.'
      }
    },
    {
      title: 'Disaster Management System',
      skillUsage: {
        'Node.js': 'Runs the Express backend that handles requests for the disaster relief platform.'
      }
    }
  ];
  let activeSkill = null;
  let skillPinned = false;
  let skillPositionFrame;
  const navbar = document.getElementById('navbar');

  function positionSkillUsage() {
    const icon = activeSkill.querySelector('.skill-icon').getBoundingClientRect();
    const gap = 10;
    const viewportWidth = document.documentElement.clientWidth;
    const bottomEdge = document.documentElement.clientHeight - gap;
    const topEdge = Math.max(gap, navbar.getBoundingClientRect().bottom + gap);
    const roomRight = viewportWidth - icon.right - 2 * gap;
    const roomLeft = icon.left - 2 * gap;
    const sideRoom = Math.max(roomLeft, roomRight);
    const fitsBeside = sideRoom >= 150;
    const width = Math.min(250, fitsBeside ? sideRoom : viewportWidth - 2 * gap);
    skillUsage.style.width = `${width}px`;
    const height = skillUsage.offsetHeight;
    const left = fitsBeside
      ? (roomRight >= width ? icon.right + gap : icon.left - gap - width)
      : Math.max(gap, Math.min(icon.left + (icon.width - width) / 2, viewportWidth - width - gap));
    const preferredTop = fitsBeside
      ? icon.top + (icon.height - height) / 2
      : (icon.bottom + gap + height <= bottomEdge ? icon.bottom + gap : icon.top - gap - height);
    const top = Math.max(topEdge, Math.min(preferredTop, bottomEdge - height));
    skillUsage.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
    skillPositionFrame = requestAnimationFrame(positionSkillUsage);
  }

  function hideSkillUsage() {
    cancelAnimationFrame(skillPositionFrame);
    skillUsage.hidden = true;
    activeSkill = null;
    skillPinned = false;
  }

  function showSkillUsage(card, pinned = false) {
    const button = card.querySelector('button');
    if (!button) {
      hideSkillUsage();
      return;
    }
    if (activeSkill === button && skillPinned === pinned) return;
    const skill = button.lastElementChild.textContent;
    const matches = [...projects, ...additionalSkillUses].filter(project => project.skillUsage?.[skill]);
    activeSkill = button;
    skillPinned = pinned;
    skillUsage.classList.toggle('is-preview', !pinned);
    skillTitle.textContent = skill;

    if (!matches.length) {
      const message = document.createElement('p');
      message.textContent = skillNotes.get(skill) ?? 'No use is documented in the featured projects.';
      skillContent.replaceChildren(message);
    } else {
      const list = document.createElement('ul');
      for (const project of matches) {
        const item = document.createElement('li');
        const name = document.createElement('strong');
        name.textContent = project.title;
        item.append(name, ' — ' + project.skillUsage[skill]);
        list.append(item);
      }
      skillContent.replaceChildren(list);
    }
    skillUsage.hidden = false;
    skillUsage.scrollTop = 0;
    cancelAnimationFrame(skillPositionFrame);
    positionSkillUsage();
  }

  skillsGrid.addEventListener('pointerover', event => {
    const card = event.target.closest('.skill-card');
    if (!skillPinned && event.pointerType === 'mouse' && card && !card.contains(event.relatedTarget)) {
      showSkillUsage(card);
    }
  });
  skillsGrid.addEventListener('pointerout', event => {
    const card = event.target.closest('.skill-card');
    if (!skillPinned && event.pointerType === 'mouse' && card?.contains(activeSkill)
        && !card.contains(event.relatedTarget)) hideSkillUsage();
  });
  skillsGrid.addEventListener('click', event => {
    const card = event.target.closest('.skill-card');
    if (!card) return;
    showSkillUsage(card, true);
  });
  skillsGrid.addEventListener('focusin', event => {
    const card = event.target.closest('.skill-card');
    if (!skillPinned && card && event.target.matches(':focus-visible')) showSkillUsage(card);
  });
  skillsGrid.addEventListener('focusout', event => {
    if (!skillPinned && event.target === activeSkill) hideSkillUsage();
  });
  skillUsage.querySelector('button').addEventListener('click', hideSkillUsage);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !dialog.open) hideSkillUsage();
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('.skill-card, .skill-usage')) hideSkillUsage();
  });
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) hideSkillUsage();
  }).observe(document.getElementById('skills'));

  function resetTilt() {
    panel.style.removeProperty('--tilt-x');
    panel.style.removeProperty('--tilt-y');
  }

  function tiltTowardPointer(event) {
    if (!dialog.classList.contains('can-tilt') || reducedMotion.matches) return;
    const bounds = dialog.getBoundingClientRect();
    const horizontal = Math.max(-1, Math.min(1, 2 * (event.clientX - bounds.left) / bounds.width - 1));
    const vertical = Math.max(-1, Math.min(1, 2 * (event.clientY - bounds.top) / bounds.height - 1));
    panel.style.setProperty('--tilt-x', `${-vertical * 9}deg`);
    panel.style.setProperty('--tilt-y', `${horizontal * 11}deg`);
  }
  panel.addEventListener('pointermove', tiltTowardPointer);
  panel.addEventListener('pointerdown', tiltTowardPointer);

  for (const event of ['pointerleave', 'pointerup', 'pointercancel']) {
    panel.addEventListener(event, resetTilt);
  }
  reducedMotion.addEventListener('change', resetTilt);
  dialog.querySelector('.detail-close').addEventListener('click', () => dialog.close());
  let pressedBackdrop;
  dialog.addEventListener('pointerdown', event => { pressedBackdrop = event.target === dialog; });
  dialog.addEventListener('click', event => {
    if (pressedBackdrop && event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', resetTilt);
  loadProjects();
})();
