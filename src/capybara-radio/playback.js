// Call directly from the control receiving the user's click, before opening the dialog.
export function startRadio(audio) {
  if (audio.error) audio.load();
  delete audio.dataset.playError;
  audio.play().catch(error => {
    if (error.name === 'AbortError') return;
    audio.dataset.playError = 'true';
    audio.dispatchEvent(new Event('radio-play-error'));
  });
}
