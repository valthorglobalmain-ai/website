"use client";
import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";

// Project a bundle of polished rings along a closed three-dimensional curve.
export function Orbit({ variant }: { variant: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const canvas = ref.current!,
      c = canvas.getContext("2d");
    if (!c) return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const state = { angle: 0, x: 0, y: 0 };
    let visible = false;
    const tau = 2 * Math.PI,
      lobes = 2 + (variant % 4),
      tilt = variant * 0.97;
    function draw() {
      const ctx = c!,
        scale = canvas.width / 520;
      ctx.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2);
      ctx.clearRect(-260, -260, 520, 520);
      const angle = state.angle,
        spin = tilt + state.x * 0.24 + angle * 0.2;
      const rings = Array.from({ length: 134 }, (_, i) => {
        const t = (tau * i) / 134,
          u = t * lobes + angle;
        const radius = 146 + Math.sin(u) * (variant % 2 ? 25 : 14);
        const depth = 78 * Math.cos(u) + Math.sin(t) * 52;
        return {
          x: radius * Math.cos(t),
          y: radius * Math.sin(t) * 0.78 + depth * (0.58 + state.y * 0.15),
          depth,
          t,
          u,
        };
      }).sort((a, b) => a.depth - b.depth);
      ctx.rotate(spin);
      for (const { x, y, t, u, depth } of rings) {
        const size = 51 + 13 * Math.sin(2 * t - angle) + depth * 0.07;
        const red = Math.cos(t * 2 + tilt + angle) > 0.79;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(t + 0.48 * Math.cos(u));
        ctx.beginPath();
        ctx.ellipse(0, 0, size, size * (0.26 + 0.21 * Math.sin(u)), 0, 0, tau);
        const rim = ctx.createLinearGradient(
          -size,
          -size * 0.25,
          size,
          size * 0.25,
        );
        const colors = red
          ? ["#731208", "#ff2812", "#ffaf8e", "#f21a04", "#570300"]
          : ["#45454a", "#dedde1", "#48484e", "#fdfdfd", "#56565b"];
        colors.forEach((color, i) => rim.addColorStop(i / 4, color));
        ctx.globalAlpha = 0.84 + depth * 0.0012;
        ctx.fillStyle = red ? "#260401" : "#080809";
        ctx.fill();
        ctx.lineWidth = Math.max(1.8, 1.2 / scale);
        ctx.strokeStyle = rim;
        ctx.stroke();
        ctx.restore();
      }
    }
    const turn = gsap.to(state, {
      angle: Math.PI * 10,
      duration: 120,
      ease: "none",
      repeat: -1,
      paused: true,
      onUpdate: draw,
    });
    function sync() {
      if (visible && !media.matches) turn.play();
      else turn.pause();
      draw();
    }
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const ro = new ResizeObserver(() => {
      canvas.width = canvas.height = Math.min(
        1200,
        Math.max(600, canvas.clientWidth * devicePixelRatio),
      );
      draw();
    });
    function move(e: PointerEvent) {
      if (!media.matches)
        gsap.to(state, {
          x: e.offsetX / canvas.clientWidth - 0.5,
          y: e.offsetY / canvas.clientHeight - 0.5,
          duration: 0.7,
          overwrite: "auto",
        });
    }
    io.observe(canvas);
    ro.observe(canvas);
    media.addEventListener("change", sync);
    canvas.addEventListener("pointermove", move);
    return () => {
      io.disconnect();
      ro.disconnect();
      media.removeEventListener("change", sync);
      canvas.removeEventListener("pointermove", move);
      gsap.killTweensOf(state);
    };
  }, [variant]);
  return <canvas ref={ref} className="orbit" aria-hidden />;
}
