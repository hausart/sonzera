(() => {
  const loader = document.querySelector('#site-loader');
  const canvas = document.querySelector('#site-loader-canvas');
  if (!loader || !canvas) return;

  const context = canvas.getContext('2d');
  const gold = '#edb51d';
  const white = '#fffaf0';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let start;

  const clamp = (value) => Math.min(1, Math.max(0, value));
  const ease = (value) => {
    const progress = clamp(value);
    return progress * progress * (3 - 2 * progress);
  };

  const resize = (width, height, pixelRatio) => {
    const targetWidth = Math.round(width * pixelRatio);
    const targetHeight = Math.round(height * pixelRatio);
    if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
      canvas.width = targetWidth;
      canvas.height = targetHeight;
    }
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  };

  const drawDot = (x, y, radius, color) => {
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fillStyle = color;
    context.fill();
  };

  const drawLabel = (text, x, y, size, color) => {
    context.fillStyle = color;
    context.font = `${size}px Anton, Oswald, sans-serif`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(text, x, y);
  };

  const cupPath = () => {
    const path = new Path2D();
    path.moveTo(-67, -123);
    path.quadraticCurveTo(-74, -123, -74, -115);
    path.lineTo(-72, -76);
    path.bezierCurveTo(-72, -60, -82, -53, -73, -29);
    path.lineTo(-52, 111);
    path.quadraticCurveTo(-51, 123, -40, 123);
    path.lineTo(40, 123);
    path.quadraticCurveTo(51, 123, 52, 111);
    path.lineTo(73, -29);
    path.bezierCurveTo(82, -53, 72, -60, 72, -76);
    path.lineTo(74, -115);
    path.quadraticCurveTo(74, -123, 67, -123);
    path.closePath();
    return path;
  };

  const drawLoader = (now) => {
    start ??= now;
    const elapsed = reducedMotion ? 6 : (now - start) / 1000;
    const width = window.innerWidth;
    const height = window.innerHeight;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    resize(width, height, pixelRatio);
    context.clearRect(0, 0, width, height);

    const scale = Math.min(width / 490, height / 760);
    const fillProgress = clamp((elapsed - 0.16) / 2.74);
    const revealProgress = ease((elapsed - 3.13) / 1.4);
    const cup = cupPath();

    context.fillStyle = '#111';
    context.fillRect(0, 0, width, height);

    context.save();
    context.translate(width / 2, height / 2 - 37 * scale);
    context.scale(scale, scale);

    const zoom = 1 + (Math.max(width, height) / (88 * scale)) * revealProgress ** 3.7;
    context.save();
    context.scale(zoom, zoom);
    context.strokeStyle = gold;
    context.lineWidth = 5;
    context.stroke(cup);
    context.clip(cup);

    const level = 123 - 246 * (0.62 * fillProgress + 0.38 * ease(fillProgress));
    context.beginPath();
    for (let x = -85; x <= 85; x += 2) {
      const amplitude = Math.min(1, fillProgress * 14, (1 - fillProgress) * 14);
      context.lineTo(x, level + amplitude * (5 * Math.sin(x * 0.046 + elapsed * 7) + 2 * Math.cos(x * 0.09 - elapsed * 4)));
    }
    context.lineTo(85, 130);
    context.lineTo(-85, 130);
    context.closePath();
    context.fillStyle = gold;
    context.fill();

    context.save();
    context.globalAlpha = 1 - ease((fillProgress - 0.85) / 0.14);
    context.clip();
    for (let index = 1; index < 32; index += 1) {
      const y = 122 - ((index * 73 + elapsed * (35 + (index % 7) * 8)) % 252);
      drawDot((index * 37 % 98) - 49 + 3 * Math.cos(elapsed * 4 + index), y, 1 + (index % 4) * 0.57, index % 3 ? '#fff2b7' : '#c78a09');
    }
    context.restore();

    context.globalAlpha = 1 - ease((fillProgress - 0.84) / 0.15);
    context.strokeStyle = white;
    context.lineWidth = 4;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(-60, -107);
    context.lineTo(-59, -80);
    context.moveTo(-58, -30);
    context.lineTo(-48, 36);
    context.moveTo(-46, 48);
    context.lineTo(-45, 54);
    context.stroke();
    // Leave the enlarged, clipped glass before drawing the percentage.
    context.restore();

    context.globalAlpha = 1 - ease((elapsed - 3.13) / 0.26);
    drawLabel(`${Math.floor((0.62 * fillProgress + 0.38 * ease(fillProgress)) * 100)}%`, 0, 184, 48, white);
    context.restore();

    if (revealProgress > 0) {
      context.save();
      context.translate(width / 2, height / 2 - 37 * scale);
      context.scale(scale * zoom, scale * zoom);
      context.fillStyle = gold;
      context.fill(cup);
      context.strokeStyle = gold;
      context.lineWidth = 5 / zoom;
      context.stroke(cup);
      context.restore();
    }

    if (elapsed < 4.55) {
      window.requestAnimationFrame(drawLoader);
    } else {
      loader.classList.add('is-finished');
      window.setTimeout(() => loader.remove(), 400);
    }
  };

  window.requestAnimationFrame(drawLoader);
})();
