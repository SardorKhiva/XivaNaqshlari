/**
 * @ai-context Xiva naqshlari — 3D aylanuvchi Xiva laganchasi va 8 qirrali Girih yulduzi
 * @ai-guide
 * - `rings` massivi lagancha profilini (y, r) koordinatalarda belgilaydi.
 * - Hover holatida `hoverBoost` aylanish tezligini yumshoq oshiradi.
 */
// Interactive 3D Rotating Carved Wooden Platter (Lagancha) & Uzbek Girih Star Wireframe
export function initSpecsCanvas(canvas: HTMLCanvasElement | null): () => void {
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let angle = 0;
  const targetSpeed = 0.007;
  let hoverBoost = 0;
  let rafId = 0;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.floor(canvas.clientWidth * dpr);
    const h = Math.floor(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  };

  const onEnter = () => {
    hoverBoost = 0.016;
  };
  const onLeave = () => {
    hoverBoost = 0;
  };

  const parent = canvas.parentElement;
  parent?.addEventListener('pointerenter', onEnter);
  parent?.addEventListener('pointerleave', onLeave);
  window.addEventListener('resize', resize, { passive: true });
  resize();

  // Lathe profile rings of a hand-carved Uzbek wooden platter / chalice
  const rings = [
    { y: -0.55, r: 0.36 },
    { y: -0.45, r: 0.42 },
    { y: -0.25, r: 0.68 },
    { y: -0.05, r: 0.94 },
    { y: 0.14, r: 1.05 },
    { y: 0.24, r: 1.08 },
    { y: 0.28, r: 0.96 },
    { y: 0.12, r: 0.62 },
    { y: 0.02, r: 0.28 },
  ];

  const draw = () => {
    resize();
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
    const strokeMain = isDark
      ? 'rgba(243, 236, 226, 0.26)'
      : 'rgba(29, 22, 17, 0.22)';
    const strokeAccent = isDark
      ? 'rgba(184, 123, 60, 0.85)'
      : 'rgba(122, 75, 37, 0.85)';

    const cx = w * 0.66;
    const cy = h * 0.46;
    const scaleY = Math.min(w, h) * 0.34;
    const scaleX = scaleY * 1.1;

    if (!prefersReduced) {
      angle += targetSpeed + hoverBoost;
    }

    ctx.lineWidth = Math.max(1.2, w / 420);

    // Draw concentric carved lathe rings
    for (let i = 0; i < rings.length; i++) {
      const { y, r } = rings[i];
      ctx.beginPath();
      ctx.strokeStyle = i === 4 || i === 5 ? strokeAccent : strokeMain;
      const rx = r * scaleX;
      const ry = r * scaleX * 0.28;
      const py = cy - y * scaleY;
      ctx.ellipse(cx, py, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Draw 16 carved radial meridians (girih rosette ribs)
    const meridians = 16;
    for (let m = 0; m < meridians; m++) {
      const theta = angle + (m * Math.PI * 2) / meridians;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      ctx.beginPath();
      ctx.strokeStyle = m % 4 === 0 ? strokeAccent : strokeMain;
      for (let i = 0; i < rings.length; i++) {
        const { y, r } = rings[i];
        const px = cx + cosT * r * scaleX;
        const py = cy - y * scaleY + sinT * r * scaleX * 0.28;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    // Draw rotating 8-pointed Uzbek Girih star inside the center basin
    const starPoints = 8;
    const innerR = 0.26;
    const outerR = 0.56;
    ctx.beginPath();
    ctx.strokeStyle = strokeAccent;
    for (let p = 0; p <= starPoints * 2; p++) {
      const rad = p % 2 === 0 ? outerR : innerR;
      const theta = angle * 1.5 + (p * Math.PI) / starPoints;
      const px = cx + Math.cos(theta) * rad * scaleX;
      const py = cy - 0.04 * scaleY + Math.sin(theta) * rad * scaleX * 0.28;
      if (p === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    if (!prefersReduced) {
      rafId = requestAnimationFrame(draw);
    }
  };

  rafId = requestAnimationFrame(draw);

  return () => {
    cancelAnimationFrame(rafId);
    parent?.removeEventListener('pointerenter', onEnter);
    parent?.removeEventListener('pointerleave', onLeave);
    window.removeEventListener('resize', resize);
  };
}
