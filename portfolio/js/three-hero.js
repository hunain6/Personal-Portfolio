/**
 * THREE-HERO.JS
 * AI Robot / geometric character for the hero section.
 * Built with raw Three.js geometry — no external model needed.
 */

(function () {
  'use strict';

  const canvas = document.getElementById('hero-3d');
  if (!canvas) return;

  // ── Scene Setup ─────────────────────────────────────────────
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(canvas.clientWidth, canvas.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(45, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
  camera.position.set(0, 0.5, 5.5);

  // ── Materials ────────────────────────────────────────────────
  const cyanMat = new THREE.MeshPhongMaterial({
    color: 0x00d4ff,
    emissive: 0x003344,
    shininess: 120,
    transparent: true,
    opacity: 0.92,
  });

  const darkMat = new THREE.MeshPhongMaterial({
    color: 0x0a1a2a,
    emissive: 0x000510,
    shininess: 60,
  });

  const glowMat = new THREE.MeshPhongMaterial({
    color: 0x00d4ff,
    emissive: 0x00d4ff,
    emissiveIntensity: 0.8,
    transparent: true,
    opacity: 0.7,
  });

  const lineMat = new THREE.LineBasicMaterial({
    color: 0x00d4ff,
    transparent: true,
    opacity: 0.25,
  });

  // ── Robot Group ──────────────────────────────────────────────
  const robot = new THREE.Group();

  // Head
  const headGeo = new THREE.BoxGeometry(1, 1, 0.9);
  const head = new THREE.Mesh(headGeo, darkMat);
  head.position.y = 2.0;
  head.castShadow = true;
  robot.add(head);

  // Head visor strip
  const visorGeo = new THREE.BoxGeometry(0.85, 0.22, 0.92);
  const visor = new THREE.Mesh(visorGeo, glowMat);
  visor.position.set(0, 2.05, 0.01);
  robot.add(visor);

  // Eye left
  const eyeGeo = new THREE.SphereGeometry(0.09, 16, 16);
  const eyeL = new THREE.Mesh(eyeGeo, glowMat);
  eyeL.position.set(-0.2, 2.05, 0.46);
  robot.add(eyeL);

  // Eye right
  const eyeR = eyeL.clone();
  eyeR.position.set(0.2, 2.05, 0.46);
  robot.add(eyeR);

  // Antenna
  const antStickGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.5, 8);
  const antStick = new THREE.Mesh(antStickGeo, darkMat);
  antStick.position.set(0, 2.75, 0);
  robot.add(antStick);

  const antTipGeo = new THREE.SphereGeometry(0.07, 12, 12);
  const antTip = new THREE.Mesh(antTipGeo, glowMat);
  antTip.position.set(0, 3.02, 0);
  robot.add(antTip);

  // Neck
  const neckGeo = new THREE.CylinderGeometry(0.18, 0.22, 0.25, 12);
  const neck = new THREE.Mesh(neckGeo, darkMat);
  neck.position.y = 1.46;
  robot.add(neck);

  // Torso
  const torsoGeo = new THREE.BoxGeometry(1.4, 1.2, 0.8);
  const torso = new THREE.Mesh(torsoGeo, darkMat);
  torso.position.y = 0.7;
  torso.castShadow = true;
  robot.add(torso);

  // Chest panel
  const panelGeo = new THREE.BoxGeometry(0.8, 0.5, 0.82);
  const panel = new THREE.Mesh(panelGeo, new THREE.MeshPhongMaterial({
    color: 0x0a2233,
    emissive: 0x001122,
  }));
  panel.position.set(0, 0.75, 0.01);
  robot.add(panel);

  // Chest lights
  [-0.2, 0, 0.2].forEach((x, i) => {
    const lightGeo = new THREE.SphereGeometry(0.055, 8, 8);
    const light = new THREE.Mesh(lightGeo, glowMat.clone());
    light.material.emissiveIntensity = 0.5 + i * 0.2;
    light.position.set(x, 0.75, 0.42);
    robot.add(light);
  });

  // Shoulders
  [-0.9, 0.9].forEach((x) => {
    const shoulderGeo = new THREE.SphereGeometry(0.22, 14, 14);
    const shoulder = new THREE.Mesh(shoulderGeo, cyanMat);
    shoulder.position.set(x, 1.1, 0);
    robot.add(shoulder);
  });

  // Arms
  [-1.1, 1.1].forEach((x) => {
    const armGeo = new THREE.CylinderGeometry(0.14, 0.12, 0.9, 10);
    const arm = new THREE.Mesh(armGeo, darkMat);
    arm.position.set(x, 0.6, 0);
    arm.rotation.z = x > 0 ? -0.12 : 0.12;
    robot.add(arm);

    const handGeo = new THREE.SphereGeometry(0.17, 12, 12);
    const hand = new THREE.Mesh(handGeo, cyanMat);
    hand.position.set(x * 1.02, 0.1, 0);
    robot.add(hand);
  });

  // Waist
  const waistGeo = new THREE.BoxGeometry(1.1, 0.22, 0.65);
  const waist = new THREE.Mesh(waistGeo, cyanMat);
  waist.position.y = 0.07;
  robot.add(waist);

  // Legs
  [-0.32, 0.32].forEach((x) => {
    const legGeo = new THREE.BoxGeometry(0.4, 0.9, 0.4);
    const leg = new THREE.Mesh(legGeo, darkMat);
    leg.position.set(x, -0.55, 0);
    leg.castShadow = true;
    robot.add(leg);

    const footGeo = new THREE.BoxGeometry(0.46, 0.2, 0.55);
    const foot = new THREE.Mesh(footGeo, cyanMat);
    foot.position.set(x, -1.05, 0.07);
    robot.add(foot);
  });

  // Wireframe ring orbit
  const ringGeo = new THREE.TorusGeometry(1.8, 0.012, 6, 80);
  const ring1 = new THREE.Mesh(ringGeo, new THREE.MeshPhongMaterial({
    color: 0x00d4ff, emissive: 0x00d4ff, emissiveIntensity: 0.4,
    transparent: true, opacity: 0.3,
  }));
  ring1.rotation.x = Math.PI / 2.2;
  scene.add(ring1);

  const ring2 = ring1.clone();
  ring2.rotation.x = Math.PI / 2.2;
  ring2.rotation.z = Math.PI / 3;
  scene.add(ring2);

  // Floating particles
  const particleCount = 60;
  const particleGeo = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount * 3; i++) {
    positions[i] = (Math.random() - 0.5) * 8;
  }
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particleMat = new THREE.PointsMaterial({
    color: 0x00d4ff,
    size: 0.035,
    transparent: true,
    opacity: 0.5,
    sizeAttenuation: true,
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  scene.add(robot);

  // ── Lighting ─────────────────────────────────────────────────
  const ambientLight = new THREE.AmbientLight(0x112233, 1.5);
  scene.add(ambientLight);

  const keyLight = new THREE.PointLight(0x00d4ff, 3.5, 15);
  keyLight.position.set(3, 4, 4);
  keyLight.castShadow = true;
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(0x004466, 2, 12);
  rimLight.position.set(-3, 2, -3);
  scene.add(rimLight);

  const fillLight = new THREE.PointLight(0x002244, 1.5, 10);
  fillLight.position.set(0, -2, 4);
  scene.add(fillLight);

  // ── Mouse Parallax ───────────────────────────────────────────
  let targetX = 0, targetY = 0;
  let currentX = 0, currentY = 0;

  document.addEventListener('mousemove', (e) => {
    targetX = (e.clientX / window.innerWidth - 0.5) * 0.8;
    targetY = (e.clientY / window.innerHeight - 0.5) * 0.5;
  });

  // ── Resize ───────────────────────────────────────────────────
  window.addEventListener('resize', () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });

  // ── Animation Loop ───────────────────────────────────────────
  let t = 0;
  function animate() {
    requestAnimationFrame(animate);
    t += 0.012;

    // Smooth mouse follow
    currentX += (targetX - currentX) * 0.05;
    currentY += (targetY - currentY) * 0.05;

    robot.rotation.y = currentX * 0.6;
    robot.rotation.x = currentY * 0.25;

    // Floating bob
    robot.position.y = Math.sin(t * 0.8) * 0.12;

    // Antenna pulse
    antTip.material.emissiveIntensity = 0.5 + 0.5 * Math.sin(t * 3);

    // Eye pulse
    eyeL.material.emissiveIntensity = 0.6 + 0.4 * Math.sin(t * 2.5);
    eyeR.material.emissiveIntensity = 0.6 + 0.4 * Math.sin(t * 2.5 + 0.5);

    // Orbit rings
    ring1.rotation.y = t * 0.4;
    ring1.rotation.z = t * 0.15;
    ring2.rotation.y = -t * 0.3;
    ring2.rotation.x = Math.PI / 2.2 + t * 0.1;

    // Particle drift
    particles.rotation.y = t * 0.04;
    particles.rotation.x = t * 0.02;

    renderer.render(scene, camera);
  }

  animate();
})();