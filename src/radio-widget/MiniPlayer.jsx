import React, { useEffect, useRef, useState } from 'react';
import { Speaker } from './LiveScene.jsx';
import { startRadio } from '../capybara-radio/playback.js';

function MiniButton({ label, path, onClick, filled, children }) {
  return <button aria-label={label} title={label} onClick={onClick}>
    {children || <svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21">
      <path d={path} fill={filled ? 'currentColor' : 'none'} stroke="currentColor"
        strokeWidth={filled ? 1 : 2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>}
  </button>;
}

export function MiniPlayer({ shell, audio, expand, close, dock, live, sound, toggle }) {
  const drag = useRef(null);
  const [playing, setPlaying] = useState(!audio.paused);
  const [shown, setShown] = useState(false);
  const [dragging, setDragging] = useState(false);
  useEffect(() => {
    if (live) return;
    const sync = () => setPlaying(!audio.paused && !audio.error);
    const events = ['play', 'pause', 'error', 'radio-play-error'];
    events.forEach(event => audio.addEventListener(event, sync));
    sync();
    return () => events.forEach(event => audio.removeEventListener(event, sync));
  }, [audio, live]);
  useEffect(() => {
    if (!shown) return;
    const timeout = setTimeout(() => setShown(false), 3500);
    return () => clearTimeout(timeout);
  }, [shown, playing, sound]);

  function begin(e) {
    if (!e.isPrimary || e.button !== 0) return;
    const box = shell.current.getBoundingClientRect();
    drag.current = { id:e.pointerId, x:e.clientX, y:e.clientY, box, moved:false };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx,dy) < 6) return;
    if (!d.moved) {
      d.moved = true;
      setDragging(true);
      setShown(false);
      shell.current.getAnimations().forEach(a => a.cancel());
    }
    const box = d.box;
    const x = Math.max(-box.left, Math.min(innerWidth - box.right, dx));
    const y = Math.max(-box.top, Math.min(innerHeight - box.bottom, dy));
    shell.current.style.transform = `translate(${x}px,${y}px)`;
  }
  function finish(e) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (d.moved) {
      setDragging(false);
      const b = shell.current.getBoundingClientRect();
      dock(e.type === 'pointerup' ? {
        left:b.left + b.width / 2 < innerWidth / 2,
        top:b.top + b.height / 2 < innerHeight / 2
      } : {});
    } else if (e.type === 'pointerup') {
      if (e.pointerType === 'mouse') expand();
      else setShown(value => !value);
    }
  }
  function key(e) {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    const sides = { ArrowLeft:{left:true}, ArrowRight:{left:false}, ArrowUp:{top:true}, ArrowDown:{top:false} };
    if (sides[e.key]) { e.preventDefault(); dock(sides[e.key]); }
  }
  return <div className="winter-mini" data-shown={shown} data-dragging={dragging} onKeyDown={key}>
    <div className="mini-surface" aria-hidden="true" onPointerDown={begin} onPointerMove={move}
      onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={finish} />
    {live && <span className="mini-on-air" aria-hidden="true">В эфире</span>}
    <div className="mini-buttons" role="group" aria-label="Управление радио">
      {live ? <MiniButton label={sound ? 'Выключить звук' : 'Включить звук'} onClick={toggle}>
        <Speaker sound={sound}/>
      </MiniButton> : <MiniButton label={playing ? 'Пауза' : 'Включить музыку'} filled
        path={playing ? 'M6 5h4v14H6zM14 5h4v14h-4z' : 'M7 4v16l13-8z'}
        onClick={() => audio.paused ? startRadio(audio) : audio.pause()} />}
      <MiniButton label="Развернуть радио" path="M14 4h6v6m0-6-7 7M10 20H4v-6m0 6 7-7" onClick={expand} />
      <MiniButton label="Закрыть радио" path="M6 6l12 12M6 18 18 6" onClick={close} />
    </div>
  </div>;
}
