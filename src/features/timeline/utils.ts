import dayjs from "dayjs";
import type { TimelineItem } from "./types";

/** Whole months between the two dates; an open-ended item runs until `now`. */
export const durationInMonths = (
  startDate: string,
  endDate: string | undefined,
  now = dayjs(),
): number => {
  const end = endDate ? dayjs(endDate) : now;
  return Math.max(0, end.diff(dayjs(startDate), "month"));
};

export const formatDuration = (
  startDate: string,
  endDate?: string,
  now = dayjs(),
): string => {
  const totalMonths = durationInMonths(startDate, endDate, now);
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  const parts: string[] = [];
  if (years > 0) parts.push(`${years} yr`);
  if (months > 0) parts.push(`${months} mo`);
  return parts.length > 0 ? parts.join(" ") : "less than a month";
};

export const formatPeriod = (startDate: string, endDate?: string): string => {
  const start = dayjs(startDate).format("MMM YYYY");
  return `${start} – ${endDate ? dayjs(endDate).format("MMM YYYY") : "now"}`;
};

/** Latest first: the current job is what a visitor looks for. */
export const sortLatestFirst = (items: TimelineItem[]) =>
  [...items].sort(
    (a, b) => dayjs(b.startDate).valueOf() - dayjs(a.startDate).valueOf(),
  );

/** Where an item sits on an axis from `origin` to `now`, as percentages of its length. */
export const axisSpan = (
  item: Pick<TimelineItem, "startDate" | "endDate">,
  origin: string,
  now = dayjs(),
) => {
  const total = now.diff(origin, "day");
  const start = dayjs(item.startDate).diff(origin, "day");
  const end = (item.endDate ? dayjs(item.endDate) : now).diff(origin, "day");
  return { left: (start / total) * 100, width: ((end - start) / total) * 100 };
};

/** Every January 1st from `origin`, itself a January 1st, on the same axis. */
export const yearTicks = (origin: string, now = dayjs()) => {
  const firstYear = dayjs(origin).year();
  return Array.from({ length: now.year() - firstYear + 1 }, (_, i) => {
    const year = firstYear + i;
    const startDate = `${year}-01-01`;
    return { year, left: axisSpan({ startDate }, origin, now).left };
  });
};

/**
 * Index of the last stop whose top is above `anchorY`, or -1 when none is reached yet.
 * `stopTops` are viewport coordinates, in the order the stops appear.
 */
export const reachedStopIndex = (stopTops: number[], anchorY: number) => {
  let reached = -1;
  stopTops.forEach((top, i) => {
    if (top <= anchorY) reached = i;
  });
  return reached;
};

/** How much of the trail is filled, from 0 to 1, as the anchor line moves down the track. */
export const trailProgress = ({
  trackTop,
  trackHeight,
  anchorY,
}: {
  trackTop: number;
  trackHeight: number;
  anchorY: number;
}) => {
  if (trackHeight <= 0) return 0;
  return Math.min(1, Math.max(0, (anchorY - trackTop) / trackHeight));
};
