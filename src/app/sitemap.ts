import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes=["","services","products","about","repair-quote","contact","faq","privacy","terms"];
  return routes.map(route=>({url:`https://lacelltech.ca/${route}`,lastModified:new Date("2026-12-08"),changeFrequency:route?"monthly":"weekly",priority:route?0.7:1}));
}
