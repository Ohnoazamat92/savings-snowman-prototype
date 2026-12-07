import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {tracks, onAir, cycle, createStation} from '../src/radio-widget/station.js';

test('Эфир без реки и «Талой воды», файлы, границы и повтор совпадают', () => {
  assert.deepEqual(new Set(tracks.map(t=>t.id)), new Set(['hill','train','sky']));
  assert.ok(tracks.every(t => !t.src.includes('under-the-ice') && t.title !== 'Талая вода'));
  let start = 0;
  for (const [i, track] of tracks.entries()) {
    assert.ok(existsSync('public/'+track.src));
    if (track.id !== 'hill') for (const ext of ['webp','mp4']) {
      assert.ok(existsSync('public/radio-studies/'+track.id+'.'+ext));
    }
    const now = onAir(start*1000 + 1);
    assert.equal(now.track,track);
    assert.equal(now.next,tracks[(i+1)%tracks.length]);
    start += track.duration;
    assert.equal(onAir(start*1000 - 1).track,track);
  }
  assert.equal(onAir(cycle*1000 + 1).track,tracks[0]);
  assert.ok(Math.abs(onAir(cycle*1000 + 21900).offset - 21.9) < .001);
});

test('Звук возвращается к эфиру после смены трека, сворачивание не перезапускает аудио', t => {
  const original = {window:globalThis.window, document:globalThis.document, Audio:globalThis.Audio};
  globalThis.window = new EventTarget();
  globalThis.document = new EventTarget();
  globalThis.Audio = class {};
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
  station.setSound(false);
  time+=51000;
  document.dispatchEvent(new Event('visibilitychange'));
  assert.equal(state.track,tracks[1]);
  assert.equal(state.sound,false);
  assert.equal(plays,1);
  time+=12000;
  station.setSound(true);
  assert.equal(audio.currentTime,onAir(time).offset);
  assert.equal(plays,2);
  time+=60000;
  window.dispatchEvent(new Event('pageshow'));
  assert.equal(state.track,tracks[2]);
  assert.equal(plays,3);
  station.close();
  assert.ok(audio.paused);
  time+=95000;
  document.dispatchEvent(new Event('visibilitychange'));
  assert.equal(plays,3);
  station.open(false);
  assert.equal(state.sound,false);
  assert.equal(plays,3);
});
