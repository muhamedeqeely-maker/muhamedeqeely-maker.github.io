import io, glob, re

# ---------- script.js: replace dock cloning with single-element docking ----------
p = '/downloads/site/script.js'
s = io.open(p, encoding='utf-8').read()

start = s.find('  /* ---- phone: the companion')
end = s.find('  /* ---- avatar companion ---- */')
assert start != -1 and end != -1 and start < end

new_block = u"""  /* ---- phone: the companion stands at the foot of the section you are in ---- */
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

"""
s = s[:start] + new_block + s[end:]

# label: keep a fixed short label on phone
old_pose_label = u"      if (avLabel) avLabel.textContent = p.t;"
new_pose_label = u"      if (avLabel) avLabel.textContent = dockMQ.matches ? '\u0645\u0639\u0627\u0643' : p.t;"
if old_pose_label in s:
    s = s.replace(old_pose_label, new_pose_label)

# drop the per-dock gesture loop
old_loop = u"""      Array.prototype.forEach.call(document.querySelectorAll('.avatar-dock'), function (d) {
        d.classList.remove('is-gesture');
        if (d.getAttribute('data-sec') === id) mark(d, p);
      });
"""
if old_loop in s:
    s = s.replace(old_loop, '')

io.open(p, 'w', encoding='utf-8').write(s)
print('script.js patched', len(s))

# ---------- style.css: 3D canvas, phone docking ----------
c = '/downloads/site/style.css'
t = io.open(c, encoding='utf-8').read()
t += u"""
/* ---------------- 3D companion ---------------- */
.avatar .av3d{display:none;width:100%;height:auto}
.avatar.has3d .av3d{display:block}
.avatar.has3d .av-fallback{display:none}
@media (max-width:820px){
  .avatar{display:block;position:absolute;inset-block-end:auto;inset-inline-start:auto;inset-inline-end:6px;width:64px;opacity:.98;z-index:3}
  .avatar .av-label{display:block;opacity:1;transform:none;font-size:12px;padding:5px 11px;inset-inline-end:0}
  .avatar-dock{display:none!important}
}
"""
io.open(c, 'w', encoding='utf-8').write(t)
print('style.css appended')

# ---------- pages: load character3d.js, bump versions ----------
n = 0
for f in glob.glob('/downloads/site/*.html'):
    h = io.open(f, encoding='utf-8').read()
    h = h.replace('style.css?v=13', 'style.css?v=14')
    h = h.replace('<script src="script.js?v=5" defer></script>',
                  '<script src="character3d.js?v=1" defer></script>\n<script src="script.js?v=6" defer></script>')
    io.open(f, 'w', encoding='utf-8').write(h)
    n += 1
print('pages updated', n)
