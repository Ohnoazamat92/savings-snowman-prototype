// Original 16-bar instrumental, rendered once locally. No streaming service or network.
const BPM = 76;
const BEAT = 60 / BPM;
const BARS = 16;
const DURATION = BARS * 4 * BEAT;
const midi = (note) => 440 * 2 ** ((note - 69) / 12);

async function renderLoop() {
  const rate = 32000;
  const frames = Math.round(DURATION * rate);
  const ctx = new OfflineAudioContext(2, frames * 2, rate);
  const bus = ctx.createGain();
  bus.gain.value = 0.6;
  const warmth = ctx.createBiquadFilter();
  warmth.type = 'lowpass';
  warmth.frequency.value = 5600;
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -18;
  limiter.knee.value = 16;
  limiter.ratio.value = 4;
  bus.connect(warmth).connect(limiter).connect(ctx.destination);

  let seed = 7319;
  const random = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const noise = ctx.createBuffer(1, rate, rate);
  const noiseData = noise.getChannelData(0);
  for (let i = 0; i < noiseData.length; i++) noiseData[i] = random() * 2 - 1;
  const impulse = ctx.createBuffer(2, rate * 2, rate);
  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    for (let i = 0; i < data.length; i++) data[i] = (random() * 2 - 1) * (1 - i / data.length) ** 3;
  }
  const reverb = ctx.createConvolver();
  reverb.buffer = impulse;
  const wet = ctx.createGain();
  wet.gain.value = 0.18;
  reverb.connect(wet).connect(bus);

  function note(n, time, length, volume, kind = 'keys', pan = 0) {
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    const stereo = ctx.createStereoPanner();
    stereo.pan.value = pan;
    osc.type = kind === 'bass' ? 'triangle' : 'sine';
    osc.frequency.value = midi(n);
    env.gain.setValueAtTime(0, time);
    env.gain.linearRampToValueAtTime(volume, time + 0.018);
    env.gain.exponentialRampToValueAtTime(0.0001, time + length);
    osc.connect(env).connect(stereo).connect(bus);
    if (kind !== 'bass') {
      stereo.connect(reverb);
      const tine = ctx.createOscillator();
      const tineEnv = ctx.createGain();
      tine.frequency.value = midi(n) * 2.003;
      tineEnv.gain.setValueAtTime(volume * 0.25, time);
      tineEnv.gain.exponentialRampToValueAtTime(0.0001, time + length * 0.42);
      tine.connect(tineEnv).connect(stereo);
      tine.start(time);
      tine.stop(time + length);
    }
    osc.start(time);
    osc.stop(time + length);
  }
  function drum(time, kind, strength = 1) {
    const env = ctx.createGain();
    env.connect(bus);
    if (kind === 'kick') {
      const osc = ctx.createOscillator();
      osc.frequency.setValueAtTime(115, time);
      osc.frequency.exponentialRampToValueAtTime(42, time + 0.13);
      env.gain.setValueAtTime(0.0001, time);
      env.gain.linearRampToValueAtTime(0.48 * strength, time + 0.006);
      env.gain.exponentialRampToValueAtTime(0.0001, time + 0.32);
      osc.connect(env);
      osc.start(time); osc.stop(time + 0.34);
    } else {
      const source = ctx.createBufferSource();
      const filter = ctx.createBiquadFilter();
      source.buffer = noise;
      filter.type = 'bandpass';
      filter.frequency.value = kind === 'snare' ? 1700 : 6900;
      filter.Q.value = 0.65;
      const duration = kind === 'snare' ? 0.16 : 0.055;
      env.gain.setValueAtTime(0.0001, time);
      env.gain.linearRampToValueAtTime((kind === 'snare' ? 0.2 : 0.055) * strength, time + 0.004);
      env.gain.exponentialRampToValueAtTime(0.0001, time + duration);
      source.connect(filter).connect(env);
      source.start(time); source.stop(time + duration);
    }
  }
  const chords = [[60, 64, 67, 71, 74], [57, 60, 64, 67, 71], [53, 57, 60, 64, 67], [55, 59, 62, 65, 69]];
  const bass = [36, 33, 29, 31];
  const melodies = [[76, 79, 74, 71], [72, 76, 71, 67], [69, 72, 76, 74], [71, 74, 69, 67]];
  // Render two identical cycles and use the second, including tails from the first.
  for (let bar = 0; bar < BARS * 2; bar++) {
    const position = bar % BARS;
    const harmony = Math.floor(position / 2) % 4;
    const start = bar * 4 * BEAT;
    for (const hit of [0, 2.6]) {
      chords[harmony].forEach((n, i) => note(n, start + hit * BEAT + i * 0.012, 2.2, 0.052, 'keys', (i - 2) * 0.13));
    }
    note(bass[harmony], start, BEAT * 1.8, 0.16, 'bass');
    note(bass[harmony] + (position % 2 ? 7 : 0), start + BEAT * 2.5, BEAT * 1.25, 0.11, 'bass');
    for (const b of [0, 2, ...(position % 2 ? [3.5] : [])]) drum(start + b * BEAT, 'kick', b === 3.5 ? 0.55 : 1);
    for (const b of [1.04, 3.04]) drum(start + b * BEAT, 'snare');
    for (let h = 0; h < 8; h++) drum(start + (h * 0.5 + (h % 2 ? 0.08 : 0)) * BEAT, 'hat', h % 2 ? 0.65 : 1);
    if (position % 4 !== 3) {
      melodies[harmony].forEach((n, i) => {
        if (i === 2 && position % 2) return;
        note(n + (position >= 8 && i === 3 ? 12 : 0), start + (0.65 + i * 0.8) * BEAT, 1.8, 0.052, 'keys', 0.25);
      });
    }
  }
  const rendered = await ctx.startRendering();
  const loop = new AudioBuffer({ numberOfChannels: 2, length: frames, sampleRate: rate });
  for (let ch = 0; ch < 2; ch++) loop.copyToChannel(rendered.getChannelData(ch).subarray(frames), ch);
  return loop;
}

export function createRadio() {
  const ctx = new AudioContext();
  const gain = ctx.createGain();
  gain.gain.value = 0.55;
  gain.connect(ctx.destination);
  let bufferPromise;
  let source;
  let startedAt = 0;
  let disposed = false;
  function prepare() {
    bufferPromise ||= renderLoop().catch(error => {
      bufferPromise = undefined;
      throw error;
    });
    return bufferPromise;
  }
  return {
    prepare,
    async play(onUnlocked) {
      // Unlock in the click handler, before the offline render finishes (also on iOS).
      await ctx.resume();
      if (disposed) return;
      onUnlocked?.();
      const buffer = await prepare();
      if (disposed) return;
      if (!source) {
        source = ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        source.connect(gain);
        startedAt = ctx.currentTime;
        source.start();
      }
      await ctx.resume();
    },
    pause: () => ctx.suspend(),
    time: () => source ? Math.max(0, ctx.currentTime - startedAt) : 0,
    duration: () => DURATION,
    volume(value) { gain.gain.setTargetAtTime(value, ctx.currentTime, 0.04); },
    dispose() { disposed = true; source?.stop(); void ctx.close(); },
  };
}
