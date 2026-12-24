"use client";
import { useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";

export function Interactions() {
  const path = usePathname(),
    previous = useRef(path);
  const curtain = useRef<HTMLDivElement>(null),
    cursor = useRef<HTMLDivElement>(null);
  const sweep = useRef<gsap.core.Timeline | null>(null);
  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const cover = curtain.current!;
      // Let Next handle navigation, modified clicks, scroll restoration and prefetch.
      const prepare = () => {
        sweep.current?.kill();
        sweep.current = gsap
          .timeline()
          .fromTo(
            cover,
            { y: 0, yPercent: 101 },
            { yPercent: 0, duration: 0.26, ease: "power2.inOut" },
          )
          .to(
            cover,
            { yPercent: -101, duration: 0.43, ease: "power3.inOut" },
            "+=.5",
          );
      };
      const click = (e: MouseEvent) => {
        if (
          e.button ||
          e.metaKey ||
          e.altKey ||
          e.shiftKey ||
          e.ctrlKey ||
          e.defaultPrevented
        )
          return;
        const link = e.target instanceof Element ? e.target.closest("a") : null;
        if (
          !link ||
          link.target ||
          link.hasAttribute("download") ||
          link.origin !== location.origin ||
          link.pathname === location.pathname
        )
          return;
        prepare();
      };
      document.addEventListener("click", click, true);
      const historyChange = () => {
        if (location.pathname !== previous.current) prepare();
      };
      window.addEventListener("popstate", historyChange);
      return () => {
        document.removeEventListener("click", click, true);
        window.removeEventListener("popstate", historyChange);
        sweep.current?.kill();
        sweep.current = null;
        gsap.set(cover, { clearProps: "transform" });
      };
    });
    media.add(
      "(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)",
      () => {
        const el = cursor.current!,
          ring = el.querySelector("i")!,
          dot = el.querySelector("b")!,
          root = document.documentElement;
        const x = gsap.quickTo(ring, "x", {
            duration: 0.24,
            ease: "power3.out",
          }),
          y = gsap.quickTo(ring, "y", { duration: 0.24, ease: "power3.out" });
        let shown = false,
          mode = "";
        let lastPoint = { x: 0, y: 0 };
        const hide = () => {
          shown = false;
          root.classList.remove("precision");
          el.style.opacity = "0";
        };
        function track(e: PointerEvent) {
          const target = e.target;
          if (
            e.pointerType !== "mouse" ||
            !(target instanceof Element) ||
            target.closest(
              "input,textarea,select,[contenteditable],iframe,video[controls]",
            )
          )
            return hide();
          const point = { x: e.clientX, y: e.clientY };
          lastPoint = point;
          if (!shown) {
            x(point.x, point.x);
            y(point.y, point.y);
            shown = true;
            root.classList.add("precision");
            el.style.opacity = "1";
          }
          gsap.set(dot, point);
          x(point.x);
          y(point.y);
          updateMode(target);
        }
        function updateMode(target: Element) {
          const next = target.closest(".articles a,.work a")
            ? "open"
            : target.closest("a,button,summary,label,[role=button]")
              ? "active"
              : "";
          if (next !== mode) {
            mode = next;
            el.dataset.mode = next;
            gsap.to(ring, {
              scale: mode === "open" ? 1.85 : mode ? 1.35 : 1,
              duration: 0.32,
              ease: "power3.out",
              overwrite: "auto",
            });
          }
        }
        const refresh = () => {
          if (!shown) return;
          const target = document.elementFromPoint(lastPoint.x, lastPoint.y);
          if (target) updateMode(target);
        };
        const press = () =>
          gsap.to(dot, { scale: 0.52, duration: 0.09, overwrite: "auto" });
        const release = () =>
          gsap.to(dot, { scale: 1, duration: 0.18, overwrite: "auto" });
        document.addEventListener("pointermove", track);
        window.addEventListener("scroll", refresh, { passive: true });
        document.addEventListener("pointerover", track);
        document.addEventListener("pointerdown", press);
        document.addEventListener("pointerup", release);
        document.addEventListener("pointerleave", hide);
        document.addEventListener("keydown", hide);
        window.addEventListener("blur", hide);
        return () => {
          hide();
          gsap.killTweensOf([ring, dot]);
          document.removeEventListener("pointermove", track);
          window.removeEventListener("scroll", refresh);
          document.removeEventListener("pointerover", track);
          document.removeEventListener("pointerdown", press);
          document.removeEventListener("pointerup", release);
          document.removeEventListener("pointerleave", hide);
          document.removeEventListener("keydown", hide);
          window.removeEventListener("blur", hide);
        };
      },
    );
    return () => media.revert();
  }, []);
  useLayoutEffect(() => {
    if (previous.current === path) return;
    previous.current = path;
    const cover = curtain.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tl = sweep.current;
    if (tl && tl.isActive() && tl.time() < 0.77) {
      tl.getChildren()[1]?.startTime(Math.max(0.27, tl.time()));
    } else {
      tl?.kill();
      sweep.current = gsap
        .timeline()
        .fromTo(
          cover,
          { y: 0, yPercent: 0 },
          { yPercent: -101, duration: 0.45, ease: "power3.inOut" },
        );
    }
  }, [path]);
  return (
    <>
      <div aria-hidden ref={curtain} className="route-veil">
        <span className="logo">
          <img src="/wordmark.webp" alt="" />
        </span>
      </div>
      <div aria-hidden className="pointer-art" ref={cursor}>
        <i />
        <b />
      </div>
    </>
  );
}
