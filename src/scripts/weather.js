// The canvas and painting share image coordinates, even when the frame is cropped.
function glow(ctx, x, y, radius, color) {
  const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
  light.addColorStop(0, color);
  light.addColorStop(1, "transparent");
  ctx.fillStyle = light;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function sunlight(ctx, time) {
  // Short glints rise and fall in bands along the sun's reflection.
  ctx.fillStyle = "#fff9c1";
  for (let i = 1; i <= 120; i++) {
    const depth = i / 120;
    const wave = time * 2.4 + depth * 44;
    const x = 1270 + Math.sin(i * 47) * (55 + depth * 135) + 8 * Math.sin(wave);
    const y = 669 + depth * 202 + 3 * Math.cos(wave);
    ctx.globalAlpha = Math.max(0, Math.sin(wave + i * 17)) ** 6 * 0.84;
    ctx.fillRect(x, y, 3 + depth * 15, 1 + depth * 1.5);
  }
  ctx.globalAlpha = 0.26 + 0.09 * Math.sin(time * 3) + 0.05 * Math.cos(time * 7);
  glow(ctx, 90, 273, 85, "#ffab36");
  glow(ctx, 717, 166, 50, "#ffab36");
}

export function animateWeather(frame, reducedMotion) {
  if (frame.dataset.scene !== "voyage") return;

  const canvas = document.createElement("canvas");
  canvas.width = 1672;
  canvas.height = 941;
  canvas.setAttribute("aria-hidden", "true");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  frame.append(canvas);

  let request;
  let lastDraw = 0;
  const start = performance.now();
  function tick(now) {
    request = requestAnimationFrame(tick);
    if (now - lastDraw < 1000 / 30) return;
    lastDraw = now;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    sunlight(ctx, (now - start) / 1000);
  }

  function handleMotion() {
    cancelAnimationFrame(request);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!reducedMotion.matches) request = requestAnimationFrame(tick);
  }
  handleMotion();
  reducedMotion.addEventListener("change", handleMotion);
  return () => {
    cancelAnimationFrame(request);
    reducedMotion.removeEventListener("change", handleMotion);
  };
}
