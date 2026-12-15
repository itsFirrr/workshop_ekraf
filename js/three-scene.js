/* =====================================================================
   three-scene.js — contour-line terrain for the hero.
   Horizontal ridge lines over a procedural mountain, slow drift,
   pointer parallax, one orange summit marker. Three.js via CDN.
   ===================================================================== */
(function (global) {
  "use strict";

  function initTerrain() {
    const canvas = document.getElementById("terrainCanvas");
    if (!canvas) return;
    if (typeof THREE === "undefined") { canvas.style.display = "none"; return; }

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200);

    function resize() {
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || 600;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // pull back on narrow screens so the range still fits
      camera.position.set(0, 11, w < 700 ? 34 : 26);
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener("resize", resize);

    const ROWS = 52, COLS = 140, W = 56, D = 38;
    const PEAK = { x: 7, z: -3 };

    function height(x, z, t) {
      const a = 4.6 * Math.exp(-(((x - PEAK.x) ** 2) + ((z - PEAK.z) ** 2)) / 52);
      const b = 3.1 * Math.exp(-(((x + 11) ** 2) + ((z + 4) ** 2)) / 70);
      const c = 1.9 * Math.exp(-(((x + 2) ** 2) + ((z - 6) ** 2)) / 38);
      const ridge = 0.45 * Math.sin(x * 0.55 + z * 0.35 + t * 0.25)
                  + 0.30 * Math.sin(z * 0.8 - x * 0.2 - t * 0.2);
      return a + b + c + ridge * (0.5 + 0.5 * Math.min(1, (a + b) / 3));
    }

    const lines = [];
    for (let r = 0; r < ROWS; r++) {
      const z = -D / 2 + (D * r) / (ROWS - 1);
      const pos = new Float32Array(COLS * 3);
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      const depth = r / (ROWS - 1);                // 0 far → 1 near
      const m = new THREE.LineBasicMaterial({
        color: 0xd7e3cf, transparent: true, opacity: 0.10 + depth * 0.5,
      });
      const line = new THREE.Line(g, m);
      scene.add(line);
      lines.push({ z, g, pos });
    }

    function update(t) {
      for (const L of lines) {
        for (let i = 0; i < COLS; i++) {
          const x = -W / 2 + (W * i) / (COLS - 1);
          L.pos[i * 3] = x;
          L.pos[i * 3 + 1] = height(x, L.z, t);
          L.pos[i * 3 + 2] = L.z;
        }
        L.g.attributes.position.needsUpdate = true;
      }
    }
    update(0);

    // Summit marker: small orange disc + thin pole
    const orange = 0xe8501f;
    const marker = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 16, 16),
      new THREE.MeshBasicMaterial({ color: orange })
    );
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.5, 0.56, 40),
      new THREE.MeshBasicMaterial({ color: orange, transparent: true, opacity: 0.8, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    scene.add(marker, ring);

    let tx = 0, ty = 0, cx = 0, cy = 0;
    window.addEventListener("pointermove", (e) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 5;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
    });

    const t0 = performance.now();
    function frame(now) {
      const t = reduce ? 0 : (now - t0) / 1000;
      if (!reduce) update(t);
      cx += (tx - cx) * 0.04; cy += (ty - cy) * 0.04;
      camera.position.x = cx;
      camera.position.y = 11 + cy;
      camera.lookAt(0, 1.5, 0);

      const py = height(PEAK.x, PEAK.z, t);
      marker.position.set(PEAK.x, py + 0.35, PEAK.z);
      ring.position.set(PEAK.x, py + 0.05, PEAK.z);
      const k = 1 + ((t * 0.5) % 1) * 1.6;
      ring.scale.set(k, k, k);
      ring.material.opacity = 0.8 * (1 - ((t * 0.5) % 1));

      renderer.render(scene, camera);
      if (!reduce) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initTerrain);
  else initTerrain();
  global.OUTDOOR_RENTAL_INIT_TERRAIN = initTerrain;
})(window);
