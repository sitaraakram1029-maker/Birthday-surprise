let candlesBlown = false;
let audioCtx = null;
let bgInterval = null;
let musicEnabled = false;
let melodyTimer = null;

function initAudio() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

function playTone(freq, duration, type = 'sine', volume = 0.08, delay = 0) {
  if (!audioCtx) return;

  const startTime = audioCtx.currentTime + delay;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start(startTime);
  osc.stop(startTime + duration + 0.03);
}

// Soft background pad loop
function startBackgroundMusic() {
  if (bgInterval) return;

  const chords = [
    [261.63, 329.63, 392.00], // C major
    [220.00, 261.63, 329.63], // A minor
    [174.61, 220.00, 261.63], // F major
    [196.00, 246.94, 392.00]  // G major
  ];
  let step = 0;

  const playChord = () => {
    if (!musicEnabled || !audioCtx) return;
    const chord = chords[step % chords.length];
    chord.forEach((freq, idx) => {
      playTone(freq, 1.5, 'sine', 0.025, idx * 0.06);
    });
    step++;
  };

  playChord();
  bgInterval = setInterval(playChord, 1600);
}

function stopBackgroundMusic() {
  if (bgInterval) {
    clearInterval(bgInterval);
    bgInterval = null;
  }
}

// Happy Birthday melody
function playHappyBirthdayTune() {
  initAudio();

  const tempo = 0.36;
  const notes = [
    [261.63, 0.75], [261.63, 0.25], [293.66, 1], [261.63, 1], [349.23, 1], [329.63, 2],
    [261.63, 0.75], [261.63, 0.25], [293.66, 1], [261.63, 1], [392.00, 1], [349.23, 2],
    [261.63, 0.75], [261.63, 0.25], [523.25, 1], [440.00, 1], [349.23, 1], [329.63, 1], [293.66, 2],
    [466.16, 0.75], [466.16, 0.25], [440.00, 1], [349.23, 1], [392.00, 1], [349.23, 2.2]
  ];

  if (melodyTimer) {
    clearTimeout(melodyTimer);
  }

  let currentDelay = 0;
  notes.forEach(([freq, beats]) => {
    const dur = beats * tempo;
    playTone(freq, dur * 0.92, 'triangle', 0.09, currentDelay);
    currentDelay += dur;
  });

  melodyTimer = setTimeout(() => {
    if (musicEnabled) startBackgroundMusic();
  }, currentDelay * 1000 + 300);
}

function playGiftChime() {
  initAudio();
  const fanfare = [523.25, 659.25, 783.99, 1046.50];
  fanfare.forEach((freq, i) => {
    playTone(freq, 0.45, 'triangle', 0.08, i * 0.11);
  });
}

function updateMusicButton() {
  const btn = document.getElementById('musicBtn');
  if (!btn) return;
  btn.textContent = musicEnabled ? '🔊 Music: On' : '🎵 Music: Off';
  btn.classList.toggle('playing', musicEnabled);
}

function toggleMusic() {
  initAudio();
  musicEnabled = !musicEnabled;
  updateMusicButton();

  if (musicEnabled) {
    startBackgroundMusic();
  } else {
    stopBackgroundMusic();
    if (melodyTimer) {
      clearTimeout(melodyTimer);
      melodyTimer = null;
    }
  }
}

function nextScreen(screenNumber) {
  initAudio();
  if (!musicEnabled) {
    musicEnabled = true;
    updateMusicButton();
  }
  startBackgroundMusic();

  const cards = document.querySelectorAll('.card');
  cards.forEach(card => card.classList.remove('active'));
  document.getElementById('screen' + screenNumber).classList.add('active');
}

function blowCandles() {
  if (candlesBlown) return;
  candlesBlown = true;

  const candlesRow = document.getElementById('candlesRow');
  const blowBtn = document.getElementById('blowBtn');
  const giftNavBtn = document.getElementById('giftNavBtn');
  const cakeStatus = document.getElementById('cakeStatus');

  candlesRow.classList.add('blown');
  blowBtn.disabled = true;
  blowBtn.style.opacity = '0.6';
  cakeStatus.innerText = 'Wish maangi? Ab apna gift kholein! 🎉';
  giftNavBtn.classList.remove('hidden');

  stopBackgroundMusic();
  playHappyBirthdayTune();
  startConfetti();
}

document.addEventListener('DOMContentLoaded', () => {
  const candlesRow = document.getElementById('candlesRow');
  if (candlesRow) {
    candlesRow.addEventListener('click', blowCandles);
  }
  updateMusicButton();
});

function openGift() {
  const giftBox = document.getElementById('giftBox');
  const heading = document.getElementById('gift-heading');
  const surpriseMessage = document.getElementById('surpriseMessage');

  giftBox.innerHTML = '🎊';
  giftBox.style.animation = 'bounce 1s infinite';
  heading.innerText = 'Yayy! Happy Birthday!';
  surpriseMessage.classList.remove('hidden');

  playGiftChime();
  startConfetti();
}

function restart() {
  candlesBlown = false;

  const candlesRow = document.getElementById('candlesRow');
  const blowBtn = document.getElementById('blowBtn');
  const giftNavBtn = document.getElementById('giftNavBtn');
  const cakeStatus = document.getElementById('cakeStatus');

  candlesRow.classList.remove('blown');
  blowBtn.disabled = false;
  blowBtn.style.opacity = '1';
  cakeStatus.innerText = 'Candles par tap karein ya neeche button dabayein!';
  giftNavBtn.classList.add('hidden');

  document.getElementById('giftBox').innerHTML = '🎁';
  document.getElementById('giftBox').style.animation = 'shake 1.8s infinite';
  document.getElementById('gift-heading').innerText = 'Tap the Gift to Open!';
  document.getElementById('surpriseMessage').classList.add('hidden');

  stopConfetti();
  nextScreen(1);
}

// Confetti Effect
const canvas = document.getElementById('confetti');
const ctx = canvas.getContext('2d');
let particles = [];
let animationId;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function createParticles() {
  particles = [];
  const colors = ['#ff4b72', '#ffd166', '#06d6a0', '#118ab2', '#a18cd1', '#ffffff'];
  for (let i = 0; i < 120; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height - canvas.height,
      r: Math.random() * 6 + 4,
      d: Math.random() * 4 + 2,
      color: colors[Math.floor(Math.random() * colors.length)]
    });
  }
}

function drawConfetti() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach((p, index) => {
    ctx.beginPath();
    ctx.fillStyle = p.color;
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();

    p.y += p.d;
    p.x += Math.sin(p.y * 0.02);

    if (p.y > canvas.height) {
      particles[index].y = -10;
      particles[index].x = Math.random() * canvas.width;
    }
  });
  animationId = requestAnimationFrame(drawConfetti);
}

function startConfetti() {
  stopConfetti();
  createParticles();
  drawConfetti();
}

function stopConfetti() {
  cancelAnimationFrame(animationId);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}