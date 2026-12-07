import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {tracks, onAir, cycle, createStation} from '../src/radio-widget/station.js';

test('В превью повторяется только Snowfall Study Lo-Fi на снежном холме', () => {
  assert.equal(tracks.length, 1);
  const [track] = tracks;
  assert.equal(track.id, 'hill');
  assert.equal(track.title, 'Snowfall Study Lo-Fi');
  assert.equal(track.src, 'radio-studies/tracks/snowfall-study-radio.mp3');
  assert.ok(existsSync('public/'+track.src));
  assert.ok(existsSync('public/assets/capybara-radio/winter.png'));
  assert.equal(onAir(cycle*1000 - 1).next, track);
  assert.equal(onAir(cycle*1000 + 1).track, track);
  assert.ok(Math.abs(onAir(cycle*1000 + 21900).offset - 21.9) < .001);
});

test('Повтор без перезапуска плеера, возврат к эфиру после выключения звука', t => {
  const original = {window:globalThis.window, document:globalThis.document, Audio:globalThis.Audio};
  globalThis.window = new EventTarget();
  globalThis.document = new EventTarget();
  globalThis.Audio = class { constructor() { assert.fail('Повтор не требует второго аудиофайла'); } };
  let time = 10000, plays = 0, state;
  const audio = Object.assign(new EventTarget(), {
    readyState:4, currentTime:0, paused:true,
    async play(){ plays++; this.paused=false; },
    pause(){ this.paused=true; this.dispatchEvent(new Event('pause')); }
  });
  const station = createStation(audio, './', (track, sound) => {state={track,sound}}, () => time);
  t.after(() => { station.close(); Object.assign(globalThis,original); });
  station.open(true);
  station.open(false);
  assert.equal(audio.currentTime,10);
  assert.equal(plays,1);
  assert.equal(audio.loop,true);
  time = cycle*1000 - 2000;
  window.dispatchEvent(new Event('pageshow'));
  station.setSound(false);
  time+=51000;
  document.dispatchEvent(new Event('visibilitychange'));
  assert.equal(state.track,tracks[0]);
  assert.equal(state.sound,false);
  assert.equal(plays,1);
  time+=12000;
  station.setSound(true);
  assert.equal(audio.currentTime,onAir(time).offset);
  assert.equal(plays,2);
  time+=cycle*1000 + 1000;
  window.dispatchEvent(new Event('pageshow'));
  assert.equal(state.track,tracks[0]);
  assert.equal(audio.currentTime,onAir(time).offset);
  assert.equal(plays,2);
  station.close();
  assert.ok(audio.paused);
  time+=95000;
  document.dispatchEvent(new Event('visibilitychange'));
  assert.equal(plays,2);
  station.open(false);
  assert.equal(state.sound,false);
  assert.equal(plays,2);
});
