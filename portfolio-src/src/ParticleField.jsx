import React, { useEffect, useRef } from "react";
import PoissonDiskSampling from "poisson-disk-sampling";
import { createNoise3D } from "simplex-noise";

const clamp = x => Math.min(1, Math.max(0, x));
function smooth(x) {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
}

// Precompute the blue → red → yellow ramp outside the animation loop.
const palette = Array.from({ length: 128 }, (_, i) => {
  const stops = [[44,100,237], [248,66,66], [255,207,3]];
  const k = i < 102 ? 0 : 1;
  const t = k ? (i - 102) / 25 : i / 102;
  return "rgb(" + stops[k].map((n,j) => Math.round(n + (stops[k+1][j]-n)*t)).join(",") + ")";
});

export default function ParticleField() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let seed = 2026;
    const noise = createNoise3D(() => (seed = seed * 16807 % 2147483647) / 2147483647);
    let width, height, unit, points, frame, last = 0, time = 0;
    let mouseX = 0, mouseY = 0, lastMove = -Infinity, cx = 0, cy = 0;

    function resize() {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      if (!width || !height) return;
      const ratio = Math.min(devicePixelRatio, 2);
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.lineCap = "round";
      unit = Math.min(height * 2.05, width * 2.2);
      const pad = .09;
      const gap = Math.max(.0155, 15 / unit, Math.sqrt(width * height / 1800) / unit);
      const halfW = width / (2 * unit) + pad;
      const halfH = height / (2 * unit) + pad;
      points = new PoissonDiskSampling({
        shape: [2 * halfW, 2 * halfH], minDistance: gap, maxDistance: gap * 1.3, tries: 15
      }).fill().map(([x,y]) => ({ x:x-halfW, y:y-halfH, dx:0, dy:0, size:0 }));
      restart();
    }

    function draw(now) {
      const still = reduced.matches;
      const dt = Math.min(.06, (now-last)/1000);
      last = now;
      if (!still) time += dt;
      // Fade back to autonomous motion once the pointer stops.
      const tracking = still ? 0 : 1 - smooth((time - lastMove - .55) / 1.8);
      const follow = 1 - Math.exp(-dt * (.65 + 10 * tracking));
      const aimX = noise(time*.24, 7, 2) * .19;
      const aimY = noise(3, time*.27, 8) * .10;
      // The base displacement below magnifies coordinates by 1.25.
      const targetX = (mouseX - width/2) / (1.25 * unit);
      const targetY = (mouseY - height/2) / (1.25 * unit);
      cx += (aimX + (targetX - aimX) * tracking - cx) * follow;
      cy += (aimY + (targetY - aimY) * tracking - cy) * follow;
      if (still) cx = cy = 0;
      const radius = .175 + .03*Math.sin(time) + .02*Math.cos(3*time);
      const relax = still ? 1 : 1 - Math.exp(-dt * 13);
      const zoom = Math.max(1.05, Math.min(2.25, width / 820));
      ctx.clearRect(0, 0, width, height);

      for (const p of points) {
        const {x,y} = p;
        const offset = Math.hypot(x-cx, y-cy) - radius;
        // A broad shoulder moves the points outward. A narrower crest
        // enlarges the capsules, while the interior remains lightly populated.
        const shoulder = smooth(1 - Math.abs(offset) / (offset < 0 ? .21 : .107));
        const crest = smooth(1 - Math.abs(offset) / (offset < 0 ? .012 : .006));
        const inner = smooth(1 - offset / .107);
        const t = time * .18;
        const ax = x + .03*noise(4*x,4*y,t) + .005*noise(20*x,20*y,t*1.4);
        const ay = y + .03*noise(4*x+9,4*y,t) + .005*noise(20*x,20*y+8,t*1.4);
        const push = .19 * shoulder ** 2.25;
        p.dx += (ax/4 + (ax-cx)*push - p.dx) * relax;
        p.dy += (ay/4 + (ay-cy)*push - p.dy) * relax;
        const brightness = .15 * (1.5 + noise(2*x,2*y+5,t)) ** 2;
        const fill = inner * (.4 + .5 * noise(30*x,30*y,t*1.4));
        p.size += (brightness + fill + 3*shoulder**3 + crest**2 - p.size) * relax;
        const px = ax + p.dx, py = ay + p.dy;
        const sx = width/2 + px*unit, sy = height/2 + py*unit;
        if (sx < -8 || sx > width+8 || sy < -8 || sy > height+8 || p.size < .12) continue;
        const angle = Math.atan2(py-cy,px-cx) + .5*noise(10*px,10*py,time*.85);
        const color = noise(2*px+4,2*py,time*.5);
        const length = p.size * zoom;
        const vx = .28 * length * Math.cos(angle), vy = .28 * length * Math.sin(angle);
        ctx.strokeStyle = palette[Math.round(127 * smooth(color*color/.48))];
        ctx.lineWidth = Math.max(.55, length*.43);
        ctx.globalAlpha = clamp(length*.82);
        ctx.beginPath();
        ctx.moveTo(sx-vx,sy-vy);
        ctx.lineTo(sx+vx,sy+vy);
        ctx.stroke();
      }
      if (!still) frame = requestAnimationFrame(draw);
    }

    function restart() {
      cancelAnimationFrame(frame);
      if (!document.hidden && points) draw(performance.now());
    }
    function move(e) {
      if (e.pointerType === "touch") return;
      lastMove = time;
      mouseX = e.clientX;
      mouseY = e.clientY;
    }
    function leave() { lastMove = -Infinity; }
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    window.addEventListener("pointermove", move);
    window.addEventListener("blur", leave);
    document.documentElement.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", restart);
    reduced.addEventListener("change", restart);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("blur", leave);
      document.documentElement.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", restart);
      reduced.removeEventListener("change", restart);
    };
  }, []);
  return <canvas className="particle-field" aria-hidden="true" ref={ref} />;
}
