import io

p = '/downloads/site/character3d.js'
s = io.open(p, encoding='utf-8').read()

old_cam = """    var camera = new THREE.PerspectiveCamera(26, 1, 0.1, 40);
    camera.position.set(0, 0.05, 5.2);
    camera.lookAt(0, -0.15, 0);"""
new_cam = """    var camera = new THREE.PerspectiveCamera(26, 1, 0.1, 60);"""
assert old_cam in s
s = s.replace(old_cam, new_cam)

old_resize = """    function resize() {
      var w = host.clientWidth || 72;
      var h = Math.round(w * 1.42);
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      canvas.style.height = h + 'px';
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();"""
new_resize = """    var box = new THREE.Box3().setFromObject(root);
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
    resize();"""
assert old_resize in s
s = s.replace(old_resize, new_resize)
io.open(p, 'w', encoding='utf-8').write(s)
print('camera fit patched')

c = '/downloads/site/style.css'
t = io.open(c, encoding='utf-8').read()
old_w = "  width:clamp(58px,5.2vw,88px);pointer-events:none;"
new_w = "  width:clamp(64px,6.4vw,104px);pointer-events:none;"
if old_w in t:
    t = t.replace(old_w, new_w)
    print('desktop size bumped')
io.open(c, 'w', encoding='utf-8').write(t)
