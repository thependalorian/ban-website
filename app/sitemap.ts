import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { listResources, listEvents } from "@/lib/cms";

const staticRoutes = [
  "",
  "/about",
  "/what-we-do",
  "/membership",
  "/apply",
  "/apply/corporate",
  "/apply/associate",
  "/events",
  "/news",
  "/resources/press",
  "/resources/publications",
  "/resources/webinars",
  "/regulation",
  "/contact",
  "/privacy",
  "/terms",
  "/cookies",
  "/disclaimer",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [news, press, publications, webinars, events] = await Promise.all([
    listResources("news"),
    listResources("press"),
    listResources("publication"),
    listResources("webinar"),
    listEvents(),
  ]);

  const dynamicRoutes = [
    ...news.map((n) => `/news/${n.slug}`),
    ...press.map((p) => `/resources/press/${p.slug}`),
    ...publications.map((p) => `/resources/publications/${p.slug}`),
    ...webinars.map((w) => `/resources/webinars/${w.slug}`),
    ...events.map((e) => `/events/${e.slug}`),
  ];

  const now = new Date();
  return [...staticRoutes, ...dynamicRoutes].map((path) => ({
    url: `${site.url}${path}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: path === "" ? 1 : 0.7,
  }));
}
