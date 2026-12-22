import type { Patch } from "../../shared/rig";
import { Icon } from "../../ui/Icon";
function Row({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="mt-3 flex items-center justify-between gap-2 text-sm">
      <dt className="text-muted">{label}</dt>
      <dd className="font-mono text-[13px]">{value}</dd>
    </div>
  );
}
export function RigSettings({ patch }: { patch: Patch }) {
  return (
    <aside className="rounded-2xl border border-line bg-panel p-5 sm:p-6">
      <h2>Rig settings</h2>
      <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
        <section>
          <h3 className="mb-4 flex items-center gap-3 font-semibold">
            <Icon name="guitar" className="text-mint" />
            LP5
          </h3>
          <dl>
            <Row label="Pickup" value={patch.pickup} />
            <Row label="Volume" value={patch.volume} />
            <Row label="Tone" value={patch.tone} />
          </dl>
        </section>
        <section className="border-t border-line pt-5 sm:border-0 sm:pt-0 lg:border-t lg:pt-5">
          <h3 className="mb-4 flex items-center gap-3 font-semibold">
            <Icon name="speaker" className="text-mint" />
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
