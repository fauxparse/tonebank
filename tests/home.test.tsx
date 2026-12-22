// @vitest-environment jsdom
import { expect, test, vi } from "vitest";
import { fireEvent, screen, within } from "@testing-library/react";
import { initial } from "../src/features/patches/session";

test("home starts with just search and leaves stored patches available", async () => {
  document.body.innerHTML = '<div id="root"></div>';
  window.scrollTo = vi.fn();
  const fetcher = vi.fn();
  vi.stubGlobal("fetch", fetcher);
  localStorage.setItem("current", JSON.stringify(initial));
  localStorage.setItem("saved", JSON.stringify([initial]));
  await import("../src/main");
  const main = within(await screen.findByRole("main"));
  expect(main.getByLabelText("Find music")).toBeTruthy();
  expect(screen.getAllByLabelText("Find music")).toHaveLength(1);
  expect(location.search).toBe("");
  expect(screen.queryByText("Today")).toBeNull();
  fireEvent.click(screen.getByRole("link", { name: /Saved/ }));
  fireEvent.click(await screen.findByText("Today · Fuzz Lead"));
  await screen.findByRole("heading", { name: "Today" });
  fireEvent.click(screen.getByRole("link", { name: "Tonebank" }));
  await main.findByLabelText("Find music");
  expect(location.search).toBe("");
  expect(screen.queryByText("Today")).toBeNull();
  expect(JSON.parse(localStorage.getItem("saved")!)).toEqual([initial]);
  expect(fetcher).not.toHaveBeenCalled();
});
