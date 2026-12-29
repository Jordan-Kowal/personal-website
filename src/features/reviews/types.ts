/** Named after their picture in `public/images/reviewers/`. */
export type Character =
  | "cat"
  | "dog"
  | "mom"
  | "stranger"
  | "not-jordan"
  | "robot";

export type Review = {
  id: number;
  name: string;
  character: Character;
  comment: string;
  rating: number; // 1-5
};
