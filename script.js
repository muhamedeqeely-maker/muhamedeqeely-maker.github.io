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

  /* ---- phone: the companion stands at the foot of the section you are in ---- */
  var dockMQ = window.matchMedia('(max-width:820px)');
  function placeAvatar() {
    var el = document.getElementById('avatar');
    if (!el) return;
    if (!dockMQ.matches) { el.style.top = ''; return; }
    var mid = window.innerHeight * 0.55;
    var hosts = [].slice.call(document.querySelectorAll('.hero, .sec, .say, .contact'));
    if (!hosts.length) return;
    var chosen = hosts[0];
    for (var i = 0; i < hosts.length; i++) {
      chosen = hosts[i];
      if (hosts[i].getBoundingClientRect().bottom > mid) break;
    }
    var r = chosen.getBoundingClientRect();
    var top = r.bottom + window.scrollY - el.offsetHeight - 2;
    el.style.top = Math.max(0, Math.round(top)) + 'px';
  }
  var placeTick = false;
  function onScrollPlace() {
    if (placeTick) return;
    placeTick = true;
    requestAnimationFrame(function () { placeAvatar(); placeTick = false; });
  }
  window.addEventListener('scroll', onScrollPlace, { passive: true });
  window.addEventListener('resize', onScrollPlace, { passive: true });
  if (dockMQ.addEventListener) dockMQ.addEventListener('change', placeAvatar);
  placeAvatar();
  window.addEventListener('load', placeAvatar);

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
      if (avLabel) avLabel.textContent = dockMQ.matches ? 'معاك' : p.t;
      mark(av, p);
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
