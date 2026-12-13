(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- stagger index within each group of siblings ---- */
  var groups = new Map();
  document.querySelectorAll('.reveal').forEach(function (el) {
    var p = el.parentElement;
    var n = groups.get(p) || 0;
    el.style.setProperty('--i', Math.min(n, 5));
    groups.set(p, n + 1);
  });

  var els = document.querySelectorAll('.reveal, .band');
  function showAll() {
    els.forEach(function (el) { el.classList.add('in'); });
  }

  if (reduce || !('IntersectionObserver' in window)) {
    showAll();
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    els.forEach(function (el) { io.observe(el); });

    /* if the observer itself errors, reveal everything rather than leave it hidden */
    window.addEventListener('error', showAll);
  }

  /* ---- header hairline gets stronger once scrolled ---- */
  var hdr = document.querySelector('.hdr');
  if (hdr) {
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        hdr.style.borderBottomColor = window.scrollY > 24
          ? 'rgba(20,17,13,.24)'
          : 'rgba(20,17,13,.14)';
        ticking = false;
      });
    }, { passive: true });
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
