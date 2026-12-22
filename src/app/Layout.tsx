import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import { TonebankContext, useTonebankState } from "./useTonebank";
import { Finder } from "../features/search/Finder";
import { SettingsPopover } from "../features/settings/SettingsPopover";
import { Icon } from "../ui/Icon";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
const wrap = "mx-auto w-[92%] max-w-[1110px]";
export function Layout() {
  const state = useTonebankState();
  const { search, config, configure, choose, saved, removing, remove, confirmRemoval } = state;
  const home =
    useRouterState({ select: (state) => state.location.pathname === "/" }) && !search.recording;
  return (
    <TonebankContext.Provider value={state}>
      <header className="bg-ink bg-grain text-paper shadow-sm">
        <div
          className={
            wrap +
            " grid items-center gap-y-4 py-4 md:grid-cols-[auto_1fr_auto] md:gap-10 md:py-5 lg:gap-16 " +
            (home ? "grid-cols-[1fr_auto_auto]" : "grid-cols-[1fr_auto]")
          }
        >
          <Link
            to="/"
            search={{}}
            className="group flex w-fit items-center gap-2.5 font-brand text-[24px] tracking-[-.075em]"
          >
            <img
              src="/icon.svg"
              className="size-9 motion-safe:transition-transform motion-safe:group-hover:scale-105"
              alt=""
            />
            <span className={home ? "max-[400px]:sr-only" : undefined}>Tonebank</span>
          </Link>
          <Link
            to="/saved"
            search={search}
            className={
              (home ? "col-start-3" : "col-start-2 md:col-start-3") +
              " row-start-1 ml-auto flex items-center gap-2 text-sm font-bold transition-colors hover:text-flame [&.active]:text-flame"
            }
          >
            <Icon name="bookmark" size={19} />
            Saved{" "}
            <span className="rounded-md bg-white/7 px-2 py-0.5 font-mono text-xs">
              {saved.length}
            </span>
          </Link>
          <div
            className={
              home
                ? "col-start-2 row-start-1 flex h-11 justify-end px-2 md:px-0"
                : "col-span-2 flex gap-2 md:col-span-1 md:col-start-2 md:row-start-1"
            }
          >
            {!home && <Finder choose={choose} />}
            <SettingsPopover config={config} save={configure} />
          </div>
        </div>
      </header>
      <main className={wrap + " py-6 sm:py-8"}>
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
