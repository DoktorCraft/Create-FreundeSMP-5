/* =====================================================================
   HINTERGRUNDMUSIK – gemeinsamer Player für alle Seiten
   Einbinden mit: <script src="music.js"></script>  (kurz vor </body>)
   Lautstärke, An/Aus und Ein-/Ausklappen werden im Browser gemerkt,
   damit die Musik beim Seitenwechsel weiterläuft.
   ===================================================================== */
(function () {
  const VIDEO_ID = 'DAqNDwc8c74';
  const SONG = 'Rick Astley -<br>Never Gonna Give You Up';
  const KEY = 'fsmp-music';

  let state = { on: false, vol: 50, min: false };
  try { Object.assign(state, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };

  const css = `
  .music-player {
    position: fixed; bottom: 56px; right: 16px; z-index: 100;
    background: #0d0d1a; border: 4px solid #FFD700;
    padding: 14px 16px 16px; box-shadow: 0 0 12px rgba(255,215,0,0.5);
    text-align: center; width: 292px; font-family: 'Inter', 'Segoe UI', sans-serif;
  }
  .music-head { display: flex; align-items: center; gap: 8px; }
  .music-player-title { font-family: 'Press Start 2P', monospace; font-size: 10px; color: #FFD700; flex: 1; line-height: 1.6; }
  .music-note { font-size: 20px; display: inline-block; }
  .music-player.on .music-note { animation: musicSpin 2s linear infinite; }
  @keyframes musicSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  .music-min {
    width: 26px; height: 26px; line-height: 1; font-size: 14px; color: #FFD700; background: #1a1a2e;
    border: 2px solid #FFD700; cursor: pointer; padding: 0;
  }
  .music-body { margin-top: 10px; }
  .music-player.min .music-body { display: none; }
  .music-btn {
    background: #4a9a4a; border: 3px solid #2a5a0d; color: white; font-family: 'Inter', sans-serif; font-weight: 600;
    font-size: 14px; padding: 10px 14px; cursor: pointer; display: block; width: 100%; border-radius: 4px; transition: background 0.15s;
  }
  .music-btn:hover { background: #6abb38; }
  .music-player.on .music-btn { background: #8B0000; border-color: #4a0000; }
  .music-player.on .music-btn:hover { background: #b51010; }
  .music-song-name { font-size: 13px; color: #ccc; margin-top: 10px; display: block; line-height: 1.5; }
  .music-vol { display: flex; align-items: center; gap: 8px; margin-top: 10px; color: #FFD700; font-size: 16px; }
  .music-vol input { flex: 1; accent-color: #FFD700; cursor: pointer; }
  .music-vol .pct { font-family: 'Press Start 2P', monospace; font-size: 8px; width: 34px; text-align: right; }
  .music-video { margin-top: 10px; display: none; }
  .music-player.on .music-video { display: block; }
  .music-video iframe { width: 100%; aspect-ratio: 16 / 9; height: auto; border: 2px solid #FFD700; display: block; background: #000; }
  .music-video small { display: block; color: #888; font-size: 11px; margin-top: 4px; }
  @media (max-width: 600px) {
    .music-player { width: 236px; right: 8px; padding: 10px 12px 12px; }
    .music-player-title { font-size: 8px; }
  }`;
  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  const box = document.createElement('div');
  box.className = 'music-player';
  box.innerHTML = `
    <div class="music-head">
      <span class="music-note">🎶</span>
      <span class="music-player-title">HINTERGRUNDMUSIK</span>
      <button class="music-min" type="button" title="Ein-/Ausklappen" aria-label="Player ein- oder ausklappen">▾</button>
    </div>
    <div class="music-body">
      <button class="music-btn" type="button">▶ MUSIK STARTEN</button>
      <span class="music-song-name">${SONG}</span>
      <label class="music-vol" title="Lautstärke">
        <span class="ic">🔊</span>
        <input type="range" min="0" max="100" step="1" aria-label="Lautstärke">
        <span class="pct"></span>
      </label>
      <div class="music-video">
        <iframe title="Hintergrundmusik" allow="autoplay; encrypted-media" allowfullscreen></iframe>
        <small>Video anklickbar – Lautstärke auch direkt im Player</small>
      </div>
    </div>`;
  document.body.appendChild(box);

  const btn = box.querySelector('.music-btn');
  const minBtn = box.querySelector('.music-min');
  const slider = box.querySelector('.music-vol input');
  const pct = box.querySelector('.music-vol .pct');
  const ic = box.querySelector('.music-vol .ic');
  const frame = box.querySelector('iframe');

  function send(func, args = []) {
    if (!frame.contentWindow || !frame.src) return;
    frame.contentWindow.postMessage(JSON.stringify({ event: 'command', func, args }), '*');
  }
  function applyVolume() {
    send('setVolume', [state.vol]);
    send(state.vol === 0 ? 'mute' : 'unMute');
  }
  function showVol() {
    slider.value = state.vol;
    pct.textContent = state.vol + '%';
    ic.textContent = state.vol === 0 ? '🔇' : state.vol < 40 ? '🔉' : '🔊';
  }
  function render() {
    box.classList.toggle('on', state.on);
    box.classList.toggle('min', state.min);
    btn.textContent = state.on ? '⏹ MUSIK STOPPEN' : '▶ MUSIK STARTEN';
    minBtn.textContent = state.min ? '▴' : '▾';
    showVol();
  }
  function start() {
    const origin = encodeURIComponent(location.origin);
    frame.src = `https://www.youtube.com/embed/${VIDEO_ID}?autoplay=1&loop=1&playlist=${VIDEO_ID}&controls=1&playsinline=1&enablejsapi=1&origin=${origin}`;
  }
  // Lautstärke mehrmals senden, bis der YouTube-Player bereit ist
  frame.addEventListener('load', () => {
    send('addEventListener', ['onReady']);
    [300, 1000, 2000, 4000].forEach(t => setTimeout(applyVolume, t));
  });
  window.addEventListener('message', e => {
    if (!/youtube\.com$/.test(new URL(e.origin || 'http://x').hostname)) return;
    try { const d = JSON.parse(e.data); if (d.event === 'onReady' || d.event === 'initialDelivery') applyVolume(); } catch (err) {}
  });

  btn.addEventListener('click', () => {
    state.on = !state.on;
    if (state.on) start(); else frame.removeAttribute('src');
    save(); render();
  });
  minBtn.addEventListener('click', () => { state.min = !state.min; save(); render(); });
  slider.addEventListener('input', () => { state.vol = +slider.value; showVol(); applyVolume(); save(); });

  render();
  // War die Musik auf der vorherigen Seite an, direkt weiterspielen
  if (state.on) start();
})();
