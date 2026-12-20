// The opening is calibrated to the supplied 15-second curtain video.
// Coordinates are normalized to the video image before object-fit: cover.
window.curtainAperture = function (time, videoWidth, videoHeight, width, height) {
  if (!videoWidth || !videoHeight || !width || !height) return null;
  const keys = [[1.1, 0], [2, .135], [3, .29], [4, .385], [4.6, .395]];
  if (time <= keys[0][0]) return null;
  let half = keys[keys.length - 1][1];
  for (let i = 1; i < keys.length; i++) {
    if (time <= keys[i][0]) {
      const [t0, a] = keys[i - 1], [t1, b] = keys[i];
      half = a + (b - a) * (time - t0) / (t1 - t0);
      break;
    }
  }
  const scale = Math.max(width / videoWidth, height / videoHeight);
  const imageWidth = videoWidth * scale, imageHeight = videoHeight * scale;
  const offsetX = (width - imageWidth) / 2, offsetY = (height - imageHeight) / 2;
  // Small inset keeps sparks clear of the velvet sides, valance and floor.
  const inset = Math.min(.012, half * .3);
  const left = Math.max(0, offsetX + (.5 - half + inset) * imageWidth);
  const right = Math.min(width, offsetX + (.5 + half - inset) * imageWidth);
  const top = Math.max(0, offsetY + .205 * imageHeight);
  const bottom = Math.min(height, offsetY + .905 * imageHeight);
  return right > left && bottom > top ? { left, right, top, bottom } : null;
};

// Canvas-only celebration, clipped to the visible stage behind the curtain.
window.createFireworks = function (canvas) {
  const ctx = canvas.getContext('2d');
  let particles = [], width = 0, height = 0, lastTime = 0;
  // Keep the Version 2 burst geometry, trails and fountain motion.
  const palettes = [
    ['#ffcf70', '#fff2bf', '#f59b50', '#ffe39b'],
    ['#ff397f', '#ff83bc', '#ffd3e5', '#ff629a'],
    ['#20dfff', '#67a5ff', '#d2f7ff', '#478aff'],
    ['#a354ff', '#d48cff', '#f2caff', '#b873ff'],
    ['#27ef91', '#82ffbd', '#d1ff94', '#43dca7'],
    ['#ff593b', '#ff9c38', '#ffe077', '#ffd0a1']
  ];
  let paletteStep = 0;
  function nextPalette() {
    return palettes[paletteStep++ % palettes.length];
  }
  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function burst(x, y, big = false) {
    const colors = nextPalette();
    const count = big ? 145 : 75;
    for (let i = 0; i < count; i++) {
      const angle = Math.PI * 2 * i / count + Math.random() * .08;
      const speed = (big ? 230 : 155) * (.45 + Math.random() * .7);
      const life = .8 + Math.random() * .9;
      particles.push({
        x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        life, maxLife: life, color: colors[Math.floor(Math.random() * colors.length)],
        size: 1 + Math.random() * 2, sparkle: Math.random() > .6
      });
    }
  }
  function fountain(x, y, direction = 0) {
    const colors = nextPalette();
    for (let i = 0; i < 42; i++) {
      const life = .65 + Math.random() * .8;
      particles.push({
        x: x + (Math.random() - .5) * 9, y,
        vx: direction + (Math.random() - .5) * 125,
        vy: -150 - Math.random() * 230,
        gravity: 245, life, maxLife: life,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: 1 + Math.random() * 2.5, sparkle: true
      });
    }
  }
  function draw(time, aperture) {
    const dt = lastTime ? Math.min(.04, (time - lastTime) / 1000) : 0;
    lastTime = time;
    ctx.clearRect(0, 0, width, height);
    if (!aperture) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(aperture.left, aperture.top,
      aperture.right - aperture.left, aperture.bottom - aperture.top);
    ctx.clip();
    ctx.globalCompositeOperation = 'lighter';
    for (const p of particles) {
      const oldX = p.x, oldY = p.y;
      p.vx *= Math.pow(.985, dt * 60);
      p.vy = p.vy * Math.pow(.985, dt * 60) + (p.gravity || 80) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      ctx.globalAlpha = Math.pow(Math.max(0, p.life / p.maxLife), .7);
      if (p.sparkle) ctx.globalAlpha *= .65 + Math.random() * .35;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = p.size;
      ctx.beginPath();
      ctx.moveTo(oldX - p.vx * .025, oldY - p.vy * .025);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }
    ctx.restore();
    particles = particles.filter(p => p.life > 0);
  }
  function reset() {
    particles = [];
    paletteStep = 0;
    lastTime = 0;
    ctx.clearRect(0, 0, width, height);
  }
  resize();
  window.addEventListener('resize', resize);
  return { burst, fountain, draw, reset, size: () => ({ width, height }) };
};
