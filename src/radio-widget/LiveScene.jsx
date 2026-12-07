import React, { useEffect, useState } from 'react';
import { Scene } from '../capybara-radio/Scene.jsx';
import { onAir } from './station.js';

const base = import.meta.env.BASE_URL;

export function Speaker({ sound }) {
  return <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor" />
    <path d={sound ? 'M16 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14' : 'M16 9.5l5 5m0-5-5 5'} />
  </svg>;
}

function Film({track, reduced}) {
  const [failed, setFailed] = useState(false);
  const src = base + 'radio-studies/' + track.id;
  return <div className="radio-film" style={{'--subject':track.position}}>
    <img src={src+'.webp'} alt={track.alt} />
    {!reduced && !failed && <video src={src+'.mp4'} muted loop autoPlay playsInline aria-hidden="true"
      onLoadedMetadata={e => {
        const video = e.currentTarget;
        if (video.duration) video.currentTime = onAir().offset % video.duration;
      }} onError={() => setFailed(true)} />}
  </div>;
}

export function LiveScene({ audio, track, sound, error, toggle, expanded }) {
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => setReduced(query.matches);
    query.addEventListener('change', change);
    return () => query.removeEventListener('change', change);
  }, []);
  return <>
    <div className="radio-art" onClick={expanded ? toggle : undefined}>
      {track.id === 'hill' ? <>
        <Scene src={base+'assets/capybara-radio/winter.png'} audio={audio} reducedMotion={reduced} />
        {!reduced && <div className="radio-flakes" aria-hidden="true">{Array.from({length:32}, (_,i) =>
          <i key={i} style={{left:(i*37.7%100)+'%',width:2+i%4,opacity:.2+i%4*.15,
            animationDuration:14+i%11+'s',animationDelay:-i*2.3+'s','--drift':40+i%5*15+'px'}} />)}</div>}
      </> : <Film key={track.id} track={track} reduced={reduced} />}
    </div>
    {expanded && <>
      <img className="radio-shield" src={base+'assets/a0f38bfae26eb8da.svg'} alt="Т-Банк" />
      <p className="radio-wish">С наступающим<br/>Новым годом!</p>
      <button className="radio-now" data-sound={sound} onClick={toggle} aria-label={(sound ? 'Выключить звук' : 'Включить звук')+' · '+track.title}>
        <img src={base+'assets/capybara-radio/winter-album.png'} alt="" />
        <span className="radio-info" aria-hidden="true">
          <small>В эфире</small>
          <strong>{track.title}</strong>
          <Speaker sound={sound}/>
        </span>
      </button>
    </>}
    {error && <div className="radio-fail" role="status">Не удалось включить звук. Попробуйте ещё раз.</div>}
  </>;
}
