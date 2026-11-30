import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRadio } from '../src/capybara-radio/music.js';

test('радио повторяет один буфер, сохраняет позицию при паузе и не стартует после закрытия', async () => {
  const original = { AudioContext: globalThis.AudioContext, OfflineAudioContext: globalThis.OfflineAudioContext, AudioBuffer: globalThis.AudioBuffer };
  const contexts = [], renders = [];
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime(value) { assert.ok(value > 0); }, setTargetAtTime(value) { this.value = value; } });
  const node = () => ({ gain: param(), frequency: param(), pan: param(), Q: param(), threshold: param(), knee: param(), ratio: param(), connect(target) { return target; }, start(time = 0) { assert.ok(time >= 0); this.started = true; }, stop() { this.stopped = true; } });
  const buffer = () => ({ getChannelData: () => new Float32Array(16), copyToChannel() {} });
  class Context {
    constructor() { this.currentTime = 0; this.state = 'suspended'; this.destination = node(); this.sources = []; this.gains = []; }
    createGain() { const value = node(); this.gains.push(value); return value; }
    createOscillator() { return node(); }
    createBiquadFilter() { return node(); }
    createDynamicsCompressor() { return node(); }
    createStereoPanner() { return node(); }
    createConvolver() { return node(); }
    createBuffer() { return buffer(); }
    createBufferSource() { const source = node(); this.sources.push(source); return source; }
    async resume() { this.state = 'running'; }
    async suspend() { this.state = 'suspended'; }
    async close() { this.state = 'closed'; }
  }
  globalThis.AudioContext = class extends Context { constructor() { super(); contexts.push(this); } };
  globalThis.OfflineAudioContext = class extends Context { startRendering() { return new Promise(resolve => renders.push(() => resolve(buffer()))); } };
  globalThis.AudioBuffer = class { copyToChannel() {} };
  try {
    const radio = createRadio();
    assert.equal(contexts[0].sources.length, 0);
    const first = radio.play();
    await Promise.resolve();
    renders.shift()(); await first;
    const source = contexts[0].sources[0];
    assert.equal(source.loop, true);
    assert.equal(source.started, true);
    contexts[0].currentTime = 19;
    assert.equal(radio.time(), 19, 'анимация получает фактическое время музыки');
    await radio.pause();
    assert.equal(contexts[0].state, 'suspended');
    await radio.play();
    assert.equal(contexts[0].sources.length, 1, 'повторный Play не создаёт второй голос');
    assert.equal(contexts[0].currentTime, 19, 'пауза не сбрасывает позицию');
    radio.volume(0); assert.equal(contexts[0].gains[0].gain.value, 0);
    radio.volume(0.4); assert.equal(contexts[0].gains[0].gain.value, 0.4);
    radio.dispose(); assert.equal(source.stopped, true); assert.equal(contexts[0].state, 'closed');
    const pending = createRadio();
    const playing = pending.play(); await Promise.resolve();
    pending.dispose(); renders.shift()(); await playing;
    assert.equal(contexts[1].sources.length, 0, 'закрытая страница не начинает играть после рендера');
  } finally { Object.assign(globalThis, original); }
});
