"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";

// Apply the black curtain before paint only on an eligible first visit.
const prepare = `(function(){
  var node = document.currentScript.parentElement;
  try {
    if (location.hash || location.pathname === "/admin" ||
        matchMedia("(prefers-reduced-motion: reduce)").matches ||
        sessionStorage.getItem("valthor:reveal:v1")) return;
    sessionStorage.setItem("valthor:reveal:v1","1");
    node.dataset.intro = "pending";
    setTimeout(function(){
      if (node.dataset.intro === "pending") {
        delete node.dataset.intro;
        window.dispatchEvent(new Event("valthor:enter"));
      }
    }, 1200);
  } catch {}
})();`;

export function BrandIntro() {
  const layer = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const node = layer.current;
    if (!node?.dataset.intro) return;
    const video = node.querySelector("video")!;
    const target = document.querySelector<HTMLElement>(".bar .logo");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const controller = new AbortController();
    const { signal } = controller;
    let animation: gsap.core.Timeline | undefined;
    let timer: ReturnType<typeof setTimeout>;
    const finish = () => {
      if (signal.aborted) return;
      controller.abort();
      clearTimeout(timer);
      animation?.kill();
      video.pause();
      video.removeAttribute("src");
      video.load();
      delete node.dataset.intro;
      node
        .querySelectorAll("[style]")
        .forEach((el) => el.removeAttribute("style"));
      window.dispatchEvent(new Event("valthor:enter"));
    };
    if (!target || motion.matches || scrollY > 0) {
      finish();
      return;
    }

    function dock() {
      if (animation || signal.aborted || !target) return;
      clearTimeout(timer);
      const start = video.getBoundingClientRect();
      const end = target.getBoundingClientRect();
      // The final 1920x1080 frame contains a centred 1426px wordmark.
      const scale = end.width / (start.width * (1426 / 1920));
      animation = gsap
        .timeline({ onComplete: finish })
        .to(
          video,
          {
            x: end.left + end.width / 2 - start.left - start.width / 2,
            y: end.top + end.height / 2 - start.top - start.height / 2,
            scale,
            duration: 0.6,
            ease: "power3.inOut",
          },
          0,
        )
        .to(
          node!.querySelector(".intro-curtain"),
          { opacity: 0, duration: 0.42, ease: "power2.inOut" },
          0.16,
        )
        .to(node!.querySelector("button"), { opacity: 0, duration: 0.14 }, 0);
      window.dispatchEvent(new Event("valthor:enter"));
    }

    node.dataset.intro = "playing";
    node.querySelector("button")!.addEventListener("click", finish, { signal });
    for (const event of ["wheel", "touchmove", "pagehide", "resize"]) {
      window.addEventListener(event, finish, { passive: true, signal });
    }
    window.addEventListener(
      "keydown",
      (event) => {
        if (event.key === "Escape") finish();
      },
      { signal },
    );
    window.addEventListener(
      "focusin",
      (event) => {
        if (!node.contains(event.target as Node)) finish();
      },
      { signal },
    );
    motion.addEventListener("change", finish, { signal });
    video.addEventListener("error", finish, { signal });
    video.addEventListener("ended", dock, { signal });
    video.addEventListener(
      "timeupdate",
      () => {
        if (video.duration - video.currentTime <= 0.6) dock();
      },
      { signal },
    );
    // Never hold visitors on a blank or stalled frame.
    timer = setTimeout(finish, 1800);
    video.addEventListener(
      "playing",
      () => {
        clearTimeout(timer);
        timer = setTimeout(finish, 8000);
      },
      { signal, once: true },
    );
    video.muted = true;
    video.src = "/VALTHOR_Reveal.mp4";
    video.play().catch(finish);
    return finish;
  }, []);

  return (
    <div className="brand-intro" ref={layer} suppressHydrationWarning>
      <div className="intro-curtain" />
      <video
        width={1920}
        height={1080}
        preload="none"
        muted
        playsInline
        aria-hidden="true"
      />
      <button type="button">
        Skip intro <span aria-hidden="true">→</span>
      </button>
      <script dangerouslySetInnerHTML={{ __html: prepare }} />
    </div>
  );
}
