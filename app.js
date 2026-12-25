// A doorway of light in the shape of a T. Its colour is the sky over Bangkok
// right now, and Tony's outline casts real shadows through the haze.
{
  const $ = (id) => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DOORS = [
    ['Founder and full\u2060-\u2060stack builder, Bangkok', 'Web apps, automation bots, and real\u2060-\u2060world digital ops systems.', 'GitHub', 'https://github.com/ulwinmoeoo'],
    ['Web apps', 'The screens people touch and the servers behind them.', 'Burma Next', 'https://burmanext.asia'],
    ['Automation bots', 'Telegram bots and scripts for the work nobody wants to repeat.', 'GitHub', 'https://github.com/ulwinmoeoo'],
    ['Operations systems', 'Point of sale and back office for the pace of a real restaurant.', '99 Restaurant', 'https://sites.google.com/view/99restaurantbangkok/home'],
  ];
  let from = 0, door = 0, morph = 1;
  function open(i) {
    if (i !== door) { from = door; door = i; morph = calm ? 1 : 0; }
    const [title, text, name, href] = DOORS[i];
    $('title').textContent = title;
    $('text').textContent = text;
    $('link').textContent = name;
    $('link').href = href;
    DOORS.forEach((_, k) => $(`d${k}`).setAttribute('aria-pressed', k === i));
    wake();
  }
  DOORS.forEach((_, i) => $(`d${i}`).addEventListener('click', () => open(i)));

  /* Sky colour through the day, [hour, r, g, b] */
  const SKY = [[0, 58, 104, 255], [4.5, 104, 84, 255], [6, 255, 86, 120], [7.5, 255, 150, 74], [10, 255, 214, 140], [12.5, 255, 240, 212], [15.5, 255, 200, 96], [17.5, 255, 104, 30], [18.6, 255, 50, 40], [19.8, 196, 62, 255], [21.5, 74, 98, 255], [24, 58, 104, 255]];
  function sky(h) {
    const i = SKY.findIndex((s) => s[0] > h), a = SKY[i - 1], b = SKY[i], t = (h - a[0]) / (b[0] - a[0]);
    return [1, 2, 3].map((k) => a[k] + (b[k] - a[k]) * t);
  }
  const clock = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Bangkok', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
  const bangkok = () => { const [h, m, s] = clock.format(new Date()).split(':').map(Number); return h + m / 60 + s / 3600; };
  let shift = 0, held = false, letGo = 0; // hours added by dragging

  const canvas = $('light');
  canvas.addEventListener('pointerdown', (e) => { held = true; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => { if (held) { shift += (e.movementX / innerWidth) * 14; wake(); } });
  ['pointerup', 'pointercancel'].forEach((n) => canvas.addEventListener(n, () => { held = false; letGo = performance.now(); wake(); }));

  const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
  let paint = () => {}, loop = 0, last = 0, born = 0, ready = false, scale = 1.5, slow = 0, count = 0;

  function frame(t) {
    loop = 0;
    if (!born && ready) born = t;
    const gap = t - (last || t), dt = Math.min(0.05, gap / 1000);
    last = t;
    if (!calm && gap && gap < 400) { slow += gap; if (++count === 45) { if (slow / count > 27 && scale > 0.6) scale *= 0.82; slow = count = 0; } }
    if (!held && t - letGo > 1400) shift = calm || Math.abs(shift) < 0.01 ? 0 : shift * Math.exp(-dt * 2.2);
    morph = Math.min(1, morph + dt / 0.8);
    const real = bangkok(), hour = (((real + shift) % 24) + 24) % 24, c = sky(hour);
    document.documentElement.style.setProperty('--sun', `rgb(${c.map(Math.round)})`);
    const mins = Math.floor(hour * 60), two = (n) => String(n).padStart(2, '0');
    $('time').textContent = `${shift ? 'The light at' : 'Bangkok light,'} ${two(Math.floor(mins / 60))}:${two(mins % 60)}${shift ? '' : '. Drag to turn the day'}`;
    paint(calm ? 0 : t / 1000, hour, c, calm ? 1 : born ? Math.min(1, (t - born) / 1900) : 0);
    if (!calm || held || shift) wake();
  }
  function wake() { if (!loop && !document.hidden) loop = requestAnimationFrame(frame); }

  function setup() {
    const prog = gl.createProgram();
    const src = `precision highp float;
      uniform vec2 size; uniform float T, k, cy, tall, foot, a, b, m, open, floorY; uniform vec2 sun; uniform vec3 tint; uniform sampler2D tony;
      float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
      float box(vec2 p, vec2 c, vec2 h) { vec2 d = abs(p - c) - h; return length(max(d, 0.)) + min(max(d.x, d.y), 0.); }
      // Doorways, drawn in a square from -1 to 1
      float door(vec2 p, float n) {
        if (n < .5) return min(box(p, vec2(0., .71), vec2(1., .29)), box(p, vec2(0., -.15), vec2(.36, .85)));
        if (n < 1.5) return max(box(p, vec2(0.), vec2(1., .95)), -box(p, vec2(0., .56), vec2(1.1, .045)));
        if (n < 2.5) { float d = min(box(p, vec2(0., -.12), vec2(.82, .72)) - .1, min(box(p, vec2(0., .82), vec2(.05, .16)), length(p - vec2(0., 1.0)) - .13));
          return max(d, -min(length(p - vec2(-.5, .28)) - .15, length(p - vec2(.5, .28)) - .15)); }
        return min(min(box(p, vec2(-.72, -.5), vec2(.27, .5)), box(p, vec2(0., -.2), vec2(.27, .8))), box(p, vec2(.72, .0), vec2(.27, 1.)));
      }
      float shape(vec2 p, float soft) { vec2 q = (p - vec2(0., cy)) / k; float d = mix(door(q, a), door(q, b), m); d += (1. - open) * 1.05; return smoothstep(soft, -soft, d); }
      vec4 man(vec2 p) { vec2 q = vec2(p.x / (tall * .6342) + .5, (p.y - foot) / tall); if (q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1.) return vec4(0.); return texture2D(tony, q); }
      void main() {
        vec2 uv = gl_FragCoord.xy / size, p = vec2((uv.x - .5) * size.x / size.y, uv.y);
        float px = 1.2 / (size.y * k);
        // Haze: walk from here to the light and count how much of the way is open
        float ray = 0., w = 1., sum = 0., j = hash(gl_FragCoord.xy + fract(T) * 61.);
        vec2 to = (sun - p) * .92;
        for (int i = 0; i < 44; i++) {
          vec2 s = p + to * (float(i) + j) / 44.;
          float o = shape(s, .02);
          if (o > .01) o *= 1. - man(s).a;
          ray += o * w; sum += w; w *= .972;
        }
        ray /= sum;
        float dust = .72 + .5 * noise(p * 5. + vec2(T * .05, -T * .03)) * noise(p * 13. - T * .06);
        vec3 col = tint * pow(ray, 1.25) * 1.15 * dust;
        // The doorway itself
        float d = shape(p, px);
        float heat = exp(-dot(p - sun, p - sun) / (k * k * .55));
        col = mix(col, mix(tint * (.86 + .14 * dust), vec3(1.), .03 + heat * .5), d);
        // Wet floor
        if (p.y < floorY) {
          float depth = (floorY - p.y) / floorY;
          float rip = (noise(vec2(p.x * 16., p.y * 95. + T * .35)) - .5) * .05 * (.2 + depth);
          vec2 r = vec2(p.x + rip, floorY + (floorY - p.y) * 1.25 + (cy - k - floorY));
          float shine = 0.; for (int i = 0; i < 5; i++) shine += shape(r + vec2(0., float(i) * .02 * depth), .05 + depth * .3) * .2;
          col = mix(col, tint * (pow(ray, 1.3) * .6 + shine * (.62 - depth * .45)), smoothstep(0., .16, depth));
        }
        // Tony, with the light catching his edges
        vec4 t = man(p);
        if (t.a > .003) {
          vec2 away = normalize(p - sun + .0001) * .0028;
          float edge = 0.;
          for (int i = 1; i <= 5; i++) edge += (1. - man(p - away * float(i)).a) * .2; // fades inwards from the outline
          edge = edge * edge;
          vec3 lit = pow(t.rgb, vec3(1.08)) * .93 + tint * edge * .9;
          lit = lit + tint * pow(ray, 1.4) * .16;
          col = mix(col, lit, t.a * smoothstep(.0, .55, open));
        }
        col *= smoothstep(foot - .015, foot + tall * .3, p.y) * .94 + .06 * smoothstep(0., .3, p.y);
        col += (hash(gl_FragCoord.xy + T) - .5) * .022;
        gl_FragColor = vec4(col, 1.);
      }`;
    [[gl.VERTEX_SHADER, 'attribute vec2 at; void main() { gl_Position = vec4(at, 0., 1.); }'], [gl.FRAGMENT_SHADER, src]].forEach(([type, code]) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, code);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(prog, s);
    });
    gl.linkProgram(prog);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(prog, 'at');
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const u = {}, set = (n, ...v) => gl[`uniform${v.length}f`](u[n] || (u[n] = gl.getUniformLocation(prog, n)), ...v);

    const img = new Image();
    img.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([n, v]) => gl.texParameteri(gl.TEXTURE_2D, n, v));
      ready = true;
      wake();
    };
    img.onerror = () => document.documentElement.classList.add('no-gl');
    img.src = 'tony.webp';

    const ease = (x) => 1 - (1 - x) ** 3;
    paint = (t, hour, c, open) => {
      if (!ready) return;
      const d = Math.min(devicePixelRatio || 1, scale), w = Math.round(canvas.clientWidth * d), h = Math.round(canvas.clientHeight * d);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h);
      const ratio = w / h, tall = ratio < 1, k = Math.min(ratio * 0.43, tall ? 0.235 : 0.3), top = tall ? 0.925 : 0.94, cy = top - k;
      const foot = tall ? Math.min(0.42, (document.querySelector('main').offsetHeight - 34) / canvas.clientHeight) : 0.1, turn = (hour / 24) * Math.PI * 2;
      set('size', w, h); set('T', t % 1000); set('k', k); set('cy', cy);
      set('tall', tall ? 0.665 - foot : 0.58); set('foot', foot); set('floorY', Math.min(cy - k, tall ? 0.42 : 0.33));
      set('a', from); set('b', door); set('m', morph * morph * (3 - 2 * morph)); set('open', ease(open));
      // Noon is high, midnight is low, morning and evening come from the sides
      set('sun', -Math.sin(turn) * k * 0.66, cy + k * 0.18 - Math.cos(turn) * k * 0.5);
      set('tint', ...c.map((v) => (v / 255) ** 1.15));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
  }
  try { if (!gl) throw new Error('no WebGL'); setup(); } catch (err) { document.documentElement.classList.add('no-gl'); console.warn('Light is off:', err.message); }
  canvas.addEventListener('webglcontextlost', () => document.documentElement.classList.add('no-gl'));
  addEventListener('resize', wake);
  document.addEventListener('visibilitychange', () => { last = 0; wake(); });
  open(0);
}
