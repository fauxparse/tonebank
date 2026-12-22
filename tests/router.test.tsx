// @vitest-environment jsdom
import { expect, test, vi } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { initial } from "../src/features/patches/session";

test("deep links and history restore the recording, patch, pedal and album without generating", async () => {
  document.body.innerHTML = '<div id="root"></div>';
  window.scrollTo = vi.fn();
  const other = { ...initial, id: "other", track: { ...initial.track, title: "Other song" } };
  localStorage.setItem("current", JSON.stringify(other));
  localStorage.setItem("saved", JSON.stringify([other]));
  window.history.replaceState(null, "", "/?recording=today&patch=2&effect=EQ");
  const fetcher = vi
    .fn()
    .mockImplementation(async () =>
      Response.json([{ title: "Today", artist: initial.track.artist }]),
    );
  vi.stubGlobal("fetch", fetcher);
  await import("../src/main");
  await screen.findByRole("heading", { name: "Today" });
  await screen.findByRole("button", { name: /02 Clean Intro/, pressed: true });
  expect(screen.getByText("125 Hz")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: /01 Fuzz Lead/ }));
  await screen.findByRole("button", { name: /01 Fuzz Lead/, pressed: true });
  fireEvent.click(screen.getByText("Tape"));
  await screen.findByRole("slider", { name: "Time" });
  expect(new URLSearchParams(location.search).get("effect")).toBe("DLY");
  history.back();
  await waitFor(() => expect(new URLSearchParams(location.search).get("effect")).toBe("EQ"));
  await screen.findByRole("slider", { name: "125 Hz" });
  history.back();
  await screen.findByRole("button", { name: /02 Clean Intro/, pressed: true });
  history.forward();
  await screen.findByRole("button", { name: /01 Fuzz Lead/, pressed: true });
  fireEvent.click(screen.getByTitle("Open album"));
  await screen.findByText("1 / 1 tracks ready");
  expect(location.pathname).toBe("/album");
  expect(location.search).toContain(String(initial.track.collectionId));
  fireEvent.click(screen.getByRole("link", { name: /Saved/ }));
  fireEvent.click(await screen.findByText("Other song · Fuzz Lead"));
  await screen.findByRole("heading", { name: "Other song" });
  history.back();
  await screen.findByText("Saved patches");
  history.back();
  await screen.findByText("1 / 1 tracks ready");
  history.back();
  await screen.findByRole("heading", { name: "Today" });
  await screen.findByRole("slider", { name: "125 Hz" });
  expect(fetcher).toHaveBeenCalledTimes(1);
  let finish!: (response: Response) => void;
  fetcher.mockReturnValueOnce(
    new Promise<Response>((resolve) => {
      finish = resolve;
    }),
  );
  fireEvent.click(screen.getByRole("button", { name: "Regenerate patches" }));
  await screen.findByText("Generating patches…");
  const pending = location.href;
  history.back();
  await screen.findByRole("slider", { name: "125 Hz" });
  finish(Response.json([{ ...initial.patches[0], name: "New lead" }]));
  await waitFor(() =>
    expect(
      sessionStorage.getItem("recording:" + new URL(pending).searchParams.get("recording")),
    ).toContain("New lead"),
  );
  expect(screen.queryByText("New lead")).toBeNull();
  history.forward();
  await screen.findByText("New lead");
  expect(fetcher).toHaveBeenCalledTimes(2);
});
