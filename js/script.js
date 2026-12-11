
let prankCount = 0;
let audioCtx = null;

// ==========================================
// MUSIC SETTINGS
// ==========================================

// Home music: youtube1.mp3 (00:03 - 00:15)
const HOME_START = 3;
const HOME_END = 15;
const homeMusic = document.getElementById('homeMusic');

// Prank music: youtube.mp3 (00:29 - 00:43)
const HOOK_START = 29;
const HOOK_END = 43;
const hookMusic = document.getElementById('hookMusic');


// ==========================================
// NAVIGATION
// ==========================================

function setActiveNav(button) {
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.remove('active');
  });

  button.classList.add('active');
}


// ==========================================
// HOME MUSIC
// youtube1.mp3 | 00:03 - 00:15
// Play after first user interaction
// ==========================================

let homeMusicStarted = false;
let homeMusicPending = false;

function playHomeMusic() {
  if (!homeMusic || homeMusicStarted || homeMusicPending) return;

  homeMusicPending = true;
  homeMusic.pause();

  const startPlayback = () => {
    homeMusic.currentTime = HOME_START;

    homeMusic.play()
      .then(() => {
        homeMusicStarted = true;
        homeMusicPending = false;
      })
      .catch(error => {
        homeMusicPending = false;
        console.warn('Home music playback failed:', error);
      });
  };

  if (homeMusic.readyState >= 1) {
    startPlayback();
  } else {
    homeMusic.addEventListener(
      'loadedmetadata',
      startPlayback,
      { once: true }
    );

    homeMusic.load();
  }
}

// Start music on first click or touch anywhere
function startMusicOnFirstInteraction() {
  if (homeMusicStarted) return;

  playHomeMusic();

  document.removeEventListener(
    'click',
    startMusicOnFirstInteraction
  );

  document.removeEventListener(
    'touchstart',
    startMusicOnFirstInteraction
  );

  document.removeEventListener(
    'keydown',
    startMusicOnFirstInteraction
  );
}

document.addEventListener(
  'click',
  startMusicOnFirstInteraction
);

document.addEventListener(
  'touchstart',
  startMusicOnFirstInteraction
);

document.addEventListener(
  'keydown',
  startMusicOnFirstInteraction
);


// Stop home music at 00:15
if (homeMusic) {
  homeMusic.addEventListener('timeupdate', () => {
    if (homeMusic.currentTime >= HOME_END) {
      homeMusic.pause();
      homeMusic.currentTime = HOME_START;
    }
  });
}

function stopHomeMusic() {
  if (!homeMusic) return;

  homeMusic.pause();
  homeMusic.currentTime = 0;
}


// ==========================================
// PRANK MUSIC
// youtube.mp3 | 00:29 - 00:43
// ==========================================

function playHook() {
  if (!hookMusic) return;

  hookMusic.pause();

  const startPlayback = () => {
    hookMusic.currentTime = HOOK_START;

    hookMusic.play().catch(error => {
      console.warn('Prank music playback failed:', error);
    });
  };

  if (hookMusic.readyState >= 1) {
    startPlayback();
  } else {
    hookMusic.addEventListener(
      'loadedmetadata',
      startPlayback,
      { once: true }
    );

    hookMusic.load();
  }
}

// Stop prank music at 00:43
if (hookMusic) {
  hookMusic.addEventListener('timeupdate', () => {
    if (hookMusic.currentTime >= HOOK_END) {
      hookMusic.pause();
      hookMusic.currentTime = HOOK_START;
    }
  });
}

function stopHook() {
  if (!hookMusic) return;

  hookMusic.pause();
  hookMusic.currentTime = 0;
}


// ==========================================
// PRANK SOUND EFFECT
// ==========================================

