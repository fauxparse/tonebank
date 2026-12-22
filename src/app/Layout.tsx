import { useState } from "react";
import { Link, Outlet } from "@tanstack/react-router";
import { TonebankContext, useTonebankState } from "./useTonebank";
import { Finder } from "../features/search/Finder";
import { SettingsForm } from "../features/settings/SettingsForm";
import { Icon } from "../ui/Icon";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
const wrap = "mx-auto w-[92%] max-w-[1110px]";
export function Layout() {
  const state = useTonebankState();
  const { config, configure, request, saved, removing, remove, confirmRemoval } = state;
  const [settingsOpen, setSettingsOpen] = useState(false);
  return (
    <TonebankContext.Provider value={state}>
      <header className="border-b border-white/8 bg-panel/50">
        <div className={wrap + " flex h-16 sm:h-18 items-center gap-3 sm:gap-5"}>
          <Link to="/" className="flex items-center gap-2 text-[22px] font-bold tracking-[-.05em]">
            <Icon name="wave" size={34} className="text-mint" />
            Tonebank
          </Link>
          <Link
            to="/saved"
            className="ml-auto flex items-center gap-2 text-sm font-medium hover:text-mint [&.active]:text-mint"
          >
            <Icon name="bookmark" size={19} />
            Saved{" "}
            <span className="rounded-md bg-white/7 px-2 py-0.5 font-mono text-xs">
              {saved.length}
            </span>
          </Link>
          <div className="h-5 w-px bg-white/12" />
          <Button variant="ghost" aria-label="AI settings" onClick={() => setSettingsOpen(true)}>
            <Icon name="settings" size={22} />
          </Button>
        </div>
      </header>
      <main className={wrap + " py-6 sm:py-8"}>
        <div className="mb-6 flex gap-2 sm:gap-3">
          <Finder choose={request} />
          <button
            onClick={() => setSettingsOpen(true)}
            className="flex items-center gap-2 rounded-xl border border-line bg-panel px-3 text-sm font-medium hover:bg-white/10 sm:gap-3 sm:px-5"
          >
            <span className="hidden size-2 rounded-full bg-mint shadow-[0_0_9px_#7ceac16b] sm:block" />
            {config.provider}
            <Icon name="down" size={15} />
          </button>
        </div>
        <Outlet />
      </main>
      {settingsOpen && (
        <Modal title="AI settings" close={() => setSettingsOpen(false)}>
          <SettingsForm
            config={config}
            save={(next) => {
              configure(next);
              setSettingsOpen(false);
            }}
          />
        </Modal>
      )}
      {removing && (
        <Modal title="Remove saved patch?" close={() => confirmRemoval(undefined)}>
          <p>
            {removing.track.title} · {removing.patches[removing.index].name}
          </p>
          <Button className="mt-6" onClick={remove}>
            Remove
          </Button>
        </Modal>
      )}
    </TonebankContext.Provider>
  );
}
