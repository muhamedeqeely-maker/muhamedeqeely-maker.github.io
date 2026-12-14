import io, re

p = '/downloads/site/character3d.js'
s = io.open(p, encoding='utf-8').read()

start = s.find('    // head\n')
end = s.find('    // lights\n')
assert start != -1 and end != -1

head_block = u'''    // head
    var head = new THREE.Group();
    head.position.y = 0.02;
    root.add(head);

    var skull = new THREE.Mesh(new THREE.SphereGeometry(0.4, 64, 44), skin);
    skull.scale.set(1, 1.1, 0.95);
    head.add(skull);

    var jaw = new THREE.Mesh(new THREE.SphereGeometry(0.33, 48, 32), skin);
    jaw.scale.set(0.97, 0.86, 0.92);
    jaw.position.set(0, -0.2, 0.03);
    head.add(jaw);

    // hair: cap sitting on the crown, hairline above the brows
    var cap = new THREE.Mesh(new THREE.SphereGeometry(0.407, 64, 44, 0, Math.PI * 2, 0, Math.PI * 0.40), hairMat);
    cap.scale.set(1.03, 1.08, 1.03);
    cap.position.y = 0.055;
    head.add(cap);

    var backHair = new THREE.Mesh(new THREE.SphereGeometry(0.404, 48, 32, Math.PI * 0.55, Math.PI * 0.9, 0, Math.PI * 0.62), hairMat);
    backHair.scale.set(1.02, 1.05, 1.02);
    head.add(backHair);

    // beard: rounded cup over the jaw, mouth left open
    var beard = new THREE.Mesh(new THREE.SphereGeometry(0.362, 56, 36, 0, Math.PI * 2, Math.PI * 0.46, Math.PI * 0.54), hairMat);
    beard.scale.set(1.0, 0.98, 1.02);
    beard.position.set(0, -0.15, 0.015);
    head.add(beard);

    // sideburns joining hair to beard
    [-1, 1].forEach(function (s) {
      var sb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 24, 18), hairMat);
      sb.scale.set(0.62, 1.5, 0.8);
      sb.position.set(0.315 * s, -0.03, 0.06);
      head.add(sb);
    });

    // mouth opening: skin patch over the beard, moustache above it
    var mouth = new THREE.Mesh(new THREE.SphereGeometry(0.085, 28, 20), skinWarm);
    mouth.scale.set(1.05, 0.62, 0.6);
    mouth.position.set(0, -0.175, 0.318);
    head.add(mouth);

    var mo = new THREE.Mesh(new THREE.SphereGeometry(0.075, 28, 20), hairMat);
    mo.scale.set(1.5, 0.4, 0.55);
    mo.position.set(0, -0.125, 0.335);
    head.add(mo);

    // nose
    var nose = new THREE.Mesh(new THREE.SphereGeometry(0.062, 28, 20), skin);
    nose.scale.set(0.85, 1.25, 1.0);
    nose.position.set(0, -0.02, 0.395);
    head.add(nose);

    // eyes, brows, ears
    var eyeGeo = new THREE.SphereGeometry(0.036, 20, 16);
    [-1, 1].forEach(function (s) {
      var eye = new THREE.Mesh(eyeGeo, dark);
      eye.position.set(0.125 * s, 0.055, 0.358);
      head.add(eye);

      var brow = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.028, 0.045), hairMat);
      brow.position.set(0.13 * s, 0.135, 0.352);
      brow.rotation.z = -0.12 * s;
      head.add(brow);

      var ear = new THREE.Mesh(new THREE.SphereGeometry(0.075, 20, 16), skinWarm);
      ear.scale.set(0.5, 1, 0.72);
      ear.position.set(0.385 * s, -0.02, 0);
      head.add(ear);
    });

'''
s = s[:start] + head_block + s[end:]

# three-quarter stance so it reads as 3D at small size
s = s.replace("root.rotation.y = Math.sin(t * 0.5) * 0.06 + scrollT * 0.85;",
              "root.rotation.y = -0.32 + Math.sin(t * 0.5) * 0.07 + scrollT * 0.85;")
s = s.replace("head.rotation.y = Math.sin(t * 0.42 + 0.6) * 0.12 + scrollT * 0.5;",
              "head.rotation.y = 0.12 + Math.sin(t * 0.42 + 0.6) * 0.1 + scrollT * 0.45;")
s = s.replace("root.rotation.y = scrollT * 0.4;", "root.rotation.y = -0.32 + scrollT * 0.4;")

io.open(p, 'w', encoding='utf-8').write(s)
print('head rebuilt')
