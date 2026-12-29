import { describe, expect, test } from "bun:test";
import { stepIndex } from "./stepIndex";

describe("stepIndex", () => {
  // Ten items on rows of four: 0-3, 4-7, 8-9.
  test.each([
    { key: "ArrowRight", index: 8, expected: 9 },
    { key: "ArrowRight", index: 9, expected: 9 },
    { key: "ArrowLeft", index: 1, expected: 0 },
    { key: "ArrowLeft", index: 0, expected: 0 },
    { key: "ArrowDown", index: 5, expected: 9 },
    { key: "ArrowDown", index: 6, expected: 6 },
    { key: "ArrowUp", index: 4, expected: 0 },
    { key: "ArrowUp", index: 3, expected: 3 },
    { key: "Home", index: 6, expected: 0 },
    { key: "End", index: 2, expected: 9 },
    { key: "a", index: 2, expected: 2 },
  ])("$key from $index lands on $expected", ({ key, index, expected }) => {
    expect(stepIndex({ index, count: 10, key, columns: 4 })).toBe(expected);
  });

  test("without columns, down moves by one", () => {
    expect(stepIndex({ index: 0, count: 3, key: "ArrowDown" })).toBe(1);
  });
});
