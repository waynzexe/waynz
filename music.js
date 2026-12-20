'use strict';
/* Arka plan müziği: muzik.mp3 dosyasını çalar. Dosya yoksa düğme otomatik gizlenir.
   Tarayıcılar sesi kendiliğinden başlatmaya izin vermez; ilk dokunuşta/tıklamada başlar. */
(() => {
  const audio = document.getElementById('music'), btn = document.getElementById('sound');
  if (!audio || !btn) return;
  audio.volume = 0.7;
  let wanted = true;                       // kullanıcı kapatmadıysa ilk dokunuşta başlasın

  const label = () => { btn.textContent = audio.paused ? 'müziği aç' : 'müziği kapat'; };
  const play = () => audio.play().then(() => true, () => false);

  audio.addEventListener('error', () => { btn.hidden = true; wanted = false; });
  audio.addEventListener('loadeddata', () => { btn.hidden = false; });
  audio.addEventListener('play', label);
  audio.addEventListener('pause', label);

  const toggle = () => {
    if (audio.paused) { wanted = true; play(); } else { wanted = false; audio.pause(); }
  };
  btn.addEventListener('click', e => { e.stopPropagation(); toggle(); });

  const first = async e => {
    if (e.target === btn || !wanted || !audio.paused) return;
    if (await play()) { window.removeEventListener('pointerup', first); window.removeEventListener('keydown', first); }
  };
  window.addEventListener('pointerup', first);
  window.addEventListener('keydown', first);

  window.addEventListener('keydown', e => {
    if (e.key.toLowerCase() === 'm' && !e.ctrlKey && !e.metaKey && !e.altKey && !btn.hidden) toggle();
  });
  label();
})();
