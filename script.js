const tracks = [
  { title: "Heart Scar v2", artist: "MKKL", duration: "3:07", src: "assets/tracks/blueside rockstar  heart scar v2 (Audio).mp3" },
  { title: "Bawat Sandali", artist: "MKKL", duration: "3:47", src: "assets/tracks/MKKL - Bawat Sandali (Official Audio).mp3" },
  { title: "Crushmate", artist: "MKKL", duration: "2:49", src: "assets/tracks/MKKL - Crushmate.mp3" },
  { title: "Pakipot", artist: "MKKL", duration: "2:28", src: "assets/tracks/MKKL - NADINE (Pakipot).mp3" },
  { title: "Lambing", artist: "MKKL", duration: "3:48", src: "assets/tracks/MKKL - Lambing.mp3" },
  { title: "2Time", artist: "MKKL", duration: "3:22", src: "assets/tracks/MKKL - 2 Time (prod. Destiny).mp3" },
  { title: "Hindi Magbabago", artist: "MKKL", duration: "4:29", src: "assets/tracks/MKKL - Hindi Magbabago (Official Audio).mp3" },
  { title: "Magandang Nilalang", artist: "MKKL", duration: "4:15", src: "assets/tracks/MKKL - Magandang Nilalang.mp3" },
  { title: "Paritawa", artist: "MKKL", duration: "3:25", src: "assets/tracks/MKKL - Paritawa.mp3" }
];

let currentIndex = 0;
let isShuffle = false;
let isRepeat = false;

const audioEl = document.getElementById('audioEl');
const trackListEl = document.getElementById('trackList');
const mainPlayBtn = document.getElementById('mainPlayBtn');
const mainPlayIcon = document.getElementById('mainPlayIcon');
const nowTitle = document.getElementById('nowTitle');
const nowArtist = document.getElementById('nowArtist');
const progressFill = document.getElementById('progressFill');
const progressTrack = document.getElementById('progressTrack');
const timeBadge = document.getElementById('timeBadge');
const bigTimeBadge = document.getElementById('bigTimeBadge');
const shuffleBtn = document.getElementById('shuffleBtn');
const repeatBtn = document.getElementById('repeatBtn');

const ICON_PLAY = '<path d="M8 5v14l11-7z"/>';
const ICON_PAUSE = '<path d="M6 5h4v14H6zM14 5h4v14h-4z"/>';

function fmtTime(sec){
  if (isNaN(sec) || sec === Infinity) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function renderTrackList(){
  trackListEl.innerHTML = tracks.map((t, i) => `
    <div class="track-row ${i === currentIndex ? 'playing' : ''}" data-index="${i}">
      <div class="track-num">${i === currentIndex && !audioEl.paused ? '&#9658;' : i + 1}</div>
      <div class="track-info">
        <span class="track-title">${t.title}</span>
        <span class="track-dur">${t.duration}</span>
      </div>
      <div class="track-actions">
        <button class="btn-row-play" data-index="${i}" aria-label="Play ${t.title}">
          <svg viewBox="0 0 24 24" fill="currentColor">${i === currentIndex && !audioEl.paused ? ICON_PAUSE : ICON_PLAY}</svg>
        </button>
      </div>
    </div>
  `).join('');

  trackListEl.querySelectorAll('.track-row').forEach(row => {
    row.addEventListener('click', (e) => {
      if (e.target.closest('.btn-info')) return;
      const idx = parseInt(row.dataset.index, 10);
      if (idx === currentIndex){
        togglePlay();
      } else {
        loadTrack(idx, true);
      }
    });
  });

  trackListEl.querySelectorAll('.btn-row-play').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = parseInt(btn.dataset.index, 10);
      if (idx === currentIndex){
        togglePlay();
      } else {
        loadTrack(idx, true);
      }
    });
  });
}

function loadTrack(index, autoplay){
  currentIndex = (index + tracks.length) % tracks.length;
  const t = tracks[currentIndex];
  audioEl.src = t.src;
  nowTitle.textContent = t.title;
  nowArtist.textContent = t.artist;
  progressFill.style.width = '0%';
  timeBadge.textContent = `0:00 / ${t.duration}`;
  bigTimeBadge.textContent = `0:00 / ${t.duration}`;
  renderTrackList();

  if (autoplay){
    audioEl.play().catch(() => {
      console.warn('Could not play — check that', t.src, 'exists.');
    });
  }
}

function togglePlay(){
  if (audioEl.paused){
    audioEl.play().catch(() => {
      alert(`Couldn't play "${tracks[currentIndex].title}". Make sure the file ${tracks[currentIndex].src} exists in your songs folder.`);
    });
  } else {
    audioEl.pause();
  }
}

mainPlayBtn.addEventListener('click', togglePlay);

audioEl.addEventListener('play', () => {
  mainPlayIcon.innerHTML = ICON_PAUSE;
  renderTrackList();
});
audioEl.addEventListener('pause', () => {
  mainPlayIcon.innerHTML = ICON_PLAY;
  renderTrackList();
});

