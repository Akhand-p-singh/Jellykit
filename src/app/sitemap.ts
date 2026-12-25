import type { MetadataRoute } from "next";
import { tools } from "@/lib/tools";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: site.url, lastModified: now, priority: 1 },
    ...tools.map((t) => ({ url: `${site.url}/${t.slug}`, lastModified: now, priority: 0.8 })),
  ];
}
