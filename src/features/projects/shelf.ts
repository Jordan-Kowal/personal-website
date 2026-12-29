import { projectsData } from "./constants";
import type { Project } from "./types";

// The ones with the most to show stand first on the shelf.
const FEATURED_IDS = [15, 14, 16, 5, 3, 7];

/** Featured projects in the order given, then the others, those with a picture before those without. */
export const arrangeShelf = (projects: Project[], featuredIds: number[]) => {
  const rank = (project: Project) => {
    const place = featuredIds.indexOf(project.id);
    if (place >= 0) return place;
    return featuredIds.length + (project.screenshots.length > 0 ? 0 : 1);
  };
  return [...projects].sort((a, b) => rank(a) - rank(b));
};

export const SHELF = arrangeShelf(projectsData, FEATURED_IDS);
