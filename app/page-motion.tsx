"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Mounted alongside the route content so streamed pages register after commit.
export function PageMotion() {
  const anchor = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const root = anchor.current?.parentElement;
    if (!root) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const find = (selector: string) =>
        Array.from(root.querySelectorAll<HTMLElement>(selector));
      const hero = root.querySelector<HTMLElement>(".hero");
      const intro = gsap.timeline({
        paused: Boolean(document.querySelector(".brand-intro[data-intro]")),
        defaults: {
          ease: "power3.out",
          duration: 0.72,
          clearProps: "transform,opacity,clipPath",
        },
      });
      const enter = () => {
        intro.play();
      };
      if (intro.paused())
        window.addEventListener("valthor:enter", enter, { once: true });
      if (hero) {
        intro
          .from(find(".copy .tag"), { y: -12, opacity: 0, duration: 0.44 })
          .from(
            find(".headline-word"),
            { yPercent: 108, stagger: 0.09, duration: 0.78 },
            "-=.32",
          )
          .from(
            find(".copy p,.copy .buttons"),
            { y: 18, opacity: 0, stagger: 0.09 },
            "-=.55",
          )
          .from(
            find(".stage"),
            {
              clipPath: "inset(0% 22% 0% 22% round 32px)",
              opacity: 0,
              duration: 0.95,
            },
            "-=.65",
          );
      } else {
        const mast = root.querySelector(".mast");
        if (mast) {
          intro
            .from(find(".return-link"), { y: -12, opacity: 0, duration: 0.44 })
            .from(
              find(".rise"),
              { yPercent: 115, rotate: 3, stagger: 0.065, duration: 0.84 },
              "-=.32",
            )
            .from(
              find(".orbit-frame"),
              { rotate: -24, scale: 0.74, opacity: 0, duration: 1.14 },
              "<",
            )
            .from(
              find(".mast p,.down-link"),
              { opacity: 0, y: 16, stagger: 0.08 },
              "-=.68",
            );
          gsap.to(find(".orbit"), {
            yPercent: 12,
            ease: "none",
            scrollTrigger: {
              trigger: mast,
              start: "top top",
              end: "bottom top",
              scrub: 0.7,
            },
          });
        } else {
          const headings = find(".dashboard h1,.missing h1");
          if (headings.length) intro.from(headings, { opacity: 0, y: 32 });
        }
      }

      // Trigger on entry instead of hiding offscreen links or form fields.
      for (const el of find(
        "section h2,.inner details,.inner .expert .desktop,.inner>.row,.inner form,.quiz,.inner>.split>div,.inner>.split>p,.blockrow,.articles a,.method article,.lists > .row,.columns li,.story p",
      )) {
        const index = Array.from(el.parentElement!.children).indexOf(el);
        const columns = getComputedStyle(
          el.parentElement!,
        ).gridTemplateColumns.split(" ").length;
        gsap.from(el, {
          y: 24,
          opacity: 0,
          duration: 0.62,
          delay: (index % columns) * 0.07,
          ease: "power3.out",
          immediateRender: false,
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: el, start: "top 96%", once: true },
        });
      }
      for (const image of find(".split > img,.story > img")) {
        gsap.from(image, {
          clipPath: "inset(0 0 40% 0 round 20px)",
          duration: 0.95,
          ease: "power3.out",
          clearProps: "clipPath",
          scrollTrigger: { trigger: image, start: "top 93%", once: true },
        });
      }
      for (const stack of find(".method aside")) {
        gsap.from(stack.querySelectorAll(".drift"), {
          y: (i) => (i - 2.5) * -64,
          scale: 0.76,
          transformOrigin: "center",
          opacity: 0,
          stagger: 0.085,
          duration: 1.08,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: stack, start: "top 88%", once: true },
        });
      }
      for (const fan of find(".fan")) {
        gsap.from(fan.querySelectorAll("img"), {
          xPercent: (i) => (1 - i) * 68,
          yPercent: 40,
          rotation: 0,
          scale: 0.84,
          ease: "power2.out",
          scrollTrigger: {
            trigger: fan,
            start: "top 95%",
            end: "center 68%",
            scrub: 0.5,
          },
        });
      }

      const cleanups: (() => void)[] = [];
      const footer = document.querySelector("footer .large");
      if (footer)
        gsap.fromTo(
          footer,
          { clipPath: "inset(0% 0% 85%)", y: 30 },
          {
            clipPath: "inset(0% 0% 0%)",
            y: 0,
            ease: "power2.out",
            scrollTrigger: {
              trigger: footer,
              start: "top 97%",
              end: "bottom 95%",
              scrub: 0.45,
            },
          },
        );
      for (const detail of find(".inner details")) {
        const reveal = () => {
          if (!detail.hasAttribute("open")) return;
          gsap.fromTo(
            detail.querySelectorAll(":scope > :not(summary)"),
            { opacity: 0, y: 12 },
            {
              opacity: 1,
              y: 0,
              stagger: 0.045,
              duration: 0.38,
              overwrite: true,
              clearProps: "opacity,transform",
            },
          );
        };
        detail.addEventListener("toggle", reveal);
        cleanups.push(() => detail.removeEventListener("toggle", reveal));
      }
      const resize = new ResizeObserver(() => ScrollTrigger.refresh());
      resize.observe(root);
      return () => {
        resize.disconnect();
        cleanups.forEach((clean) => clean());
        window.removeEventListener("valthor:enter", enter);
      };
    });
    return () => media.revert();
  }, []);
  return <span hidden ref={anchor} />;
}
