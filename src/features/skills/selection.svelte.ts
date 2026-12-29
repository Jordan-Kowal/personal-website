import { SkillName, type SkillName as SkillNameType } from "./constants";

/** The item the inventory shows. Shared, so a project can point at one of its skills. */
export const skillSelection: { name: SkillNameType } = $state({
  name: SkillName.Python,
});

/** Shows a skill in the inventory. "SolidJS" is the project data's other name for Solid. */
export const inspectSkill = (name: SkillNameType) => {
  skillSelection.name = name === SkillName.SolidJS ? SkillName.Solid : name;
};
