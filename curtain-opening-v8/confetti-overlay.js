// Display the supplied party video over the page, removing its pale blue sky.
window.createConfettiOverlay = function (overlay) {
  const video = overlay.querySelector('video');
  const canvas = overlay.querySelector('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  let frame = 0, fadeTimer = 0, stopTimer = 0, lastPaint = 0, running = false, painted = false, generation = 0;
  const report = message => {
    const status = document.querySelector('#confetti-status');
    if (status) status.textContent = message;
  };
  const smooth = (a, b, x) => {
    const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  function paint(time) {
    if (!running) return;
    if (video.readyState >= 2 && time - lastPaint >= 33 && ctx) {
      lastPaint = time;
      try { ctx.drawImage(video, 0, 0, canvas.width, canvas.height); }
      catch (error) { report('Frame error: ' + error.message); stop(); return; }
      let image;
      try { image = ctx.getImageData(0, 0, canvas.width, canvas.height); }
      catch (error) { report('Pixel error: ' + error.message); stop(); return; }
      const pixels = image.data;
      for (let i = 0; i < pixels.length; i += 4) {
        const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
        const sky = smooth(0, 18, b - r) * smooth(-8, 16, b - g) *
          smooth(.64, .75, g / Math.max(1, b)) * smooth(105, 155, b);
        const low = Math.min(r, g, b), high = Math.max(r, g, b);
        const pale = smooth(170, 225, low) * (1 - smooth(15, 55, high - low));
        pixels[i + 3] = Math.round(255 * (1 - Math.max(sky, pale)));
      }
      ctx.putImageData(image, 0, 0);
      if (!painted) { painted = true; report('Playing confetti'); }
    }
    frame = requestAnimationFrame(paint);
  }
  function stop() {
    generation++;
    running = false;
    cancelAnimationFrame(frame);
    clearTimeout(fadeTimer); clearTimeout(stopTimer);
    video.pause();
    overlay.hidden = true;
    overlay.classList.remove('fading');
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  function play(duration = 3600) {
    stop();
    const current = generation;
    if (!ctx) { report('Canvas unavailable'); return; }
    report('Loading confetti…');
    video.currentTime = 0;
    video.muted = true;
    video.play().then(() => {
      if (current !== generation) return;
      running = true;
      painted = false;
      report('Playing confetti');
      lastPaint = 0;
      overlay.hidden = false;
      paint(performance.now());
      // Keep confetti visible for over two seconds, then gently fade it out.
      fadeTimer = setTimeout(() => overlay.classList.add('fading'), duration - 500);
      stopTimer = setTimeout(stop, duration);
    }).catch(error => {
      if (current === generation) { report('Playback failed: ' + error.message); stop(); }
    });
  }
  return { play, stop };
};
