import { type ReactNode, useEffect, useRef, useState } from "react";

/**
 * Silent looping animation of a case study. It plays only while on screen and never starts by
 * itself when the visitor reduces motion; the button pauses or starts it in every case.
 */
export function Animation({
  src,
  poster,
  label,
  className,
  sound = false,
  children,
}: {
  src: string;
  poster?: string | undefined;
  label: string;
  className: string;
  /** Adds a button that restarts the video with its sound. */
  sound?: boolean;
  /** Shown at the end of the button row, under the video. */
  children?: ReactNode;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const stopped = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [audible, setAudible] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    // React does not write `muted` in the server HTML: phones refuse to autoplay without it.
    v.muted = true;
    stopped.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) v.pause();
        else if (!stopped.current) v.play().catch(() => {});
      },
      { threshold: 0.25 },
    );
    seen.observe(v);
    return () => seen.disconnect();
  }, []);

  function togglePlay() {
    const v = ref.current;
    if (!v) return;
    stopped.current = !v.paused;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  }

  function toggleSound() {
    const v = ref.current;
    if (!v) return;
    v.muted = audible;
    if (!audible) {
      stopped.current = false;
      v.currentTime = 0;
      v.play().catch(() => {});
    }
    setAudible(!audible);
  }

  const button =
    "min-h-[36px] rounded-md bg-ink px-3 py-1 text-[15px] font-semibold whitespace-nowrap text-paper";
  return (
    <>
      <video
        ref={ref}
        src={src}
        poster={poster}
        loop
        muted
        playsInline
        preload={poster ? "none" : "metadata"}
        aria-label={label}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className={className}
      />
      <div className="mt-2.5 flex items-center gap-2">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={playing ? "Mettre l'animation en pause" : "Lancer l'animation"}
          className={button}
        >
          <svg viewBox="0 0 12 12" width="12" height="12" fill="currentColor" aria-hidden="true">
            <path d={playing ? "M1 0h3.5v12H1zM7.5 0H11v12H7.5z" : "M1 0l11 6-11 6z"} />
          </svg>
        </button>
        {sound && (
          <button type="button" onClick={toggleSound} aria-pressed={audible} className={button}>
            {audible ? "Couper le son" : "Écouter"}
          </button>
        )}
        {children}
      </div>
    </>
  );
}
