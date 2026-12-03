const allowedImageHosts = new Set([
  "images.unsplash.com",
  "images.pexels.com",
  "res.cloudinary.com",
  "cdn.jsdelivr.net",
  "raw.githubusercontent.com",
]);

export function isSupportedImageUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" &&
      !url.username &&
      !url.password &&
      allowedImageHosts.has(url.hostname);
  } catch {
    return false;
  }
}
