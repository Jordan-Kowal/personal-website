import { expect, test } from "bun:test";
import { arrangeShelf } from "./shelf";
import type { Project } from "./types";

const project = (id: number, screenshots: string[] = []): Project => ({
  id,
  name: `p${id}`,
  description: "",
  githubUrl: undefined,
  websiteUrl: undefined,
  screenshots,
  archived: false,
  skills: [],
});

test("featured first in the order given, then pictures, then the rest in data order", () => {
  const projects = [
    project(1),
    project(2, ["a"]),
    project(3),
    project(4),
    project(5, ["b"]),
  ];
  expect(arrangeShelf(projects, [4, 2]).map(({ id }) => id)).toEqual([
    4, 2, 5, 1, 3,
  ]);
});
