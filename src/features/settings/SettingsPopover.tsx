import { useState } from "react";
import { Popover } from "@animate-ui/react/primitives/base-ui/popover";
import type { Settings } from "../../shared/rig";
import { Icon } from "../../ui/Icon";
import { SettingsForm } from "./SettingsForm";

export function SettingsPopover({
  config,
  save,
}: {
  config: Settings;
  save: (value: Settings) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        aria-label={"AI settings, " + config.provider}
        className="group flex items-center gap-2 rounded-md border border-line bg-panel px-3 text-sm font-medium transition-colors hover:bg-white/10 aria-expanded:border-flame/60 sm:gap-3 sm:px-5"
      >
        <span className="hidden size-1.5 rounded-full bg-flame shadow-[0_0_6px_#ff5b24] sm:block" />
        {config.provider}
        <Icon
          name="down"
          size={15}
          className="transition-transform group-aria-expanded:rotate-180"
        />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner align="end" sideOffset={9} collisionPadding={12} className="z-50">
          <Popover.Popup className="max-h-(--available-height) w-[min(340px,92vw)] origin-(--transform-origin) overflow-y-auto rounded-md border border-white/12 bg-panel text-paper p-5 shadow-2xl shadow-black/50 outline-none">
            <div className="mb-5 flex items-center justify-between">
              <Popover.Title className="flex items-center gap-2">
                <Icon name="settings" className="text-flame" />
                AI settings
              </Popover.Title>
              <Popover.Close
                aria-label="Close"
                className="rounded-md p-1 text-muted hover:text-white"
              >
                <Icon name="close" size={18} />
              </Popover.Close>
            </div>
            <SettingsForm
              config={config}
              save={(next) => {
                save(next);
                setOpen(false);
              }}
            />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
