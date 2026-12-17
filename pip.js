(() => {
  const button = document.createElement('button');
  button.textContent = 'PiP';
  button.title = 'Toggle Picture-in-Picture';
  button.setAttribute('aria-label', button.title);
  button.style.cssText = 'position:absolute;top:12px;right:12px;z-index:2147483647;background:#9147ff;color:white;border:0;border-radius:6px;padding:8px 14px;font:bold 14px sans-serif;cursor:pointer;display:none';
  let player = null;
  let currentVideo = null;
  let changedPosition = false;
  const show = () => { button.style.display = 'block'; };
  const hide = () => { if (document.activeElement !== button) button.style.display = 'none'; };
  const findVideo = () => [...document.querySelectorAll('video')].filter(v => v.getBoundingClientRect().width > 0 && v.getBoundingClientRect().height > 0).sort((a,b) => b.clientWidth*b.clientHeight-a.clientWidth*a.clientHeight)[0];
  function refresh() {
    currentVideo = findVideo();
    const next = currentVideo && (currentVideo.closest('[data-a-target="video-player"], .video-player, [data-test-selector="video-player"]') || currentVideo.parentElement);
    if (next === player && (!next || button.parentElement === next)) return;
    if (player) {
      player.removeEventListener('pointerenter', show);
      player.removeEventListener('pointerleave', hide);
      if (changedPosition && player.style.position === 'relative') player.style.removeProperty('position');
    }
    button.remove();
    button.style.display = 'none';
    player = next || null;
    changedPosition = false;
    if (!player) return;
    if (getComputedStyle(player).position === 'static') { player.style.position = 'relative'; changedPosition = true; }
    player.append(button);
    player.addEventListener('pointerenter', show);
    player.addEventListener('pointerleave', hide);
    if (player.matches(':hover')) show();
  }
  button.addEventListener('blur', () => { if (!player?.matches(':hover')) hide(); });
  button.addEventListener('click', async (event) => {
    event.stopPropagation();
    try {
      const v = currentVideo;
      if (!v) throw new Error('No video found');
      if (document.pictureInPictureElement) { await document.exitPictureInPicture(); return; }
      v.removeAttribute('disablepictureinpicture');
      if (typeof v.requestPictureInPicture !== 'function') throw new Error('Picture-in-Picture API unavailable');
      await v.requestPictureInPicture();
    } catch (e) { button.textContent = 'PiP unavailable'; button.title = String(e); console.warn('Twitch PiP:', e); setTimeout(() => { button.textContent = 'PiP'; }, 3000); }
  });
  refresh(); setInterval(refresh, 1000);
})();
