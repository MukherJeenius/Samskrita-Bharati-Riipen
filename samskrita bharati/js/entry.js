/* entry.js — Sanskrit canvas keyboard name entry */
(function () {
  'use strict';

  const PLAYER_NAME_KEY = 'sanskrit_player_name';

  /* ── Key data ─────────────────────────────────────────────────────────── */
  const KEYS = [
    /* Vowels */
    { dev: 'अ',  rom: 'a'   }, { dev: 'आ', rom: 'aa'  },
    { dev: 'इ',  rom: 'i'   }, { dev: 'ई', rom: 'ee'  },
    { dev: 'उ',  rom: 'u'   }, { dev: 'ऊ', rom: 'oo'  },
    { dev: 'ए',  rom: 'e'   }, { dev: 'ऐ', rom: 'ai'  },
    { dev: 'ओ',  rom: 'o'   }, { dev: 'औ', rom: 'au'  },
    /* Consonants */
    { dev: 'क',  rom: 'k'   }, { dev: 'ख', rom: 'kh'  },
    { dev: 'ग',  rom: 'g'   }, { dev: 'घ', rom: 'gh'  },
    { dev: 'च',  rom: 'ch'  }, { dev: 'छ', rom: 'chh' },
    { dev: 'ज',  rom: 'j'   }, { dev: 'झ', rom: 'jh'  },
    { dev: 'ट',  rom: 'ta'  }, { dev: 'ठ', rom: 'tha' },
    { dev: 'ड',  rom: 'da'  }, { dev: 'ढ', rom: 'dha' },
    { dev: 'ण',  rom: 'na'  },
    { dev: 'त',  rom: 't'   }, { dev: 'थ', rom: 'th'  },
    { dev: 'द',  rom: 'd'   }, { dev: 'ध', rom: 'dh'  },
    { dev: 'न',  rom: 'n'   },
    { dev: 'प',  rom: 'p'   }, { dev: 'फ', rom: 'ph'  },
    { dev: 'ब',  rom: 'b'   }, { dev: 'भ', rom: 'bh'  },
    { dev: 'म',  rom: 'm'   },
    { dev: 'य',  rom: 'y'   }, { dev: 'र', rom: 'r'   },
    { dev: 'ल',  rom: 'l'   }, { dev: 'व', rom: 'v'   },
    { dev: 'श',  rom: 'sh'  }, { dev: 'स', rom: 's'   },
    { dev: 'ह',  rom: 'h'   },
  ];

  const DEV_CHARS = KEYS.map(function (k) { return k.dev; });

  /* ── Canvas ───────────────────────────────────────────────────────────── */
  const canvas = document.getElementById('bg-canvas');
  const ctx    = canvas.getContext('2d');

  function resizeCanvas() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  /* ── Helpers ──────────────────────────────────────────────────────────── */
  function rand(lo, hi) { return Math.random() * (hi - lo) + lo; }
  function randChar()   { return DEV_CHARS[Math.floor(Math.random() * DEV_CHARS.length)]; }

  /* ── Background drifting particles ───────────────────────────────────── */
  const BG_COUNT = 40;
  const bgParts  = [];

  function makeBgParticle(atBottom) {
    return {
      x:      rand(0, canvas.width),
      y:      atBottom ? canvas.height + rand(10, 70) : rand(0, canvas.height),
      char:   randChar(),
      size:   rand(15, 44),
      alpha:  rand(0.04, 0.13),
      alphaD: rand(0.0004, 0.0013) * (Math.random() < 0.5 ? 1 : -1),
      speed:  rand(0.14, 0.52),
      rot:    rand(0, Math.PI * 2),
      rotD:   rand(-0.005, 0.005),
    };
  }

  for (var _i = 0; _i < BG_COUNT; _i++) bgParts.push(makeBgParticle(false));

  /* ── Burst particles ──────────────────────────────────────────────────── */
  const bursts = [];

  function spawnBurst(cx, cy, count) {
    count = count || 16;
    for (var i = 0; i < count; i++) {
      var angle = (Math.PI * 2 / count) * i + rand(-0.3, 0.3);
      var spd   = rand(2.5, 8.5);
      bursts.push({
        x: cx, y: cy,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        char:  randChar(),
        size:  rand(12, 28),
        rot:   rand(0, Math.PI * 2),
        rotD:  rand(-0.12, 0.12),
        life:  1,
        decay: rand(0.022, 0.052),
      });
    }
  }

  /* ── Draw loop ────────────────────────────────────────────────────────── */
  function drawLoop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    /* -- drifting background chars -- */
    for (var bi = 0; bi < bgParts.length; bi++) {
      var p = bgParts[bi];
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
      ctx.fillStyle   = '#c4820a';
      ctx.font        = '700 ' + p.size + 'px "Noto Serif", serif';
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillText(p.char, 0, 0);
      ctx.restore();

      p.y     -= p.speed;
      p.rot   += p.rotD;
      p.alpha += p.alphaD;
      if (p.alpha > 0.14 || p.alpha < 0.03) p.alphaD = -p.alphaD;
      if (p.y < -65) {
        var np = makeBgParticle(true);
        np.x = rand(0, canvas.width);
        Object.assign(p, np);
      }
    }

    /* -- burst particles -- */
    for (var bj = bursts.length - 1; bj >= 0; bj--) {
      var bp = bursts[bj];
      ctx.save();
      ctx.globalAlpha = Math.max(0, bp.life);
      ctx.fillStyle   = 'hsl(' + Math.round(40 + rand(-10, 10)) + ', 92%, 62%)';
      ctx.font        = 'bold ' + bp.size + 'px "Noto Serif", serif';
      ctx.translate(bp.x, bp.y);
      ctx.rotate(bp.rot);
      ctx.fillText(bp.char, 0, 0);
      ctx.restore();

      bp.x   += bp.vx;
      bp.y   += bp.vy;
      bp.vy  += 0.15;   /* gravity */
      bp.vx  *= 0.97;
      bp.rot += bp.rotD;
      bp.life -= bp.decay;
      if (bp.life <= 0) bursts.splice(bj, 1);
    }

    requestAnimationFrame(drawLoop);
  }
  drawLoop();

  /* ── DOM references ───────────────────────────────────────────────────── */
  const sanskritEl = document.getElementById('name-sanskrit');
  const romanEl    = document.getElementById('name-roman');
  const msgEl      = document.getElementById('player-entry-message');
  const kbEl       = document.getElementById('sanskrit-keyboard');
  const bkspBtn    = document.getElementById('key-backspace');
  const clrBtn     = document.getElementById('key-clear');
  const contBtn    = document.getElementById('key-continue');

  /* ── Build keyboard grid ──────────────────────────────────────────────── */
  KEYS.forEach(function (k) {
    var btn       = document.createElement('button');
    btn.type      = 'button';
    btn.className = 'sk-key';
    btn.setAttribute('aria-label', k.rom);
    btn.innerHTML =
      '<span class="sk-key__dev">' + k.dev + '</span>' +
      '<span class="sk-key__rom">' + k.rom + '</span>';
    btn.addEventListener('click', function () { handleKey(k, btn); });
    kbEl.appendChild(btn);
  });

  /* ── Token state ──────────────────────────────────────────────────────── */
  const tokens = [];

  function updateDisplay() {
    if (tokens.length === 0) {
      sanskritEl.textContent = '—';
      romanEl.textContent    = 'your name here';
    } else {
      /* Render each Devanagari token in its own <span> so the browser's
         Devanagari shaping engine cannot merge adjacent tokens and silently
         suppress the inherent vowel of a preceding consonant. */
      sanskritEl.innerHTML = '';
      tokens.forEach(function (t) {
        var sp = document.createElement('span');
        sp.textContent = t.dev;
        sanskritEl.appendChild(sp);
      });
      romanEl.textContent = tokens.map(function (t) { return t.rom; }).join('');
    }
  }

  /* ── Pop bounce on the Sanskrit display ───────────────────────────────── */
  function popSanskrit() {
    sanskritEl.style.transition = 'none';
    sanskritEl.style.transform  = 'scale(1.42)';
    sanskritEl.style.color      = '#ffe97a';
    setTimeout(function () {
      sanskritEl.style.transition = 'transform 280ms cubic-bezier(.2,1.7,.4,1), color 340ms ease';
      sanskritEl.style.transform  = 'scale(1)';
      sanskritEl.style.color      = '';
    }, 25);
  }

  /* ── Flash a key button gold for 230 ms ───────────────────────────────── */
  function flashKey(btn) {
    btn.classList.add('sk-key--flash');
    setTimeout(function () { btn.classList.remove('sk-key--flash'); }, 230);
  }

  /* ── Viewport centre of a DOM element ────────────────────────────────── */
  function centre(el) {
    var r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  /* ── Handle key press ─────────────────────────────────────────────────── */
  function handleKey(k, btn) {
    if (tokens.length >= 20) return;
    tokens.push(k);
    updateDisplay();
    popSanskrit();
    flashKey(btn);
    var c = centre(btn);
    spawnBurst(c.x, c.y, 14);
    msgEl.textContent = '';
  }

  /* ── Backspace ────────────────────────────────────────────────────────── */
  bkspBtn.addEventListener('click', function () {
    if (!tokens.length) return;
    tokens.pop();
    updateDisplay();
    msgEl.textContent = '';
  });

  /* ── Clear ────────────────────────────────────────────────────────────── */
  clrBtn.addEventListener('click', function () {
    tokens.length = 0;
    updateDisplay();
    msgEl.textContent = '';
  });

  /* ── Continue → save + navigate ───────────────────────────────────────── */
  contBtn.addEventListener('click', function () {
    if (!tokens.length) {
      msgEl.textContent = 'Tap at least one character to continue.';
      contBtn.style.transition = 'none';
      contBtn.style.transform  = 'translateX(-8px)';
      setTimeout(function () {
        contBtn.style.transition = 'transform 300ms ease';
        contBtn.style.transform  = 'translateX(0)';
      }, 40);
      return;
    }
    var name = tokens.map(function (t) { return t.rom; }).join('');
    localStorage.setItem(PLAYER_NAME_KEY, name);

    /* celebratory burst from each corner of the continue button */
    var r = contBtn.getBoundingClientRect();
    var corners = [
      [r.left, r.top], [r.right, r.top],
      [r.left, r.bottom], [r.right, r.bottom],
    ];
    corners.forEach(function (xy, i) {
      setTimeout(function () { spawnBurst(xy[0], xy[1], 12); }, i * 70);
    });

    setTimeout(function () { window.location.href = 'sbhtml.html'; }, 520);
  });

  updateDisplay();
}());
