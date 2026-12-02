const canvas = document.getElementById('mosh-canvas');
const ctx = canvas.getContext('2d');
const logoStage = document.getElementById('logo-stage');
const typeHud = document.querySelector('.type-hud');
let w, h;
let moshEnergy = 20;
let spikeTimer;

const params = new URLSearchParams(window.location.search);
const returningFromMosh = params.get('from') === 'neurocol';
if (returningFromMosh && window.history.replaceState) {
  window.history.replaceState({}, document.title, window.location.pathname);
}

function resizeCanvas() {
  w = canvas.width = window.innerWidth;
  h = canvas.height = window.innerHeight;
  ctx.fillStyle = '#07080f';
  ctx.fillRect(0, 0, w, h);
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

const palette = ['#6b84ff', '#4a63e8', '#00f0ff', '#ff2a85', '#ff002b', '#161b33'];

function triggerMoshBurst(intensity = 28, duration = 220) {
  moshEnergy = Math.min(48, moshEnergy + intensity);

  if (logoStage) {
    logoStage.classList.add('glitch-spike');
    clearTimeout(spikeTimer);
    spikeTimer = setTimeout(() => logoStage.classList.remove('glitch-spike'), duration);
  }

  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = palette[Math.floor(Math.random() * palette.length)];
    ctx.globalAlpha = 0.32;
    ctx.fillRect(Math.random() * w, Math.random() * h, 35 + Math.random() * 200, 8 + Math.random() * 54);
  }
  ctx.globalAlpha = 1;
}

if (returningFromMosh) {
  moshEnergy = 46;
  triggerMoshBurst(45, 750);
  if (typeHud) {
    typeHud.style.transform = 'translateX(-14px) skewX(12deg)';
    typeHud.style.opacity = '0.35';
    setTimeout(() => {
      typeHud.style.transition = 'transform 0.35s cubic-bezier(0.2, 0.9, 0.3, 1.2), opacity 0.3s ease';
      typeHud.style.transform = 'translateX(0) skewX(0deg)';
      typeHud.style.opacity = '1';
    }, 180);
  }
}

function renderMosh() {
  ctx.fillStyle = 'rgba(7, 8, 15, 0.06)';
  ctx.fillRect(0, 0, w, h);

  const blocks = Math.max(2, Math.floor(moshEnergy / 3));
  for (let i = 0; i < blocks; i++) {
    if (Math.random() < 0.25) {
      ctx.fillStyle = palette[Math.floor(Math.random() * palette.length)];
      ctx.globalAlpha = 0.14;
      ctx.fillRect(Math.random() * w, Math.random() * h, 24 + Math.random() * 120, 6 + Math.random() * 24);
      ctx.globalAlpha = 1;
    }

    const sw = 40 + Math.random() * 220;
    const sh = 12 + Math.random() * 90;
    const sx = Math.random() * (w - sw);
    const sy = Math.random() * (h - sh);
    const dx = sx + (Math.random() - 0.5) * (14 + moshEnergy * 1.4);
    const dy = sy + (Math.random() - 0.45) * (10 + moshEnergy);

    try {
      ctx.drawImage(canvas, sx, sy, sw, sh, dx, dy, sw, sh);
    } catch (e) {}
  }

  if (moshEnergy > 4) moshEnergy *= 0.94;
  requestAnimationFrame(renderMosh);
}
renderMosh();

window.addEventListener('mousemove', () => {
  if (Math.random() < 0.18) moshEnergy = Math.min(24, moshEnergy + 2);
});

const glitchGlyphs = '█▓▒░#@$%&*01/\\<>';
const buttons = Array.from(document.querySelectorAll('.mosh-btn'));
const bufferEl = document.getElementById('typed-buffer');
const placeholderEl = document.getElementById('type-placeholder');
let typed = '';

function renderButtonLabel(btn, query) {
  const label = btn.dataset.label;
  if (!query) {
    btn.innerHTML = `${label} <span class="enter-hint">ENTER ↵</span>`;
    return;
  }
  const idx = label.toLowerCase().indexOf(query);
  if (idx !== -1) {
    const before = label.slice(0, idx);
    const match = label.slice(idx, idx + query.length);
    const after = label.slice(idx + query.length);
    btn.innerHTML = `${before}<span class="matched-chars">${match}</span>${after} <span class="enter-hint">ENTER ↵</span>`;
  } else {
    btn.innerHTML = `${label} <span class="enter-hint">ENTER ↵</span>`;
  }
}

buttons.forEach((btn, idx) => {
  const targetText = btn.dataset.label || btn.textContent.trim();
  btn.dataset.label = targetText;

  const baseDelay = returningFromMosh ? 90 : 220;
  const stagger = returningFromMosh ? 85 : 140;

  setTimeout(() => {
    btn.classList.add('emerged');
    triggerMoshBurst(returningFromMosh ? 18 : 10);

    let frame = 0;
    const totalFrames = returningFromMosh ? 18 : 14;
    const interval = setInterval(() => {
      frame++;
      const revealCount = Math.floor((frame / totalFrames) * targetText.length);
      let scrambled = '';
      for (let i = 0; i < targetText.length; i++) {
        if (targetText[i] === ' ') scrambled += ' ';
        else if (i < revealCount) scrambled += targetText[i];
        else scrambled += glitchGlyphs[Math.floor(Math.random() * glitchGlyphs.length)];
      }
      btn.textContent = scrambled;

      if (frame >= totalFrames) {
        clearInterval(interval);
        renderButtonLabel(btn, '');
      }
    }, 32);
  }, baseDelay + idx * stagger);

  btn.addEventListener('click', (e) => {
    const href = btn.getAttribute('href');
    if (href && !href.startsWith('#')) {
      e.preventDefault();
      triggerMoshBurst(35);
      setTimeout(() => { window.location.href = href; }, 220);
    }
  });
});

function updateTypingState() {
  bufferEl.textContent = typed;
  placeholderEl.style.display = typed.length ? 'none' : 'inline';

  const q = typed.toLowerCase().trim();
  let matchedButtons = [];

  buttons.forEach((btn) => {
    const label = btn.dataset.label.toLowerCase();
    btn.classList.remove('is-match', 'is-exact', 'dimmed');
    renderButtonLabel(btn, q);

    if (!q) return;

    if (label.startsWith(q) || label.includes(q)) {
      btn.classList.add('is-match');
      matchedButtons.push(btn);
      if (label === q || (matchedButtons.length === 1 && q.length >= 2)) {
        btn.classList.add('is-exact');
      }
    } else {
      btn.classList.add('dimmed');
    }
  });

  if (matchedButtons.length > 1) {
    matchedButtons.forEach((b) => {
      if (b.dataset.label.toLowerCase() !== q) b.classList.remove('is-exact');
    });
  }
}

window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;

  if (e.key === 'Backspace') {
    e.preventDefault();
    typed = typed.slice(0, -1);
    triggerMoshBurst(6);
    updateTypingState();
  } else if (e.key === 'Escape') {
    typed = '';
    updateTypingState();
  } else if (e.key === 'Enter' && typed.trim().length > 0) {
    const target = document.querySelector('.mosh-btn.is-exact') || document.querySelector('.mosh-btn.is-match');
    if (target) {
      e.preventDefault();
      target.click();
    }
  } else if (e.key.length === 1 && /[a-zA-Z0-9\s\-]/.test(e.key)) {
    e.preventDefault();
    typed += e.key;
    triggerMoshBurst(12);
    updateTypingState();
  }
});
