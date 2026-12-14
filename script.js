(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- stagger index within each group of siblings ---- */
  var groups = new Map();
  document.querySelectorAll('.reveal').forEach(function (el) {
    var p = el.parentElement;
    var n = groups.get(p) || 0;
    el.style.setProperty('--i', Math.min(n, 4));
    groups.set(p, n + 1);
  });

  var els = document.querySelectorAll('.reveal, .band');
  function showAll() { els.forEach(function (el) { el.classList.add('in'); }); }

  if (reduce || !('IntersectionObserver' in window)) {
    showAll();
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    els.forEach(function (el) { io.observe(el); });
    window.addEventListener('error', showAll);
  }

  /* ---- header hairline ---- */
  var hdr = document.querySelector('.hdr');
  if (hdr) {
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        hdr.classList.toggle('is-scrolled', window.scrollY > 24);
        ticking = false;
      });
    }, { passive: true });
  }

  /* ---- phone: the companion stands at each section's foot ---- */
  var dockMQ = window.matchMedia('(max-width:820px)');
  var docks = [];
  function clearDocks() {
    docks.forEach(function (d) { if (d.parentNode) d.parentNode.removeChild(d); });
    docks = [];
  }
  function buildDocks() {
    clearDocks();
    var src = document.getElementById('avatar');
    if (!src || !dockMQ.matches) return;
    Array.prototype.forEach.call(document.querySelectorAll('.hero, .sec:not(.no-dock), .say, .contact'), function (host) {
      var c = src.cloneNode(true);
      c.removeAttribute('id');
      c.classList.add('avatar-dock');
      if (host.id) c.setAttribute('data-sec', host.id);
      Array.prototype.forEach.call(c.querySelectorAll('[id]'), function (el) { el.removeAttribute('id'); });
      var g = c.querySelector('.av-glow');
      if (g) g.setAttribute('fill', 'rgba(190,61,30,.18)');
      var lb = c.querySelector('.av-label');
      if (lb) lb.textContent = 'معاك';
      host.appendChild(c);
      docks.push(c);
    });
  }
  buildDocks();
  if (dockMQ.addEventListener) dockMQ.addEventListener('change', buildDocks);

  /* ---- avatar companion ---- */
  var av = document.getElementById('avatar');
  if (av) {
    var avLabel = av.querySelector('.av-label');
    var poses = {
      top:      { t: 'أهلاً بيك',   lean: '-6deg', shift: '-5px' },
      work:     { t: 'ده الشغل',    lean: '-5deg', shift: '-6px' },
      services: { t: 'الخدمات',     lean: '-4deg', shift: '-4px' },
      about:    { t: 'عنّي',        lean: '5deg',  shift: '4px' },
      exp:      { t: 'الخبرة',      lean: '4deg',  shift: '3px' },
      contact:  { t: 'كلّمني',      lean: '-7deg', shift: '-6px' }
    };
    var timer = null;
    function mark(el, p) {
      if (!el) return;
      el.style.setProperty('--lean', p.lean);
      el.style.setProperty('--shift', p.shift);
      el.classList.add('is-gesture');
      clearTimeout(timer);
      timer = setTimeout(function () { el.classList.remove('is-gesture'); }, 2400);
    }
    function pose(id) {
      var p = poses[id] || poses.top;
      if (avLabel) avLabel.textContent = p.t;
      mark(av, p);
      Array.prototype.forEach.call(document.querySelectorAll('.avatar-dock'), function (d) {
        d.classList.remove('is-gesture');
        if (d.getAttribute('data-sec') === id) mark(d, p);
      });
      try { sessionStorage.setItem('av-sec', id); } catch (e) {}
    }
    var secs = document.querySelectorAll('section[id], main#top, section.sec, section.say');
    var greeted = false;
    try { greeted = sessionStorage.getItem('av-greeted') === '1'; } catch (e) {}
    if ('IntersectionObserver' in window && !reduce) {
      var avIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          var id = e.target.id || (e.target.className || 'top').split(' ')[0];
          if (!greeted) { greeted = true; try { sessionStorage.setItem('av-greeted', '1'); } catch (err) {} }
          pose(id);
        });
      }, { rootMargin: '-42% 0px -46% 0px' });
      secs.forEach(function (s) { avIO.observe(s); });
    }
  }

  /* ---- video lightbox ---- */
  var lb = document.getElementById('lb');
  if (lb) {
    var vid = lb.querySelector('.lb-v');
    var lbT = lb.querySelector('.lb-t');
    var lbD = lb.querySelector('.lb-d');
    var lastBtn = null;

    function openLb(btn) {
      lastBtn = btn;
      vid.src = btn.getAttribute('data-v');
      vid.load();
      lbT.textContent = btn.getAttribute('data-t') || '';
      lbD.textContent = btn.getAttribute('data-d') || '';
      lb.hidden = false;
      document.documentElement.style.overflow = 'hidden';
      var p = vid.play();
      if (p && p.catch) p.catch(function () {});
      lb.querySelector('.lb-x').focus();
    }
    function closeLb() {
      vid.pause();
      vid.removeAttribute('src');
      vid.load();
      lb.hidden = true;
      document.documentElement.style.overflow = '';
      if (lastBtn) lastBtn.focus();
    }
    document.querySelectorAll('.vt').forEach(function (btn) {
      btn.addEventListener('click', function () { openLb(btn); });
    });
    lb.querySelector('.lb-x').addEventListener('click', closeLb);
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.hidden && e.key === 'Escape') closeLb();
    });
  }
})();

  /* companion parallax: the two layers drift against each other on scroll */
  (function () {
    var root = document.documentElement;
    var av = document.getElementById('avatar');
    if (!av) return;
    var raf = false;
    function step() {
      var vh = window.innerHeight || 800;
      var p = Math.min(1, (window.pageYOffset || 0) / vh) - 0.5;
      root.style.setProperty('--py-f', (p * 18).toFixed(2) + 'px');
      root.style.setProperty('--py-b', (p * 6).toFixed(2) + 'px');
      root.style.setProperty('--rot-f', (p * 3).toFixed(2) + 'deg');
      var hdr = document.querySelector('.hdr') || document.querySelector('header');
      var hb = hdr ? hdr.getBoundingClientRect().bottom + 6 : 0;
      var list = document.querySelectorAll('.avatar-dock');
      /* one companion per viewport: keep the dock nearest the middle, hide the rest */
      var best = null, bestD = Infinity;
      for (var i = 0; i < list.length; i++) {
        var r = list[i].getBoundingClientRect();
        if (r.bottom > hb && r.top < vh) {
          var d = Math.abs((r.top + r.bottom) / 2 - vh / 2);
          if (d < bestD) { bestD = d; best = list[i]; }
        }
      }
      for (var j = 0; j < list.length; j++) {
        var dj = list[j];
        var rj = dj.getBoundingClientRect();
        dj.classList.toggle('is-under', rj.top < hb);
        dj.classList.toggle('is-off', dj !== best && rj.bottom > hb && rj.top < vh);
      }
    }
    function onScroll() {
      if (raf) return;
      raf = true;
      requestAnimationFrame(function () { step(); raf = false; });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    step();
  })();
