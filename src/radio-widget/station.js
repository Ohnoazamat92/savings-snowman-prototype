// Durations exclude MP3 encoder padding. All listeners use the same UTC epoch.
export const tracks = [
  { id:'hill', title:'Снежный выходной', src:'assets/capybara-radio/snowy-weekend.mp3', duration:1616842 / 32000 },
  { id:'train', title:'Станция за окном', src:'radio-studies/tracks/night-carriage.mp3', duration:1498537 / 32000,
    position:'76%', alt:'Капибара в наушниках у окна заснеженной станции' },
  { id:'hill', title:'Snowfall Study Lo-Fi', src:'radio-studies/tracks/snowfall-study-radio.mp3', duration:6323499 / 44100 },
  { id:'river', title:'Талая вода', src:'radio-studies/tracks/under-the-ice.mp3', duration:40,
    position:'69%', alt:'Капибара касается лапой воды в зимней реке' },
  { id:'sky', title:'Снег на орбите', src:'radio-studies/tracks/orbit-in-snow.mp3', duration:60,
    position:'68%', alt:'Капибара сидит на снегу под дугой звёзд' },
];
export const cycle = tracks.reduce((sum, track) => sum + track.duration, 0);

export function onAir(now = Date.now()) {
  let offset = (now / 1000) % cycle;
  for (const [index, track] of tracks.entries()) {
    if (offset < track.duration) return { track, offset, next:tracks[(index + 1) % tracks.length] };
    offset -= track.duration;
  }
  return { track:tracks[0], offset:0, next:tracks[1] };
}

export function createStation(audio, base, update, clock = Date.now) {
  let current, timer, preload, listening = false, active = false;
  function play() {
    const requested = current;
    if (audio.error) audio.load();
    audio.play().catch(error => {
      if (error.name !== 'AbortError' && current === requested && active) {
        listening = false;
        update(requested, false, true);
      }
    });
  }
  function sync() {
    if (!active) return;
    const {track, offset, next} = onAir(clock());
    const changed = track !== current;
    if (changed) {
      current = track;
      audio.loop = false;
      audio.src = base + track.src;
      update(track, listening, false);
      preload = null;
    }
    if (changed || (listening && audio.readyState >= 1 && Math.abs(audio.currentTime - offset) > .75)) {
      audio.currentTime = offset;
    }
    if (changed && listening) play();
    const remaining = track.duration - offset;
    if (remaining < 6 && !preload) {
      preload = new Audio();
      preload.preload = 'auto';
      preload.src = base + next.src;
    }
    clearTimeout(timer);
    timer = setTimeout(sync, Math.min(1000, Math.ceil(remaining * 1000) + 5));
  }
  function failed() {
    if (!active || !listening) return;
    listening = false;
    update(current, false, true);
  }
  function externalPause() {
    if (listening && audio.paused && !audio.ended && !audio.error && audio.readyState > 0) {
      listening = false;
      update(current, false, false);
    }
  }
  function open(sound) {
    if (active) return;
    active = true;
    audio.addEventListener('loadedmetadata', sync);
    audio.addEventListener('error', failed);
    audio.addEventListener('pause', externalPause);
    document.addEventListener('visibilitychange', sync);
    window.addEventListener('pageshow', sync);
    sync();
    if (sound) setSound(true);
  }
  function setSound(value) {
    if (!active) return;
    sync();
    listening = value;
    // The station clock and video keep running even when the device suspends audio.
    if (value) {
      audio.currentTime = onAir(clock()).offset;
      play();
    } else audio.pause();
    update(current, value, false);
  }
  function close() {
    active = listening = false;
    clearTimeout(timer);
    audio.removeEventListener('loadedmetadata', sync);
    audio.removeEventListener('error', failed);
    audio.removeEventListener('pause', externalPause);
    document.removeEventListener('visibilitychange', sync);
    window.removeEventListener('pageshow', sync);
    audio.pause();
    preload = current = null;
  }
  return { open, setSound, close };
}
