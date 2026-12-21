/* =====================================================
   tonystark.burmanext.asia — Interactive Terminal Logic
   ===================================================== */

// Tip: After your first live submission activates FormSubmit,
// replace tony@burmanext.asia below with the hashed endpoint URL
// FormSubmit emails you so scrapers cannot harvest your email.
const FORMSUBMIT_ENDPOINT = 'https://formsubmit.co/ajax/tony@burmanext.asia';
const TARGET_EMAIL = 'tony@burmanext.asia';

// 1. Avatar smart loader (avatar.jpg -> avatar.png -> IMG_9563.jpg -> 'T')
(function initAvatar() {
  const avatarImg = document.getElementById('avatar-img');
  const avatarFallback = document.getElementById('avatar-fallback');
  const candidates = ['avatar.jpg', 'avatar.png', 'IMG_9563.jpg'];
  let idx = 0;

  if (!avatarImg) return;
  avatarImg.addEventListener('error', () => {
    idx += 1;
    if (idx < candidates.length) {
      avatarImg.src = candidates[idx];
    } else {
      avatarImg.style.display = 'none';
      if (avatarFallback) avatarFallback.style.display = 'grid';
    }
  });
})();

// 2. Text Scramble / Decrypt Effect
const SCRAMBLE_CHARS = '!@#$%^&*01XYZABCDEF<>/_';
function scrambleText(el, finalText) {
  if (!el) return;
  let iter = 0;
  const interval = setInterval(() => {
    el.textContent = finalText
      .split('')
      .map((ch, idx) =>
        idx < iter ? finalText[idx] : SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)]
      )
      .join('');
    el.setAttribute('data-text', finalText);
    if (iter >= finalText.length) {
      clearInterval(interval);
      el.textContent = finalText;
    }
    iter += 0.35;
  }, 45);
}

// 3. Skill Bars Animation
let skillsAnimated = false;
function animateSkillBars() {
  if (skillsAnimated) return;
  skillsAnimated = true;
  document.querySelectorAll('.skill-fill').forEach((bar) => {
    bar.style.width = `${bar.dataset.level}%`;
  });
}

// 4. Boot Screen (auto-dismiss or click to skip)
(function initBoot() {
  const bootEl = document.getElementById('boot-screen');
  const heroName = document.getElementById('hero-name');

  function closeBoot() {
    if (bootEl) bootEl.classList.add('hidden');
    animateSkillBars();
    scrambleText(heroName, 'TONY');
  }

  if (!bootEl || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    closeBoot();
    return;
  }

  const timer = setTimeout(closeBoot, 1250);
  bootEl.addEventListener('click', () => {
    clearTimeout(timer);
    closeBoot();
  });
})();

// 5. Live Bangkok Clock (ICT / UTC+7)
(function initClock() {
  const clockEl = document.getElementById('bkk-clock');
  if (!clockEl) return;

  function updateClock() {
    try {
      const now = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Bangkok',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }).format(new Date());
      clockEl.textContent = `${now} ICT`;
    } catch {
      clockEl.textContent = 'UTC+7';
    }
  }

  updateClock();
  setInterval(updateClock, 1000);
})();

// 6. Typing Subtitle Rotation
(function initTyping() {
  const typedEl = document.getElementById('typed-role');
  if (!typedEl) return;

  const roles = [
    'Tech Builder & Automation Architect',
    'B2B Tech Business Development',
    'Operations @ 99 Restaurant Bangkok',
    'Full-Stack Web Apps & Telegram Bots'
  ];

  let rIdx = 0;
  let cIdx = 0;
  let deleting = false;

  function loop() {
    const current = roles[rIdx];
    typedEl.textContent = current.slice(0, cIdx);
    let delay = deleting ? 28 : 52;

    if (!deleting && cIdx === current.length) {
      delay = 1900;
      deleting = true;
    } else if (deleting && cIdx === 0) {
      deleting = false;
      rIdx = (rIdx + 1) % roles.length;
      delay = 320;
    }

    cIdx += deleting ? -1 : 1;
    setTimeout(loop, delay);
  }

  loop();
})();

// 7. Cursor Spotlight on Cards
document.querySelectorAll('.mod-card').forEach((card) => {
  card.addEventListener('pointermove', (e) => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    card.style.setProperty('--my', `${e.clientY - rect.top}px`);
  });
});

// 8. Copy Email Button
(function initCopyEmail() {
  const copyBtn = document.getElementById('copy-email');
  if (!copyBtn) return;

  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(TARGET_EMAIL);
      copyBtn.textContent = 'COPIED';
      copyBtn.classList.add('copied');
      setTimeout(() => {
        copyBtn.textContent = 'COPY';
        copyBtn.classList.remove('copied');
      }, 1800);
    } catch {
      window.location.href = `mailto:${TARGET_EMAIL}`;
    }
  });
})();

