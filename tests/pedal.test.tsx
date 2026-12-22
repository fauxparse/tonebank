// @vitest-environment jsdom
import { expect, test, vi } from "vitest";
import { render, waitFor, fireEvent } from "@testing-library/react";
import { SignalChain } from "../src/features/patches/SignalChain";
import { parse, type Block } from "../src/shared/rig";
import example from "../src/features/patches/example.json";

const patches = parse(JSON.stringify(example));
test("keeps the selected effect when it moves within the chain", () => {
  const onSelect = vi.fn();
  const chain = (patch: (typeof patches)[number], selectedSlot?: string) => (
    <SignalChain
      onSelect={onSelect}
      selectedSlot={selectedSlot}
      onChange={() => {}}
      patch={patch}
    />
  );
  const view = render(chain(patches[0]));
  fireEvent.click(view.getByText("Guitar EQ 1"));
  expect(onSelect).toHaveBeenCalledWith("EQ");
  view.rerender(chain(patches[0], "EQ"));
  const band = view.getByText("125 Hz");
  view.rerender(chain(patches[1], "EQ"));
  expect(view.getByText("125 Hz")).toBe(band);
  expect(view.getByText("-3 dB")).toBeTruthy();
  view.unmount();
});
test("reuses knobs across matching layouts and transitions different layouts", async () => {
  function chain(model: string, values: Block["values"]) {
    return (
      <SignalChain
        onSelect={() => {}}
        onChange={() => {}}
        patch={{ ...patches[0], blocks: [{ slot: "DST", model, values }] }}
      />
    );
  }
  const view = render(chain("Blues OD", [20, 30, 40]));
  const knob = view.container.querySelector("circle");
  expect(knob).toBeTruthy();
  view.rerender(chain("Blues OD", [30, 40, 50]));
  expect(view.container.querySelector("circle")).toBe(knob);
  view.rerender(chain("Green OD", [60, 70, 80]));
  expect(view.container.querySelector("circle")).toBe(knob);
  expect(view.getByText("60")).toBeTruthy();
  view.rerender(chain("Lazaro", [60, 70, 80]));
  expect(view.getByText("Gain")).toBeTruthy();
  expect(view.getByText("Sustain")).toBeTruthy();
  await waitFor(() => expect(view.queryByText("Gain")).toBeNull());
  view.unmount();
});
