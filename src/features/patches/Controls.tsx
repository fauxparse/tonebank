import { motion } from "motion/react";
import { labels, type Block } from "../../shared/rig";
import { bands } from "./bands";

const sweep = { duration: 0.36, ease: "easeInOut" } as const;

export function controlLayout(block: Block) {
  return JSON.stringify(
    labels(block).map((label, i) => [bands[block.model]?.[i] ?? label, typeof block.values[i]]),
  );
}

function Dial({ ratio }: { ratio: number }) {
  const angle = 280 * ratio;
  return (
    <div className="relative grid size-18 place-items-center sm:size-21" aria-hidden>
      <svg
        viewBox="0 0 90 90"
        className="absolute inset-0 size-full rotate-[130deg] fill-none stroke-3"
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
          transition={sweep}
          animate={{ pathLength: angle / 360 }}
          strokeLinecap="round"
          className="stroke-effect"
        />
      </svg>
      <div className="grid size-[75%] place-items-center rounded-full bg-linear-to-b from-[#656870] via-[#36393e] to-[#15161b] shadow-[0_4px_7px_#000a,0_0_0_2px_#101116,inset_0_1px_#aaa]">
        <motion.div
          initial={false}
          transition={sweep}
          animate={{ rotate: angle - 140 }}
          className="flex size-[84%] justify-center rounded-full bg-[#303137] shadow-inner"
        >
          <i className="-mt-1 h-[28%] w-[3px] rounded-full bg-white" />
        </motion.div>
      </div>
    </div>
  );
}
function Fader({ ratio }: { ratio: number }) {
  return (
    <div aria-hidden className="relative my-1 h-16 w-1.5 rounded bg-black/60 sm:h-19">
      <div className="absolute inset-x-0 top-1/2 -mx-3 h-px bg-white/20" />
      <motion.div
        initial={false}
        transition={sweep}
        className="absolute inset-x-0 bottom-0 rounded bg-effect"
        animate={{ height: ratio * 100 + "%" }}
      />
      <motion.div
        initial={false}
        transition={sweep}
        className="absolute left-1/2 h-3 w-7 -translate-x-1/2 translate-y-1/2 rounded-sm border-y border-white/25 bg-zinc-500 shadow-md"
        animate={{ bottom: ratio * 100 + "%" }}
      />
    </div>
  );
}
export function Controls({ block }: { block: Block }) {
  return (
    <div className="mt-5 flex flex-wrap justify-evenly gap-x-1 gap-y-5">
      {labels(block).map((label, i) => {
        const value = block.values[i],
          band = bands[block.model]?.[i];
        const unit = band
          ? " dB"
          : label.endsWith("Rate")
            ? " Hz"
            : /^(Pre Delay|Time( [AB])?)$/.test(label)
              ? " ms"
              : "";
        const max =
          unit === " Hz" ? 10 : unit === " ms" ? (label === "Pre Delay" ? 200 : 2000) : 100;
        const ratio = Math.min(
          1,
          Math.max(0, band ? (Number(value) + 12) / 24 : Number(value) / max),
        );
        return (
          <div key={i} className="grid min-w-17 content-start justify-items-center gap-1">
            {typeof value === "number" ? (
              band ? (
                <Fader ratio={ratio} />
              ) : (
                <Dial ratio={ratio} />
              )
            ) : (
              <div className="grid h-18 place-items-center sm:h-21">
                <div className="flex w-12 rounded-full bg-black/50 p-1">
                  <i
                    className={
                      value === "On"
                        ? "ml-auto size-5 rounded-full bg-effect"
                        : "size-5 rounded-full bg-zinc-400"
                    }
                  />
                </div>
              </div>
            )}
            <span className="text-[13px] font-medium text-white/90">{band || label}</span>
            <code className="text-effect">
              {band && Number(value) > 0 ? "+" : ""}
              {value}
              {unit}
            </code>
          </div>
        );
      })}
    </div>
  );
}
