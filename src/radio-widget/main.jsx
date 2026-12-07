import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { App as Landing } from '../App.jsx';
import { startRadio } from '../capybara-radio/playback.js';
import '../styles.css';
import './widget.css';

const radioUrl = new URL('radio-widget.html#radio', location.href).href;
const title = 'Снежный выходной — зимнее лоуфай-радио';
function Icon({type}) {
  const shapes = {
    collapse: 'M20 4l-6 6m0-5v5h5M4 20l6-6m-5 0h5v5',
    share: 'M12 15V3m-4 4 4-4 4 4M6 10H4v10h16V10h-2'
  };
  return <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={shapes[type]}/></svg>;
}

function Widget() {
  const shell = useRef(null), launcher = useRef(null), fold = useRef(null), shareButton = useRef(null), sharePanel = useRef(null);
  const [expanded, setExpanded] = useState(location.hash === '#radio');
  const [sharing, setSharing] = useState(false);
  const [message, setMessage] = useState('');
  const [manual, setManual] = useState(false);
  function closeShare() {
    setSharing(false);
    shareButton.current?.focus({preventScroll:true});
  }
  function openRadio() {
    startRadio(document.getElementById('winter-radio'));
    setExpanded(true);
  }
  function collapse() {
    setSharing(false);
    setExpanded(false);
    if (location.hash === '#radio') history.replaceState(history.state, '', location.pathname + location.search);
  }
  useLayoutEffect(() => {
    const dialog = shell.current;
    if (expanded) {
      if (!dialog.matches(':modal')) {
        if (dialog.open) dialog.close();
        dialog.showModal();
      }
      fold.current.focus({preventScroll:true});
      return;
    }
    document.getElementById('winter-radio').pause();
    if (!dialog.matches(':modal')) {
      dialog.setAttribute('open', '');
      return;
    }
    // Keep the dialog in the top layer until its exit is painted.
    let canceled = false;
    const transitions = dialog.getAnimations();
    Promise.allSettled(transitions.map(animation => animation.finished)).then(() => {
      if (canceled) return;
      dialog.close();
      dialog.setAttribute('open', '');
      launcher.current.focus({preventScroll:true});
    });
    return () => { canceled = true; };
  }, [expanded]);
  useEffect(() => {
    const navigate = () => setExpanded(location.hash === '#radio');
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);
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
    <Landing />
    <button ref={launcher} className="winter-open" onClick={openRadio} aria-label="Развернуть зимнее радио" aria-haspopup="dialog">
      {!expanded && [0, 1, 2].map(index => (
        <svg key={index} className="winter-note" style={{ '--note-index': index }}
          viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M11 16V3.5a1.5 1.5 0 0 1 2.8-.75C16 6.6 22 6.3 20 13c-.3 1-1.6 1-1.8.1-.5-2.3-2.2-3.1-4.2-3.8v8.2c0 2.6-2.9 4.7-6.1 4.7-2.8 0-4.7-1.4-4.7-3.5 0-2.8 4.1-5 7.8-2.7Z" />
        </svg>
      ))}
    </button>
    <dialog className="winter-widget" data-expanded={expanded} inert={!expanded} ref={shell} aria-label="Зимнее радио"
      onCancel={e => {e.preventDefault(); if (sharing) closeShare(); else collapse();}}>
      <iframe title="Зимнее лоуфай-радио" src="./capybara-radio.html" inert={!expanded || sharing} tabIndex={expanded && !sharing ? 0 : -1}
        onLoad={e => { e.currentTarget.contentDocument.addEventListener('keydown', event => {
          if (event.key === 'Escape') { event.preventDefault(); collapse(); }
        }); }} />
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
