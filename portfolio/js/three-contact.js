/**
 * THREE-CONTACT.JS
 * Floating abstract AI brain / neural network for the contact section.
 * Mouse-interactive with floating animation.
 */

(function () {
  'use strict';

  const canvas = document.getElementById('contact-3d');
  if (!canvas) return;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(canvas.clientWidth, canvas.clientHeight);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
  camera.position.set(0, 0, 6);

  // ── Neural Network Nodes ─────────────────────────────────────
  const nodeCount = 22;
  const nodes = [];
  const nodePositions = [];

  const nodeMat = new THREE.MeshPhongMaterial({
    color: 0x00d4ff,
    emissive: 0x003344,
    transparent: true,
    opacity: 0.85,
  });

  for (let i = 0; i < nodeCount; i++) {
    const r = 0.06 + Math.random() * 0.1;
    const geo = new THREE.SphereGeometry(r, 12, 12);
    const mesh = new THREE.Mesh(geo, nodeMat.clone());

    const pos = new THREE.Vector3(
      (Math.random() - 0.5) * 4.5,
      (Math.random() - 0.5) * 4,
      (Math.random() - 0.5) * 2.5
    );

    mesh.position.copy(pos);
    nodePositions.push(pos.clone());
    nodes.push(mesh);
    scene.add(mesh);
  }

  // ── Connection Lines ─────────────────────────────────────────
  const lineMat = new THREE.LineBasicMaterial({
    color: 0x00d4ff,
    transparent: true,
    opacity: 0.15,
  });

  for (let i = 0; i < nodeCount; i++) {
    for (let j = i + 1; j < nodeCount; j++) {
      const dist = nodePositions[i].distanceTo(nodePositions[j]);
      if (dist < 2.4) {
        const geo = new THREE.BufferGeometry().setFromPoints([
          nodePositions[i],
          nodePositions[j],
        ]);
        const line = new THREE.Line(geo, lineMat.clone());
        line.material.opacity = (1 - dist / 2.4) * 0.2;
        scene.add(line);
      }
    }
  }

  // ── Central Sphere ───────────────────────────────────────────
  const coreGeo = new THREE.IcosahedronGeometry(0.7, 1);
  const coreMat = new THREE.MeshPhongMaterial({
    color: 0x001a2a,
    emissive: 0x001122,
    wireframe: false,
    transparent: true,
    opacity: 0.6,
  });
  const core = new THREE.Mesh(coreGeo, coreMat);
  scene.add(core);

  const coreWireGeo = new THREE.IcosahedronGeometry(0.71, 1);
  const coreWireMat = new THREE.MeshPhongMaterial({
    color: 0x00d4ff,
    wireframe: true,
    transparent: true,
    opacity: 0.3,
  });
  const coreWire = new THREE.Mesh(coreWireGeo, coreWireMat);
  scene.add(coreWire);

  // Outer ring
  const outerRingGeo = new THREE.TorusGeometry(1.4, 0.015, 6, 70);
  const outerRing = new THREE.Mesh(outerRingGeo, new THREE.MeshPhongMaterial({
    color: 0x00d4ff, emissive: 0x00d4ff, emissiveIntensity: 0.5,
    transparent: true, opacity: 0.35,
  }));
  scene.add(outerRing);

  // ── Lights ───────────────────────────────────────────────────
  scene.add(new THREE.AmbientLight(0x112233, 2));
  const key = new THREE.PointLight(0x00d4ff, 4, 12);
  key.position.set(2, 3, 4);
  scene.add(key);
  const rim = new THREE.PointLight(0x003366, 2, 10);
  rim.position.set(-3, -2, -2);
  scene.add(rim);

  // ── Mouse ────────────────────────────────────────────────────
  let mx = 0, my = 0, cx = 0, cy = 0;
  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    my = -((e.clientY - rect.top) / rect.height - 0.5) * 2;
  });

  // ── Resize ───────────────────────────────────────────────────
  window.addEventListener('resize', () => {
    camera.aspect = canvas.clientWidth / canvas.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
  });

  // ── Animate ──────────────────────────────────────────────────
  let t = 0;
  function animate() {
    requestAnimationFrame(animate);
    t += 0.01;

    cx += (mx - cx) * 0.04;
    cy += (my - cy) * 0.04;

    // Node pulsing
    nodes.forEach((node, i) => {
      node.material.emissiveIntensity = 0.3 + 0.3 * Math.sin(t * 2 + i * 0.8);
      node.position.y = nodePositions[i].y + Math.sin(t + i * 0.5) * 0.06;
    });

    core.rotation.x = t * 0.15 + cy * 0.3;
    core.rotation.y = t * 0.2 + cx * 0.3;
    coreWire.rotation.copy(core.rotation);

    outerRing.rotation.x = Math.PI / 4 + cy * 0.2;
    outerRing.rotation.y = t * 0.3 + cx * 0.2;

    camera.position.x = cx * 0.5;
    camera.position.y = cy * 0.3;
    camera.lookAt(scene.position);

    renderer.render(scene, camera);
  }

  animate();
})();