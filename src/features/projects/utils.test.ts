import { describe, expect, test } from "bun:test";
import { toScreenshotUrl, toThumbnailUrl } from "./utils";

describe("screenshot urls", () => {
  test.each([
    {
      input: "screenshots/grove-1.webp",
      thumb: "/screenshots/grove-1-thumb.webp",
    },
    {
      input: "screenshots/a.webp.webp",
      thumb: "/screenshots/a.webp-thumb.webp",
    },
  ])("$input", ({ input, thumb }) => {
    expect(toThumbnailUrl(input)).toBe(thumb);
    expect(toScreenshotUrl(input)).toBe(`/${input}`);
  });
});
