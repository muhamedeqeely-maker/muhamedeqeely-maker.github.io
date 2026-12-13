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

  /* ---- phone: dock the companion at the foot of each section ---- */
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
    Array.prototype.forEach.call(document.querySelectorAll('.hero, .sec, .say'), function (host) {
      var c = src.cloneNode(true);
      c.removeAttribute('id');
      c.classList.add('avatar-dock');
      Array.prototype.forEach.call(c.querySelectorAll('[id]'), function (el) { el.removeAttribute('id'); });
      var g = c.querySelector('.av-glow');
      if (g) g.setAttribute('fill', 'rgba(190,61,30,.18)');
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
    function pose(id) {
      var p = poses[id] || poses.top;
      avLabel.textContent = p.t;
      av.style.setProperty('--lean', p.lean);
      av.style.setProperty('--shift', p.shift);
      av.classList.add('is-gesture');
      clearTimeout(timer);
      timer = setTimeout(function () { av.classList.remove('is-gesture'); }, 2400);
    }
    var secs = document.querySelectorAll('section[id], main#top');
    if ('IntersectionObserver' in window && !reduce) {
      var avIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          pose(e.target.id);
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
