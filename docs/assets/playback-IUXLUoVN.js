function e(r){r.error&&r.load(),delete r.dataset.playError,r.play().catch(t=>{t.name!=="AbortError"&&(r.dataset.playError="true",r.dispatchEvent(new Event("radio-play-error")))})}export{e as s};
