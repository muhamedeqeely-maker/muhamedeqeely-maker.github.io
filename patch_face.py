import io

p = '/downloads/site/character3d.js'
s = io.open(p, encoding='utf-8').read()

rep = [
    # face more toward the camera
    ("root.rotation.y = -0.32 + Math.sin(t * 0.5) * 0.07 + scrollT * 0.85;",
     "root.rotation.y = -0.2 + Math.sin(t * 0.5) * 0.06 + scrollT * 0.85;"),
    ("head.rotation.y = 0.12 + Math.sin(t * 0.42 + 0.6) * 0.1 + scrollT * 0.45;",
     "head.rotation.y = 0.06 + Math.sin(t * 0.42 + 0.6) * 0.09 + scrollT * 0.45;"),
    ("root.rotation.y = -0.32 + scrollT * 0.4;", "root.rotation.y = -0.2 + scrollT * 0.4;"),
    # hairline higher
    ("new THREE.SphereGeometry(0.407, 64, 44, 0, Math.PI * 2, 0, Math.PI * 0.40)",
     "new THREE.SphereGeometry(0.407, 64, 44, 0, Math.PI * 2, 0, Math.PI * 0.34)"),
    ("    cap.position.y = 0.055;", "    cap.position.y = 0.075;"),
    # beard a touch smaller so cheeks and mouth read
    ("new THREE.SphereGeometry(0.362, 56, 36, 0, Math.PI * 2, Math.PI * 0.46, Math.PI * 0.54)",
     "new THREE.SphereGeometry(0.345, 56, 36, 0, Math.PI * 2, Math.PI * 0.52, Math.PI * 0.48)"),
    ("    beard.position.set(0, -0.15, 0.015);", "    beard.position.set(0, -0.175, 0.02);"),
    # smaller nose
    ("    nose.scale.set(0.85, 1.25, 1.0);", "    nose.scale.set(0.72, 1.05, 0.9);"),
    ("    nose.position.set(0, -0.02, 0.395);", "    nose.position.set(0, -0.035, 0.392);"),
    # sideburns slightly thinner
    ("      sb.scale.set(0.62, 1.5, 0.8);", "      sb.scale.set(0.55, 1.35, 0.7);"),
]
for a, b in rep:
    if a not in s:
        print('MISS', a[:60])
    s = s.replace(a, b)
io.open(p, 'w', encoding='utf-8').write(s)
print('tweaked')
