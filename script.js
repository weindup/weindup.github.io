const canvas = document.getElementById('mosh-canvas');
const ctx = canvas.getContext('2d');
const logoStage = document.getElementById('logo-stage');
let w, h;
let moshEnergy = 20;
let spikeTimer;
let activeChamberFrame = null;

function resizeCanvas() {
  w = canvas.width = window.innerWidth;
  h = canvas.height = window.innerHeight;
  ctx.fillStyle = '#07080f';
  ctx.fillRect(0, 0, w, h);
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

const palette = ['#6b84ff', '#4a63e8', '#00f0ff', '#ff2a85', '#ff002b', '#161b33'];

function triggerMoshBurst(intensity = 28, duration = 240) {
  moshEnergy = Math.min(54, moshEnergy + intensity);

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

/* Glitch Scramble Reveal for Top Links + Mystery Oval */
const glitchGlyphs = '█▓▒░#@$%&*01/\\<>';
const buttons = Array.from(document.querySelectorAll('.mosh-btn'));

function decodeButtonsSequence(baseDelay = 220, stagger = 140, totalFrames = 14) {
  buttons.forEach((btn, idx) => {
    const targetText = btn.dataset.label || btn.textContent.trim();
    btn.dataset.label = targetText;
    btn.classList.remove('emerged');

    setTimeout(() => {
      btn.classList.add('emerged');
      triggerMoshBurst(14);

      let frame = 0;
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
          btn.textContent = targetText;
        }
      }, 34);
    }, baseDelay + idx * stagger);
  });
}

decodeButtonsSequence(220, 140, 14);

/* Mystery Oval Click -> Under Construction Glitch Readout */
const mysteryOval = document.getElementById('mystery-oval');
const constructionBanner = document.getElementById('construction-banner');
let bannerTimer;

if (mysteryOval && constructionBanner) {
  mysteryOval.addEventListener('click', () => {
    triggerMoshBurst(34, 420);
    constructionBanner.classList.add('visible');
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => {
      constructionBanner.classList.remove('visible');
    }, 2800);
  });
}

/* Seamless Chamber Loader & Navigation */
function launchSeamlessChamber(url) {
  if (activeChamberFrame) return;
  const iframe = document.createElement('iframe');
  iframe.src = url;
  iframe.allow = 'autoplay';
  iframe.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;border:none;z-index:9999;background:transparent;opacity:0;transition:opacity 0.28s ease;';
  document.body.appendChild(iframe);
  activeChamberFrame = iframe;
  requestAnimationFrame(() => { iframe.style.opacity = '1'; });
  iframe.focus();
}

window.addEventListener('message', (e) => {
  if (e.data === 'neurocol-melting') {
    moshEnergy = 54;
    triggerMoshBurst(52, 1550);
    decodeButtonsSequence(300, 120, 20);
  } else if (e.data === 'neurocol-closed') {
    if (activeChamberFrame) {
      activeChamberFrame.remove();
      activeChamberFrame = null;
    }
    window.focus();
  }
});

buttons.forEach((btn) => {
  btn.addEventListener('click', (e) => {
    const href = btn.getAttribute('href');
    if (!href || href.startsWith('#')) return;
    e.preventDefault();
    triggerMoshBurst(38);

    if (href.indexOf('neurocol.html') !== -1) {
      setTimeout(() => launchSeamlessChamber(href), 160);
    } else {
      setTimeout(() => { window.location.href = href; }, 220);
    }
  });
});

/* Bottom-Left Visit Counter */
const visitCountEl = document.getElementById('visit-count');
if (visitCountEl) {
  let count = parseInt(localStorage.getItem('weindup_visits') || '0', 10) + 1;
  localStorage.setItem('weindup_visits', count);
  visitCountEl.textContent = String(count).padStart(5, '0');
}
