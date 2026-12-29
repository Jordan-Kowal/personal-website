import {
  CATEGORY_COLORS,
  type SkillCategory,
  type SkillName,
} from "./constants";
import { SKILL_ICONS } from "./icons";
import { inlayColor, liftColor } from "./utils";

// Dark brand colours (Three.js black, Django green) are lifted to stay visible on the page.
const MIN_ICON_LUMINANCE = 0.18;

/** An item's own colours: its brand's for a logo, its category's for a drawn icon. */
export const itemColors = (name: SkillName, category: SkillCategory) => {
  const icon = SKILL_ICONS[name];
  if (icon.kind === "glyph") {
    const color = CATEGORY_COLORS[category].border;
    return { color, bodyColors: [color], inlayColor: inlayColor(color) };
  }
  const color = liftColor({
    hex: icon.color,
    minLuminance: MIN_ICON_LUMINANCE,
  });
  return {
    color,
    bodyColors: icon.shapeColors?.map((hex) =>
      liftColor({ hex, minLuminance: MIN_ICON_LUMINANCE }),
    ) ?? [color],
    inlayColor: inlayColor(color),
  };
};
