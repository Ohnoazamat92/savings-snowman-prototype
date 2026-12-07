import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { App as Landing } from '../App.jsx';
import { startRadio } from '../capybara-radio/playback.js';
import { createStation, onAir } from './station.js';
import { LiveScene } from './LiveScene.jsx';
import '../styles.css';
import './widget.css';
import { MiniPlayer } from './MiniPlayer.jsx';

const radioUrl = new URL('radio-widget.html#radio', location.href).href;
const title = 'Зимнее лоуфай-радио';
const preview = document.documentElement.hasAttribute('data-preview-scenes');
const StableLanding = React.memo(Landing);
function Icon({type}) {
  const shapes = {
    collapse: 'M20 4l-6 6m0-5v5h5M4 20l6-6m-5 0h5v5',
    share: 'M12 15V3m-4 4 4-4 4 4M6 10H4v10h16V10h-2'
  };
  return <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={shapes[type]}/></svg>;
}

function Widget() {
  const shell = useRef(null), launcher = useRef(null), fold = useRef(null), shareButton = useRef(null), sharePanel = useRef(null);
  const audio = document.getElementById('winter-radio');
  const [mode, setMode] = useState(location.hash === '#radio' ? 'full' : 'disc');
  const [broadcast, setBroadcast] = useState(() => ({track:onAir().track, sound:false, error:false}));
  const [station] = useState(() => createStation(audio, import.meta.env.BASE_URL, (track, sound, error) => {
    setBroadcast({track, sound, error});
  }));
  const active = mode !== 'disc';
  useEffect(() => {
    if (preview || !active) return;
    station.open(false);
    return () => station.close();
  }, [active, station]);
  function toggle() {
    station.setSound(!broadcast.sound);
  }
  const [corner, setCorner] = useState({left:false, top:false});
  const expanded = mode === 'full';
  const previous = useRef(null);
  const [sharing, setSharing] = useState(false);
  const [message, setMessage] = useState('');
  const [manual, setManual] = useState(false);
  function closeShare() {
    setSharing(false);
    shareButton.current?.focus({preventScroll:true});
  }
  function changeMode(next) {
    const dialog = shell.current;
    previous.current = dialog.open ? dialog.getBoundingClientRect() : null;
    setSharing(false);
    setMode(next);
  }
  function openRadio() {
    if (preview) startRadio(audio);
    else station.open(true);
    changeMode('full');
  }
  function collapse() {
    if (location.hash === '#radio') history.replaceState(history.state, '', location.pathname + location.search);
    changeMode('mini');
  }
  function closeRadio() {
    if (preview) audio.pause();
    else station.close();
    setCorner({left:false, top:false});
    changeMode('disc');
  }
  function dock(side) {
    previous.current = shell.current.getBoundingClientRect();
    setCorner(current => ({...current, ...side}));
  }
  useLayoutEffect(() => {
    const dialog = shell.current;
    const before = previous.current;
    previous.current = null;
    const wasModal = dialog.matches(':modal');
    dialog.getAnimations().forEach(a => a.cancel());
    dialog.style.removeProperty('transform');
    if (mode === 'disc') {
      if (dialog.open) dialog.close();
      if (before) launcher.current.focus({preventScroll:true});
      return;
    }
    if (wasModal !== expanded && dialog.open) dialog.close();
    if (!dialog.open) {
      if (expanded) dialog.showModal();
      else dialog.show();
    }

    if (expanded) fold.current.focus({preventScroll:true});
    else if (wasModal) dialog.focus({preventScroll:true});
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const easing = 'cubic-bezier(.22, 1, .36, 1)';
    if (!before) {
      dialog.animate([{opacity:0,transform:'scale(.96)'},{opacity:1,transform:'scale(1)'}],{duration:250,easing});
    } else {
      const after = dialog.getBoundingClientRect();
      if (wasModal === expanded) {
        dialog.animate([{transform:`translate(${before.x-after.x}px,${before.y-after.y}px)`},
          {transform:'none'}],{duration:260,easing});
      } else {
        const frame = (r, full) => ({left:r.x+'px', top:r.y+'px', width:r.width+'px',
          height:r.height+'px', borderRadius:full ? '0px' : '18px'});
        dialog.animate([frame(before,wasModal),frame(after,expanded)],{duration:390,easing});
      }
    }
  }, [mode, corner]);
  useEffect(() => {
    const navigate = () => {
      if (location.hash === '#radio' && mode !== 'full') changeMode('full');
      else if (location.hash !== '#radio' && mode === 'full') changeMode('mini');
    };
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, [mode]);
  useEffect(() => {
    if (!sharing) return;
    sharePanel.current?.querySelector('a')?.focus();
    const outside = (event) => {
      if (!sharePanel.current?.contains(event.target) && !shareButton.current?.contains(event.target)) setSharing(false);
    };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [sharing]);
  async function copy() {
    try { await navigator.clipboard.writeText(radioUrl); setMessage('Ссылка скопирована'); }
    catch { setManual(true); }
  }
  async function systemShare() {
    try { await navigator.share({title, url:radioUrl}); closeShare(); }
    catch (e) { if (e.name !== 'AbortError') setManual(true); }
  }
  return <>
    <StableLanding />
    <button hidden={mode !== 'disc'} ref={launcher} className="winter-open" onClick={openRadio} aria-label="Развернуть зимнее радио" aria-haspopup="dialog">
      {mode === 'disc' && [0, 1, 2].map(index => (
        <svg key={index} className="winter-note" style={{ '--note-index': index }}
          viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M11 16V3.5a1.5 1.5 0 0 1 2.8-.75C16 6.6 22 6.3 20 13c-.3 1-1.6 1-1.8.1-.5-2.3-2.2-3.1-4.2-3.8v8.2c0 2.6-2.9 4.7-6.1 4.7-2.8 0-4.7-1.4-4.7-3.5 0-2.8 4.1-5 7.8-2.7Z" />
        </svg>
      ))}
    </button>
    <dialog className="winter-widget" data-expanded={expanded} data-mode={mode} data-left={corner.left} data-top={corner.top}
      ref={shell} aria-label={mode === 'mini' ? 'Мини-плеер зимнего радио' : 'Зимнее радио'}
      onKeyDown={e => {
        if (mode === 'mini' && e.target === e.currentTarget && e.key === 'Escape') closeRadio();
      }}
      onCancel={e => {e.preventDefault(); if (sharing) closeShare(); else if (expanded) collapse(); else closeRadio();}}>
      {preview ? <iframe title="Зимнее лоуфай-радио" src="./capybara-radio.html" inert={!expanded || sharing} tabIndex={expanded && !sharing ? 0 : -1}
        onLoad={e => {
          const doc = e.currentTarget.contentDocument;
          doc.addEventListener('keydown', event => {
          if (event.key === 'Escape') { event.preventDefault(); collapse(); }
        }); }} /> : active && <LiveScene audio={audio} {...broadcast} toggle={toggle} expanded={expanded} />}
      {mode === 'mini' && <MiniPlayer shell={shell} audio={audio} dock={dock} live={!preview}
        sound={broadcast.sound} toggle={toggle}
        expand={() => changeMode('full')} close={closeRadio} />}
      {expanded && <>
        <div className="winter-actions">
          <button ref={shareButton} aria-expanded={sharing} aria-label="Поделиться радио" title="Поделиться радио" onClick={() => {setSharing(!sharing); setMessage(''); setManual(false);}}><Icon type="share"/></button>
          <button ref={fold} aria-label="Свернуть радио" title="Свернуть радио" onClick={collapse}><Icon type="collapse"/></button>
        </div>
        {sharing && <><button className="winter-scrim" tabIndex="-1" aria-label="Закрыть меню" onClick={closeShare}/>
          <div className="winter-share" ref={sharePanel} role="group" aria-label="Поделиться радио">
            <a href={`https://t.me/share/url?url=${encodeURIComponent(radioUrl)}&text=${encodeURIComponent(title)}`} target="_blank" rel="noopener noreferrer">Отправить в Telegram ↗</a>
            <button onClick={copy}>Скопировать ссылку</button>
            {typeof navigator.share === 'function' && <button onClick={systemShare}>Ещё способы…</button>}
            {manual && <input readOnly aria-label="Ссылка на радио" value={radioUrl} onFocus={e => e.target.select()} autoFocus/>}
            <span role="status">{message}</span>
          </div></>}
      </>}
    </dialog>
  </>;
}
createRoot(document.getElementById('root')).render(<Widget/>);
