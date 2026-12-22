import type { Song } from "../../shared/rig";
import { Cover } from "../../ui/Cover";

export function RecordSleeve({ track }: { track: Song }) {
  return (
    <div className="group relative isolate pr-4 sm:pr-9">
      <div
        aria-hidden
        className="absolute top-[2%] -z-10 grid aspect-square h-[96%] translate-x-[18%] place-items-center rounded-full bg-[#181817] shadow-md motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:translate-x-[26%] motion-safe:group-hover:rotate-45 sm:translate-x-[26%] sm:motion-safe:group-hover:translate-x-[38%]"
      >
        <div className="absolute inset-1 rounded-full bg-[repeating-radial-gradient(circle,#fff1_0_1px,transparent_1px_3px)]" />
        <div className="absolute inset-0 rounded-full bg-[conic-gradient(from_20deg,transparent,#ffffff35_46deg,transparent_80deg,transparent_180deg,#ffffff30_226deg,transparent_260deg)]" />
        <div className="grid size-1/3 place-items-center rounded-full bg-flame">
          <i className="size-1.5 rounded-full bg-paper" />
        </div>
      </div>
      <Cover song={track} large />
    </div>
  );
}
