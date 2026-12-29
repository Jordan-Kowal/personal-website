type Box = { x: number; y: number; width: number; height: number };

type Move = { boxes: Box[]; index: number; direction: "up" | "down" };

// Boxes on the same row may be a fraction of a pixel apart.
const TOLERANCE_IN_PX = 1;

/**
 * Index of the box straight above or below another one, for slots of mixed sizes.
 * The same index when there is no row that way.
 */
export const nearestRow = ({ boxes, index, direction }: Move) => {
  const from = boxes[index];
  let best = { index, gap: Number.POSITIVE_INFINITY, shift: 0 };
  boxes.forEach((box, i) => {
    const gap =
      direction === "down"
        ? box.y - (from.y + from.height)
        : from.y - (box.y + box.height);
    if (gap < -TOLERANCE_IN_PX) return;
    const shift = Math.abs(box.x + box.width / 2 - (from.x + from.width / 2));
    const isCloserRow = gap < best.gap - TOLERANCE_IN_PX;
    const isSameRow = Math.abs(gap - best.gap) <= TOLERANCE_IN_PX;
    if (isCloserRow || (isSameRow && shift < best.shift))
      best = { index: i, gap, shift };
  });
  return best.index;
};
