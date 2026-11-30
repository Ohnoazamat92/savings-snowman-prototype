import React, { useEffect, useRef, useState } from 'react';
import { createRadio } from './music.js';

const asset = (name) => `${import.meta.env.BASE_URL}assets/${name}`;
function Icon({ name }) {
  const paths = {
    snow: <><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4-1-1-4M20 14l-4 1 1 4M4 14l4 1-1 4M20 10l-4-1 1-4" /></>,
    play: <path d="m9 5 11 7-11 7z" fill="currentColor" strokeLinejoin="round" />,
    pause: <><path d="M8 5v14M16 5v14" strokeWidth="4" /></>,
    sound: <><path d="M11 4 5 9H2v6h3l6 5zM15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14" /></>,
    mute: <><path d="M11 4 5 9H2v6h3l6 5zM16 9l6 6m0-6-6 6" /></>,
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">{paths[name]}</svg>;
}

export function App() {
  const radio = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [busy, setBusy] = useState(false);
  const [volume, setVolume] = useState(0.55);
  const previousVolume = useRef(0.55);
  const [error, setError] = useState('');
  const [snow, setSnow] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => () => radio.current?.dispose(), []);
  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => { if (preference.matches) setSnow(false); };
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

  async function toggle() {
    if (busy) return;
    setBusy(true); setError('');
    try {
      radio.current ||= createRadio();
      radio.current.volume(volume);
      if (playing) await radio.current.pause();
      else await radio.current.play();
      setPlaying(!playing);
    } catch {
      setError('Не удалось включить музыку. Попробуйте ещё раз.');
      radio.current?.dispose(); radio.current = null;
      setPlaying(false);
    } finally { setBusy(false); }
  }
  function changeVolume(value) {
    setVolume(value); radio.current?.volume(value);
    if (value > 0) previousVolume.current = value;
  }
  return <main className={`radio-scene ${playing ? 'is-playing' : ''}`}>
    <img className="landscape" src={asset('capybara-radio/winter.png')} alt="Капибара в жёлтом пуховике и наушниках отдыхает на заснеженном холме рядом с радио и нарядной ёлкой" fetchPriority="high" />
    <div className="scene-shade" aria-hidden="true" />
    {snow && <div className="snowfall" aria-hidden="true">{Array.from({ length: 32 }, (_, i) => <i key={i} style={{ '--x': `${(i * 37.7) % 100}%`, '--size': `${2 + i % 4}px`, '--duration': `${14 + i % 11}s`, '--delay': `${-i * 2.3}s`, '--drift': `${40 + i % 5 * 15}px`, '--opacity': 0.2 + i % 4 * 0.15 }} />)}</div>}
    <header>
      <a className="brand" href={`${import.meta.env.BASE_URL}index.html`} aria-label="На главную — Т-Банк">
        <img src={asset('a0f38bfae26eb8da.svg')} alt="" /><span>Капибара FM</span>
      </a>
      <button className="snow-toggle" aria-pressed={snow} onClick={() => setSnow(!snow)}><Icon name="snow" /><span>{snow ? 'Снег идёт' : 'Включить снег'}</span></button>
    </header>
    <section className="intro" aria-labelledby="radio-title">
      <p className="eyebrow">МАЛЕНЬКИЕ ЗИМНИЕ КАНИКУЛЫ</p>
      <h1 id="radio-title">Никуда<br />не спешим.</h1>
      <p className="subtitle">Просто побудь здесь.<span className="subtitle-more"><br />Капибара уже включила лоуфай.</span></p>
    </section>
    <div className="player-area">
      <p className="invitation">{playing ? 'Пусть весь мир немного подождёт' : 'Твой саундтрек для маленькой паузы'}</p>
      <section className="player" aria-label="Музыкальный плеер">
        <div className="album" aria-hidden="true"><div className="vinyl"><span /></div></div>
        <div className="track"><h2>Снежный выходной</h2><p><span className="equalizer" aria-hidden="true"><i /><i /><i /><i /></span>{busy ? 'Настраиваем волну…' : playing ? 'Лоуфай · играет' : 'Лоуфай · без слов'}</p></div>
        <button className="play" onClick={toggle} disabled={busy} aria-label={playing ? 'Поставить на паузу' : 'Включить музыку'} aria-busy={busy}><Icon name={playing ? 'pause' : 'play'} /></button>
        <div className="volume"><button className="mute" onClick={() => changeVolume(volume ? 0 : previousVolume.current)} aria-label={volume ? 'Выключить звук' : 'Включить звук'}><Icon name={volume ? 'sound' : 'mute'} /></button><input type="range" min="0" max="1" step="0.01" value={volume} onChange={(event) => changeVolume(Number(event.target.value))} aria-label="Громкость" aria-valuetext={`${Math.round(volume * 100)}%`} /></div>
      </section>
      <p className="player-error" role="status">{error}</p>
    </div>
    <span className="corner-note" aria-hidden="true">Зима звучит теплее</span>
  </main>;
}
