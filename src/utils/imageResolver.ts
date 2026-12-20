// Images only, so unused videos in the assets folder are not shipped with the site.
const images = import.meta.glob("../assets/**/*.{jpg,jpeg,png,webp,avif,svg,gif}", {
  eager: true,
  import: "default",
}) as Record<string, string>;

export function resolveJsonImageSrc(src: string): string {
  if (!src) return "";
  if (/^https?:\/\//i.test(src) || src.startsWith("//")) return src;

  const normalized = src.replace(/^\/?src\//, "");
  if (!normalized.startsWith("assets/")) return src;

  return images[`../${normalized}`] ?? "";
}