audioEl.addEventListener('timeupdate', () => {
  const pct = audioEl.duration ? (audioEl.currentTime / audioEl.duration) * 100 : 0;
  progressFill.style.width = pct + '%';
  const label = `${fmtTime(audioEl.currentTime)} / ${fmtTime(audioEl.duration) !== '0:00' ? fmtTime(audioEl.duration) : tracks[currentIndex].duration}`;
  timeBadge.textContent = label;
  bigTimeBadge.textContent = label;
});

audioEl.addEventListener('ended', () => {
  if (isRepeat){
    audioEl.currentTime = 0;
    audioEl.play();
  } else {
    playNext();
  }
});

progressTrack.addEventListener('click', (e) => {
  const rect = progressTrack.getBoundingClientRect();
  const pct = (e.clientX - rect.left) / rect.width;
  if (audioEl.duration){
    audioEl.currentTime = pct * audioEl.duration;
  }
});

function playNext(){
  if (isShuffle){
    let idx;
    do { idx = Math.floor(Math.random() * tracks.length); } while (idx === currentIndex && tracks.length > 1);
    loadTrack(idx, true);
  } else {
    loadTrack(currentIndex + 1, true);
  }
}
function playPrev(){
  loadTrack(currentIndex - 1, true);
}

document.getElementById('nextBtn').addEventListener('click', playNext);
document.getElementById('prevBtn').addEventListener('click', playPrev);

shuffleBtn.addEventListener('click', () => {
  isShuffle = !isShuffle;
  shuffleBtn.classList.toggle('active-toggle', isShuffle);
});
repeatBtn.addEventListener('click', () => {
  isRepeat = !isRepeat;
  repeatBtn.classList.toggle('active-toggle', isRepeat);
});

// init
loadTrack(0, false);

//dark&light mode
const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');
const ICON_MOON = '<path d="M12 3a9 9 0 109 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 01-4.4 2.26 5.403 5.403 0 01-5.4-5.4c0-1.81.91-3.4 2.26-4.4-.44-.06-.9-.1-1.36-.1z"/>';
const ICON_SUN = '<path d="M12 7a5 5 0 100 10 5 5 0 000-10zm0-5a1 1 0 011 1v2a1 1 0 11-2 0V3a1 1 0 011-1zm0 17a1 1 0 011 1v2a1 1 0 11-2 0v-2a1 1 0 011-1zm10-8a1 1 0 01-1 1h-2a1 1 0 110-2h2a1 1 0 011 1zM5 12a1 1 0 01-1 1H2a1 1 0 110-2h2a1 1 0 011 1zm12.66-6.66a1 1 0 010 1.42l-1.42 1.41a1 1 0 11-1.41-1.41l1.41-1.42a1 1 0 011.42 0zM6.76 17.83a1 1 0 010 1.42l-1.42 1.41a1 1 0 11-1.41-1.41l1.41-1.42a1 1 0 011.42 0zm11.9 1.42a1 1 0 01-1.42 0l-1.41-1.42a1 1 0 111.41-1.41l1.42 1.41a1 1 0 010 1.42zM7.17 6.76a1 1 0 01-1.42 0L4.34 5.34a1 1 0 111.41-1.41l1.42 1.41a1 1 0 010 1.42z"/>';

function applyTheme(mode){
  document.body.classList.toggle('cinema-mode', mode === 'dark');
  themeIcon.innerHTML = mode === 'dark' ? ICON_SUN : ICON_MOON;
  localStorage.setItem('playerTheme', mode);
}

themeToggle.addEventListener('click', () => {
  const isDark = document.body.classList.contains('cinema-mode');
  applyTheme(isDark ? 'light' : 'dark');
});

applyTheme(localStorage.getItem('playerTheme') || 'light');


//volume-mode
const muteBtn = document.getElementById('muteBtn');
const volumeIcon = document.getElementById('volumeIcon');
const volumeSlider = document.getElementById('volumeSlider');

const ICON_VOL_HIGH = '<path d="M3 10v4h4l5 5V5L7 10H3zm13.5 2A4.5 4.5 0 0014 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>';
const ICON_VOL_LOW = '<path d="M3 10v4h4l5 5V5L7 10H3zm11 2a2 2 0 00-.5-1.3v2.6A2 2 0 0014 12z"/>';
const ICON_VOL_MUTE = '<path d="M16.5 12A4.5 4.5 0 0014 7.97v1.79l2.48 2.48c.02-.08.02-.16.02-.24zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51A8.796 8.796 0 0021 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a8.99 8.99 0 003.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4l-1.88 1.88L12 7.76V4z"/>';

audioEl.volume = volumeSlider.value / 100;

volumeSlider.addEventListener('input', () => {
  audioEl.volume = volumeSlider.value / 100;
  audioEl.muted = false;
  updateVolumeIcon();
});

muteBtn.addEventListener('click', () => {
  audioEl.muted = !audioEl.muted;
  updateVolumeIcon();
});

function updateVolumeIcon(){
  if (audioEl.muted || audioEl.volume === 0){
    volumeIcon.innerHTML = ICON_VOL_MUTE;
  } else if (audioEl.volume < 0.5){
    volumeIcon.innerHTML = ICON_VOL_LOW;
  } else {
    volumeIcon.innerHTML = ICON_VOL_HIGH;
  }
}