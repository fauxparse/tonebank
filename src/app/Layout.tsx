import { Link, Outlet } from "@tanstack/react-router";
import { TonebankContext, useTonebankState } from "./useTonebank";
import { Finder } from "../features/search/Finder";
import { SettingsPopover } from "../features/settings/SettingsPopover";
import { Icon } from "../ui/Icon";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
const wrap = "mx-auto w-[92%] max-w-[1110px]";
export function Layout() {
  const state = useTonebankState();
  const { config, configure, request, saved, removing, remove, confirmRemoval } = state;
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
        </div>
      </header>
      <main className={wrap + " py-6 sm:py-8"}>
        <div className="mb-6 flex gap-2 sm:gap-3">
          <Finder choose={request} />
          <SettingsPopover config={config} save={configure} />
        </div>
        <Outlet />
      </main>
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
