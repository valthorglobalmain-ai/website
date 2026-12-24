"use client";
import { useEffect, useRef, useState } from "react";

const scenes = [
  ["Business strategy", "At VALTHOR, we help you plan for growth."],
  ["Software & automation", "We build software and automate routine work."],
  ["Marketing & sales", "We connect marketing campaigns to sales."],
  ["Recruitment & training", "We help you hire and train your team."],
  ["Operations & finance", "And we find ways to cut operating costs."],
];

export function ServicesFilm() {
  const film = useRef<HTMLVideoElement>(null);
  const [scene, change] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [sound, setSound] = useState(false);
  const [failed, setFailed] = useState(false);
  const manualPause = useRef(false);

  useEffect(() => {
    const video = film.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let entered = !document.querySelector(".brand-intro[data-intro]");
    let visible = false;
    function sync() {
      if (!entered || !visible || document.hidden || manualPause.current) {
        video.pause();
        return;
      }
      if (!video.hasAttribute("src")) video.src = "/services.mp4";
      video.play().catch(() => setPlaying(false));
    }
    function preference() {
      manualPause.current = motion.matches;
      sync();
    }
    function enter() {
      entered = true;
      sync();
    }
    manualPause.current = motion.matches;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(video);
    motion.addEventListener("change", preference);
    window.addEventListener("valthor:enter", enter);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", preference);
      window.removeEventListener("valthor:enter", enter);
      document.removeEventListener("visibilitychange", sync);
      video.pause();
    };
  }, []);

  function control(narrate: boolean) {
    const video = film.current!;
    if (!video.hasAttribute("src")) video.src = "/services.mp4";
    if (narrate) {
      video.muted = !video.muted;
      setSound(!video.muted);
      if (video.muted) return;
      video.currentTime = 0;
      change(0);
    } else if (!video.paused) {
      manualPause.current = true;
      video.pause();
      return;
    }
    manualPause.current = false;
    video.play().catch(() => {
      video.muted = true;
      setSound(false);
      setPlaying(false);
    });
  }
  return (
    <>
      <div className="film-backdrop">
        <video
          ref={film}
          muted
          playsInline
          loop={!sound}
          onEnded={(e) => {
            const v = e.currentTarget;
            v.muted = true;
            setSound(false);
            v.currentTime = 0;
            void v.play().catch(() => setPlaying(false));
          }}
          preload="none"
          width={1280}
          height={640}
          poster="/services-poster.webp"
          aria-hidden="true"
          onPlaying={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={() => setFailed(true)}
          onTimeUpdate={(e) => {
            const v = e.currentTarget;
            change(Math.min(4, Math.floor(v.currentTime / 3)));
          }}
        />
      </div>
      {!failed && (
        <div
          className="film-bar"
          role="group"
          aria-label="VALTHOR services video"
        >
          <div className="film-copy" key={scene} aria-live="off">
            <strong>{scenes[scene][0]}</strong>
            <span>{scenes[scene][1]}</span>
          </div>
          <div className="film-controls">
            <button
              type="button"
              onClick={() => control(true)}
              aria-label={
                sound ? "Mute narration" : "Listen to services from the start"
              }
              title={sound ? "Mute narration" : "Listen from the start"}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <path d="M3 9h4l5-4v14l-5-4H3z" />
                <path
                  d={
                    sound ? "M16 8q4 4 0 8M19 5q7 7 0 14" : "M16 9l6 6m0-6-6 6"
                  }
                />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => control(false)}
              aria-label={
                playing ? "Pause services video" : "Play services video"
              }
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden
              >
                <path
                  d={playing ? "M6 4h4v16H6zM14 4h4v16h-4z" : "M6 3v18l15-9z"}
                />
              </svg>
            </button>
          </div>
          <div aria-hidden="true" className="film-steps">
            {scenes.map(([name], i) => (
              <i key={name} data-current={i === scene} />
            ))}
          </div>
        </div>
      )}
    </>
  );
}
