(() => {
  const hero = document.querySelector('.hero-art');
  const stage = document.querySelector('.constellation');
  const strings = stage.querySelector('canvas');
  const cards = [...stage.querySelectorAll('.skill-card')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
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

  function drawHero() {
    const context = prepare(hero);
    const width = hero.clientWidth;
    const height = hero.clientHeight;
    const glow = context.createLinearGradient(0, 0, width, 0);
    glow.addColorStop(0, '#70dfffaa');
    glow.addColorStop(.35, '#7196ff33');
    glow.addColorStop(.65, '#9574ff44');
    glow.addColorStop(1, '#dfa6ffbb');
    context.strokeStyle = glow;
    context.lineWidth = .85;
    // Two ribbons sweep around the name, with tighter spacing at the folds.
    for (const direction of [-1, 1]) {
      for (let line = 0; line < 46; line++) {
        const t = line / 45;
        context.beginPath();
        for (let x = 0; x <= width + 3; x += 3) {
          const u = direction === 1 ? x / width : 1 - x / width;
          const wave = Math.sin(u * 6.4 + t * 1.65 - 1.35);
          const offset = .28 + .18 * wave + t * .14;
          context.lineTo(x, height * (.5 + direction * offset));
        }
        context.stroke();
      }
    }
    for (let i = 1; i <= 110; i++) {
      context.fillStyle = i % 4 ? '#daeaff77' : '#ffffffdd';
      context.beginPath();
      context.arc(width * (i * .61803 % 1), height * (i * i * .13751 % 1), i % 5 ? .85 : 1.7, 0, turn);
      context.fill();
    }
  }
  new ResizeObserver(drawHero).observe(hero);

  // Keep the logos upright while the connected rings tilt toward the pointer.
  stage.classList.add('ready');
  const pointer = { x: 0, y: 0 };
  const tilt = { x: 0, y: 0 };
  let visible = false;
  let frame;
  let context;

  function schedule() {
    if (visible && !frame) frame = requestAnimationFrame(drawSkills);
  }

  function drawSkills(time) {
    frame = null;
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    const phone = phoneLayout.matches;
    const columns = 4;
    const rows = Math.ceil(cards.length / columns);
    const mobile = width < 590;
    const phase = reduced.matches ? 0 : time / 1250;
    tilt.x += (pointer.x - tilt.x) * .09;
    tilt.y += (pointer.y - tilt.y) * .09;
    context.clearRect(0, 0, width, height);

    const points = cards.map((card, index) => {
      const outer = index >= 8;
      const radius = outer ? 1 : index === 0 ? 0 : .54;
      const angle = outer ? (index - 8) * turn / 12 : (index - 1) * turn / 7;
      const rotation = angle + .045 * Math.sin(phase + radius * 3);
      const depth = radius * Math.cos(rotation);
      const active = card.matches(':hover, :focus-within, :active');
      const motion = reduced.matches ? 0 : 1;
      if (phone) {
        const column = index % columns;
        const row = Math.floor(index / columns);
        const stagger = row % 2 ? .14 : -.14;
        const x = width / columns * (column + .5 + stagger);
        const y = height / rows * (row + .5)
          + motion * (3 * Math.sin(phase + index) - (active ? 4 : 0));
        card.style.transform = 'translate(' + x + 'px,' + y + 'px)';
        card.style.zIndex = active ? 30 : 10;
        return { x, y: y - 8, active };
      }
      const shift = motion * (depth * .65 + .35);
      const x = width / 2 + (width / 2 - (mobile ? 38 : 64)) * radius * Math.sin(rotation)
        + tilt.x * shift * (mobile ? 9 : 42);
      const y = height / 2 + (height / 2 - 55) * radius * Math.cos(rotation)
        + tilt.y * shift * 22 + motion * (5 * Math.sin(phase * 1.6 + index) - (active ? 7 : 0));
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
    if (!reduced.matches) schedule();
  }

  new ResizeObserver(() => {
    context = prepare(strings);
    schedule();
  }).observe(stage);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (context) schedule();
  }).observe(stage);

  function steer(event) {
    const rect = stage.getBoundingClientRect();
    pointer.x = 2 * (event.clientX - rect.left) / rect.width - 1;
    pointer.y = 2 * (event.clientY - rect.top) / rect.height - 1;
    schedule();
  }
  function reset() {
    pointer.x = pointer.y = 0;
    schedule();
  }
  stage.addEventListener('pointermove', steer);
  stage.addEventListener('pointerdown', steer);
  stage.addEventListener('pointerleave', reset);
  stage.addEventListener('pointercancel', reset);
  stage.addEventListener('focusin', schedule);
  stage.addEventListener('focusout', schedule);
  reduced.addEventListener('change', schedule);
  phoneLayout.addEventListener('change', schedule);
})();
