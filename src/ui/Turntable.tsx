import { useLayoutEffect, useRef } from "react";
import { animate, useReducedMotion } from "motion/react";

export function Turntable({
  art,
  playing,
  progress = 0,
}: {
  art: string;
  playing: boolean;
  progress?: number;
}) {
  const reduced = useReducedMotion();
  // Rotate in SVG user coordinates. The joint stays fixed at every rendered size.
  const arm = useRef<SVGGElement>(null);
  const target = playing ? -5 + 19 * progress : -13;
  const angle = useRef(target);
  useLayoutEffect(() => {
    function rotate(value: number) {
      angle.current = value;
      arm.current?.setAttribute("transform", "rotate(" + value + " 181 26)");
    }
    rotate(angle.current);
    if (reduced || angle.current === target) {
      rotate(target);
      return;
    }
    const animation = animate(angle.current, target, {
      duration: 0.75,
      ease: "easeInOut",
      onUpdate: rotate,
    });
    return () => animation.stop();
  }, [reduced, target]);
  return (
    <div aria-hidden className="relative aspect-square w-32 shrink-0 sm:w-48">
      <div className="absolute inset-[4%] rounded-full bg-[#11110f] shadow-[0_3px_9px_#000b,0_0_0_4px_#41413a,0_0_0_6px_#151512]">
        <div className="absolute inset-1 rounded-full bg-[repeating-radial-gradient(circle,#fff2_0_0.6px,transparent_1px_2.6px)]" />
        <div className="absolute inset-0 rounded-full bg-[conic-gradient(from_10deg,transparent,#ffffff29_46deg,transparent_80deg,transparent_180deg,#ffffff29_226deg,transparent_260deg)]" />
        <div
          className="absolute inset-0 motion-safe:animate-[spin_3s_linear_infinite]"
          style={{ animationPlayState: playing ? "running" : "paused" }}
        >
          <div className="absolute inset-[30%] grid place-items-center overflow-hidden rounded-full bg-flame">
            {art ? (
              <img alt="" src={art} className="size-full object-cover" />
            ) : (
              <img alt="" src="/icon.svg" className="size-2/3" />
            )}
          </div>
          <div className="absolute top-[9%] left-1/2 h-1 w-3 rounded-xs bg-paper/70" />
        </div>
        <div className="absolute inset-[48%] rounded-full bg-paper ring-2 ring-ink" />
      </div>
      <svg
        className="absolute inset-0 overflow-visible drop-shadow-[2px_3px_2px_#000a]"
        viewBox="0 0 200 200"
      >
        <circle cx="181" cy="26" r="16" fill="#151512" stroke="#66665b" strokeWidth="3" />
        <g ref={arm}>
          <path d="M181 10V114L169 136" stroke="#171712" strokeWidth="10" fill="none" />
          <path d="M181 10V114L169 136" stroke="#bbb9aa" strokeWidth="6" fill="none" />
          <path d="M180 10V114L168 136" stroke="#f5efdd" strokeWidth="2" fill="none" />
          <rect
            x="162"
            y="129"
            width="14"
            height="24"
            rx="2"
            fill="#ff5b24"
            transform="rotate(29 169 136)"
          />
        </g>
        <circle cx="181" cy="26" r="8" fill="#8d8c7c" stroke="#25241e" strokeWidth="3" />
      </svg>
    </div>
  );
}
