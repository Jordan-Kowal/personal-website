import { projectsData } from "@/features/projects/constants";
import type { Project } from "@/features/projects/types";
import { educationData, experienceData } from "@/features/timeline/data";
import type { TimelineItem } from "@/features/timeline/types";
import { SkillName, type SkillName as SkillNameType } from "./constants";

const STOPS = [...experienceData, ...educationData];

/** Skills each stop of the timeline names in its own description, by timeline id. */
const STOP_SKILLS: Record<number, SkillNameType[]> = {
  1: [SkillName.Python, SkillName.Flask, SkillName.TypeScript, SkillName.React],
  2: [
    SkillName.Elixir,
    SkillName.Phoenix,
    SkillName.TypeScript,
    SkillName.React,
  ],
  3: [
    SkillName.Python,
    SkillName.Django,
    SkillName.React,
    SkillName.Erlang,
    SkillName.Scala,
  ],
  4: [SkillName.Python],
  7: [
    SkillName.HTML,
    SkillName.CSS,
    SkillName.JavaScript,
    SkillName.Python,
    SkillName.Django,
    SkillName.Git,
  ],
};

export type SkillUsage = {
  stops: TimelineItem[];
  projects: Project[];
};

/** Everywhere on this page a skill is named: jobs, training and projects. */
export const skillUsage = (name: SkillNameType): SkillUsage => {
  const stops = STOPS.filter((stop) => STOP_SKILLS[stop.id]?.includes(name));
  return {
    stops,
    // The project data names the same framework twice: "Solid" and "SolidJS".
    projects: projectsData.filter(
      (project) =>
        project.skills.includes(name) ||
        (name === SkillName.Solid &&
          project.skills.includes(SkillName.SolidJS)),
    ),
  };
};
