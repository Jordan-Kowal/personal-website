type Step = {
  index: number;
  count: number;
  key: string;
  /** Items per row: up and down then move a whole row. 1 makes every arrow move by one. */
  columns?: number;
};

/** Index an arrow, Home or End key leads to, held inside the list; the same index for any other key. */
export const stepIndex = ({ index, count, key, columns = 1 }: Step) => {
  const moves: Record<string, number> = {
    ArrowRight: index + 1,
    ArrowLeft: index - 1,
    ArrowDown: index + columns,
    ArrowUp: index - columns,
    Home: 0,
    End: count - 1,
  };
  const next = moves[key] ?? index;
  return next < 0 || next >= count ? index : next;
};
