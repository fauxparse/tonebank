import { useRef, useState } from "react";
import { ValueField } from "./ValueField";
import { clamp, type Scale } from "./parameters";
import { motion } from "motion/react";

const dialArc = 280;
const sweep = { duration: 0.24, ease: "easeOut" } as const;

export function Dial({ ratio, dragging }: { ratio: number; dragging: boolean }) {
  const angle = dialArc * ratio;
  return (
    <div className="relative grid size-19 place-items-center sm:size-23" aria-hidden>
      <svg viewBox="0 0 100 100" className="absolute size-full stroke-paper/60">
        {Array.from({ length: 21 }, (_, i) => (
          <path
            key={i}
            d={i % 5 === 0 ? "M50 0v5" : "M50 2v3"}
            transform={`rotate(${dialArc * (i / 20 - 0.5)} 50 50)`}
            strokeWidth={i % 5 === 0 ? 2 : 1}
          />
        ))}
      </svg>
      <svg
        viewBox="0 0 90 90"
        className="absolute size-[88%] rotate-[130deg] fill-none stroke-[2.5]"
      >
        <circle
          cx="45"
          cy="45"
          r="42"
          pathLength="360"
          strokeDasharray="280 360"
          className="stroke-white/15"
        />
        <motion.circle
          cx="45"
          cy="45"
          r="42"
          initial={false}
          transition={dragging ? { duration: 0 } : sweep}
          animate={{ pathLength: angle / 360 }}
          strokeLinecap="round"
          className="stroke-effect"
        />
      </svg>
      <div className="grid size-[69%] place-items-center rounded-full bg-[repeating-conic-gradient(#17120f_0deg_4deg,#443b32_4deg_8deg)] shadow-[0_5px_7px_#000c,0_0_0_2px_#10100f,inset_0_1px_#fff4]">
        <div className="size-[82%] rounded-full bg-linear-to-b from-[#62574b] to-[#302923] shadow-[0_1px_3px_#000b,inset_0_1px_#fff3]">
          <motion.div
            initial={false}
            transition={dragging ? { duration: 0 } : sweep}
            animate={{ rotate: angle - dialArc / 2 }}
            className="flex size-full justify-center"
          >
            <i className="-mt-1 h-[36%] w-[3px] rounded-xs bg-paper" />
          </motion.div>
        </div>
      </div>
    </div>
  );
}
export function Fader({ ratio, dragging }: { ratio: number; dragging: boolean }) {
  return (
    <div aria-hidden className="relative my-1 h-17 w-1.5 rounded bg-black/60 sm:h-21">
      <div className="absolute inset-x-0 top-1/2 -mx-3 h-px bg-white/20" />
      <motion.div
        initial={false}
        transition={dragging ? { duration: 0 } : sweep}
        className="absolute inset-x-0 bottom-0 rounded bg-effect"
        animate={{ height: ratio * 100 + "%" }}
      />
      <motion.div
        initial={false}
        transition={dragging ? { duration: 0 } : sweep}
        className="absolute left-1/2 h-3 w-7 -translate-x-1/2 translate-y-1/2 rounded-sm border-y border-white/25 bg-linear-to-b from-muted via-pencil to-muted shadow-md"
        animate={{ bottom: ratio * 100 + "%" }}
      />
    </div>
  );
}
// Clockwise from noon. Ignore the center where tiny movements can flip the angle.
function dialAngle(x: number, y: number, bounds: DOMRect) {
  const dx = x - bounds.left - bounds.width / 2;
  const dy = y - bounds.top - bounds.height / 2;
  if (Math.hypot(dx, dy) < 6) return undefined;
  return (Math.atan2(dx, -dy) * 180) / Math.PI;
}

type Gesture = {
  id: number;
  bounds: DOMRect;
  y: number;
  angle?: number;
  value: number;
  next: number;
};

type NumericProps = {
  label: string;
  value: number;
  initial: number;
  scale: Scale;
  fader: boolean;
  change: (n: number) => void;
};

export function NumericControl({ label, value, initial, scale, fader, change }: NumericProps) {
  const [preview, show] = useState<number>();
  const gesture = useRef<Gesture | null>(null);
  const current = preview ?? value;
  const { min, max, unit, step } = scale;
  const ratio = Math.max(0, Math.min(1, (current - min) / (max - min)));
  const display = (fader && current > 0 ? "+" : "") + current + unit;
  const Visual = fader ? Fader : Dial;
  return (
    <>
      <div
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={current}
        aria-valuetext={display}
        aria-orientation="vertical"
        title={
          (fader ? "Drag up or down" : "Drag around the knob") +
          " · Shift for fine adjustment · Double-click to reset"
        }
        className={
          "grid min-w-14 touch-none place-items-center rounded-md select-none hover:brightness-110 focus-visible:outline-2 focus-visible:outline-effect " +
          (fader ? "cursor-ns-resize" : "cursor-grab active:cursor-grabbing")
        }
        onDoubleClick={() => change(initial)}
        onKeyDown={(e) => {
          const delta = e.shiftKey ? step * 10 : step;
          const keys: Record<string, number> = {
            ArrowUp: value + delta,
            ArrowRight: value + delta,
            ArrowDown: value - delta,
            ArrowLeft: value - delta,
            PageUp: value + step * 10,
            PageDown: value - step * 10,
            Home: min,
            End: max,
          };
          if (Object.hasOwn(keys, e.key)) {
            e.preventDefault();
            change(clamp(keys[e.key], scale));
          }
        }}
        onPointerDown={(e) => {
          if (e.button !== 0 || gesture.current) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          const bounds = e.currentTarget.getBoundingClientRect();
          gesture.current = {
            id: e.pointerId,
            bounds,
            y: e.clientY,
            angle: dialAngle(e.clientX, e.clientY, bounds),
            value,
            next: value,
          };
        }}
        onPointerMove={(e) => {
          const drag = gesture.current;
          if (!drag || drag.id !== e.pointerId) return;
          let next: number;
          if (fader) {
            const travel = (drag.y - e.clientY) / Math.max(1, drag.bounds.height);
            drag.y = e.clientY;
            next = drag.value + (travel * (max - min)) / (e.shiftKey ? 10 : 1);
          } else {
            const angle = dialAngle(e.clientX, e.clientY, drag.bounds);
            if (angle === undefined) return;
            const previous = drag.angle;
            drag.angle = angle;
            if (e.shiftKey) {
              const delta = ((angle - (previous ?? angle) + 540) % 360) - 180;
              next = drag.value + (delta * (max - min)) / (dialArc * 10);
            } else if (Math.abs(angle) > dialArc / 2) {
              // Stay at the same stop while crossing the gap under the dial.
              if (previous !== undefined && Math.abs(previous) > dialArc / 2) return;
              next = angle > 0 ? max : min;
            } else {
              next = min + (angle / dialArc + 0.5) * (max - min);
            }
          }
          drag.value = Math.max(min, Math.min(max, next));
          drag.next = clamp(drag.value, scale);
          show(drag.next);
        }}
        onPointerUp={(e) => {
          const drag = gesture.current;
          if (!drag || drag.id !== e.pointerId) return;
          gesture.current = null;
          show(undefined);
          if (drag.next !== value) change(drag.next);
        }}
        onLostPointerCapture={() => {
          gesture.current = null;
          show(undefined);
        }}
      >
        <Visual ratio={ratio} dragging={preview !== undefined} />
      </div>
      <span className="text-[13px] font-semibold text-paper">{label}</span>
      <div className="text-[15px] text-effect">
        <ValueField label={label} value={value} display={display} scale={scale} onChange={change} />
      </div>
    </>
  );
}
