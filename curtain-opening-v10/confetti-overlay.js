// Sample individual colored pieces from the supplied video and animate them
// across the page at smaller sizes. The sky never becomes part of a sprite.
window.createConfettiOverlay = function (overlay) {
  const video = overlay.querySelector('video'), canvas = overlay.querySelector('canvas');
  const output = canvas.getContext('2d');
  let viewWidth = 0, viewHeight = 0, pixelRatio = 1;
  function resize() {
    const rect = overlay.getBoundingClientRect();
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2.5);
    viewWidth = Math.max(1, rect.width); viewHeight = Math.max(1, rect.height);
    const width = Math.round(viewWidth * pixelRatio), height = Math.round(viewHeight * pixelRatio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width; canvas.height = height;
      output.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    }
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });
  const source = document.createElement('canvas');
  source.width = 480; source.height = 270;
  const input = source.getContext('2d', { willReadFrequently: true });
  const sprites = [], particles = [];
  let frame = 0, fadeTimer = 0, stopTimer = 0, running = false, generation = 0;
  let lastTime = 0, nextSample = 0;
  const random = (a, b) => a + Math.random() * (b - a);
  const smooth = (a, b, x) => {
    const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  function samplePieces() {
    if (!input || video.readyState < 2 || sprites.length >= 320) return;
    const w = source.width, h = source.height;
    input.drawImage(video, 0, 0, w, h);
    const image = input.getImageData(0, 0, w, h), data = image.data;
    const mask = new Uint8Array(w * h), queue = new Int32Array(w * h);
    for (let p = 0; p < mask.length; p++) {
      const i = p * 4, r = data[i], g = data[i + 1], b = data[i + 2];
      const low = Math.min(r, g, b), high = Math.max(r, g, b);
      const sky = smooth(0, 18, b - r) * smooth(-8, 16, b - g) *
        smooth(.64, .75, g / Math.max(1, b)) * smooth(105, 155, b);
      const alpha = 255 * (1 - sky) * smooth(18, 60, high - low);
      data[i + 3] = Math.round(alpha);
      if (alpha > 110) mask[p] = 1;
    }
    for (let p = 0; p < mask.length && sprites.length < 320; p++) {
      if (!mask[p]) continue;
      let first = 0, end = 1, left = w, right = 0, top = h, bottom = 0;
      queue[0] = p; mask[p] = 0;
      while (first < end) {
        const n = queue[first++], x = n % w, y = Math.floor(n / w);
        left = Math.min(left, x); right = Math.max(right, x);
        top = Math.min(top, y); bottom = Math.max(bottom, y);
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx, yy = y + dy;
          if (xx < 0 || xx >= w || yy < 0 || yy >= h) continue;
          const next = yy * w + xx;
          if (mask[next]) { mask[next] = 0; queue[end++] = next; }
        }
      }
      const sw = right - left + 1, sh = bottom - top + 1;
      if (end < 5 || end > 3500 || sw > 80 || sh > 100) continue;
      const piece = document.createElement('canvas');
      piece.width = sw; piece.height = sh;
      const brush = piece.getContext('2d'), pixels = brush.createImageData(sw, sh);
      for (let j = 0; j < end; j++) {
        const n = queue[j], x = n % w, y = Math.floor(n / w);
        const dest = ((y - top) * sw + x - left) * 4;
        pixels.data.set(data.subarray(n * 4, n * 4 + 4), dest);
      }
      brush.putImageData(pixels, 0, 0);
      sprites.push(piece);
    }
  }
  function resetParticle(p, initial) {
    p.sprite = sprites[Math.floor(Math.random() * sprites.length)];
    const scale = Math.min(random(.45, 1.15), random(9, 24) / Math.max(p.sprite.width, p.sprite.height));
    p.w = p.sprite.width * scale; p.h = p.sprite.height * scale;
    p.x = random(0, viewWidth); p.y = initial ? random(0, viewHeight) : -30;
    p.speed = random(55, 145); p.drift = random(-24, 24);
    p.angle = random(-Math.PI, Math.PI); p.spin = random(-1.5, 1.5);
    p.phase = random(0, Math.PI * 2);
  }
  function paint(time) {
    if (!running) return;
    const dt = lastTime ? Math.min(.04, (time - lastTime) / 1000) : 0;
    lastTime = time;
    if (time >= nextSample) {
      samplePieces(); nextSample = time + 700;
      if (sprites.length && !particles.length)
        for (let i = 0; i < 400; i++) { const p = {}; resetParticle(p, true); particles.push(p); }
    }
    output.clearRect(0, 0, viewWidth, viewHeight);
    for (const p of particles) {
      p.y += p.speed * dt; p.x += (p.drift + 18 * Math.sin(time / 900 + p.phase)) * dt;
      p.angle += p.spin * dt;
      if (p.y > viewHeight + 30) resetParticle(p, false);
      if (p.x < -30) p.x = viewWidth + 20;
      if (p.x > viewWidth + 30) p.x = -20;
      const edge = Math.min(1, Math.max(0, (p.y + 30) / 35), Math.max(0, (viewHeight + 30 - p.y) / 45));
      output.save();
      output.globalAlpha = edge * (.78 + .22 * Math.sin(time / 700 + p.phase));
      output.translate(p.x, p.y); output.rotate(p.angle);
      output.drawImage(p.sprite, -p.w / 2, -p.h / 2, p.w, p.h);
      output.restore();
    }
    frame = requestAnimationFrame(paint);
  }
  function stop() {
    generation++; running = false; cancelAnimationFrame(frame);
    clearTimeout(fadeTimer); clearTimeout(stopTimer);
    video.pause(); overlay.hidden = true; overlay.classList.remove('fading', 'fade-in');
    if (output) output.clearRect(0, 0, viewWidth, viewHeight);
  }
  function play(duration = 4500) {
    stop();
    const current = generation;
    if (!output || !input) return;
    sprites.length = 0; particles.length = 0; lastTime = 0; nextSample = 0;
    video.currentTime = 0; video.muted = true;
    video.play().then(() => {
      if (current !== generation) return;
      running = true; overlay.hidden = false; resize(); overlay.classList.add('fade-in');
      paint(performance.now());
      fadeTimer = setTimeout(() => {
        overlay.classList.remove('fade-in'); overlay.classList.add('fading');
      }, duration - 800);
      stopTimer = setTimeout(stop, duration);
    }).catch(() => { if (current === generation) stop(); });
  }
  return { play, stop };
};