// 9. Theme & Matrix Controls
const rootEl = document.documentElement;
const themeBtn = document.getElementById('theme-toggle');
const matrixBtn = document.getElementById('matrix-toggle');
let matrixOn = true;

function toggleTheme() {
  const next = rootEl.getAttribute('data-theme') === 'green' ? 'cyan' : 'green';
  rootEl.setAttribute('data-theme', next);
  if (themeBtn) themeBtn.textContent = `THEME: ${next.toUpperCase()}`;
  return next;
}

function toggleMatrix() {
  matrixOn = !matrixOn;
  document.body.classList.toggle('matrix-off', !matrixOn);
  if (matrixBtn) matrixBtn.textContent = `MATRIX: ${matrixOn ? 'ON' : 'OFF'}`;
  return matrixOn;
}

if (themeBtn) themeBtn.addEventListener('click', toggleTheme);
if (matrixBtn) matrixBtn.addEventListener('click', toggleMatrix);

// 10. Interactive Shell
const termOut = document.getElementById('term-output');
const termForm = document.getElementById('term-form');
const termInput = document.getElementById('term-input');

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (m) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[m]));
}

function printTerm(html) {
  if (!termOut) return;
  const div = document.createElement('div');
  div.className = 'term-line';
  div.innerHTML = html;
  termOut.appendChild(div);
  termOut.scrollTop = termOut.scrollHeight;
}

function jumpToEmailForm() {
  const section = document.getElementById('contact-form');
  const nameField = document.getElementById('sender-name');
  if (section) section.scrollIntoView({ behavior: 'smooth', block: 'center' });
  if (nameField) setTimeout(() => nameField.focus(), 450);
}

function runCommand(raw) {
  const cmd = raw.trim().toLowerCase();
  if (!cmd) return;
  printTerm(`<span class="term-cmd">guest@tony:~$</span> ${escapeHtml(raw)}`);

  if (cmd === 'help') {
    printTerm('Available: <span class="term-cmd">whoami</span>, <span class="term-cmd">projects</span>, <span class="term-cmd">skills</span>, <span class="term-cmd">contact</span>, <span class="term-cmd">email</span>, <span class="term-cmd">matrix</span>, <span class="term-cmd">theme</span>, <span class="term-cmd">sudo</span>, <span class="term-cmd">clear</span>');
  } else if (cmd === 'whoami') {
    printTerm('Tony — Bangkok-based Tech Builder, B2B BD &amp; Operations Manager at 99 Restaurant Bangkok.');
  } else if (cmd === 'projects') {
    printTerm('[1] <a class="term-link" href="https://sites.google.com/view/99restaurantbangkok/home" target="_blank" rel="noopener noreferrer">99 Restaurant Bangkok</a> — POS &amp; Ops');
    printTerm('[2] <a class="term-link" href="https://github.com/ulwinmoeoo" target="_blank" rel="noopener noreferrer">Web Apps &amp; Bots</a> — Full-stack &amp; Telegram automation');
    printTerm('[3] <a class="term-link" href="https://burmanext.asia" target="_blank" rel="noopener noreferrer">Burma Next</a> — Digital solutions hub');
  } else if (cmd === 'skills') {
    printTerm('B2B Tech BD [92%] | Restaurant Ops [95%] | JS/React [88%] | Node/Python [84%] | Supabase [82%] | Bots &amp; Cloudflare [90%]');
  } else if (cmd === 'contact') {
    printTerm(`Email: <a class="term-link" href="mailto:${TARGET_EMAIL}">${TARGET_EMAIL}</a> | GitHub: <a class="term-link" href="https://github.com/ulwinmoeoo" target="_blank" rel="noopener noreferrer">@ulwinmoeoo</a>`);
  } else if (cmd === 'email' || cmd === 'send' || cmd === 'mail') {
    printTerm(`Opening direct transmission console to <span class="term-cmd">${TARGET_EMAIL}</span>...`);
    jumpToEmailForm();
  } else if (cmd === 'matrix') {
    const state = toggleMatrix();
    printTerm(`Matrix rain set to <span class="term-cmd">${state ? 'ON' : 'OFF'}</span>.`);
  } else if (cmd === 'theme') {
    const next = toggleTheme();
    printTerm(`Theme switched to <span class="term-cmd">${next.toUpperCase()}</span>.`);
  } else if (cmd.startsWith('sudo')) {
    printTerm('<span class="term-err">Permission denied: Nice try. Only Tony has root on this box.</span>');
  } else if (cmd === 'clear') {
    if (termOut) termOut.innerHTML = '';
  } else {
    printTerm(`<span class="term-err">command not found:</span> ${escapeHtml(raw)} — type <span class="term-cmd">help</span>`);
  }
}

