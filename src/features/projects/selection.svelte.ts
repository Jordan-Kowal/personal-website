import { SHELF } from "./shelf";

/** The project on the screen. Shared, so a skill can point at a project that uses it. */
export const projectSelection: { id: number } = $state({ id: SHELF[0].id });

export const loadProject = (id: number) => {
  projectSelection.id = id;
};
