import type { CSSProperties } from "react";
import type { Block } from "../../shared/rig";
import { effect } from "./effects";

export function Pedal({
  block,
  selected,
  onSelect,
}: {
  block: Block;
  selected: boolean;
  onSelect: () => void;
}) {
  const { color, path } = effect(block.slot);
  return (
    <div className="relative flex min-w-24 flex-1 snap-start items-center not-first:before:absolute not-first:before:right-full not-first:before:h-1.5 not-first:before:w-4 not-first:before:bg-[#11110f] not-first:before:shadow-[0_1px_#ffffff30,inset_0_2px_#ffffff15] sm:not-first:before:w-6">
      <button
        style={{ "--accent": color } as CSSProperties}
        aria-pressed={selected}
        onClick={onSelect}
        className="group relative z-10 grid min-h-29 w-full content-between justify-items-center gap-2 rounded-[5px] bg-effect faceplate px-1 py-3 text-ink shadow-[inset_0_1px_#ffffff8c,0_3px_0_color-mix(in_srgb,var(--accent)_55%,black),0_5px_7px_#0009] saturate-75 outline-2 outline-offset-4 outline-transparent transition-[translate,filter,outline-color] hover:saturate-100 focus-visible:outline-paper active:translate-y-0.5 aria-pressed:-translate-y-0.5 aria-pressed:saturate-100 aria-pressed:active:translate-y-0.5 aria-pressed:outline-paper"
      >
        <span className="lettering flex items-center gap-2">
          <i className="size-2 rounded-full bg-black/50 shadow-[inset_0_2px_3px_#000a,0_1px_1px_#fff8] transition-[background-color,box-shadow] group-aria-pressed:bg-white group-aria-pressed:shadow-[0_0_4px_1px_#fffaad,0_0_12px_3px_#fffc98,inset_0_0_2px_#ff9424]" />
          {block.slot}
        </span>
        <svg
          width="50"
          height="27"
          viewBox="0 0 52 28"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d={path} />
        </svg>
        <strong className="text-[14px] wrap-anywhere leading-tight font-extrabold tracking-tight">
          {block.model}
        </strong>
      </button>
    </div>
  );
}
