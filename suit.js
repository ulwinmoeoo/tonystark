// The guardian suit: an original powered suit in gunmetal, platinum and emerald.
// Its helm and swept blades come from the guardian lions at Burmese temple gates.
function buildSuit(T) {
  const group = new T.Group();
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const metal = (color, roughness, extra) => new T.MeshPhysicalMaterial({ color, roughness, metalness: 1, clearcoat: 0.6, clearcoatRoughness: 0.12, side: T.DoubleSide, ...extra });
  const steel = metal('#3d464d', 0.26);
  const plat = metal('#b9c0c2', 0.24);
  const emerald = metal('#0b9a70', 0.24);
  const under = metal('#1b2126', 0.5, { clearcoat: 0 });
  const light = new T.MeshBasicMaterial();
  const plates = [];
  const { sin, cos, abs, exp, PI } = Math;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = (t) => t * t * (3 - 2 * t);
  // Smooth value through [position, value] keys
  const keys = (list) => (x) => {
    if (x <= list[0][0]) return list[0][1];
    for (let i = 1; i < list.length; i++) {
      const [x1, v1] = list[i], [x0, v0] = list[i - 1];
      if (x <= x1) return v0 + (v1 - v0) * smooth((x - x0) / (x1 - x0));
    }
    return list[list.length - 1][1];
  };
  const num = (v) => (typeof v === 'function' ? v : Array.isArray(v) ? keys(v) : () => v);

  const track = (m) => {
    plates.push({ m, home: m.position.clone(), lag: (plates.length * 0.618) % 1, way: null });
    return m;
  };

  /* A plate is a patch of a curved surface f(a, b), raised off it with rounded edges.
     left and right give the outline for each step from b0 to b1. */
  function plate(f, b0, b1, left, right, thick, bevel = 0.022, nu = 16, nv = 22) {
    left = num(left); right = num(right);
    const pos = new Float32Array((nu + 1) * (nv + 1) * 3), idx = [];
    const at = (a, b) => f(a, b);
    const grid = (i, n, soft) => (i === 0 ? 0 : i === n ? 1 : i === 1 ? soft * 0.35 : i === n - 1 ? 1 - soft * 0.35 : soft + ((i - 2) / (n - 4)) * (1 - 2 * soft));
    const len = at((left(0.5) + right(0.5)) / 2, b0).distanceTo(at((left(0.5) + right(0.5)) / 2, b1));
    const mid = f.mid;
    for (let j = 0, k = 0; j <= nv; j++) {
      const softV = Math.min(0.25, bevel / Math.max(len, 0.01)), t = grid(j, nv, softV), b = b0 + (b1 - b0) * t;
      const L = left(t), R = right(t), wide = at(L, b).distanceTo(at(R, b));
      for (let i = 0; i <= nu; i++, k += 3) {
        const softU = Math.min(0.3, bevel / Math.max(wide, 0.01)), s = grid(i, nu, softU), a = L + (R - L) * s, d = 0.004;
        const p = at(a, b);
        const n = at(a + d, b).sub(at(a - d, b)).cross(at(a, b + d).sub(at(a, b - d))).normalize();
        const c = typeof mid === 'function' ? mid(b) : mid;
        if (n.dot(p.clone().sub(c)) < 0) n.negate();
        const e = clamp(Math.min(Math.min(s, 1 - s) * wide, Math.min(t, 1 - t) * len) / bevel);
        p.addScaledVector(n, thick * Math.sqrt(1 - (1 - e) ** 2));
        pos[k] = p.x; pos[k + 1] = p.y; pos[k + 2] = p.z;
        if (i < nu && j < nv) { const q = j * (nu + 1) + i; idx.push(q, q + 1, q + nu + 1, q + 1, q + nu + 2, q + nu + 1); }
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }
  const skin = (f, b0, b1, drop, nu = 48, nv = 40) => plate(f, b0, b1, -PI, PI, -drop, 0.001, nu, nv);
  // A thin line of light drawn along a surface
  const seam = (f, pts, r = 0.009, lift = 0.012) => {
    const line = pts.map(([a, b]) => {
      const p = f(a, b), c = typeof f.mid === 'function' ? f.mid(b) : f.mid;
      return p.add(p.clone().sub(c).normalize().multiplyScalar(lift));
    });
    return new T.TubeGeometry(new T.CatmullRomCurve3(line), 40, r, 6);
  };
  const add = (to, geo, mat) => { const m = new T.Mesh(geo, mat); to.add(m); return track(m); };
  const mirror = (to) => { const g = new T.Group(); g.scale.x = -1; to.add(g); return g; };
  const pair = (to) => { const other = mirror(to); return (geo, mat) => [add(to, geo, mat), add(other, geo, mat)]; };

  /* ---------- Helm ---------- */
  const head = new T.Group();
  group.add(head);
  const both = pair(head);
  const hw = keys([[-0.05, 0.16], [0.1, 0.27], [0.35, 0.37], [0.62, 0.41], [0.85, 0.34], [1, 0.12]]);
  const hf = keys([[-0.05, 0.26], [0.12, 0.38], [0.4, 0.4], [0.62, 0.44], [0.85, 0.32], [1, 0.08]]);
  const helm = (a, b) => {
    const muzzle = 0.17 * exp(-((a / 0.42) ** 2)) * exp(-(((b - 0.24) / 0.17) ** 2));
    const brow = 0.055 * exp(-(((b - 0.63 - abs(a) * 0.05) / 0.05) ** 2)) * exp(-((a / 1.1) ** 4));
    const socket = -0.05 * exp(-(((b - 0.52 - abs(a) * 0.09) / 0.05) ** 2)) * exp(-(((abs(a) - 0.6) / 0.42) ** 2));
    const r = 1 + brow / 0.4 + socket / 0.4;
    const z = cos(a) > 0 ? hf(b) * 1.0 : 0.42;
    return V(sin(a) * hw(b) * r, (b - 0.5) * 1.08, cos(a) * z * r + muzzle);
  };
  helm.mid = V(0, 0, 0);
  add(head, skin(helm, -0.04, 0.99, 0.012), under);
  // bridge and muzzle, one long platinum blade down the middle of the face
  add(head, plate(helm, 0.13, 0.66, [[0, -0.3], [0.25, -0.34], [0.55, -0.15], [0.8, -0.13], [1, -0.02]], [[0, 0.3], [0.25, 0.34], [0.55, 0.15], [0.8, 0.13], [1, 0.02]], 0.028), plat);
  add(head, plate(helm, 0.7, 1.0, [[0, -0.03], [0.3, -0.16], [1, -0.5]], [[0, 0.03], [0.3, 0.16], [1, 0.5]], 0.045), emerald);
  // brows sweep up and back
  both(plate(helm, 0.605, 0.74, [[0, 0.16], [0.6, 0.07], [1, 0.22]], [[0, 0.75], [0.5, 1.45], [1, 1.75]], 0.05), plat);
  both(plate(helm, 0.75, 0.97, [[0, 0.24], [1, 0.62]], [[0, 1.6], [0.6, 1.5], [1, 1.2]], 0.034), steel);
  // cheeks
  both(plate(helm, 0.2, 0.47, [[0, 0.62], [0.5, 0.42], [1, 0.36]], [[0, 0.95], [0.6, 1.25], [1, 1.5]], 0.036), steel);
  both(plate(helm, 0.06, 0.4, [[0, 0.8], [0.6, 1.1], [1, 1.36]], [[0, 1.3], [1, 2.0]], 0.05), emerald);
  // chin, split in the middle
  both(plate(helm, -0.03, 0.115, [[0, 0.03], [1, 0.03]], [[0, 0.8], [1, 0.66]], 0.05), steel);
  both(plate(helm, 0.14, 0.2, [[0, 0.36], [1, 0.4]], [[0, 0.68], [1, 0.58]], 0.02), plat);
  // eyes run back to the temples and down beside the muzzle
  both(plate((() => { const f = (a, b) => helm(a, b + (a - 0.2) * 0.07); f.mid = helm.mid; return f; })(), 0.5, 0.555, [[0, 0.3], [0.6, 0.2], [1, 0.24]], [[0, 0.72], [0.5, 1.1], [1, 1.28]], 0.012, 0.008), light);
  both(seam(helm, [[0.24, 0.49], [0.33, 0.42], [0.4, 0.33], [0.46, 0.24], [0.56, 0.17]], 0.008, 0.006), light);
  // side discs
  both(plate(helm, 0.42, 0.66, [[0, 1.6], [0.5, 1.45], [1, 1.75]], [[0, 2.0], [0.5, 2.2], [1, 2.0]], 0.06), steel);

  /* Mane: long blades swept back, with a fold down the middle */
  const blades = [];
  const blade = (len, wide, curl) => {
    const f = (a, b) => V(a * wide, b * len, -curl * b * b * len - abs(a) * 0.32 * wide);
    f.mid = V(0, len * 0.4, -5);
    return plate(f, 0, 1, [[0, -0.55], [0.35, -1], [0.75, -0.55], [1, -0.01]], [[0, 0.55], [0.35, 1], [0.75, 0.55], [1, 0.01]], 0.018, 0.012, 14, 20);
  };
  [[9, 0.86, 0.105, 0.55, steel, -0.2, 3.7], [10, 0.62, 0.085, 0.4, plat, -0.08, 3.9], [7, 0.42, 0.07, 0.3, emerald, 0.0, 3.0]].forEach(([n, len, wide, curl, mat, z, fan], layer) => {
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1) - 0.5, a = u * fan, pivot = new T.Group(), size = 1 - abs(u) * 0.35;
      pivot.position.set(sin(a) * 0.36, cos(a) * 0.42 + 0.06, z);
      pivot.rotation.set(0, 0, -a);
      pivot.scale.setScalar(size);
      head.add(pivot);
      add(pivot, blade(len, wide, curl), mat);
      if (layer === 0) add(pivot, new T.CylinderGeometry(0.006, 0.006, len * 0.5, 6).translate(0, len * 0.42, 0.012).rotateX(-curl * 0.42), light);
      blades.push({ pivot, a, u, layer });
    }
  });

  /* ---------- Body ---------- */
  const side = pair(group);
  const tw = keys([[-1.7, 0.6], [-1, 0.62], [-0.2, 0.86], [0.45, 1.04], [0.9, 0.86], [1.2, 0.34]]);
  const td = keys([[-1.7, 0.4], [-1, 0.42], [0, 0.55], [0.5, 0.62], [0.9, 0.46], [1.2, 0.3]]);
  const torso = (a, b) => {
    const chest = 0.07 * exp(-(((b - 0.5) / 0.32) ** 2)) * exp(-(((abs(a) - 0.6) / 0.45) ** 2));
    return V(sin(a) * tw(b), b, cos(a) * td(b) + chest);
  };
  torso.mid = (b) => V(0, b, 0);
  add(group, skin(torso, -1.7, 1.2, 0.02), under);
  side(plate(torso, 0.22, 0.86, [[0, 0.2], [0.5, 0.1], [1, 0.2]], [[0, 0.9], [0.4, 1.35], [1, 1.2]], 0.075, 0.035), steel);
  side(plate(torso, 0.88, 1.12, [[0, 0.16], [1, 0.3]], [[0, 1.1], [1, 1.3]], 0.06, 0.03), plat);
  side(plate(torso, -0.3, 0.2, [[0, 0.3], [1, 0.22]], [[0, 1.2], [0.6, 1.5], [1, 1.0]], 0.05, 0.03), emerald);
  [-0.42, -0.68, -0.94, -1.2, -1.46].forEach((y, i) => side(plate(torso, y - 0.1, y + 0.1, [[0, 0.5], [1, 0.42]], [[0, 1.75], [1, 1.95]], 0.045, 0.025), i % 2 ? steel : plat));
  side(seam(torso, [[0.13, 0.86], [0.05, 0.6], [0.15, 0.22], [0.28, -0.1], [0.2, -0.36]], 0.012, 0.03), light);
  side(seam(torso, [[0.2, 0.2], [0.55, 0.19], [0.95, 0.21], [1.4, 0.5]], 0.009, 0.03), light);
  // neck rings and high collar
  for (let i = 0; i < 6; i++) add(group, new T.TorusGeometry(0.25 + (i % 2) * 0.02, 0.045, 12, 40).rotateX(PI / 2 - 0.1).translate(0, 1.16 + i * 0.09, -0.04), i % 2 ? steel : under);
  const collar = (a, b) => V(sin(a) * (0.44 + b * 0.16), 1.02 + b * 0.42 + abs(a) * 0.05, cos(a) * (0.4 + b * 0.1) - 0.06);
  collar.mid = (b) => V(0, 1.02 + b * 0.42, -0.06);
  side(plate(collar, 0, 1, [[0, 0.32], [1, 0.95]], [[0, 2.3], [1, 1.9]], 0.04, 0.025), steel);
  side(seam(collar, [[0.36, 0.05], [0.6, 0.45], [0.92, 0.95]], 0.008, 0.045), light);

  /* ---------- Shoulders ---------- */
  const cap = (scale, cx, cy) => {
    const c = V(cx, cy, -0.02), tilt = new T.Quaternion().setFromAxisAngle(V(0, 0, 1), -0.45);
    const f = (a, b) => V(sin(a) * sin(b) * 0.5, cos(b) * 0.44, cos(a) * sin(b) * 0.5).multiplyScalar(scale).applyQuaternion(tilt).add(c);
    f.mid = c;
    return f;
  };
  const s1 = cap(1.1, 1.24, 0.8), s2 = cap(1.0, 1.29, 0.72), s3 = cap(0.9, 1.34, 0.62);
  side(plate(s3, 0.02, 2.4, -PI, PI, -0.02, 0.001, 30, 20), under);
  side(plate(s1, 0.05, 1.12, [[0, -1.6], [0.6, -0.9], [1, -0.05]], [[0, 3.4], [0.6, 3.0], [1, 2.2]], 0.045, 0.03), steel);
  side(plate(s2, 0.95, 1.5, [[0, -0.9], [1, 0.0]], [[0, 3.2], [1, 2.4]], 0.045, 0.03), plat);
  side(plate(s3, 1.35, 1.95, [[0, -0.7], [1, 0.1]], [[0, 3.1], [1, 2.4]], 0.045, 0.03), emerald);
  side(seam(s1, [[-0.75, 0.6], [-0.3, 0.86], [0.3, 1.0], [1.0, 1.02], [1.8, 0.95]], 0.011, 0.056), light);
  // blades standing on the shoulder
  [[1.24, 1.1, 0.74, -0.78], [1.48, 0.98, 0.6, -1.12]].forEach(([x, y, len, turn], i) => {
    side(blade(len, 0.1, 0.35).rotateZ(turn).translate(x, y, -0.16), i ? plat : steel);
  });

  /* ---------- Arms ---------- */
  const limb = (p0, p1, p2, radius) => {
    const path = new T.QuadraticBezierCurve3(p0, p1, p2);
    const f = (a, b) => {
      const t = clamp(b), c = path.getPoint(t), dir = path.getTangent(t), out = V(1, 0, 0).addScaledVector(dir, -dir.x).normalize(), front = out.clone().cross(dir).normalize();
      if (front.z < 0) front.negate();
      const r = radius(b);
      return c.addScaledVector(out, sin(a) * r).addScaledVector(front, cos(a) * r).addScaledVector(dir, (b - t) * 0.8);
    };
    f.mid = (b) => path.getPoint(clamp(b));
    return f;
  };
  const upper = limb(V(1.34, 0.5, 0), V(1.52, 0.2, -0.05), V(1.58, -0.12, -0.08), keys([[0, 0.24], [0.5, 0.23], [1, 0.18]]));
  side(plate(upper, 0, 1, -PI, PI, -0.02, 0.001, 24, 12), under);
  side(plate(upper, 0.15, 0.85, [[0, -0.5], [1, -0.2]], [[0, 2.4], [1, 2.0]], 0.04), steel);
  side(plate(upper, 0.2, 0.8, [[0, -1.9], [1, -1.6]], [[0, -0.65], [1, -0.4]], 0.035), emerald);
  side(new T.SphereGeometry(0.205, 28, 20).translate(1.59, -0.18, -0.08), steel);
  const fore = limb(V(1.6, -0.24, -0.06), V(1.66, -0.72, 0.02), V(1.56, -1.2, 0.2), keys([[0, 0.19], [0.28, 0.275], [0.7, 0.23], [1, 0.16]]));
  side(plate(fore, 0, 1, -PI, PI, -0.02, 0.001, 24, 16), under);
  side(plate(fore, 0.06, 0.92, [[0, -0.25], [0.5, -0.55], [1, -0.35]], [[0, 0.9], [0.5, 0.75], [1, 0.5]], 0.045), plat);
  side(plate(fore, 0.02, 0.9, [[0, 1.05], [0.5, 0.92], [1, 0.7]], [[0, 2.7], [1, 2.4]], 0.05), steel);
  side(plate(fore, 0.1, 0.86, [[0, -2.2], [1, -2.0]], [[0, -0.42], [0.5, -0.72], [1, -0.52]], 0.045), steel);
  side(seam(fore, [[0.98, 0.08], [0.84, 0.4], [0.72, 0.65], [0.6, 0.9]], 0.011, 0.03), light);
  side(blade(0.52, 0.075, -0.1).rotateX(PI - 0.35).rotateZ(-0.28).translate(1.84, -0.5, 0.06), emerald);
  // hands, loosely closed
  const fist = (a, b) => V(1.53 + sin(a) * 0.15 * sin(b), -1.36 + cos(b) * 0.19, 0.28 + cos(a) * 0.13 * sin(b));
  fist.mid = V(1.53, -1.36, 0.28);
  side(plate(fist, 0.02, 3.1, -PI, PI, -0.004, 0.001, 24, 18), under);
  side(plate(fist, 0.35, 1.7, -0.9, 1.9, 0.03), steel);
  for (let i = 0; i < 4; i++) {
    side(new T.CapsuleGeometry(0.036, 0.1, 6, 12).rotateX(0.5).translate(1.42 + i * 0.077, -1.5, 0.37), i % 2 ? steel : plat);
    side(new T.CapsuleGeometry(0.031, 0.08, 6, 12).rotateX(-0.75).translate(1.43 + i * 0.073, -1.6, 0.34), under);
  }

  const key = new T.PointLight('#ffffff', 0, 7, 1.7);
  key.position.set(0, 1.0, 1.1);
  group.add(key);
  group.position.set(0, 0, -1.05);
  const HEAD = 2.06;
  head.position.set(0, HEAD, 0.04);
  head.scale.setScalar(1.12);
  plates.forEach((p) => {
    p.m.geometry.computeBoundingSphere();
    p.way = p.m.geometry.boundingSphere.center.clone().add(V(0, 0.12, 0.1)).normalize();
  });

  let lx = 0, ly = 0, spread = 0;
  return {
    group,
    // t: clock in ms, age: seconds since start, look: pointer, open: 0 to 1 when tapped
    update({ t, age, look, glow, open, dt, voice }) {
      const k = t === 0 ? 1 : 1 - exp(-dt * 5);
      lx += (look.x - lx) * k;
      ly += (look.y - ly) * k;
      spread += ((voice ? 0.5 : 0) + open * 2 - spread) * k;
      for (const p of plates) {
        const x = clamp((age - 0.1 - p.lag * 1.1) / 0.8), away = (1 - x) ** 3;
        p.m.position.copy(p.home).addScaledVector(p.way, away * 3 + open * (0.22 + p.lag * 0.3));
        p.m.position.z -= open * 0.25;
        p.m.visible = x > 0;
      }
      head.rotation.set(ly * 0.4 + 0.05, lx * 0.95, sin(t * 0.0006) * 0.02);
      head.position.y = HEAD + sin(t * 0.0012) * 0.016;
      blades.forEach(({ pivot, a, u, layer }) => {
        pivot.rotation.x = 0.12 + spread * 0.16 + sin(t * 0.0022 + abs(u) * 7 + layer) * 0.025;
        pivot.rotation.z = -a * (1 + spread * 0.02);
      });
      const on = clamp((age - 1.7) / 0.25), stutter = age < 2.3 && age > 1.7 ? 0.4 + 0.6 * (sin(age * 90) > 0) : 1;
      const blink = t && t % 6100 < 110 ? 0.35 : 1;
      light.color.copy(glow).lerp(new T.Color(1, 1, 1), 0.25).multiplyScalar(0.03 + on * stutter * blink * (3.6 + spread * 1.4));
      key.color.copy(glow);
      key.intensity = on * stutter * (2.2 + spread * 2);
    },
  };
}
