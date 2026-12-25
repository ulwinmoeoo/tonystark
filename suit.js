// The lion suit: an original powered suit in ivory and jade, shaped after the
// guardian lions at Burmese temple gates, with flame-shaped plates for a mane.
function buildSuit(T) {
  const group = new T.Group();
  const ivory = new T.MeshStandardMaterial({ color: '#e8d6b4', roughness: 0.3, metalness: 0.12 });
  const jade = new T.MeshStandardMaterial({ color: '#0c9c7a', roughness: 0.22, metalness: 0.35 });
  const joint = new T.MeshStandardMaterial({ color: '#2a2060', roughness: 0.4, metalness: 0.7 });
  const coral = new T.MeshStandardMaterial({ color: '#ff6a4d', roughness: 0.3, metalness: 0.1 });
  const light = new T.MeshBasicMaterial({ toneMapped: false });
  const solids = [ivory, jade, joint, coral];
  const base = solids.map((m) => m.color.clone());
  const plates = [];

  // An outline becomes a thick plate with soft edges. Curved outlines use [x, y, cx, cy].
  const cut = (pts, depth, soft = 0.03) => {
    const s = new T.Shape();
    pts.forEach((p, i) => {
      if (!i) s.moveTo(p[0], p[1]);
      else if (p.length > 2) s.quadraticCurveTo(p[2], p[3], p[0], p[1]);
      else s.lineTo(p[0], p[1]);
    });
    const g = new T.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: soft, bevelThickness: soft, bevelSegments: 3, curveSegments: 10 });
    g.translate(0, 0, -depth / 2);
    return g;
  };
  const put = (to, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    to.add(m);
    plates.push({ m, home: m.position.clone(), lag: (plates.length * 0.37) % 1 });
    return m;
  };
  // Left and right copies
  const both = (to, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
    const g = new T.Group();
    g.scale.x = -1;
    to.add(g);
    return [put(to, geo, mat, x, y, z, rx, ry, rz), put(g, geo, mat, x, y, z, rx, ry, rz)];
  };
  const flame = (w, h, d) => cut([[-w * 0.3, 0], [-w * 0.1, h * 0.62, -w * 0.75, h * 0.34], [w * 0.22, h, -w * 0.02, h * 0.86], [w * 0.34, h * 0.5, w * 0.34, h * 0.78], [w * 0.3, 0, w * 0.62, h * 0.2]], d, 0.025);

  /* Head */
  const head = new T.Group();
  head.position.set(0, 2.32, 0.1);
  group.add(head);
  put(head, new T.SphereGeometry(0.56, 32, 24), joint, 0, 0.05, -0.2);
  // brow and forehead
  put(head, cut([[-0.42, 0.02], [-0.52, 0.34, -0.55, 0.16], [-0.2, 0.56, -0.42, 0.52], [0, 0.7, -0.08, 0.6], [0.2, 0.56, 0.08, 0.6], [0.52, 0.34, 0.42, 0.52], [0.42, 0.02, 0.55, 0.16], [0.12, 0.16], [0, 0.06], [-0.12, 0.16]], 0.2), ivory, 0, 0.1, 0.34, -0.18);
  put(head, flame(0.24, 0.5, 0.1), coral, -0.01, 0.3, 0.5, -0.24);
  // heavy brows over the eyes
  both(head, cut([[0.05, 0], [0.24, 0.17, 0.1, 0.16], [0.56, 0.24, 0.42, 0.16], [0.44, 0.07, 0.56, 0.1], [0.05, 0, 0.24, 0.06]], 0.12), jade, 0.02, 0.12, 0.52, 0, 0.18);
  // eyes
  const eyes = both(head, cut([[0, 0], [0.26, 0.08, 0.12, 0.11], [0.2, -0.05, 0.27, -0.01], [0, 0, 0.08, -0.07]], 0.04, 0.012), light, 0.13, 0.08, 0.53, 0, 0.2);
  // broad muzzle, nose and cheeks
  put(head, new T.SphereGeometry(0.3, 28, 20).scale(1.12, 0.62, 0.85), ivory, 0, -0.2, 0.48);
  put(head, cut([[-0.15, 0.07], [0.15, 0.07, 0, 0.13], [0, -0.09, 0.14, -0.06], [-0.15, 0.07, -0.14, -0.06]], 0.1), coral, 0, -0.07, 0.7, -0.3);
  put(head, cut([[-0.07, 0], [0.07, 0], [0.11, 0.3], [-0.11, 0.3]], 0.12), ivory, 0, -0.06, 0.52, -0.2);
  both(head, cut([[0, 0.1], [0.24, 0.2, 0.14, 0.2], [0.3, -0.16, 0.34, 0.04], [0.06, -0.36, 0.22, -0.34], [0, 0.1, 0.12, -0.1]], 0.16), ivory, 0.24, -0.1, 0.36, 0, 0.5);
  // open jaw with a light behind the teeth
  put(head, cut([[-0.24, 0.03], [0.24, 0.03, 0, -0.06], [0.2, -0.1], [-0.2, -0.1, 0, -0.18]], 0.05), light, 0, -0.37, 0.52);
  for (let i = -2; i <= 2; i++) put(head, new T.ConeGeometry(Math.abs(i) === 2 ? 0.05 : 0.034, Math.abs(i) === 2 ? 0.2 : 0.11, 10), ivory, i * 0.093, Math.abs(i) === 2 ? -0.42 : -0.385, 0.62, Math.PI);
  put(head, cut([[-0.3, 0.06], [-0.18, -0.02], [0.18, -0.02], [0.3, 0.06], [0.22, -0.2, 0.32, -0.12], [-0.22, -0.2, 0, -0.32], [-0.3, 0.06, -0.32, -0.12]], 0.3), jade, 0, -0.5, 0.42, 0.1);
  // round ears
  both(head, new T.TorusGeometry(0.13, 0.05, 12, 28), ivory, 0.56, 0.42, 0.16, 0, 0.35);
  both(head, new T.SphereGeometry(0.11, 18, 12).scale(1, 1, 0.5), coral, 0.56, 0.42, 0.15, 0, 0.35);

  /* Mane: two fans of flame plates that spread when Nay speaks */
  const fins = [];
  [[13, 0.62, 0.36, ivory, -0.24], [12, 0.5, 0.3, jade, -0.08]].forEach(([n, h, w, mat, z], layer) => {
    const g = flame(w, h, 0.07);
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1) - 0.5, a = u * 4.5, side = u < 0 ? -1 : 1;
      const pivot = new T.Group();
      pivot.position.set(Math.sin(a) * 0.52, Math.cos(a) * 0.52 + 0.04, z);
      pivot.rotation.z = -a;
      pivot.scale.x = side;
      head.add(pivot);
      put(pivot, g, mat, 0, 0, 0, layer ? 0.24 : 0.1);
      fins.push({ pivot, a, u, layer });
    }
  });

  /* Neck, collar and chest */
  for (let i = 0; i < 6; i++) put(group, new T.TorusGeometry(0.36 + i * 0.05, 0.075, 12, 40), i % 2 ? jade : joint, 0, 1.66 - i * 0.13, -0.05, Math.PI / 2 - 0.15);
  put(group, cut([[-0.95, 0.42], [0.95, 0.42, 0, 0.1], [1.05, -0.35], [0.6, -1.5], [-0.6, -1.5], [-1.05, -0.35]], 0.5, 0.08), joint, 0, 0.55, -0.35);
  both(group, cut([[0.08, 0.2], [0.95, 0.5, 0.5, 0.24], [1.12, -0.1, 1.12, 0.3], [0.75, -0.62, 1.05, -0.45], [0.1, -0.75, 0.4, -0.74]], 0.22, 0.05), ivory, 0.04, 0.55, 0.0, 0, 0.12);
  both(group, flame(0.3, 0.62, 0.08), jade, 0.55, 0.38, 0.19, 0, 0.12, -0.9);

  /* Shoulders: three overlapping shells with a flame crest */
  both(group, new T.SphereGeometry(0.42, 28, 20), joint, 1.32, 0.72, -0.1);
  [[0.6, 0.0, ivory], [0.53, -0.2, jade], [0.47, -0.38, ivory]].forEach(([r, y, mat]) => {
    both(group, new T.SphereGeometry(r, 36, 14, 0, Math.PI * 2, 0, 1.25).scale(1, 0.86, 1), mat, 1.36, 0.76 + y, -0.08, 0.1, 0, -0.42);
  });
  [0, 1, 2].forEach((i) => both(group, flame(0.26, 0.56 - i * 0.09, 0.07), i % 2 ? ivory : jade, 1.24 + i * 0.22, 1.16 - i * 0.12, -0.1, 0, 0, -0.35 - i * 0.42));
  both(group, new T.TorusGeometry(0.13, 0.03, 10, 30), light, 1.45, 0.88, 0.46, -0.35, 0.3);

  /* Arms and paws */
  both(group, new T.CylinderGeometry(0.21, 0.18, 0.62, 20), joint, 1.55, 0.12, -0.08, 0, 0, 0.12);
  both(group, new T.SphereGeometry(0.24, 22, 16), jade, 1.6, -0.24, -0.04);
  both(group, new T.CylinderGeometry(0.31, 0.22, 0.86, 8, 1).rotateY(Math.PI / 8), ivory, 1.6, -0.72, 0.04, -0.12, 0, -0.04);
  both(group, flame(0.3, 0.72, 0.08), jade, 1.6, -1.02, 0.34, -0.12, 0, -0.04);
  both(group, new T.TorusGeometry(0.25, 0.035, 10, 32), light, 1.58, -1.14, 0.08, Math.PI / 2 - 0.12);
  both(group, new T.SphereGeometry(0.29, 24, 18).scale(1, 0.85, 1.1), ivory, 1.57, -1.36, 0.14);
  [-1, 0, 1].forEach((i) => both(group, new T.ConeGeometry(0.055, 0.24, 12), coral, 1.57 + i * 0.15, -1.56, 0.32, Math.PI - 0.35));

  const lamp = new T.PointLight('#ffffff', 2, 6, 1.6);
  lamp.position.set(0, 1.1, 1.0);
  group.add(lamp);
  group.position.set(0, 0, -1.15);

  let lx = 0, ly = 0, fade = 0, spread = 0;
  const clamp = (v) => Math.min(1, Math.max(0, v));
  return {
    group,
    // t: clock in ms, age: seconds since start, look: pointer, open: 0 to 1 when tapped, back: 1 steps back
    update({ t, age, look, glow, open, back, dt, voice }) {
      const k = 1 - Math.exp(-dt * 5);
      const jump = t === 0 ? 1 : k;
      lx += (look.x - lx) * jump;
      ly += (look.y - ly) * jump;
      fade += (back - fade) * jump;
      spread += ((voice ? 1 : 0) + open * 2.4 - spread) * jump;
      for (const p of plates) {
        const x = clamp((age - 0.15 - p.lag * 0.9) / 0.9), e = 1 - (1 - x) ** 3;
        const far = (1 - e) * 3.2 + open * 0.55;
        p.m.position.copy(p.home).multiplyScalar(1 + far);
        p.m.position.z += (1 - e) * 3.2 * (p.lag - 0.3) * 1.3 - open * 0.3; // a tap never pushes plates past the portrait
        p.m.visible = x > 0;
      }
      head.rotation.set(ly * 0.45, lx * 0.95, Math.sin(t * 0.0007) * 0.03);
      head.position.y = 2.32 + Math.sin(t * 0.0013) * 0.025;
      fins.forEach(({ pivot, a, u, layer }) => {
        const ripple = Math.sin(t * 0.004 + Math.abs(u) * 9 + layer) * 0.05 * (0.4 + spread);
        pivot.rotation.z = -a * (1 + spread * 0.03) + ripple * Math.sign(u || 1);
        pivot.scale.y = 1 + spread * 0.1 + ripple * 0.7;
      });
      const blink = t && t % 5200 < 130 ? 0.08 : 1;
      eyes.forEach((m) => { m.scale.y = blink; });
      const on = clamp((age - 1.5) / 0.4);
      light.color.copy(glow).multiplyScalar(0.12 + on * (1.15 + spread * 0.25));
      lamp.color.copy(glow);
      lamp.intensity = on * (1.6 + spread * 1.6);
      solids.forEach((m, i) => { m.color.copy(base[i]).multiplyScalar(1 - fade * 0.45); });
    },
  };
}
