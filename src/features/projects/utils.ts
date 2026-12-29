/** Screenshots ship with a `-thumb` sibling; paths in the data are relative to the site root. */
export const toThumbnailUrl = (screenshot: string) =>
  `/${screenshot.replace(/\.webp$/, "-thumb.webp")}`;

export const toScreenshotUrl = (screenshot: string) => `/${screenshot}`;
