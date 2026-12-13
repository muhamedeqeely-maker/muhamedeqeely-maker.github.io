/* Stylised 3D bust of Muhammad: black coat, dark hair, full beard.
   Three.js is imported lazily so it never blocks the first paint. */
(function () {
  var canvas = document.getElementById('av3d');
  if (!canvas) return;
  var host = canvas.closest('.avatar');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var started = false, visible = true, running = false;

  function fallback() {
    if (host) host.classList.remove('has3d');
  }

  function boot() {
    if (started) return;
    started = true;
    import('./vendor/three.module.min.js').then(function (THREE) {
      build(THREE);
    }).catch(function () { fallback(); });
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
    var camera = new THREE.PerspectiveCamera(26, 1, 0.1, 60);

    var root = new THREE.Group();
    scene.add(root);

    var coat = new THREE.MeshStandardMaterial({ color: 0x16130f, roughness: 0.92, metalness: 0.0 });
    var coatDeep = new THREE.MeshStandardMaterial({ color: 0x0d0b09, roughness: 0.95, metalness: 0.0 });
    var skin = new THREE.MeshStandardMaterial({ color: 0xd8a077, roughness: 0.72, metalness: 0.0 });
    var skinWarm = new THREE.MeshStandardMaterial({ color: 0xc98d62, roughness: 0.75, metalness: 0.0 });
    var hair = new THREE.MeshStandardMaterial({ color: 0x191411, roughness: 0.85, metalness: 0.0 });
    var dark = new THREE.MeshStandardMaterial({ color: 0x100d0a, roughness: 0.6, metalness: 0.0 });
    var shirt = new THREE.MeshStandardMaterial({ color: 0x2b2620, roughness: 0.9, metalness: 0.0 });

    // torso + shoulders
    var torso = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.95, 1.5, 40, 1, false), coat);
    torso.position.y = -1.45;
    root.add(torso);

    var shoulders = new THREE.Mesh(new THREE.SphereGeometry(0.95, 40, 24), coat);
    shoulders.scale.set(1, 0.52, 0.78);
    shoulders.position.y = -0.92;
    root.add(shoulders);

    // coat opening + collar
    var lapelL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.1, 0.12), coatDeep);
    lapelL.position.set(-0.2, -1.35, 0.6); lapelL.rotation.z = 0.12; lapelL.rotation.x = -0.08;
    root.add(lapelL);
    var lapelR = lapelL.clone(); lapelR.position.x = 0.2; lapelR.rotation.z = -0.12;
    root.add(lapelR);

    var inner = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 0.7, 24), shirt);
    inner.position.set(0, -1.28, 0.42);
    root.add(inner);

    // neck
    var neck = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.21, 0.42, 28), skinWarm);
    neck.position.y = -0.62;
    root.add(neck);

    // head group
    var head = new THREE.Group();
    head.position.y = 0.02;
    root.add(head);

    var skull = new THREE.Mesh(new THREE.SphereGeometry(0.44, 56, 40), skin);
    skull.scale.set(1, 1.14, 0.96);
    head.add(skull);

    var jaw = new THREE.Mesh(new THREE.SphereGeometry(0.36, 40, 28), skin);
    jaw.scale.set(0.98, 0.86, 0.92);
    jaw.position.set(0, -0.26, 0.03);
    head.add(jaw);

    // hair: cap over the top and back
    var hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.455, 56, 40, 0, Math.PI * 2, 0, Math.PI * 0.58), hair);
    hairCap.scale.set(1.01, 1.1, 1.01);
    hairCap.position.y = 0.03;
    head.add(hairCap);

    var hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.44, 40, 28, 0, Math.PI * 2, 0, Math.PI * 0.85), hair);
    hairBack.scale.set(1.0, 1.06, 0.9);
    hairBack.position.set(0, 0.02, -0.09);
    head.add(hairBack);

    // beard: shell over the jaw, open at the mouth
    var beard = new THREE.Mesh(new THREE.SphereGeometry(0.375, 48, 32, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.5), hair);
    beard.scale.set(1.0, 0.98, 1.02);
    beard.position.set(0, -0.24, 0.02);
    head.add(beard);

    var beardFront = new THREE.Mesh(new THREE.SphereGeometry(0.3, 40, 28, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.42), hair);
    beardFront.scale.set(1.02, 0.9, 1.04);
    beardFront.position.set(0, -0.31, 0.09);
    head.add(beardFront);

    // moustache
    var mo = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.05, 0.08), hair);
    mo.position.set(0, -0.16, 0.36); mo.rotation.x = 0.2;
    head.add(mo);

    // mouth gap
    var mouth = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.035, 0.03), skinWarm);
    mouth.position.set(0, -0.21, 0.37);
    head.add(mouth);

    // nose
    var nose = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.22, 20), skin);
    nose.rotation.x = Math.PI * 0.52;
    nose.position.set(0, -0.03, 0.41);
    head.add(nose);

    // eyes
    var eyeGeo = new THREE.SphereGeometry(0.052, 20, 16);
    [-1, 1].forEach(function (s) {
      var eye = new THREE.Mesh(eyeGeo, dark);
      eye.position.set(0.145 * s, 0.08, 0.375);
      head.add(eye);
      var brow = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.035, 0.05), hair);
      brow.position.set(0.15 * s, 0.19, 0.37);
      brow.rotation.z = -0.12 * s;
      head.add(brow);
      var ear = new THREE.Mesh(new THREE.SphereGeometry(0.085, 20, 16), skinWarm);
      ear.scale.set(0.55, 1, 0.8);
      ear.position.set(0.43 * s, -0.02, 0);
      head.add(ear);
    });

    // lights
    scene.add(new THREE.HemisphereLight(0xfff2e0, 0x241d16, 1.15));
    var key = new THREE.DirectionalLight(0xffffff, 2.1);
    key.position.set(2.4, 3.2, 4.2);
    scene.add(key);
    var rim = new THREE.DirectionalLight(0xffcf9e, 1.5);
    rim.position.set(-3.4, 1.2, -2.4);
    scene.add(rim);
    var fill = new THREE.DirectionalLight(0xbfd2ff, 0.5);
    fill.position.set(-1.5, -1.2, 2.6);
    scene.add(fill);

    var box = new THREE.Box3().setFromObject(root);
    var size = box.getSize(new THREE.Vector3());
    var center = box.getCenter(new THREE.Vector3());

    function frameCamera(aspect) {
      camera.aspect = aspect;
      var vFov = camera.fov * Math.PI / 180;
      var distH = (size.y * 0.5) / Math.tan(vFov / 2);
      var distW = (size.x * 0.5) / Math.tan(vFov / 2) / Math.max(aspect, 0.0001);
      var dist = Math.max(distH, distW) * 1.08;
      camera.position.set(center.x, center.y + size.y * 0.02, center.z + dist);
      camera.lookAt(center.x, center.y, center.z);
      camera.updateProjectionMatrix();
    }

    function resize() {
      var w = host.clientWidth || 72;
      var h = Math.round(w * 1.42);
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      canvas.style.height = h + 'px';
      frameCamera(w / h);
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    host.classList.add('has3d');

    var scrollT = 0, lastY = window.scrollY, t0 = performance.now();
    window.addEventListener('scroll', function () {
      scrollT += (window.scrollY - lastY) * 0.0016;
      lastY = window.scrollY;
      scrollT = Math.max(-0.6, Math.min(0.6, scrollT));
    }, { passive: true });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
      }, { threshold: 0.01 }).observe(host);
    }
    document.addEventListener('visibilitychange', function () {
      running = !document.hidden && visible;
    });

    function frame(now) {
      requestAnimationFrame(frame);
      if (document.hidden || !visible) return;
      var t = (now - t0) / 1000;
      scrollT *= 0.94;

      if (!reduce) {
        root.rotation.y = Math.sin(t * 0.5) * 0.07 + scrollT * 0.9;
        head.rotation.y = Math.sin(t * 0.42 + 0.6) * 0.13 + scrollT * 0.55;
        head.rotation.x = Math.sin(t * 0.7) * 0.03;
        root.position.y = Math.sin(t * 0.9) * 0.012;
        shoulders.scale.y = 0.52 + Math.sin(t * 0.9) * 0.006;
      } else {
        root.rotation.y = scrollT * 0.5;
        head.rotation.y = 0;
      }
      renderer.render(scene, camera);
    }
    requestAnimationFrame(frame);
  }

  // load only once the companion is near the viewport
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
