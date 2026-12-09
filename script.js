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

/* Synthesized Web Audio API Glitch Burst */
let audioCtx = null;
function playGlitchSound() {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const now = audioCtx.currentTime;

    const bufferSize = audioCtx.sampleRate * 0.18;
    const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.45));
    }
    const whiteNoise = audioCtx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;

    const noiseFilter = audioCtx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.setValueAtTime(1400, now);
    noiseFilter.Q.value = 3.5;

    const noiseGain = audioCtx.createGain();
    noiseGain.gain.setValueAtTime(0.22, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    whiteNoise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(audioCtx.destination);
    whiteNoise.start(now);

    const osc = audioCtx.createOscillator();
    const oscGain = audioCtx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(68, now + 0.22);

    oscGain.gain.setValueAtTime(0.14, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    osc.connect(oscGain);
    oscGain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.22);
  } catch (e) {}
}

/* Glitch Scramble Reveal for Orbital Nodes */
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

/* Floating Terminal Toast for Locked Modules */
const glitchToast = document.createElement('div');
glitchToast.className = 'glitch-toast';
glitchToast.textContent = '// ACCESS_DENIED :: UNDER CONSTRUCTION';
document.body.appendChild(glitchToast);
let toastTimer;

buttons.forEach((btn) => {
  btn.addEventListener('click', (e) => {
    const href = btn.getAttribute('href');
    if (!href) return;
    if (href === '#construction') {
      e.preventDefault();
      playGlitchSound();
      triggerMoshBurst(44, 520);
      glitchToast.classList.add('active');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => glitchToast.classList.remove('active'), 2200);
      return;
    }
    e.preventDefault();
    triggerMoshBurst(38);

    if (href.indexOf('neurocol.html') !== -1) {
      setTimeout(() => launchSeamlessChamber(href), 160);
    } else {
      setTimeout(() => { window.location.href = href; }, 220);
    }
  });
});

/* Interactive Centerpiece: Clicking WEINDUP triggers a mosh surge & node re-scramble */
if (logoStage) {
  logoStage.style.cursor = 'pointer';
  logoStage.addEventListener('click', () => {
    playGlitchSound();
    triggerMoshBurst(48, 650);
    decodeButtonsSequence(80, 90, 12);
  });
}

/* Global Cloudflare Visit Counter with Datamosh Decode Effect */
function scrambleRevealCounter(el, finalText) {
  const glyphs = '█▓▒░#@$%&*01/\\<>';
  const totalFrames = 18;
  let frame = 0;

  el.classList.add('glitch-spike');
  triggerMoshBurst(16, 300);

  const interval = setInterval(() => {
    frame++;
    const revealCount = Math.floor((frame / totalFrames) * finalText.length);
    let out = '';
    for (let i = 0; i < finalText.length; i++) {
      if (i < revealCount) out += finalText[i];
      else out += glyphs[Math.floor(Math.random() * glyphs.length)];
    }
    el.textContent = out;

    if (frame >= totalFrames) {
      clearInterval(interval);
      el.textContent = finalText;
      el.classList.remove('glitch-spike');
    }
  }, 38);
}

async function initGlobalVisitCounter() {
  const visitCountEl = document.getElementById('visit-count');
  if (!visitCountEl) return;

  const WORKER_URL = 'https://weindup-counter.deanweindling.workers.dev';
  const alreadyCounted = sessionStorage.getItem('weindup_session_counted');

  try {
    const response = await fetch(WORKER_URL, {
      method: alreadyCounted ? 'GET' : 'POST',
      mode: 'cors',
    });

    if (!response.ok) throw new Error('Worker response not OK');

    const data = await response.json();
    sessionStorage.setItem('weindup_session_counted', '1');

    const formatted = String(data.visits).padStart(5, '0');
    scrambleRevealCounter(visitCountEl, formatted);
  } catch (err) {
    visitCountEl.textContent = 'ERR//00';
  }
}

initGlobalVisitCounter();
