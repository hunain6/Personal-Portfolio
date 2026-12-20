(() => {
  const hero = document.querySelector('#hero');
  const control = hero.querySelector('.motion-control');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = false;
  let onScreen = false;

  function updateMotion() {
    control.hidden = reduced.matches;
    hero.classList.toggle('signal-running', onScreen && !paused && !document.hidden && !reduced.matches);
    control.textContent = paused ? 'Resume motion' : 'Pause motion';
  }
  control.addEventListener('click', () => {
    paused = !paused;
    updateMotion();
  });
  document.addEventListener('visibilitychange', updateMotion);
  reduced.addEventListener('change', updateMotion);
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    updateMotion();
  }).observe(hero);

  const stage = document.querySelector('.constellation');
  const strings = stage.querySelector('canvas');
  const cards = [...stage.querySelectorAll('.skill-card')];
  const phoneLayout = matchMedia('(max-width: 620px)');
  const turn = Math.PI * 2;

  function prepare(canvas) {
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
    const context = canvas.getContext('2d');
    context.scale(ratio, ratio);
    return context;
  }

  stage.classList.add('ready');
  let visible = false;
  let frame;
  let context;

  function schedule() {
    if (visible && !frame) frame = requestAnimationFrame(drawSkills);
  }

  function drawSkills() {
    frame = null;
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    const phone = phoneLayout.matches;
    const columns = 4;
    const rows = Math.ceil(cards.length / columns);
    const mobile = width < 590;
    context.clearRect(0, 0, width, height);

    const points = cards.map((card, index) => {
      const outer = index >= 8;
      const radius = outer ? 1 : index === 0 ? 0 : .54;
      const angle = outer ? (index - 8) * turn / 12 : (index - 1) * turn / 7;
      const rotation = angle;
      const depth = radius * Math.cos(rotation);
      const active = card.matches(':hover, :focus-within, :active');
      if (phone) {
        const column = index % columns;
        const row = Math.floor(index / columns);
        const stagger = row % 2 ? .14 : -.14;
        const x = width / columns * (column + .5 + stagger);
        const y = height / rows * (row + .5);
        card.style.transform = 'translate(' + x + 'px,' + y + 'px)';
        card.style.zIndex = active ? 30 : 10;
        return { x, y: y - 8, active };
      }
      const x = width / 2 + (width / 2 - (mobile ? 38 : 64)) * radius * Math.sin(rotation);
      const y = height / 2 + (height / 2 - 55) * radius * Math.cos(rotation);
      const scale = 1 + depth * .13;
      card.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')';
      card.style.zIndex = active ? 30 : Math.round(10 + depth * 8);
      return { x, y, active };
    });

    function connect(a, b, sag) {
      const lit = a.active || b.active;
      context.strokeStyle = lit ? '#6474ef' : '#9aaae193';
      context.lineWidth = lit ? 1.9 : 1.1;
      context.beginPath();
      context.moveTo(a.x, a.y);
      context.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 + sag, b.x, b.y);
      context.stroke();
    }

    if (phone) {
      points.forEach((point, index) => {
        const column = index % columns;
        const row = Math.floor(index / columns);
        if (column < columns - 1 && points[index + 1]) connect(point, points[index + 1], 10);
        if (points[index + columns] && (column + row) % 2 === 0) {
          connect(point, points[index + columns], 4);
          if (column < columns - 1 && points[index + columns + 1]) {
            connect(point, points[index + columns + 1], 12);
          }
        }
      });
    } else {
      for (let i = 0; i < 12; i++) {
        connect(points[8 + i], points[8 + (i + 1) % 12], 12);
        connect(points[8 + i], points[1 + Math.round(i * 7 / 12) % 7], 16);
      }
      for (let i = 0; i < 7; i++) {
        connect(points[1 + i], points[1 + (i + 1) % 7], 10);
        connect(points[0], points[1 + i], 13);
      }
    }
  }

  new ResizeObserver(() => {
    context = prepare(strings);
    schedule();
  }).observe(stage);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (context) schedule();
  }).observe(stage);

  for (const event of ['pointerover', 'pointerout', 'focusin', 'focusout']) {
    stage.addEventListener(event, schedule);
  }
  phoneLayout.addEventListener('change', schedule);
})();