if (termForm && termInput) {
  termForm.addEventListener('submit', (e) => {
    e.preventDefault();
    runCommand(termInput.value);
    termInput.value = '';
  });
}

document.querySelectorAll('.chip-cmd').forEach((btn) => {
  btn.addEventListener('click', () => runCommand(btn.dataset.cmd || ''));
});

// 11. Direct Email Transmission Handler (FormSubmit AJAX)
(function initContactForm() {
  const form = document.getElementById('contact-form');
  const sendBtn = document.getElementById('send-btn');
  const sendLabel = sendBtn ? sendBtn.querySelector('.send-label') : null;
  const statusEl = document.getElementById('form-status');

  if (!form || !sendBtn || !statusEl) return;

  function setStatus(type, text) {
    statusEl.className = `form-status ${type}`;
    statusEl.textContent = text;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = form.elements['name'].value.trim();
    const email = form.elements['email'].value.trim();
    const subject = form.elements['subject'].value.trim() || `New message from ${name || 'Visitor'} (tonystark.burmanext.asia)`;
    const message = form.elements['message'].value.trim();
    const honey = form.elements['_honey'].value.trim();

    // Silent drop if spam bot triggered honeypot
    if (honey) {
      form.reset();
      setStatus('ok', '> [OK] Transmission received.');
      return;
    }

    if (!name || !email || !message) {
      setStatus('err', '> [ERR] Please fill in name, email, and message.');
      return;
    }

    if (window.location.protocol === 'file:') {
      setStatus('err', '> [ERR] Local file:// preview cannot send via relay. Deploy to https://tonystark.burmanext.asia first.');
      return;
    }

    sendBtn.disabled = true;
    if (sendLabel) sendLabel.textContent = '[ TRANSMITTING... ]';
    setStatus('pending', `> Encrypting & dispatching packet to ${TARGET_EMAIL}...`);

    try {
      const res = await fetch(FORMSUBMIT_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          name,
          email,
          message,
          _subject: subject,
          _replyto: email,
          _template: 'table',
          _captcha: 'false'
        })
      });

      const data = await res.json().catch(() => ({}));
      const isOk = res.ok && (data.success === true || data.success === 'true');

      if (isOk) {
        form.reset();
        setStatus('ok', `> [200 OK] Message delivered to ${TARGET_EMAIL}. Thanks, ${name}!`);
        printTerm(`<span class="term-cmd">[MAIL]</span> Direct transmission sent to ${TARGET_EMAIL}.`);
      } else {
        const msg = data.message || `Server returned status ${res.status}.`;
        if (/activat/i.test(msg)) {
          setStatus('pending', `> [ACTIVATION NEEDED] FormSubmit sent a one-time confirmation email to ${TARGET_EMAIL}. Open it and click Activate, then resend.`);
        } else {
          setStatus('err', `> [ERR] ${msg} — try the "open mail app" link.`);
        }
        printTerm(`<span class="term-err">[MAIL ERR]</span> ${escapeHtml(msg)}`);
      }
    } catch {
      setStatus('err', '> [ERR] Network blocked or offline. Please retry or use "open mail app".');
      printTerm('<span class="term-err">[MAIL ERR]</span> Connection failed.');
    } finally {
      sendBtn.disabled = false;
      if (sendLabel) sendLabel.textContent = '[ SEND TRANSMISSION ]';
    }
  });
})();

// 12. Matrix Falling Rain Canvas
(function initMatrix() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const canvas = document.getElementById('matrix-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const glyphs = '01アイウエオカキクケコサシスセソタチツテト#$%*+-<>=';
  const fontSize = 14;
  let drops = [];
  let width = 0;
  let height = 0;
  let timerId = null;

  function setup() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
    const columns = Math.floor(width / fontSize);
    drops = Array.from({ length: columns }, () => Math.floor(Math.random() * -40));
  }

  function draw() {
    if (!matrixOn) return;
    const isCyan = rootEl.getAttribute('data-theme') === 'cyan';
    ctx.fillStyle = isCyan ? 'rgba(3, 7, 14, 0.08)' : 'rgba(3, 8, 6, 0.08)';
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = isCyan ? '#00e5ff' : '#00ff88';
    ctx.font = `${fontSize}px monospace`;

    for (let i = 0; i < drops.length; i += 1) {
      const ch = glyphs.charAt(Math.floor(Math.random() * glyphs.length));
      const x = i * fontSize;
      const y = drops[i] * fontSize;
      ctx.fillText(ch, x, y);

      if (y > height && Math.random() > 0.975) {
        drops[i] = 0;
      }
      drops[i] += 1;
    }
  }

  function start() {
    if (!timerId) timerId = setInterval(draw, 48);
  }

  function stop() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  window.addEventListener('resize', setup);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });

  setup();
  start();
})();
