import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../../app/api";
import type { Song } from "../../shared/rig";
import { Icon } from "../../ui/Icon";
import { Cover } from "../../ui/Cover";
import { ManualEntry } from "./ManualEntry";
export function Finder({
  choose,
  standalone = false,
}: {
  choose: (song: Song) => void;
  standalone?: boolean;
}) {
  const [q, set] = useState(""),
    [term, debounce] = useState(""),
    [open, show] = useState(false),
    [manual, edit] = useState(false),
    [pos, focus] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const id = setTimeout(() => debounce(q.trim()), 350);
    return () => clearTimeout(id);
  }, [q]);
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        e.key === "/" &&
        !document.querySelector('dialog, [role="dialog"]') &&
        !(e.target instanceof HTMLTextAreaElement) &&
        document.activeElement !== input.current
      ) {
        e.preventDefault();
        input.current?.focus();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  const results = useQuery({
    queryKey: ["search", term],
    queryFn: () => api<Song[]>("search?q=" + encodeURIComponent(term)),
    enabled: term.length > 1,
    staleTime: 600000,
    retry: false,
  });
  const items = term === q.trim() ? results.data || [] : [];
  function select(t: Song) {
    set("");
    show(false);
    edit(false);
    input.current?.blur();
    choose(t);
  }
  return (
    <div
      className={
        "relative flex min-w-0 flex-1 items-center gap-3 focus-within:text-flame transition-colors " +
        (standalone
          ? "hardware h-15 px-5 text-muted sm:h-17 sm:px-6"
          : "rounded-md border border-line bg-black/20 px-3 sm:px-4 h-11 text-muted focus-within:border-flame focus-within:bg-black/30")
      }
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) show(false);
      }}
    >
      <Icon name="search" />
      <input
        className={
          "min-w-0 flex-1 text-white placeholder:text-muted outline-none " +
          (standalone ? "text-base sm:text-lg" : "text-sm sm:text-[15px]")
        }
        ref={input}
        aria-label="Find music"
        placeholder="Search by artist, song or album"
        value={q}
        onFocus={() => show(true)}
        onChange={(e) => {
          set(e.target.value);
          show(true);
          focus(0);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") show(false);
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            show(true);
            const i = Math.max(0, Math.min(items.length, pos + (e.key === "ArrowDown" ? 1 : -1)));
            focus(i);
            document.getElementById("r" + i)?.scrollIntoView({ block: "nearest" });
          }
          if (e.key === "Enter" && q.trim()) {
            if (items[pos]) select(items[pos]);
            else edit(true);
          }
        }}
      />
      {q ? (
        <button onClick={() => set("")}>
          <Icon name="close" />
        </button>
      ) : (
        <kbd className="hidden sm:block text-xs rounded border border-white/10 px-2 py-0.5">/</kbd>
      )}
      {open && q.trim() && (
        <div
          className={
            "absolute top-full left-0 mt-2 z-30 text-muted overflow-auto rounded-md border border-line bg-[#2c2b26] shadow-2xl p-1.5 [&_p]:p-3 " +
            (standalone ? "w-full max-h-[48dvh]" : "max-h-[55dvh] w-[92vw] md:w-full")
          }
        >
          {!items.length && (
            <p>
              {q.trim().length < 2
                ? "Type another character"
                : results.isFetching || term !== q.trim()
                  ? "Searching…"
                  : results.error?.message || "No matches"}
            </p>
          )}
          {items.map((s, i) => (
            <button
              id={"r" + i}
              key={i}
              className={
                "flex w-full items-center text-left gap-3 rounded-md p-2 hover:bg-white/10 " +
                (i === pos ? "bg-white/5" : "")
              }
              onClick={() => select(s)}
            >
              <Cover song={s} />
              <span className="min-w-0">
                <strong className="block truncate text-white">{s.title}</strong>
                <small className="block truncate">
                  {s.artist} · {s.kind === "Song" ? s.album : s.year}
                </small>
              </span>
              <small className="ml-auto">{s.kind}</small>
            </button>
          ))}
          <button
            className="sticky -bottom-1.5 flex w-full items-center gap-3 border-t border-white/10 bg-[#2c2b26] p-3 hover:text-flame"
            id={"r" + items.length}
            onClick={() => edit(true)}
          >
            <Icon name="add" /> Enter manually
          </button>
        </div>
      )}
      {manual && <ManualEntry q={q} select={select} close={() => edit(false)} />}
    </div>
  );
}
