let prankCount = 0;
let audioCtx = null;

function setActiveNav(button) {
  document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
  button.classList.add('active');
}

function playPrankSound() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  if (!audioCtx) audioCtx = new AudioContextClass();
  if (audioCtx.state === 'suspended') audioCtx.resume();

  const now = audioCtx.currentTime;
  const notes = [523.25, 493.88, 466.16, 440, 311.13];
  notes.forEach((freq, idx) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const start = now + idx * 0.14;
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, start);
    if (idx === notes.length - 1) {
      osc.frequency.linearRampToValueAtTime(freq - 25, start + 0.4);
    }
    gain.gain.setValueAtTime(0.12, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + (idx === 4 ? 0.5 : 0.13));
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(start);
    osc.stop(start + (idx === 4 ? 0.5 : 0.14));
  });
}

function triggerPrank(customMsg) {
  prankCount++;
  const count = document.getElementById('click-count');
  if (count) count.textContent = prankCount;

  document.getElementById('screen-bait').classList.add('hidden');
  document.getElementById('screen-prank').classList.remove('hidden');

  const container = document.querySelector('.app-container');
  container.classList.remove('shake');
  void container.offsetWidth;
  container.classList.add('shake');

  spinMiniSlot();
  try { playPrankSound(); } catch (error) { console.info('Audio unavailable:', error); }
  if (customMsg) showToast(customMsg + ' — โดนหลอกแล้วจ้า!');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function goHome() {
  document.getElementById('screen-prank').classList.add('hidden');
  document.getElementById('screen-bait').classList.remove('hidden');
  document.querySelectorAll('.nav-item').forEach((item, index) => {
    item.classList.toggle('active', index === 0);
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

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
  if (quote) quote.innerHTML = '“ ' + quotes[Math.floor(Math.random() * quotes.length)];
  spinMiniSlot();
  const container = document.querySelector('.app-container');
  container.classList.remove('shake');
  void container.offsetWidth;
  container.classList.add('shake');
  try { playPrankSound(); } catch (error) {}
  showToast('ฮั่นแน่! กดซ้ำรอบที่ ' + prankCount + ' แล้วนะ 😂');
}

function spinMiniSlot() {
  const reels = document.querySelectorAll('.mini-reels span');
  const symbols = ['7', '🤡', '💩', '55', '❌', '7'];
  if (!reels.length) return;
  let spins = 0;
  const interval = setInterval(() => {
    reels.forEach(reel => reel.textContent = symbols[Math.floor(Math.random() * symbols.length)]);
    spins++;
    if (spins > 10) {
      clearInterval(interval);
      reels.forEach(reel => reel.textContent = '5');
    }
  }, 65);
}

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  window.setTimeout(() => toast.classList.remove('show'), 2600);
}
