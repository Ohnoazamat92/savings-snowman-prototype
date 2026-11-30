import React, { useEffect, useRef, useState } from 'react';
import { createRadio } from './music.js';
import { Scene } from './Scene.jsx';

const asset = (name) => `${import.meta.env.BASE_URL}assets/${name}`;
export function App() {
  const radio = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [reducedMotion, setReducedMotion] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => () => radio.current?.dispose(), []);
  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(preference.matches);
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);
  async function toggle() {
    if (busy) return;
    setBusy(true); setError('');
    try {
      radio.current ||= createRadio();
      if (playing) await radio.current.pause();
      else await radio.current.play();
      setPlaying(!playing);
    } catch {
      setError('Не удалось включить музыку. Нажмите на сцену ещё раз.');
      radio.current?.dispose(); radio.current = null;
      setPlaying(false);
    } finally { setBusy(false); }
  }
  return <main className="radio-scene">
    <Scene src={asset('capybara-radio/winter.png')} radio={radio} reducedMotion={reducedMotion} />
    {!reducedMotion && <div className="snowfall" aria-hidden="true">{Array.from({ length: 32 }, (_, i) => <i key={i} style={{ '--x': `${(i * 37.7) % 100}%`, '--size': `${2 + i % 4}px`, '--duration': `${14 + i % 11}s`, '--delay': `${-i * 2.3}s`, '--drift': `${40 + i % 5 * 15}px`, '--opacity': 0.2 + i % 4 * 0.15 }} />)}</div>}
    <button className="scene-control" onClick={toggle} aria-label={playing ? 'Поставить музыку на паузу' : 'Включить музыку'} aria-busy={busy} aria-disabled={busy} />
    <a className="brand" href={`${import.meta.env.BASE_URL}index.html`} aria-label="На главную — Т-Банк"><img src={asset('a0f38bfae26eb8da.svg')} alt="" /></a>
    <p className="greeting">С наступающим<br />Новым годом!</p>
    <p className={error ? 'error-message' : 'sr-only'} role="status">{error || (busy ? 'Настраиваем музыку…' : playing ? 'Музыка играет' : 'Музыка на паузе')}</p>
  </main>;
}
