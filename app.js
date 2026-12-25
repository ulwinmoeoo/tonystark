// Tabs, contact and the 3D pieces around the portrait. Needs three.min.js (r158) and suit.js loaded first.
{
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  const MODES = {
    tony: { glow: '#2ff0b0', title: 'Founder and full\u2060-\u2060stack builder, Bangkok', text: 'Building web apps, automation bots, and real\u2060-\u2060world digital ops systems.', link: ['See my GitHub', 'https://github.com/ulwinmoeoo'] },
    web: { glow: '#45b8ff', title: 'Web apps', text: 'The screens people touch and the servers behind them, built end to end.', link: ['Open Burma Next', 'https://burmanext.asia'] },
    bots: { glow: '#ffb02e', title: 'Automation bots', text: 'Telegram bots and scripts that take over the work nobody wants to repeat.', link: ['See the code', 'https://github.com/ulwinmoeoo'] },
    ops: { glow: '#b98bff', title: 'Operations systems', text: 'Point of sale and back office, made for the pace of a real restaurant.', link: ['Visit 99 Restaurant', 'https://sites.google.com/view/99restaurantbangkok/home'] },
  };
  const names = Object.keys(MODES);
  const tabs = names.map((n) => $(`t-${n}`));
  let show = () => {}; // set by the scene once it is running

  /* Nay, the assistant: a line for each tab, typed out while the wave moves */
  const zone = { timeZone: 'Asia/Bangkok' };
  const hour = () => +new Intl.DateTimeFormat('en-GB', { ...zone, hour: '2-digit', hourCycle: 'h23' }).format(new Date());
  const LINES = {
    tony: () => `${hour() < 5 ? 'You are up late' : hour() < 12 ? 'Good morning' : hour() < 18 ? 'Good afternoon' : 'Good evening'}. I am Nay. Tap a tab, or tap the suit.`,
    web: () => 'Five windows open. Tony builds both sides of every one.',
    bots: () => 'My small cousins. They take the work you are tired of repeating.',
    ops: () => 'These bars are only for show. The real ones run in the shop.',
  };
  let voice = 0, typing = 0;
  function say(line) {
    clearInterval(typing);
    if (calm.matches) { $('say').textContent = line; return; }
    let n = 0;
    voice = 1;
    typing = setInterval(() => {
      $('say').textContent = line.slice(0, (n += 1));
      if (n >= line.length) { clearInterval(typing); voice = 0; }
    }, 24);
  }
  const face = new Intl.DateTimeFormat('en-GB', { ...zone, weekday: 'short', hour: '2-digit', minute: '2-digit' });
  const tell = () => { $('clock').textContent = `${face.format(new Date())}, Bangkok`; };
  tell();
  setInterval(tell, 10000);

  function select(name, focus) {
    const m = MODES[name];
    root.dataset.mode = name;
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
    say(LINES[name]());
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

  say(LINES.tony());
  try { scene(); } catch (err) { root.classList.remove('gl'); console.warn('3D is off:', err); }

  function scene() {
    const T = window.THREE;
    const canvas = $('scene'), stage = $('stage');
    const renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    const world = new T.Scene();
    const camera = new T.PerspectiveCamera(30, 1, 0.1, 60);

    // Strip lights in a dark room: long, thin reflections make metal look like metal
    {
      const room = new T.Scene();
      room.background = new T.Color('#05080a');
      [[9, '#ffffff', 5, 0.6, 0, 6, 3], [8, '#d8fff2', 0.5, 9, -6, 1, 3.5], [7, '#cfe4ff', 0.4, 9, 6.5, 1, 2], [5, '#2ff0b0', 0.8, 8, -4, 0, -6], [5, '#7d8cff', 0.8, 8, 4.5, 0, -6], [1.6, '#ffffff', 5, 3, 0, 2, 9], [1.2, '#3a6a60', 9, 3, 0, -6, 1]].forEach(([power, color, w, h, x, y, z]) => {
        const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(power), side: T.DoubleSide }));
        m.position.set(x, y, z);
        m.lookAt(0, 0, 0);
        room.add(m);
      });
      const pmrem = new T.PMREMGenerator(renderer);
      world.environment = pmrem.fromScene(room, 0.008).texture;
      pmrem.dispose();
    }
    const rimL = new T.DirectionalLight('#8dffdc', 1.6), rimR = new T.DirectionalLight('#9db4ff', 1.8);
    rimL.position.set(-5, 3, -3);
    rimR.position.set(5, 3, -3);
    world.add(rimL, rimR);

    const suit = buildSuit(T);
    world.add(suit.group);

    // The portrait stands inside the scene, so pieces pass in front and behind
    const TALL = 3.4;
    const tony = new T.Mesh(
      new T.PlaneGeometry((TALL * 579) / 913, TALL),
      new T.MeshBasicMaterial({ transparent: true, alphaTest: 0.3 })
    );
    tony.renderOrder = 1;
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

    // One block of light, drawn 560 times: bright edges, dim faces
    const N = 560;
    const mesh = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.ShaderMaterial({
      uniforms: { tint: { value: new T.Color() } },
      vertexShader: `varying vec3 vAt; varying vec3 vCol;
        void main() { vAt = position * 2.0; vCol = instanceColor; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`,
      fragmentShader: `varying vec3 vAt; varying vec3 vCol; uniform vec3 tint;
        void main() {
          vec3 e = smoothstep(0.72, 0.98, abs(vAt));
          float edge = clamp(e.x * e.y + e.y * e.z + e.z * e.x, 0.0, 1.0);
          gl_FragColor = vec4(mix(tint, vec3(1.0), vCol.g) * vCol.r * (0.2 + edge * 1.1), 0.82);
        }`,
      transparent: true, premultipliedAlpha: true, // see-through solids, so shapes stay readable
    }), N);
    mesh.frustumCulled = false;
    mesh.renderOrder = 2;
    mesh.setColorAt(0, new T.Color());
    const rig = new T.Group();
    rig.add(mesh);
    world.add(rig);

    /* Four arrangements of the same blocks. R is the orbit radius. */
    const TIP = 0.34; // front of the orbit dips below the face
    // Each shade is [brightness, how white]
    const INK = [0.1, 0], DIM = [0.32, 0], MID = [0.5, 0], BRIGHT = [0.95, 0.1], HOT = [1.3, 0.4];
    const shade = (o, [b, w]) => o.c.setRGB(b, w, 0);
    const Y = new T.Vector3(0, 1, 0);
    const make = () => Array.from({ length: N }, () => ({ p: new T.Vector3(), q: new T.Quaternion(), s: new T.Vector3(), c: new T.Color(), tilt: null, shift: false, way: 1, bob: 0, col: -1, row: 0 }));

    // A halo of light ticks that stands behind the suit
    function halo(R) {
      const set = make();
      const flat = new T.Quaternion().setFromEuler(new T.Euler(Math.PI / 2 - TIP, 0, 0));
      const radius = [1.0, 0.89, 0.8], count = [240, 180, 140];
      let i = 0;
      for (let k = 0; k < 3; k++) {
        for (let j = 0; j < count[k]; j++, i++) {
          const o = set[i], a = (j / count[k]) * Math.PI * 2, r = R * radius[k];
          const big = j % (k ? 10 : 20) === 0, gap = k === 1 && j % 45 > 32;
          o.p.set(Math.sin(a) * r, 0, Math.cos(a) * r);
          o.q.setFromAxisAngle(Y, a);
          o.s.set(k === 2 ? 0.075 : 0.022, 0.03, big ? 0.17 : k === 2 ? 0.03 : 0.085).multiplyScalar(gap ? 0 : 1);
          shade(o, big ? HOT : k === 1 ? MID : BRIGHT);
          o.tilt = flat;
          o.shift = true;
          o.way = [0.35, -0.6, 0.9][k];
        }
      }
      return set;
    }

    function screens(R) {
      const set = make();
      const cols = 14, rows = 8, size = Math.min(0.125, R * 0.062);
      const art = [
        (x, y) => (y > 4 ? (x < 8 ? DIM : HOT) : x % 5 === 4 ? INK : MID),
        (x, y) => (x < 3 ? MID : y - 1 < [3, 5, 2, 4, 6, 5, 3, 4, 6, 5, 6][x - 3] ? BRIGHT : INK),
        (x, y) => ((x - 6.5) ** 2 + (y - 3) ** 2 < 6 ? HOT : DIM),
        (x, y) => (y % 2 ? INK : x < [11, 0, 8, 0, 12, 0, 6][y] ? BRIGHT : INK),
        (x, y) => (((x >> 1) + (y >> 1)) % 2 ? MID : INK),
      ];
      for (let i = 0; i < N; i++) {
        const w = Math.floor(i / 112), k = i % 112, x = k % cols, y = Math.floor(k / cols), o = set[i];
        const a = (w / 5) * Math.PI * 2 + 0.55;
        o.p.set((x - (cols - 1) / 2) * size, (y - (rows - 1) / 2) * size + (w % 2 ? 0.14 : -0.1), R);
        o.p.applyAxisAngle(Y, a);
        o.q.setFromAxisAngle(Y, a);
        o.s.set(size * 0.94, size * 0.94, y === 7 ? 0.1 : 0.06);
        shade(o, y === 7 ? (x < 3 ? HOT : MID) : art[w](x, y));
        o.bob = w + 1;
      }
      return set;
    }

    function robots(R) {
      const set = make();
      const plan = ['....a.a....', '....b.b....', '..bbbbbbb..', '..beebeeb..', '..bbbbbbb..', '..bbmmmbb..', 'b.bbbbbbb.b', 'bbbbbbbbbbb', 'b.bbbbbbb.b', '..bb...bb..', '..bb...bb..'];
      const size = Math.min(0.14, R * 0.068);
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
            shade(o, ch === 'a' || (z && ch !== 'b') ? HOT : z ? MID : DIM);
            o.bob = k + 1;
          }
        }));
      }
      return set; // blocks left over keep size zero
    }

    function bars(R) {
      const set = make();
      const cols = 35, arc = (Math.PI * 2 * R) / cols;
      for (let i = 0; i < N; i++) {
        const c = i % cols, row = Math.floor(i / cols), a = (c / cols) * Math.PI * 2, o = set[i];
        o.p.set(Math.sin(a) * R, -0.95 + row * 0.118, Math.cos(a) * R);
        o.q.setFromAxisAngle(Y, a);
        o.s.set(arc * 0.74, 0.108, Math.min(0.22, arc * 0.74));
        shade(o, c % 5 === 0 ? BRIGHT : MID);
        o.col = c;
        o.row = row;
      }
      return set;
    }

    // Where each block is now, where it left from, and its own way out when scattered
    const now3 = make(), from = make();
    const out = Array.from({ length: N }, () => new T.Vector3(Math.random() - 0.5, Math.random() - 0.35, Math.random() - 0.5).normalize().multiplyScalar(1.6 + Math.random() * 3.2));
    const lag = Array.from({ length: N }, () => Math.random());
    now3.forEach((o, i) => { o.p.copy(out[i]).multiplyScalar(1.7); shade(o, MID); });

    let quality = 1, slow = 0, count = 0;
    let sets = [], mode = 0, since = 0, born = 0, spin = 0.4, push = 0, burst = -1, last = 0, loop = 0, tallView = false;
    const look = { x: 0, y: 0 }, tint = new T.Color(MODES.tony.glow), aim = new T.Color();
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
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, tallView ? 1.75 : 1.5) * quality);
      renderer.setSize(W, H, false);
      const d = renderer.getPixelRatio(), w = Math.round(W * d), h = Math.round(H * d);
      full.setSize(w, h);
      small.forEach((two, i) => two.forEach((one) => one.setSize(Math.max(2, w >> (2 + i * 2)), Math.max(2, h >> (2 + i * 2)))));
      back.material.uniforms.box.value.set(w, h);
      globe.material.uniforms.size.value = h * 0.034;
      const view = TALL / (tallView ? 0.565 : 0.62);
      camera.aspect = W / H;
      const far = view / 2 / Math.tan((camera.fov * Math.PI) / 360);
      camera.position.set(0, -TALL / 2 + view / 2, far);
      camera.updateProjectionMatrix();
      const heart = new T.Vector3(0, 1.75, -2.1);
      camera.updateMatrixWorld();
      heart.project(camera);
      back.material.uniforms.heart.value.set(heart.x / 2 + 0.5, heart.y / 2 + 0.5);
      const R = Math.min(2.5, Math.max(1.3, ((view * W) / H) * 0.41));
      sets = [halo(Math.min(1.95, R * 1.02)), screens(R), robots(R), bars(R)];
      leave();
    }

    function frame(t) {
      loop = 0;
      // Slow phone: draw fewer pixels until it runs smoothly
      if (last && t - last < 400) { slow += t - last; if (++count === 50) { if (slow / count > 27 && quality > 0.55) { quality *= 0.8; resize(); } slow = count = 0; } }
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
        if (o.shift) { p.y += tallView ? 1.0 : 1.2; p.z -= 1.9; }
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
      rig.rotation.x = TIP;
      rig.position.y = -0.1;
      const lit = tint.lerp(aim.set(MODES[names[mode]].glow), still ? 1 : 1 - Math.exp(-dt * 5));
      const clock = still ? 0 : t;
      suit.update({ t: clock, age: still ? 9 : (t - born) / 1000, look, glow: lit, open: blow, dt, voice });
      mesh.material.uniforms.tint.value.copy(lit);
      calmVoice += ((voice ? 1 : 0.14) - calmVoice) * 0.1;
      globe.rotation.set(0.3, clock * 0.00016 + spin * 0.25, 0.2);
      globe.scale.setScalar(1 + blow * 0.5);
      globe.material.uniforms.tint.value.copy(lit);
      const u = back.material.uniforms;
      u.time.value = clock / 1000;
      u.tint.value.copy(lit);
      u.voice.value = calmVoice;
      u.power.value = still ? 1 : clamp(((t - born) / 1000 - 0.2) / 1.6);
      finish();
      if (!still) wake();
    }
    function wake() { if (!loop && !document.hidden) loop = requestAnimationFrame(frame); }

    /* Backdrop: smoke, a scalloped lotus dial and Nay's voice line, drawn in one shader */
    let calmVoice = 0;
    const back = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
      uniforms: { time: { value: 0 }, voice: { value: 0 }, power: { value: 0 }, tint: { value: new T.Color() }, box: { value: new T.Vector2(1, 1) }, heart: { value: new T.Vector2() } },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }',
      fragmentShader: `precision highp float;
        varying vec2 vUv; uniform float time, voice, power; uniform vec3 tint; uniform vec2 box, heart;
        const float TAU = 6.2831853;
        float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
        float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
        float smoke(vec2 p) { return noise(p) * 0.55 + noise(p * 2.1 + 7.0) * 0.3 + noise(p * 4.3 + 3.0) * 0.15; }
        float px;
        float line(float d, float w) { return smoothstep(w + px, w, abs(d)); }
        float band(float r, float a, float b) { return smoothstep(a - px, a, r) * smoothstep(b + px, b, r); }
        void main() {
          px = 1.3 / box.y;
          vec2 p = (vUv - heart) * vec2(box.x / box.y, 1.0);
          float r = length(p), ang = atan(p.y, p.x), grow = smoothstep(0.0, 1.0, power);
          float g = 0.0, turn = time * 0.05;
          // scalloped petal outlines, three turning layers
          for (int i = 0; i < 3; i++) {
            float k = float(i), n = 12.0 + k * 6.0, dir = mod(k, 2.0) * 2.0 - 1.0;
            float w = abs(cos((ang + turn * dir) * n * 0.5));
            g += line(r - (0.4 + k * 0.13) * grow * (0.9 + 0.1 * pow(w, 0.55)), 0.0006) * (0.55 - k * 0.12);
          }
          // broken arcs and tick rings
          float t1 = fract((ang + turn * 1.7) / TAU);
          g += band(r, 0.335 * grow, 0.352 * grow) * step(t1, 0.42) * 0.2;
          g += band(r, 0.335 * grow, 0.352 * grow) * step(0.55, t1) * step(t1, 0.63) * 0.9;
          g += band(r, 0.47 * grow, 0.483 * grow) * step(0.62, fract((ang - turn) / TAU * 90.0)) * 0.42;
          g += band(r, 0.575 * grow, 0.6 * grow) * step(0.86, fract((ang + turn * 0.6) / TAU * 60.0)) * 0.6;
          float t2 = fract((ang - turn * 2.3) / TAU * 3.0);
          g += band(r, 0.625 * grow, 0.63 * grow) * step(t2, 0.7) * 0.6;
          // far grid of small crosses
          vec2 c = abs(fract(p * 9.0) - 0.5) / 9.0;
          float cross1 = max(step(c.x, px * 0.5) * step(c.y, 0.006), step(c.y, px * 0.5) * step(c.x, 0.006));
          g += cross1 * 0.3 * smoothstep(0.3, 0.8, r);
          // voice line at chest height
          float u = vUv.x, fade = sin(u * 3.14159);
          for (int i = 0; i < 3; i++) {
            float k = float(i);
            float y = 0.3 + fade * voice * 0.075 * sin(u * (22.0 + k * 9.0) + time * (6.0 + k * 2.0)) * (0.55 + 0.45 * sin(u * 47.0 - time * 8.0));
            g += line(vUv.y - y, 0.0008) * (0.8 - k * 0.22);
          }
          float fog = smoke(p * 2.6 + vec2(time * 0.035, -time * 0.02));
          vec3 col = vec3(0.006, 0.010, 0.014);
          col += tint * (0.05 * exp(-r * r * 11.0) + 0.003 * exp(-r * 1.6)) * (0.35 + fog * 1.3) * power;
          col += vec3(0.03, 0.045, 0.07) * fog * fog * smoothstep(0.9, 0.0, vUv.y) * 0.5;
          col += tint * g * 0.42 * power;
          gl_FragColor = vec4(col, 1.0);
        }`,
      depthTest: false, depthWrite: false,
    }));
    back.frustumCulled = false;
    back.renderOrder = -10;
    world.add(back);

    // A globe of sparks strung along great circles
    const globe = (() => {
      const ARCS = 90, EACH = 64, pos = [], bright = [], u = new T.Vector3(), v = new T.Vector3(), p = new T.Vector3();
      for (let k = 0; k < ARCS; k++) {
        u.randomDirection();
        v.randomDirection().cross(u).normalize();
        const r = 1.35 + Math.random() ** 2 * 0.75, start = Math.random() * 6.28, long = 0.5 + Math.random() * 2.4, b = 0.25 + Math.random() ** 3 * 1.6;
        for (let j = 0; j < EACH; j++) {
          const f = j / EACH, a = start + f * long, fuzz = 0.02 + (Math.random() < 0.15 ? 0.14 : 0);
          p.copy(u).multiplyScalar(Math.cos(a) * r).addScaledVector(v, Math.sin(a) * r);
          pos.push(p.x + (Math.random() - 0.5) * fuzz, p.y + (Math.random() - 0.5) * fuzz, p.z + (Math.random() - 0.5) * fuzz);
          bright.push(b * f * (0.4 + Math.random() * 0.6));
        }
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('bright', new T.Float32BufferAttribute(bright, 1));
      return new T.Points(g, new T.ShaderMaterial({
        uniforms: { tint: { value: new T.Color() }, size: { value: 1 } },
        vertexShader: 'attribute float bright; varying float vB; uniform float size; void main() { vB = bright; vec4 m = modelViewMatrix * vec4(position, 1.0); gl_PointSize = size * (0.6 + bright) / -m.z; gl_Position = projectionMatrix * m; }',
        fragmentShader: 'varying float vB; uniform vec3 tint; void main() { float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(mix(tint, vec3(1.0), vB * 0.35) * vB * 2.4 * smoothstep(0.5, 0.1, d), 1.0); }',
        blending: T.AdditiveBlending, transparent: true, depthWrite: false,
      }));
    })();
    globe.position.set(0, 1.75, -2.1);
    globe.renderOrder = -5;
    world.add(globe);

    /* Bloom: keep what is brighter than white, blur it at two sizes, add it back */
    const flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new T.Mesh(new T.PlaneGeometry(2, 2)), post = new T.Scene();
    quad.frustumCulled = false;
    post.add(quad);
    const half = { type: T.HalfFloatType, depthBuffer: false };
    const full = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 });
    const small = [0, 1].map(() => [new T.WebGLRenderTarget(4, 4, half), new T.WebGLRenderTarget(4, 4, half)]);
    const pass = (uniforms, body) => new T.ShaderMaterial({
      uniforms, depthTest: false, depthWrite: false,
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: `varying vec2 vUv; ${body}`,
    });
    const pick = pass({ map: { value: null } }, 'uniform sampler2D map; void main() { vec3 c = min(texture2D(map, vUv).rgb, vec3(6.0)); float m = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(1.15, 1.9, m), 1.0); }');
    const blur = pass({ map: { value: null }, dir: { value: new T.Vector2() } }, `uniform sampler2D map; uniform vec2 dir;
      void main() { vec3 c = texture2D(map, vUv).rgb * 0.227; 
        c += (texture2D(map, vUv + dir * 1.385).rgb + texture2D(map, vUv - dir * 1.385).rgb) * 0.316;
        c += (texture2D(map, vUv + dir * 3.231).rgb + texture2D(map, vUv - dir * 3.231).rgb) * 0.0703;
        gl_FragColor = vec4(c, 1.0); }`);
    const join = pass({ map: { value: full.texture }, a: { value: small[0][0].texture }, b: { value: small[1][0].texture } }, `uniform sampler2D map, a, b;
      void main() {
        vec3 c = texture2D(map, vUv).rgb + texture2D(a, vUv).rgb * 0.55 + texture2D(b, vUv).rgb * 0.75;
        c = mix(c, 0.7 + 0.3 * (1.0 - exp(-(c - 0.7) / 0.3)), step(0.7, c));       // soft shoulder, leaves the portrait alone
        c = mix(c * 12.92, 1.055 * pow(max(c, 0.0), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
        vec2 q = vUv - 0.5; c *= 1.0 - dot(q, q) * 0.45;
        gl_FragColor = vec4(c, 1.0); }`);
    const draw = (mat, to) => { quad.material = mat; renderer.setRenderTarget(to); renderer.render(post, flat); };
    function finish() {
      renderer.setRenderTarget(full);
      renderer.render(world, camera);
      small.forEach(([one, two], i) => {
        if (i) { blur.uniforms.map.value = small[0][0].texture; blur.uniforms.dir.value.set(1 / one.width, 0); draw(blur, one); }
        else { pick.uniforms.map.value = full.texture; draw(pick, one); }
        for (let n = 0; n < 2; n++) {
          blur.uniforms.map.value = one.texture; blur.uniforms.dir.value.set((1 + n) / one.width, 0); draw(blur, two);
          blur.uniforms.map.value = two.texture; blur.uniforms.dir.value.set(0, (1 + n) / one.height); draw(blur, one);
        }
      });
      draw(join, null);
    }

    // The helm follows the pointer
    addEventListener('pointermove', (e) => { look.x = e.clientX / innerWidth - 0.5; look.y = e.clientY / innerHeight - 0.35; }, { passive: true });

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
