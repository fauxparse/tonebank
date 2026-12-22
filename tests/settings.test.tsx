// @vitest-environment jsdom
import { expect, test, vi, afterEach } from "vitest";
import { render, screen, cleanup, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SettingsPopover } from "../src/features/settings/SettingsPopover";
import { ManualEntry } from "../src/features/search/ManualEntry";
vi.stubGlobal(
  "ResizeObserver",
  class {
    observe = vi.fn();
    unobserve = vi.fn();
    disconnect = vi.fn();
  },
);
vi.stubGlobal("SVGGeometryElement", class extends SVGElement {});
vi.stubGlobal(
  "Animation",
  class {
    cancel = vi.fn();
    finish = vi.fn();
    play = vi.fn();
    pause = vi.fn();
    finished = Promise.resolve();
  },
);
Element.prototype.animate = () => new Animation();
Element.prototype.getAnimations = () => [];
vi.stubGlobal("KeyframeEffect", class {});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
test("change provider and enter a custom model in the settings popover", async () => {
  const user = userEvent.setup();
  const save = vi.fn();
  render(
    <SettingsPopover config={{ provider: "GLM", model: "", effort: "enabled" }} save={save} />,
  );
  await user.click(screen.getByRole("button", { name: /AI settings/ }));
  await user.click(await screen.findByRole("combobox", { name: /Provider/ }));
  await user.click(await screen.findByRole("option", { name: "Claude" }));
  await user.click(await screen.findByRole("combobox", { name: /Model/ }));
  await user.click(await screen.findByRole("option", { name: "Custom" }));
  await user.type(screen.getByLabelText("Model ID"), "custom-model");
  await user.click(screen.getByText("Apply settings"));
  expect(save).toHaveBeenCalledWith({
    provider: "Claude",
    model: "custom-model",
    effort: "medium",
  });
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
});
test("recording type submits the selected album through FormData", async () => {
  const user = userEvent.setup();
  const select = vi.fn();
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  render(<ManualEntry q="Gish" select={select} close={() => {}} />);
  await user.click(screen.getByRole("combobox", { name: /Type/ }));
  await user.click(await screen.findByRole("option", { name: "Album" }));
  await user.type(screen.getByLabelText("Artist"), "The Smashing Pumpkins");
  await user.click(screen.getByText("Generate patches"));
  expect(select).toHaveBeenCalledWith(expect.objectContaining({ kind: "Album", album: "Gish" }));
});
