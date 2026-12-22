import { defaultAmp, type Patch, type Amp } from "../../shared/rig";
import { Icon } from "../../ui/Icon";
import { ValueField } from "./ValueField";
import { clamp, rigScale } from "./parameters";
import type { ReactNode } from "react";

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-1.5 pt-2 text-sm">
      <dt className="text-pencil">{label}</dt>
      <dd className="flex flex-1 items-center gap-1.5 before:flex-1 before:border-b before:border-dotted before:border-ink/35">
        {children}
      </dd>
    </div>
  );
}
function Level({
  label,
  value,
  change,
}: {
  label: string;
  value: number;
  change: (v: number) => void;
}) {
  const adjust = (delta: number) => change(clamp(value + delta, rigScale));
  const style = "size-6 rounded bg-ink/5 font-bold hover:bg-ink/10 disabled:opacity-30";
  return (
    <Row label={label}>
      <button
        aria-label={"Decrease " + label}
        className={style}
        disabled={value <= 0}
        onClick={() => adjust(-1)}
      >
        −
      </button>
      <div className="min-w-8 text-center">
        <ValueField label={label} value={value} onChange={change} scale={rigScale} />
      </div>
      <button
        aria-label={"Increase " + label}
        className={style}
        disabled={value >= 10}
        onClick={() => adjust(1)}
      >
        +
      </button>
    </Row>
  );
}
function Choices<T extends string>({
  label,
  value,
  options,
  change,
}: {
  label: string;
  value: T;
  options: T[];
  change: (v: T) => void;
}) {
  return (
    <Row label={label}>
      <div className="flex gap-0.5 rounded bg-ink/5 p-0.5">
        {options.map((option) => (
          <button
            key={option}
            aria-pressed={value === option}
            onClick={() => change(option)}
            className="rounded-sm px-1.5 py-1 text-xs font-bold hover:bg-ink/10 aria-pressed:bg-ink aria-pressed:text-paper"
          >
            {option}
          </button>
        ))}
      </div>
    </Row>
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
export function RigSettings({
  patch,
  onChange,
}: {
  patch: Patch;
  onChange?: (next: Patch) => void;
}) {
  const amp = patch.amp ?? defaultAmp;
  function updateAmp(change: Partial<Amp>) {
    const next = { ...amp, ...change };
    if (next.channel === "Clean") next.gain = defaultAmp.gain;
    onChange?.({
      ...patch,
      amp: JSON.stringify(next) === JSON.stringify(defaultAmp) ? undefined : next,
    });
  }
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
            {!onChange ? (
              <>
                <Row label="Pickup">{patch.pickup}</Row>
                <Row label="Volume">{patch.volume}</Row>
                <Row label="Tone">{patch.tone}</Row>
              </>
            ) : (
              <>
                <Choices
                  label="Pickup"
                  value={patch.pickup}
                  options={["Neck", "Both", "Bridge"]}
                  change={(pickup) => onChange({ ...patch, pickup })}
                />
                <Level
                  label="Volume"
                  value={patch.volume}
                  change={(volume) => onChange({ ...patch, volume })}
                />
                <Level
                  label="Tone"
                  value={patch.tone}
                  change={(tone) => onChange({ ...patch, tone })}
                />
              </>
            )}
          </dl>
        </section>
        <section className="border-t border-ink/25 pt-5 sm:border-0 sm:pt-0 lg:border-t lg:pt-5">
          <h3 className="flex items-center gap-3 font-extrabold">
            <Icon name="speaker" size={22} />
            Laney LV300
          </h3>
          <dl>
            <Row label="Input">Front</Row>
            {!onChange ? (
              <>
                <Row label="Channel">{amp.channel}</Row>
                {amp.channel !== "Clean" && <Row label="Gain">{amp.gain}</Row>}
                <Row label="Bass">{amp.bass}</Row>
                <Row label="Mid">{amp.mid}</Row>
                <Row label="Treble">{amp.treble}</Row>
                <Row label="Reverb">{amp.reverb}</Row>
              </>
            ) : (
              <>
                <Choices
                  label="Channel"
                  value={amp.channel}
                  options={["Clean", "Drive 1", "Drive 2"]}
                  change={(channel) => updateAmp({ channel })}
                />
                {amp.channel !== "Clean" && (
                  <Level label="Gain" value={amp.gain} change={(gain) => updateAmp({ gain })} />
                )}
                {(["bass", "mid", "treble", "reverb"] as const).map((key) => (
                  <Level
                    key={key}
                    label={key[0].toUpperCase() + key.slice(1)}
                    value={amp[key]}
                    change={(n) => updateAmp({ [key]: n })}
                  />
                ))}
              </>
            )}
          </dl>
        </section>
      </div>
    </aside>
  );
}
