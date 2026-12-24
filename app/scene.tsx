"use client";
import { useEffect, useRef } from "react";

export default function Horizon() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!,
      ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let w = 0,
      h = 0,
      t = 0,
      last = 0,
      frame = 0,
      visible = false,
      px = 0,
      py = 0,
      tx = 0,
      ty = 0;
    const stars = Array.from({ length: 420 }, () => [
      Math.random(),
      Math.random() * 0.72,
      Math.random(),
    ]);
    function paint() {
      const c = ctx!;
      const x = w * ((w < 580 ? 0.7 : 0.765) + px * 0.035),
        y = h * (0.423 + py * 0.06 + 0.014 * Math.sin(t)),
        r = Math.min(h * 0.255, w * 0.2);
      const halo = c.createRadialGradient(x, y, r * 0.9, x, y, h * 0.84);
      ["#ff4019", "#b11004", "#5a0502", "#170303", "#030304"].forEach((a, i) =>
        halo.addColorStop([0, 0.08, 0.19, 0.5, 1][i], a),
      );
      c.fillStyle = halo;
      c.fillRect(0, 0, w, h);
      c.fillStyle = "white";
      for (const [a, b, s] of stars) {
        c.globalAlpha = s * (0.55 + 0.3 * Math.sin(t * 2 + 100 * a));
        c.fillRect(
          a * w + px * s * 20,
          b * h + py * s * 10,
          s * 1.45,
          s * 1.45,
        );
      }
      c.globalAlpha = 1;
      const disk = c.createLinearGradient(x, y - r, x, y + r);
      disk.addColorStop(0, "#000");
      disk.addColorStop(0.6, "#090001");
      disk.addColorStop(1, "#fc1d04");
      c.fillStyle = disk;
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
      c.shadowColor = "#ff290b";
      c.shadowBlur = 15;
      c.strokeStyle = "#ff6437";
      c.lineWidth = 2;
      c.stroke();
      c.strokeStyle = "#fff4d8";
      c.lineWidth = 1;
      c.beginPath();
      c.arc(x, y, r, t * 0.45 - 2.7, t * 0.45 - 1.4);
      c.stroke();
      c.shadowBlur = 0;
      // Draw contours back to front. Each ridge occludes the lines behind it.
      const steps = Math.ceil(w / 4);
      const stroke = c.createLinearGradient(0, 0, w, 0);
      for (const [offset, color] of [
        [0, "#737880"],
        [0.24, "#ece6e4"],
        [0.45, "#fa2d12"],
        [0.5, "#ffad80"],
        [0.55, "#fa2d12"],
        [0.76, "#ece6e4"],
        [1, "#737880"],
      ] as const)
        stroke.addColorStop(offset, color);
      for (let i = 0; i <= 82; i++) {
        const z = (i + ((t * 3) % 1)) / 80,
          phase = z * 9 - t * 0.42;
        c.beginPath();
        for (let j = 0; j <= steps; j++) {
          const u = j / steps,
            a = u - 0.5 - px * 0.06 * (1 - z);
          const hills =
            Math.sin(12 * a + phase) * 0.13 +
            Math.sin(23 * a - phase * 0.62) * 0.066 +
            Math.sin(42 * a + phase * 1.3) * 0.026 +
            Math.sin(75 * a - phase) * 0.01;
          const elevation = Math.min(1, Math.abs(a) * 3.8) * (0.19 + hills);
          const v =
            0.63 +
            0.81 * z * z -
            elevation +
            0.024 * Math.sin(13 * a + phase) +
            py * 0.04;
          c.lineTo(u * w, h * v);
        }
        c.lineTo(w, h * 1.6);
        c.lineTo(0, h * 1.6);
        c.closePath();
        c.fillStyle = "#050506";
        c.fill();
        c.globalAlpha = 0.28 + 0.48 * z;
        c.lineWidth = 0.7 + z * 0.6;
        c.strokeStyle = stroke;
        c.stroke();
        c.globalAlpha = 1;
      }
    }
    function tick(now: number) {
      if (now - last > 32) {
        t += Math.min(0.05, (now - last) / 1000);
        last = now;
        px += (tx - px) * 0.085;
        py += (ty - py) * 0.085;
        paint();
      }
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      if (!visible) return;
      const scale = Math.min(2, devicePixelRatio);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      if (!w || !h) return;
      canvas.width = w * scale;
      canvas.height = h * scale;
      ctx!.setTransform(scale, 0, 0, scale, 0, 0);
      paint();
      if (!reduced.matches) frame = requestAnimationFrame(tick);
    }
    function move(e: PointerEvent) {
      tx = (e.offsetX / w) * 2 - 1;
      ty = (e.offsetY / h) * 2 - 1;
    }
    function reset() {
      tx = ty = 0;
    }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    });
    const ro = new ResizeObserver(sync);
    io.observe(canvas);
    ro.observe(canvas);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerleave", reset);
    reduced.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", reset);
      reduced.removeEventListener("change", sync);
    };
  }, []);
  return <canvas className="art" ref={ref} aria-hidden="true" />;
}
