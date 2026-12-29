import {
  SKILL_GROUPS,
  type Skill,
  SkillCategory,
  type SkillCategory as SkillCategoryType,
  SkillName,
  type SkillName as SkillNameType,
} from "./constants";
import { type SkillUsage, skillUsage } from "./usage";

/** Best first: the order items take in their pocket. */
export const RARITIES = [
  { id: "legendary", label: "Legendary", meaning: "my speciality" },
  { id: "epic", label: "Epic", meaning: "core expertise" },
  { id: "rare", label: "Rare", meaning: "solid" },
  { id: "common", label: "Common", meaning: "hands-on" },
] as const;
export type Rarity = (typeof RARITIES)[number]["id"];

export type BagItem = {
  name: SkillNameType;
  category: SkillCategoryType;
  rarity: Rarity;
  usage: SkillUsage;
  /** Jobs, training and projects that name the skill. */
  count: number;
};

export type Pocket = { title: string; items: BagItem[] };

/** How well I know each one, my own call: a skill in neither list is common. */
const EPIC: SkillNameType[] = [
  SkillName.Python,
  SkillName.Django,
  SkillName.Flask,
  SkillName.TypeScript,
  SkillName.JavaScript,
  SkillName.React,
  SkillName.HTML,
  SkillName.CSS,
];
const RARE: SkillNameType[] = [
  SkillName.Elixir,
  SkillName.Go,
  SkillName.Solid,
  SkillName.Wails,
  SkillName.Git,
  SkillName.PostgreSQL,
  SkillName.Docker,
];

/** AI alone is legendary, every strength is rare, the rest follows the lists above. */
export const rarityOf = ({
  label,
  category,
}: Pick<Skill, "label" | "category">): Rarity => {
  if (category === SkillCategory.AI) return "legendary";
  if (EPIC.includes(label)) return "epic";
  if (category === SkillCategory.SoftSkills || RARE.includes(label))
    return "rare";
  return "common";
};

const rank = (rarity: Rarity) => RARITIES.findIndex(({ id }) => id === rarity);

/** Rarest first, then most used, then by name. */
export const sortItems = (items: BagItem[]) =>
  items.toSorted(
    (a, b) =>
      rank(a.rarity) - rank(b.rarity) ||
      b.count - a.count ||
      a.name.localeCompare(b.name),
  );

/** Slots left empty at the end of a pocket's last row, once `cells` are taken. */
export const emptySlots = (cells: number, columns: number) =>
  (columns - (cells % columns)) % columns;

const [CODE, TOOLS, STRENGTHS] = SKILL_GROUPS;

const toItems = (group: typeof CODE) =>
  sortItems(
    group.skills.map((skill) => {
      const usage = skillUsage(skill.label);
      const count = usage.stops.length + usage.projects.length;
      return {
        name: skill.label,
        category: skill.category,
        rarity: rarityOf(skill),
        usage,
        count,
      };
    }),
  );

export const POCKETS: Pocket[] = [
  { title: "AI & strengths", items: toItems(STRENGTHS) },
  { title: "Languages & frameworks", items: toItems(CODE) },
  { title: "Tools & infrastructure", items: toItems(TOOLS) },
];

export const BAG_ITEMS: BagItem[] = POCKETS.flatMap(({ items }) => items);
