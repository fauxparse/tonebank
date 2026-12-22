// @vitest-environment jsdom
import { render, waitFor } from "@testing-library/react";
import { test, expect } from "vitest";
import { Turntable } from "../src/ui/Turntable";
test("the arm rotates around the fixed joint from rest through playback", async () => {
  const view = render(<Turntable art="" playing={false} progress={0} />);
  const arm = view.container.querySelector("g")!;
  const transforms: string[] = [];
  const observer = new MutationObserver(() => transforms.push(arm.getAttribute("transform")!));
  observer.observe(arm, { attributes: true, attributeFilter: ["transform"] });
  expect(arm.getAttribute("transform")).toBe("rotate(-13 181 26)");
  view.rerender(<Turntable art="" playing progress={0.5} />);
  await waitFor(() => expect(arm.getAttribute("transform")).toBe("rotate(4.5 181 26)"), {
    timeout: 2500,
  });
  observer.disconnect();
  expect(transforms.length).toBeGreaterThan(1);
  for (const transform of transforms) expect(transform).toMatch(/^rotate\([-\d.]+ 181 26\)$/);
  view.unmount();
});
