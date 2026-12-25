// Tabs, contact and the 3D pieces around the portrait. Needs three.min.js (r158) loaded first.
{
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  const MODES = {
    tony: { bg: '#ff5f3f', title: 'Founder and full-stack builder, Bangkok', text: 'Building web apps, automation bots, and real-world digital ops systems.', link: ['See my GitHub', 'https://github.com/ulwinmoeoo'] },
    web: { bg: '#43b2ff', title: 'Web apps', text: 'The screens people touch and the servers behind them, built end to end.', link: ['Open Burma Next', 'https://burmanext.asia'] },
    bots: { bg: '#ffcb1f', title: 'Automation bots', text: 'Telegram bots and scripts that take over the work nobody wants to repeat.', link: ['See the code', 'https://github.com/ulwinmoeoo'] },
    ops: { bg: '#ff86c3', title: 'Operations systems', text: 'Point of sale and back office, made for the pace of a real restaurant.', link: ['Visit 99 Restaurant', 'https://sites.google.com/view/99restaurantbangkok/home'] },
  };
  const names = Object.keys(MODES);
  const tabs = names.map((n) => $(`t-${n}`));
  let show = () => {}; // set by the scene once it is running

  function select(name, focus) {
    const m = MODES[name];
    root.dataset.mode = name;
    document.querySelector('meta[name=theme-color]').content = m.bg;
    $('title').textContent = m.title;
    $('text').textContent = m.text;
    $('link').textContent = m.link[0];
    $('link').href = m.link[1];
    $('panel').setAttribute('aria-labelledby', `t-${name}`);
    tabs.forEach((t, i) => {
      const on = names[i] === name;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
    });
    show(names.indexOf(name));
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(names[i]));
    t.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (step) select(names[(i + step + names.length) % names.length], true);
    });
  });

  $('copy').addEventListener('click', async () => {
    let done = true;
    try { await navigator.clipboard.writeText('tony@burmanext.asia'); } catch { done = false; }
    $('copy').textContent = done ? 'Email copied' : 'Copy failed';
    setTimeout(() => { $('copy').textContent = 'Copy my email'; }, 2000);
  });

  try { scene(); } catch (err) { root.classList.remove('gl'); console.warn('3D is off:', err); }

  function scene() {
    const T = window.THREE;
    const canvas = $('scene'), stage = $('stage');
    const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    const world = new T.Scene();
    const camera = new T.PerspectiveCamera(30, 1, 0.1, 60);

    // Big soft lights for the pieces to reflect
    {
      const room = new T.Scene();
      room.background = new T.Color('#b9a9b4');
      [[8, 7, 4, 0, 8, 2], [5, 2, 8, -8, 2, 3], [4, 2, 8, 8, 1, 3], [2, 6, 2, 0, 1, 9]].forEach(([power, w, h, x, y, z]) => {
        const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(power, power, power), side: T.DoubleSide }));
        m.position.set(x, y, z);
        m.lookAt(0, 0, 0);
        room.add(m);
      });
      const pmrem = new T.PMREMGenerator(renderer);
      world.environment = pmrem.fromScene(room, 0.02).texture;
      pmrem.dispose();
    }
    const sun = new T.DirectionalLight('#ffffff', 1.4);
    sun.position.set(-3, 6, 5);
    world.add(sun);

    // The portrait stands inside the scene, so pieces pass in front and behind
    const TALL = 3.4;
    const tony = new T.Mesh(
      new T.PlaneGeometry((TALL * 579) / 913, TALL),
      new T.MeshBasicMaterial({ transparent: true, alphaTest: 0.02, toneMapped: false })
    );
    tony.visible = false;
    world.add(tony);
    new T.TextureLoader().load('tony.webp', (tex) => {
      tex.colorSpace = T.SRGBColorSpace;
      tex.anisotropy = 4;
      tony.material.map = tex;
      tony.material.needsUpdate = true;
      tony.visible = true;
      root.classList.add('gl');
      born = performance.now();
      wake();
    });

    // One rounded block, drawn 560 times
    const N = 560;
    const block = new T.BoxGeometry(1, 1, 1, 6, 6, 6);
    {
      const p = block.attributes.position, n = block.attributes.normal, v = new T.Vector3(), c = new T.Vector3(), r = 0.2;
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        c.copy(v).clampScalar(-0.5 + r, 0.5 - r);
        v.sub(c).normalize();
        n.setXYZ(i, v.x, v.y, v.z);
        p.setXYZ(i, c.x + v.x * r, c.y + v.y * r, c.z + v.z * r);
      }
    }
    const mesh = new T.InstancedMesh(block, new T.MeshStandardMaterial({ roughness: 0.2, metalness: 0.05, envMapIntensity: 0.75 }), N);
    mesh.frustumCulled = false;
    mesh.setColorAt(0, new T.Color());
    const rig = new T.Group();
    rig.add(mesh);
    world.add(rig);

    /* Four arrangements of the same blocks. R is the orbit radius. */
    const INK = '#26101f', PAPER = '#fffaf0', TOMATO = '#ff4b2b', SUN = '#ffc400', SKY = '#1f8fff', PINK = '#ff5fae', MINT = '#12c48b';
    const Y = new T.Vector3(0, 1, 0);
    const make = () => Array.from({ length: N }, () => ({ p: new T.Vector3(), q: new T.Quaternion(), s: new T.Vector3(), c: new T.Color(), tilt: null, way: 1, bob: 0, col: -1, row: 0 }));

    function rings(R) {
      const set = make();
      const tilts = [0, 0.62, -0.62].map((z) => new T.Quaternion().setFromEuler(new T.Euler(0, 0, z)));
      const radius = [1.02, 0.9, 0.78], count = [200, 190, 170], paint = [[PAPER, PAPER, SUN], [INK, INK, PAPER], [SUN, SKY, SUN]];
      let i = 0;
      for (let k = 0; k < 3; k++) {
        for (let j = 0; j < count[k]; j++, i++) {
          const o = set[i], per = count[k] / 2, a = (Math.floor(j / 2) / per) * Math.PI * 2;
          const r = R * radius[k], arc = (Math.PI * 2 * r) / per;
          o.p.set(Math.sin(a) * r, (j % 2 ? 1 : -1) * 0.062, Math.cos(a) * r);
          o.q.setFromAxisAngle(Y, a);
          const tall = Math.floor(j / 2) % 5 === 0 ? 1.7 : 1;
          o.s.set(arc * 0.86, 0.11, 0.1 * tall);
          o.c.set(paint[k][Math.floor(j / 2) % 5 === 0 ? 2 : j % 2]);
          o.tilt = tilts[k];
          o.way = k === 1 ? -1 : 1;
        }
      }
      return set;
    }

    function screens(R) {
      const set = make();
      const cols = 14, rows = 8, size = Math.min(0.125, R * 0.062);
      const art = [
        (x, y) => (y > 4 ? (x < 8 ? PAPER : SUN) : x % 5 === 4 ? PAPER : TOMATO),
        (x, y) => (x < 3 ? INK : y - 1 < [3, 5, 2, 4, 6, 5, 3, 4, 6, 5, 6][x - 3] ? MINT : PAPER),
        (x, y) => ((x - 6.5) ** 2 + (y - 3) ** 2 < 6 ? PINK : PAPER),
        (x, y) => (y % 2 ? PAPER : x < [11, 0, 8, 0, 12, 0, 6][y] ? SKY : PAPER),
        (x, y) => ((x >> 1) + (y >> 1)) % 2 ? SUN : PAPER,
      ];
      for (let i = 0; i < N; i++) {
        const w = Math.floor(i / 112), k = i % 112, x = k % cols, y = Math.floor(k / cols), o = set[i];
        const a = (w / 5) * Math.PI * 2 + 0.55;
        o.p.set((x - (cols - 1) / 2) * size, (y - (rows - 1) / 2) * size + (w % 2 ? 0.14 : -0.1), R);
        o.p.applyAxisAngle(Y, a);
        o.q.setFromAxisAngle(Y, a);
        o.s.set(size * 0.94, size * 0.94, y === 7 ? 0.1 : 0.06);
        o.c.set(y === 7 ? ([TOMATO, SUN, MINT][x] || INK) : art[w](x, y));
        o.bob = w + 1;
      }
      return set;
    }

    function robots(R) {
      const set = make();
      const plan = ['....a.a....', '....b.b....', '..bbbbbbb..', '..beebeeb..', '..bbbbbbb..', '..bbmmmbb..', 'b.bbbbbbb.b', 'bbbbbbbbbbb', 'b.bbbbbbb.b', '..bb...bb..', '..bb...bb..'];
      const size = Math.min(0.14, R * 0.068);
      const body = [TOMATO, SKY, PAPER, PINK];
      let i = 0;
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI * 2 + 0.75;
        plan.forEach((line, y) => [...line].forEach((ch, x) => {
          if (ch === '.') return;
          for (let z = 0; z < 2; z++) {
            const o = set[i++];
            const pop = z && ch === 'e' ? 0.04 : 0;
            o.p.set((x - 5) * size, (5 - y) * size, R + (z ? size : 0) + pop).applyAxisAngle(Y, a);
            o.q.setFromAxisAngle(Y, a);
            o.s.setScalar(size * 0.97);
            o.c.set(ch === 'a' ? INK : z && ch !== 'b' ? (ch === 'e' ? INK : k === 0 ? PAPER : TOMATO) : body[k]);
            o.bob = k + 1;
          }
        }));
      }
      return set; // blocks left over keep size zero
    }

    function bars(R) {
      const set = make();
      const cols = 35, arc = (Math.PI * 2 * R) / cols, paint = [PAPER, SUN, INK, SKY, PAPER, TOMATO, SUN];
      for (let i = 0; i < N; i++) {
        const c = i % cols, row = Math.floor(i / cols), a = (c / cols) * Math.PI * 2, o = set[i];
        o.p.set(Math.sin(a) * R, -0.95 + row * 0.118, Math.cos(a) * R);
        o.q.setFromAxisAngle(Y, a);
        o.s.set(arc * 0.74, 0.108, Math.min(0.22, arc * 0.74));
        o.c.set(paint[c % paint.length]);
        o.col = c;
        o.row = row;
      }
      return set;
    }

    // Where each block is now, where it left from, and its own way out when scattered
    const now3 = make(), from = make();
    const out = Array.from({ length: N }, () => new T.Vector3(Math.random() - 0.5, Math.random() - 0.35, Math.random() - 0.5).normalize().multiplyScalar(1.6 + Math.random() * 3.2));
    const lag = Array.from({ length: N }, () => Math.random());
    now3.forEach((o, i) => { o.p.copy(out[i]).multiplyScalar(1.7); o.c.set(i % 3 ? PAPER : INK); });

    let sets = [], mode = 0, since = 0, born = 0, spin = 0.4, push = 0, burst = -1, last = 0, loop = 0, tallView = false;
    const spinQ = new T.Quaternion(), q = new T.Quaternion(), p = new T.Vector3(), s = new T.Vector3(), M = new T.Matrix4();
    const clamp = (v) => Math.min(1, Math.max(0, v));

    function leave() {
      now3.forEach((o, i) => { from[i].p.copy(o.p); from[i].q.copy(o.q); from[i].s.copy(o.s); from[i].c.copy(o.c); });
      since = performance.now();
    }
    show = (i) => { mode = i; leave(); push += 1.6; wake(); };

    function resize() {
      const W = stage.clientWidth, H = stage.clientHeight;
      if (!W || !H) return;
      tallView = matchMedia('(max-aspect-ratio: 1/1)').matches;
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
      renderer.setSize(W, H, false);
      const view = TALL / (tallView ? 0.68 : 0.88);
      camera.aspect = W / H;
      const far = view / 2 / Math.tan((camera.fov * Math.PI) / 360);
      camera.position.set(0, -TALL / 2 + view / 2, far);
      camera.updateProjectionMatrix();
      const R = Math.min(2.5, Math.max(1.3, ((view * W) / H) * 0.41));
      sets = [rings(R), screens(R), robots(R), bars(R)];
      leave();
    }

    function frame(t) {
      loop = 0;
      const dt = Math.min(0.05, (t - (last || t)) / 1000);
      last = t;
      const still = calm.matches;
      push *= Math.exp(-dt * 2.2);
      if (!still) spin += dt * (0.28 + push);

      const set = sets[mode], age = (t - Math.max(since, born)) / 1000;
      const b = burst < 0 ? 0 : (t - burst) / 1000;
      // Out fast, hang for a moment, then back home
      const blow = still || burst < 0 || b > 1.7 ? 0 : b < 0.35 ? 1 - (1 - b / 0.35) ** 3 : 1 - ((x) => x * x * (3 - 2 * x))(clamp((b - 0.5) / 1.2));

      for (let i = 0; i < N; i++) {
        const o = set[i], f = from[i], n = now3[i];
        const e = still ? 1 : ((x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2))(clamp((age - lag[i] * 0.45) / 0.95));
        spinQ.setFromAxisAngle(Y, spin * o.way);
        p.copy(o.p).applyQuaternion(spinQ);
        q.multiplyQuaternions(spinQ, o.q);
        if (o.tilt) { p.applyQuaternion(o.tilt); q.premultiply(o.tilt); }
        s.copy(o.s);
        if (o.bob && !still) p.y += Math.sin(t * 0.0016 + o.bob * 1.9) * 0.07;
        if (o.col >= 0) {
          const h = 5.5 + 3.2 * Math.sin(o.col * 0.72 + (still ? 0 : t * 0.0011)) + 3.4 * Math.sin(o.col * 0.359 - (still ? 0 : t * 0.0007));
          const k = clamp(h - o.row + 1);
          s.y *= k;
          if (!k) s.set(0, 0, 0);
        }
        n.p.lerpVectors(f.p, p, e);
        const swell = Math.sin(e * Math.PI) * 0.22;
        n.p.x *= 1 + swell; n.p.z *= 1 + swell;
        n.q.slerpQuaternions(f.q, q, e);
        n.s.lerpVectors(f.s, s, e);
        n.c.lerpColors(f.c, o.c, e);
        p.copy(n.p);
        q.copy(n.q);
        if (blow) {
          p.addScaledVector(out[i], blow * 0.75);
          spinQ.setFromAxisAngle(s.copy(out[i]).normalize(), blow * (3 + lag[i] * 4));
          q.premultiply(spinQ);
        }
        mesh.setMatrixAt(i, M.compose(p, q, n.s));
        mesh.setColorAt(i, n.c);
      }
      mesh.instanceMatrix.needsUpdate = true;
      mesh.instanceColor.needsUpdate = true;
      rig.rotation.x = 0.34; // front of the orbit dips below the face, back rises behind the head
      rig.position.y = tallView ? -0.1 : 0;
      renderer.render(world, camera);
      if (!still) wake();
    }
    function wake() { if (!loop && !document.hidden) loop = requestAnimationFrame(frame); }

    // Drag to spin, tap to scatter
    let grab = null;
    stage.addEventListener('pointerdown', (e) => { grab = { x: e.clientX, y: e.clientY, far: 0 }; stage.setPointerCapture(e.pointerId); });
    stage.addEventListener('pointermove', (e) => {
      if (!grab) return;
      const d = e.clientX - grab.x;
      grab.far += Math.abs(d) + Math.abs(e.clientY - grab.y);
      grab.x = e.clientX; grab.y = e.clientY;
      spin += d * 0.007;
      push = Math.max(-7, Math.min(7, push * 0.6 + d * 0.14));
      wake();
    });
    stage.addEventListener('pointerup', () => {
      if (grab && grab.far < 8 && (burst < 0 || performance.now() - burst > 900)) { burst = performance.now(); wake(); }
      grab = null;
    });
    stage.addEventListener('pointercancel', () => { grab = null; });

    canvas.addEventListener('webglcontextlost', () => root.classList.remove('gl'));
    document.addEventListener('visibilitychange', () => { last = 0; wake(); });
    resize();
    new ResizeObserver(() => { resize(); wake(); }).observe(stage);
    wake();
  }
}
