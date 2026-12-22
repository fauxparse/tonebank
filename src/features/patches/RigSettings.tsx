import { motion } from "motion/react";
import type { Patch } from "../../shared/rig";
import { Icon } from "../../ui/Icon";

function Row({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex items-baseline gap-2 pt-3 text-sm">
      <dt className="text-pencil">{label}</dt>
      <dt className="flex-1 border-b border-dotted border-ink/35" aria-hidden />
      <dd className="font-mono text-[13px]">
        <motion.span
          key={value}
          className="inline-block"
          initial={{ opacity: 0.6, y: 2 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {value}
        </motion.span>
      </dd>
    </div>
  );
}
function Pickups({ pickup }: { pickup: Patch["pickup"] }) {
  return (
    <div className="ml-auto flex gap-1.5" aria-hidden>
      {["Neck", "Bridge"].map((position) => (
        <span
          key={position}
          className={
            "grid grid-cols-2 gap-[3px] rounded-[2px] border border-ink/50 px-[3px] py-1 transition-colors " +
            (pickup === position || pickup === "Both" ? "bg-flame" : "bg-black/10")
          }
        >
          {[0, 1].map((row) => (
            <span
              key={row}
              className="h-[22px] w-0.5 bg-[radial-gradient(circle,#25241f_1px,transparent_1px)] bg-size-[2px_4px]"
            />
          ))}
        </span>
      ))}
    </div>
  );
}
export function RigSettings({ patch }: { patch: Patch }) {
  return (
    <aside className="relative rounded-sm border border-ink/25 bg-[#faf7ee] bg-grain p-5 shadow-[0_2px_2px_#211a1114] sm:p-6">
      <div className="flex items-center gap-4 border-b-2 border-ink pb-3">
        <h2 className="font-display text-2xl leading-none font-extrabold tracking-wide uppercase">
          Rig settings
        </h2>
        <div
          className="ml-auto h-3 w-14 bg-[repeating-linear-gradient(115deg,currentColor_0_2px,transparent_2px_5px)]"
          aria-hidden
        />
      </div>
      <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
        <section>
          <h3 className="flex items-center gap-3 font-extrabold">
            <Icon name="guitar" size={22} />
            LP5
            <Pickups pickup={patch.pickup} />
          </h3>
          <dl>
            <Row label="Pickup" value={patch.pickup} />
            <Row label="Volume" value={patch.volume} />
            <Row label="Tone" value={patch.tone} />
          </dl>
        </section>
        <section className="border-t border-ink/25 pt-5 sm:border-0 sm:pt-0 lg:border-t lg:pt-5">
          <h3 className="flex items-center gap-3 font-extrabold">
            <Icon name="speaker" size={22} />
            Laney LV300
          </h3>
          <dl>
            <Row label="Input" value="Front" />
            <Row label="Channel" value="Clean" />
            <Row label="Bass / Mid / Treble" value="5 / 5 / 5" />
            <Row label="Reverb" value="Off" />
          </dl>
        </section>
      </div>
    </aside>
  );
}