function playPrankSound() {
  const AudioContextClass =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) return;

  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }

  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }

  const now = audioCtx.currentTime;
  const notes = [523.25, 493.88, 466.16, 440, 311.13];

  notes.forEach((freq, idx) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const start = now + idx * 0.14;

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, start);

    if (idx === notes.length - 1) {
      osc.frequency.linearRampToValueAtTime(
        freq - 25,
        start + 0.4
      );
    }

    gain.gain.setValueAtTime(0.12, start);

    gain.gain.exponentialRampToValueAtTime(
      0.001,
      start + (idx === 4 ? 0.5 : 0.13)
    );

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(start);
    osc.stop(start + (idx === 4 ? 0.5 : 0.14));
  });
}


// ==========================================
// TRIGGER PRANK
// ==========================================

function triggerPrank(customMsg) {
  prankCount++;

  const count = document.getElementById('click-count');

  if (count) {
    count.textContent = prankCount;
  }

  document.getElementById('screen-bait').classList.add('hidden');
  document.getElementById('screen-prank').classList.remove('hidden');

  const container = document.querySelector('.app-container');

  container.classList.remove('shake');
  void container.offsetWidth;
  container.classList.add('shake');

  spinMiniSlot();

  // Stop home music before playing prank music
  stopHomeMusic();

  try {
    playPrankSound();
    playHook();
  } catch (error) {
    console.info('Audio unavailable:', error);
  }

  if (customMsg) {
    showToast(customMsg + ' — โดนหลอกแล้วจ้า!');
  }

  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
}


// ==========================================
// GO HOME
// ==========================================

function goHome() {
  document.getElementById('screen-prank').classList.add('hidden');
  document.getElementById('screen-bait').classList.remove('hidden');

  document.querySelectorAll('.nav-item').forEach((item, index) => {
    item.classList.toggle('active', index === 0);
  });

  stopHook();

  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
}


// ==========================================
// PRANK AGAIN
// ==========================================

function prankAgain() {
  const quotes = [
    'ชีวิตติดลบ<br><span>แต่ยังเลือกกดเข้ามาอีก</span>”',
    'เตือนแล้วไม่ฟัง<br><span>ยังจะกดซ้ำอีกนะ 555</span>”',
    'ความหวังหมู่บ้าน<br><span>หวังลม ๆ แล้ง ๆ</span>”',
    'โอนไวไม่เท่า<br><span>กดไวแล้วโดนแกง</span>”',
    'พักก่อนพี่ชาย<br><span>ไม่มีแจกจริงหรอกจ้า!</span>”'
  ];

  prankCount++;

  const quote = document.querySelector('.quote-section blockquote');

  if (quote) {
    quote.innerHTML =
      '“ ' + quotes[Math.floor(Math.random() * quotes.length)];
  }

  spinMiniSlot();

  const container = document.querySelector('.app-container');

  container.classList.remove('shake');
  void container.offsetWidth;
  container.classList.add('shake');

  try {
    playPrankSound();
    playHook();
  } catch (error) {
    console.info('Audio unavailable:', error);
  }

  showToast(
    'ฮั่นแน่! กดซ้ำรอบที่ ' + prankCount + ' แล้วนะ 😂'
  );
}


// ==========================================
// MINI SLOT MACHINE
// ==========================================

function spinMiniSlot() {
  const reels = document.querySelectorAll('.mini-reels span');
  const symbols = ['7', '🤡', '💩', '55', '❌', '7'];

  if (!reels.length) return;

  let spins = 0;

  const interval = setInterval(() => {
    reels.forEach(reel => {
      reel.textContent =
        symbols[Math.floor(Math.random() * symbols.length)];
    });

    spins++;

    if (spins > 10) {
      clearInterval(interval);

      reels.forEach(reel => {
        reel.textContent = '5';
      });
    }
  }, 65);
}


// ==========================================
// TOAST MESSAGE
// ==========================================

function showToast(message) {
  const toast = document.getElementById('toast');

  if (!toast) return;

  toast.textContent = message;
  toast.classList.add('show');

  window.setTimeout(() => {
    toast.classList.remove('show');
  }, 2600);
}
