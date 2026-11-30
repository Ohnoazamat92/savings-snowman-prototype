import React, { useEffect, useState } from 'react';
import { startRadio } from './playback.js';
import { Scene } from './Scene.jsx';

const asset = (name) => `${import.meta.env.BASE_URL}assets/${name}`;
const timestamp = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
export function App() {
  const [audio] = useState(() => {
    const shared = window.frameElement?.ownerDocument.getElementById('winter-radio');
    if (shared) return shared;
    const player = new Audio();
    player.loop = true;
    player.preload = 'auto';
    player.src = asset('capybara-radio/snowy-weekend.mp3');
    return player;
  });
  const [playing, setPlaying] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    function sync() {
      const active = !audio.paused && !audio.error;
      setBusy(active && audio.readyState < audio.HAVE_FUTURE_DATA);
      setPlaying(active && audio.readyState >= audio.HAVE_FUTURE_DATA);
      setElapsed(audio.currentTime);
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
      setError(audio.error || audio.dataset.playError ? 'Не удалось включить музыку. Нажмите на диск ещё раз.' : '');
    }
    const events = ['play', 'playing', 'waiting', 'pause', 'loadedmetadata', 'canplay', 'timeupdate', 'error', 'radio-play-error'];
    events.forEach(event => audio.addEventListener(event, sync));
    sync();
    return () => events.forEach(event => audio.removeEventListener(event, sync));
  }, [audio]);
  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(preference.matches);
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);
  function toggle() {
    if (audio.paused || audio.error) startRadio(audio);
    else audio.pause();
  }
  const embedded = window.parent !== window;
  return <main className={embedded ? "radio-scene embedded" : "radio-scene"}>
    <Scene src={asset('capybara-radio/winter.png')} audio={audio} reducedMotion={reducedMotion} />
    {!reducedMotion && <div className="snowfall" aria-hidden="true">{Array.from({ length: 32 }, (_, i) => <i key={i} style={{ '--x': `${(i * 37.7) % 100}%`, '--size': `${2 + i % 4}px`, '--duration': `${14 + i % 11}s`, '--delay': `${-i * 2.3}s`, '--drift': `${40 + i % 5 * 15}px`, '--opacity': 0.2 + i % 4 * 0.15 }} />)}</div>}
    <div className="scene-control" onClick={toggle} aria-hidden="true" />
    <a className="brand" href={embedded ? undefined : `${import.meta.env.BASE_URL}index.html`} aria-label={embedded ? 'Т-Банк' : 'На главную — Т-Банк'}><img src={asset('a0f38bfae26eb8da.svg')} alt="" /></a>
    <button className={`disc-player ${playing ? 'is-playing' : ''}`} onClick={toggle} aria-label={playing || busy ? 'Поставить музыку на паузу' : 'Включить музыку'} aria-busy={busy}>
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
