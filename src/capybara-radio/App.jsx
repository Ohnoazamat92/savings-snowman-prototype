import React, { useEffect, useEffectEvent, useRef, useState } from 'react';
import { createRadio } from './music.js';
import { Scene } from './Scene.jsx';

const asset = (name) => `${import.meta.env.BASE_URL}assets/${name}`;
const timestamp = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
export function App() {
  const radio = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const openFromWidget = useEffectEvent(() => {
    if (!playing && !busy) void toggle();
  });
  useEffect(() => {
    const frame = window.frameElement;
    function open() {
      delete frame.dataset.startOnOpen;
      openFromWidget();
    }
    if (frame) {
      frame.addEventListener('radio-open', open);
      if (frame.dataset.startOnOpen) open();
    }
    const warmup = frame && setTimeout(() => {
      try {
        radio.current ||= createRadio();
        void radio.current.prepare().catch(() => {});
      } catch { /* Playback can retry preparation on demand. */ }
    }, 0);
    return () => {
      clearTimeout(warmup);
      frame?.removeEventListener('radio-open', open);
      radio.current?.dispose();
      radio.current = null;
    };
  }, []);
  useEffect(() => {
    if (!playing) return;
    const update = () => {
      const length = radio.current.duration();
      setDuration(length);
      setElapsed(radio.current.time() % length);
    };
    update();
    const timer = setInterval(update, 250);
    return () => clearInterval(timer);
  }, [playing]);
  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(preference.matches);
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);
  async function toggle() {
    if (busy) return;
    setError('');
    try {
      radio.current ||= createRadio();
      setDuration(radio.current.duration());
      if (playing) {
        setBusy(true);
        await radio.current.pause();
      } else {
        await radio.current.play(() => setBusy(true));
      }
      setPlaying(!playing);
    } catch {
      setError('Не удалось включить музыку. Нажмите на сцену ещё раз.');
      radio.current?.dispose(); radio.current = null;
      setPlaying(false);
    } finally { setBusy(false); }
  }
  const embedded = window.parent !== window;
  return <main className={embedded ? "radio-scene embedded" : "radio-scene"}>
    <Scene src={asset('capybara-radio/winter.png')} radio={radio} reducedMotion={reducedMotion} />
    {!reducedMotion && <div className="snowfall" aria-hidden="true">{Array.from({ length: 32 }, (_, i) => <i key={i} style={{ '--x': `${(i * 37.7) % 100}%`, '--size': `${2 + i % 4}px`, '--duration': `${14 + i % 11}s`, '--delay': `${-i * 2.3}s`, '--drift': `${40 + i % 5 * 15}px`, '--opacity': 0.2 + i % 4 * 0.15 }} />)}</div>}
    <div className="scene-control" onClick={toggle} aria-hidden="true" />
    <a className="brand" href={embedded ? undefined : `${import.meta.env.BASE_URL}index.html`} aria-label={embedded ? 'Т-Банк' : 'На главную — Т-Банк'}><img src={asset('a0f38bfae26eb8da.svg')} alt="" /></a>
    <button className={`disc-player ${playing ? 'is-playing' : ''}`} onClick={toggle} aria-label={playing ? 'Поставить музыку на паузу' : 'Включить музыку'} aria-busy={busy} aria-disabled={busy}>
      <img className="disc-art" src={asset('capybara-radio/winter-album.png')} alt="" />
      <span className="disc-info" aria-hidden="true">
        <span className="disc-state">{busy ? 'Настраиваем…' : playing ? <span className="disc-equalizer"><i /><i /><i /><i /><i /></span> : 'Слушать'}</span>
        <span className="disc-genre">Зимний лоуфай</span>
        <span className="disc-title">Снежный выходной</span>
        <span className="disc-time">{timestamp(elapsed)} <span>/ {duration ? timestamp(duration) : '0:50'}</span></span>
      </span>
    </button>
    <p className="greeting">С наступающим<br />Новым годом!</p>
    <p className={error ? 'error-message' : 'sr-only'} role="status">{error || (busy ? 'Настраиваем музыку…' : playing ? 'Музыка играет' : 'Музыка на паузе')}</p>
  </main>;
}
