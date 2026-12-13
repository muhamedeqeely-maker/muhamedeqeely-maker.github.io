/* Stylised 3D bust of Muhammad: black coat, dark hair, full beard.
   Three.js is imported lazily so it never blocks the first paint. */
(function () {
  var canvas = document.getElementById('av3d');
  if (!canvas) return;
  var host = canvas.closest('.avatar');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var started = false, visible = true;

  function fallback() {
    if (host) host.classList.remove('has3d');
  }

  function boot() {
    if (started) return;
    started = true;
    import('./vendor/three.module.min.js').then(build).catch(fallback);
  }

  function build(THREE) {
    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
    } catch (e) { return fallback(); }
    if (!renderer || !renderer.getContext()) return fallback();
    renderer.setClearAlpha(0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(30, 0.7, 0.1, 40);
    camera.position.set(0, -0.12, 2.55);
    camera.lookAt(0, -0.14, 0);

    var root = new THREE.Group();
    scene.add(root);

    var coat = new THREE.MeshStandardMaterial({ color: 0x1b1712, roughness: 0.9, metalness: 0.0 });
    var coatDeep = new THREE.MeshStandardMaterial({ color: 0x0e0c0a, roughness: 0.95, metalness: 0.0 });
    var skin = new THREE.MeshStandardMaterial({ color: 0xd7a077, roughness: 0.68, metalness: 0.0 });
    var skinWarm = new THREE.MeshStandardMaterial({ color: 0xc4895f, roughness: 0.72, metalness: 0.0 });
    var hairMat = new THREE.MeshStandardMaterial({ color: 0x1a1512, roughness: 0.88, metalness: 0.0 });
    var dark = new THREE.MeshStandardMaterial({ color: 0x0d0b09, roughness: 0.5, metalness: 0.0 });
    var shirt = new THREE.MeshStandardMaterial({ color: 0x2e2822, roughness: 0.92, metalness: 0.0 });

    // shoulders + chest of the black coat
    var chest = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.74, 0.9, 40, 1, false), coat);
    chest.position.y = -0.98;
    root.add(chest);

    var shoulders = new THREE.Mesh(new THREE.SphereGeometry(0.78, 40, 24), coat);
    shoulders.scale.set(1, 0.46, 0.7);
    shoulders.position.y = -0.62;
    root.add(shoulders);

    var lapelL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.8, 0.1), coatDeep);
    lapelL.position.set(-0.17, -0.92, 0.5);
    lapelL.rotation.z = 0.14; lapelL.rotation.x = -0.1;
    root.add(lapelL);
    var lapelR = lapelL.clone();
    lapelR.position.x = 0.17; lapelR.rotation.z = -0.14;
    root.add(lapelR);

    var inner = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.55, 24), shirt);
    inner.position.set(0, -0.85, 0.34);
    root.add(inner);

    // neck
    var neck = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.19, 0.4, 28), skinWarm);
    neck.position.y = -0.46;
    root.add(neck);

    // head
    var head = new THREE.Group();
    head.position.y = 0.02;
    root.add(head);

    var skull = new THREE.Mesh(new THREE.SphereGeometry(0.4, 56, 40), skin);
    skull.scale.set(1, 1.12, 0.94);
    head.add(skull);

    var jaw = new THREE.Mesh(new THREE.SphereGeometry(0.33, 44, 30), skin);
    jaw.scale.set(0.96, 0.82, 0.9);
    jaw.position.set(0, -0.24, 0.04);
    head.add(jaw);

    // hair: top cap + back, front hairline clear
    var cap = new THREE.Mesh(new THREE.SphereGeometry(0.412, 56, 40, 0, Math.PI * 2, 0, Math.PI * 0.46), hairMat);
    cap.scale.set(1.02, 1.06, 1.02);
    cap.position.y = 0.02;
    head.add(cap);

    var backHair = new THREE.Mesh(new THREE.SphereGeometry(0.405, 40, 28, Math.PI * 0.62, Math.PI * 0.76, 0, Math.PI * 0.72), hairMat);
    backHair.scale.set(1.03, 1.04, 1.02);
    backHair.position.y = 0.0;
    head.add(backHair);

    // beard: shell across the jaw, open at the mouth
    var beard = new THREE.Mesh(new THREE.SphereGeometry(0.35, 48, 32, Math.PI * 0.42, Math.PI * 0.68, Math.PI * 0.42, Math.PI * 0.55), hairMat);
    beard.scale.set(1.04, 1.0, 1.05);
    beard.position.set(0, -0.2, 0.02);
    head.add(beard);

    var chin = new THREE.Mesh(new THREE.SphereGeometry(0.26, 36, 26, Math.PI * 0.3, Math.PI * 0.9, Math.PI * 0.5, Math.PI * 0.42), hairMat);
    chin.scale.set(1.0, 0.92, 1.06);
    chin.position.set(0, -0.3, 0.08);
    head.add(chin);

    // moustache + mouth
    var mo = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.045, 0.06), hairMat);
    mo.position.set(0, -0.135, 0.345);
    head.add(mo);

    var mouth = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.03, 0.03), skinWarm);
    mouth.position.set(0, -0.18, 0.352);
    head.add(mouth);

    // nose
    var nose = new THREE.Mesh(new THREE.ConeGeometry(0.062, 0.2, 20), skin);
    nose.rotation.x = Math.PI * 0.5;
    nose.position.set(0, -0.04, 0.41);
    head.add(nose);

    // eyes, brows, ears
    var eyeGeo = new THREE.SphereGeometry(0.048, 20, 16);
    [-1, 1].forEach(function (s) {
      var eye = new THREE.Mesh(eyeGeo, dark);
      eye.position.set(0.135 * s, 0.055, 0.352);
      head.add(eye);

      var brow = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.032, 0.05), hairMat);
      brow.position.set(0.14 * s, 0.15, 0.355);
      brow.rotation.z = -0.1 * s;
      head.add(brow);

      var ear = new THREE.Mesh(new THREE.SphereGeometry(0.08, 20, 16), skinWarm);
      ear.scale.set(0.5, 1, 0.75);
      ear.position.set(0.39 * s, -0.02, 0);
      head.add(ear);
    });

    // lights
    scene.add(new THREE.HemisphereLight(0xfff2e0, 0x2a231b, 1.25));
    var key = new THREE.DirectionalLight(0xfff6ec, 2.3);
    key.position.set(1.8, 2.6, 3.4);
    scene.add(key);
    var rim = new THREE.DirectionalLight(0xffcda0, 1.8);
    rim.position.set(-2.8, 1.0, -1.8);
    scene.add(rim);
    var fill = new THREE.DirectionalLight(0xc9d8ff, 0.6);
    fill.position.set(-1.2, -0.8, 2.2);
    scene.add(fill);

    function resize() {
      var w = host.clientWidth || 72;
      var h = Math.round(w * 1.42);
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      canvas.style.height = h + 'px';
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });
    host.classList.add('has3d');

    var scrollT = 0, lastY = window.scrollY, t0 = performance.now();
    window.addEventListener('scroll', function () {
      scrollT += (window.scrollY - lastY) * 0.0014;
      lastY = window.scrollY;
      scrollT = Math.max(-0.5, Math.min(0.5, scrollT));
    }, { passive: true });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: 0.01 }).observe(host);
    }

    function frame(now) {
      requestAnimationFrame(frame);
      if (document.hidden || !visible) return;
      var t = (now - t0) / 1000;
      scrollT *= 0.94;
      if (!reduce) {
        root.rotation.y = Math.sin(t * 0.5) * 0.06 + scrollT * 0.85;
        head.rotation.y = Math.sin(t * 0.42 + 0.6) * 0.12 + scrollT * 0.5;
        head.rotation.x = Math.sin(t * 0.7) * 0.025;
        root.position.y = Math.sin(t * 0.9) * 0.01;
        shoulders.scale.y = 0.46 + Math.sin(t * 0.9) * 0.005;
      } else {
        root.rotation.y = scrollT * 0.4;
      }
      renderer.render(scene, camera);
    }
    requestAnimationFrame(frame);
  }

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { io.disconnect(); boot(); }
    }, { rootMargin: '600px' });
    io.observe(host || canvas);
  } else {
    boot();
  }
  window.addEventListener('load', function () { setTimeout(boot, 1200); });
})();
