// Page behaviour and the 3D reactor. Needs three.min.js (r158) loaded first.
{
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);

  // Shared state: the page sets targets, the reactor follows them
  const state = { breach: false, busy: false, jolt: 0 };

  /* ---------- Breach and restore ---------- */
  const copy = {
    restored: { bio: 'Building web apps, automation bots, and real-world digital ops systems.', button: 'Simulate a breach', status: 'Power restored' },
    breach: { bio: 'Something got in, and the reactor is on reserve. Restore the power to clear it.', button: 'Restore power', status: 'Breach running' },
  };

  function scramble(el, text, ms) {
    if (calm.matches) { el.textContent = text; return; }
    const glyphs = 'TONYtony0179#/<>';
    const start = performance.now();
    (function step(now) {
      const shown = Math.floor(clamp((now - start) / ms) * text.length);
      el.textContent = [...text].map((c, i) => (i < shown ? c : glyphs[Math.floor(Math.random() * glyphs.length)])).join('');
      if (shown < text.length) requestAnimationFrame(step);
    })(start);
  }

  function jolt() {
    state.jolt = 1;
    if (calm.matches) return;
    root.classList.remove('jolt');
    void root.offsetWidth;
    root.classList.add('jolt');
    setTimeout(() => root.classList.remove('jolt'), 480);
    scramble($('name'), 'Tony', 460);
  }

  $('power').addEventListener('click', () => {
    if (state.busy) return;
    state.busy = true;
    const next = state.breach ? 'restored' : 'breach';
    $('power').disabled = true;
    $('power').textContent = next === 'breach' ? 'Breaking in' : 'Restoring';
    if (next === 'breach') jolt();
    setTimeout(() => {
      state.breach = next === 'breach';
      state.busy = false;
      root.dataset.mode = next;
      $('bio').textContent = copy[next].bio;
      $('status').textContent = copy[next].status;
      $('power').textContent = copy[next].button;
      $('power').disabled = false;
      $('glitch').hidden = !state.breach;
      scramble($('name'), 'Tony', 500);
      if (calm.matches) requestAnimationFrame(() => window.dispatchEvent(new Event('scroll')));
    }, next === 'breach' ? 600 : 1100);
  });
  $('glitch').addEventListener('click', jolt);

  /* ---------- Contact and clock ---------- */
  $('copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText('tony@burmanext.asia');
      $('copy').textContent = 'Email copied';
    } catch {
      $('copy').textContent = 'Select the address to copy it';
    }
    setTimeout(() => { $('copy').textContent = 'Copy email'; }, 2200);
  });
  const time = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Bangkok', hour: '2-digit', minute: '2-digit' });
  const tick = () => { $('clock').textContent = `${time.format(new Date())} in Bangkok`; };
  tick();
  setInterval(tick, 10000);

  /* ---------- Reactor ---------- */
  try { reactor(); } catch (err) { root.classList.add('no-gl'); console.warn('Reactor is off:', err); }

  function reactor() {
    const T = window.THREE;
    const canvas = $('reactor');
    const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(28, 1, 0.1, 60);
    camera.position.z = 14;

    // A small studio of bright panels gives the metal something to reflect
    {
      const studio = new T.Scene();
      const panel = (color, power, w, h, x, y, z) => {
        const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(power), side: T.DoubleSide }));
        m.position.set(x, y, z);
        m.lookAt(0, 0, 0);
        studio.add(m);
      };
      studio.background = new T.Color('#1a0507');
      panel('#fff2dd', 9, 7, 2, 0, 7, 3);
      panel('#ffffff', 6, 1.2, 7, -7, 1, 4);
      panel('#ffb060', 4, 2, 6, 7, 0, 2);
      panel('#ff3a30', 2.5, 8, 3, 0, -7, 1);
      panel('#ffffff', 3, 3, 1, 2, 3, 8);
      const pmrem = new T.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(studio, 0.03).texture;
      pmrem.dispose();
    }

    const rig = new T.Group();
    scene.add(rig);
    // 0 face (web apps), 1 coils (bots), 2 housing (operations)
    const parts = [0, 1, 2].map(() => { const g = new T.Group(); g.mats = []; rig.add(g); return g; });
    const metal = (part, color, roughness, metalness = 1) => {
      const m = new T.MeshStandardMaterial({ color, roughness, metalness });
      m.base = m.color.clone();
      parts[part].mats.push(m);
      return m;
    };
    const lights = [];
    const glow = (strength) => {
      const m = new T.MeshBasicMaterial({ toneMapped: false });
      m.strength = strength;
      lights.push(m);
      return m;
    };
    const add = (part, geo, mat, z = 0) => {
      const m = new T.Mesh(geo, mat);
      m.position.z = z;
      parts[part].add(m);
      return m;
    };
    // Flat ring with bevelled edges, optional teeth cut from its outer rim
    const ring = (outer, inner, depth, teeth = 0, cut = 0.1) => {
      const s = new T.Shape();
      const n = teeth ? teeth * 16 : 96;
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * Math.PI * 2;
        const step = i % 16; // 10 wide, 4 deep, short slopes between
        const r = teeth && step > 10 && step < 16 ? outer - cut : outer;
        s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
      }
      const hole = new T.Path();
      hole.absarc(0, 0, inner, 0, Math.PI * 2, true);
      s.holes.push(hole);
      const g = new T.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 2, curveSegments: 72 });
      g.translate(0, 0, -depth / 2);
      return g;
    };
    const around = (part, geo, mat, count, radius, z, turn = 0) => {
      const mesh = new T.InstancedMesh(geo, mat, count);
      const o = new T.Object3D();
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + turn;
        o.position.set(Math.cos(a) * radius, Math.sin(a) * radius, z);
        o.rotation.set(0, 0, a);
        o.updateMatrix();
        mesh.setMatrixAt(i, o.matrix);
      }
      mesh.frustumCulled = false;
      parts[part].add(mesh);
      return mesh;
    };

    // Housing
    const steel = metal(2, '#5b5557', 0.38);
    const enamel = metal(2, '#8e0d15', 0.28, 0.65);
    const trim = metal(2, '#dba040', 0.24);
    add(2, ring(2.5, 2.12, 0.5, 12, 0.13), enamel);
    add(2, ring(2.14, 2.03, 0.62), trim);
    add(2, ring(2.05, 0.5, 0.1), steel, -0.24);
    around(2, new T.BoxGeometry(1.25, 0.09, 0.14), steel, 12, 1.32, -0.14);
    around(2, new T.CylinderGeometry(0.065, 0.065, 0.1, 6).rotateX(Math.PI / 2), trim, 12, 2.28, 0.29, Math.PI / 24);
    add(2, new T.TorusGeometry(1.94, 0.035, 10, 120), glow(0.8), 0.02);

    // Coils
    const copper = metal(1, '#c8743a', 0.3);
    const iron = metal(1, '#3c3739', 0.42);
    const clip = metal(1, '#e0aa4c', 0.22);
    add(1, new T.TorusGeometry(1.5, 0.15, 18, 120), iron);
    {
      const COILS = 10, TURNS = 11;
      const wire = new T.InstancedMesh(new T.TorusGeometry(0.235, 0.022, 8, 28), copper, COILS * TURNS);
      const o = new T.Object3D();
      for (let c = 0, k = 0; c < COILS; c++) {
        for (let t = 0; t < TURNS; t++, k++) {
          const a = ((c + (t - (TURNS - 1) / 2) * 0.054) / COILS) * Math.PI * 2;
          o.position.set(Math.cos(a) * 1.5, Math.sin(a) * 1.5, 0);
          o.lookAt(o.position.x - Math.sin(a), o.position.y + Math.cos(a), 0);
          o.updateMatrix();
          wire.setMatrixAt(k, o.matrix);
        }
      }
      wire.frustumCulled = false;
      parts[1].add(wire);
      around(1, new T.BoxGeometry(0.62, 0.13, 0.5), clip, COILS, 1.5, 0, Math.PI / COILS);
      around(1, new T.BoxGeometry(0.3, 0.05, 0.52), glow(1), COILS, 1.5, 0, Math.PI / COILS);
    }
    add(1, ring(1.2, 1.1, 0.24), clip);

    // Face
    const gold = metal(0, '#e2ab4a', 0.2);
    const red = metal(0, '#a11019', 0.26, 0.6);
    const dark = metal(0, '#454043', 0.36);
    add(0, ring(1.02, 0.84, 0.3, 24, 0.05), gold);
    add(0, ring(0.8, 0.6, 0.2), red, 0.04);
    add(0, new T.TorusGeometry(0.7, 0.045, 12, 96), glow(1), 0.17);
    add(0, ring(0.52, 0.44, 0.3), gold, 0.08);
    around(0, new T.BoxGeometry(0.62, 0.1, 0.12), dark, 3, 1.3, 0.02, Math.PI / 2);
    around(0, new T.BoxGeometry(0.2, 0.26, 0.2), gold, 3, 1.68, 0.02, Math.PI / 2);
    const core = add(0, new T.SphereGeometry(0.44, 40, 24), glow(1.25), 0.02);
    core.scale.z = 0.5;

    // Soft light bleeding out of the core
    const c2 = document.createElement('canvas');
    c2.width = c2.height = 128;
    const x2 = c2.getContext('2d');
    const gr = x2.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.18, 'rgba(255,255,255,.5)');
    gr.addColorStop(0.5, 'rgba(255,255,255,.12)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    x2.fillStyle = gr;
    x2.fillRect(0, 0, 128, 128);
    const halo = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c2), blending: T.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true, toneMapped: false }));
    parts[0].add(halo);
    halo.position.z = 0.3;
    const lamp = new T.PointLight('#bdf1ff', 0, 9, 1.6);
    lamp.position.z = 0.9;
    parts[0].add(lamp);
    const back = new T.PointLight('#bdf1ff', 0, 7, 1.6);
    back.position.z = -0.9;
    parts[0].add(back);

    /* Where the reactor sits for each stretch of the page */
    let W = 1, H = 1, tall = false, unit = 1;
    function resize() {
      W = canvas.clientWidth; H = canvas.clientHeight;
      tall = W <= 760 || W <= H;
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, tall ? 1.75 : 2));
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
      unit = (2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z) / H; // world units per pixel
    }
    const pose = (x, y, diameter, rx, ry, apart) => ({ x: (x - 0.5) * W * unit, y: (0.5 - y) * H * unit, s: (diameter * unit) / 5, rx, ry, apart });
    const poses = () => tall
      ? { hero: pose(0.5, 0.29, Math.min(W * 1.02, H * 0.56), 0.05, 0, 0), build: pose(0.5, 0.33, Math.min(W * 0.72, H * 0.42), 0.32, -0.88, 1), end: pose(0.5, 0.27, Math.min(W * 0.84, H * 0.44), 0, 0.25, 0) }
      : { hero: pose(0.7, 0.42, Math.min(H * 0.86, W * 0.56), 0.05, -0.12, 0), build: pose(0.71, 0.5, Math.min(H * 0.6, W * 0.36), 0.3, -0.92, 1), end: pose(0.77, 0.47, Math.min(H * 0.74, W * 0.4), 0.06, -0.38, 0) };

    const el = { build: $('build'), work: $('work') };
    const steps = [...document.querySelectorAll('[data-part]')];
    const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
    addEventListener('pointermove', (e) => { pointer.x = e.clientX / W - 0.5; pointer.y = e.clientY / H - 0.5; }, { passive: true });

    const blue = new T.Color('#bdf1ff'), hot = new T.Color('#ff3a1c'), tint = new T.Color();
    const focus = [1, 1, 1];
    let power = calm.matches ? 1 : 0, alarm = 0, assembled = calm.matches ? 1 : 0, spin = 0, last = 0, born = 0, loop = 0;

    function frame(now) {
      loop = 0;
      if (!born) born = now;
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      const still = calm.matches;
      const follow = (rate) => (still ? 1 : 1 - Math.exp(-dt * rate));

      const top = el.build.getBoundingClientRect().top;
      const work = el.work.getBoundingClientRect();
      const covered = work.top <= 0 && work.bottom >= H;
      if (covered) return; // the gold plate hides the canvas; scroll wakes it again

      // Arrive in pieces, lock together, then light up
      const age = (now - born) / 1000;
      if (!still) assembled = ease(clamp((age - 0.15) / 1.3));
      const want = state.breach ? 0.42 : age > 1.25 || still ? 1 : 0;
      power = mix(power, want, follow(want > power ? 5 : 9));
      alarm = mix(alarm, state.breach ? 1 : 0, follow(6));
      state.jolt = still ? 0 : Math.max(0, state.jolt - dt * 2);

      const p = poses();
      const open = ease(clamp((H * 0.95 - top) / (H * 0.85)));
      const a = work.bottom < H ? p.end : p.hero;
      const k = work.bottom < H ? 0 : open;
      const at = (key) => mix(a[key], p.build[key], k);
      pointer.sx = mix(pointer.sx, still ? 0 : pointer.x, follow(4));
      pointer.sy = mix(pointer.sy, still ? 0 : pointer.y, follow(4));

      const shake = state.jolt * 0.12 + (still ? 0 : alarm * 0.012);
      const wob = () => (Math.random() - 0.5) * shake;
      rig.position.set(at('x') + wob(), at('y') + wob(), 0);
      rig.scale.setScalar(at('s'));
      rig.rotation.set(at('rx') + pointer.sy * 0.22, at('ry') + pointer.sx * 0.35, 0);

      const apart = Math.max(at('apart') * 1.75, (1 - assembled) * 3.2) + state.jolt * 0.35;
      parts[0].position.z = 0.3 + apart;
      parts[2].position.z = -apart;
      if (!still) spin += dt * mix(0.32, 0.05, alarm) * power;
      parts[0].rotation.z = -spin * 0.6;
      parts[1].rotation.z = spin;
      parts[2].rotation.z = (1 - assembled) * 1.2;

      // The part being read stays lit, the others step back
      let near = -1;
      if (k > 0.6) {
        let best = Infinity;
        steps.forEach((s, i) => {
          const r = s.getBoundingClientRect();
          const d = Math.abs(r.top + r.height / 2 - H / 2);
          if (d < best) { best = d; near = i; }
        });
      }
      parts.forEach((g, i) => {
        focus[i] = mix(focus[i], near < 0 || near === i ? 1 : 0.2, follow(7));
        g.mats.forEach((m) => {
          m.envMapIntensity = mix(1.25, 0.5, alarm);
          m.color.copy(m.base).multiplyScalar(focus[i]);
        });
      });

      const flicker = still ? 1 : alarm > 0.3 ? 0.72 + 0.28 * Math.sin(now * 0.02) * Math.sin(now * 0.0071) : power < 0.9 ? 0.55 + Math.random() * 0.45 : 1;
      const level = power * flicker;
      tint.copy(blue).lerp(hot, alarm);
      lights.forEach((m) => m.color.copy(tint).multiplyScalar(0.05 + level * m.strength * 1.15));
      halo.material.color.copy(tint);
      halo.material.opacity = level * 0.65;
      halo.scale.setScalar(2.2 + level * 1.7);
      lamp.color.copy(tint); back.color.copy(tint);
      const s2 = rig.scale.x * rig.scale.x;
      lamp.intensity = level * 14 * s2;
      back.intensity = level * 18 * s2;

      renderer.render(scene, camera);
      if (!still) wake();
    }
    function wake() { if (!loop && !document.hidden) loop = requestAnimationFrame(frame); }

    resize();
    new ResizeObserver(() => { resize(); wake(); }).observe(canvas);
    addEventListener('scroll', wake, { passive: true });
    document.addEventListener('visibilitychange', () => { last = 0; wake(); });
    canvas.addEventListener('webglcontextlost', () => root.classList.add('no-gl'));
    wake();
  }
}
