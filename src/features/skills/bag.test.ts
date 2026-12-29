import { describe, expect, test } from "bun:test";
import {
  type BagItem,
  emptySlots,
  POCKETS,
  type Rarity,
  rarityOf,
  sortItems,
} from "./bag";
import { SKILL_GROUPS, SKILLS, SkillCategory, SkillName } from "./constants";
import { skillUsage } from "./usage";

describe("rarityOf", () => {
  test.each([
    { name: SkillName.AIAgents, expected: "legendary" },
    { name: SkillName.ProblemSolving, expected: "rare" },
    { name: SkillName.Python, expected: "epic" },
    { name: SkillName.CSS, expected: "epic" },
    { name: SkillName.Git, expected: "rare" },
    { name: SkillName.Redis, expected: "common" },
  ])("$name is $expected", ({ name, expected }) => {
    expect(rarityOf(SKILLS[name])).toBe(expected as Rarity);
  });
});

describe("sortItems", () => {
  const item = (name: SkillName, rarity: Rarity, count: number): BagItem => ({
    name,
    rarity,
    count,
    category: SkillCategory.WebFrontend,
    usage: { stops: [], projects: [] },
  });

  test("rarity first, then the count, a tie by name", () => {
    const items = [
      item(SkillName.Go, "rare", 9),
      item(SkillName.Redis, "epic", 1),
      item(SkillName.React, "epic", 2),
      item(SkillName.CSS, "rare", 9),
    ];
    expect(sortItems(items).map(({ name }) => name)).toEqual([
      "React",
      "Redis",
      "CSS",
      "Go",
    ]);
  });
});

describe("emptySlots", () => {
  test.each([
    { cells: 9, columns: 9, expected: 0 },
    { cells: 10, columns: 9, expected: 8 },
    { cells: 8, columns: 9, expected: 1 },
  ])(
    "$cells cells in rows of $columns leave $expected",
    ({ cells, columns, expected }) => {
      expect(emptySlots(cells, columns)).toBe(expected);
    },
  );
});

test("the pockets hold every skill once", () => {
  const packed = POCKETS.flatMap(({ items }) => items.map(({ name }) => name));
  const all = SKILL_GROUPS.flatMap(({ skills }) => skills.map((s) => s.label));
  expect(packed.toSorted()).toEqual(all.toSorted());
});

describe("skillUsage", () => {
  test("a skill lists the jobs that name it", () => {
    const usage = skillUsage(SkillName.Elixir);
    expect(usage.stops.map(({ entity }) => entity)).toEqual([
      "Welcome to the Jungle",
    ]);
  });

  test("Solid also counts the projects filed under SolidJS", () => {
    const names = skillUsage(SkillName.Solid).projects.map(({ name }) => name);
    expect(names).toContain("camcam");
    expect(names).toContain("grove");
  });
});
