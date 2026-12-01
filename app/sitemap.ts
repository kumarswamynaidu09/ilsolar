import type { MetadataRoute } from "next";
import { siteOrigin } from "@/lib/business";

import { getProjects } from "@/lib/supabase";
export const revalidate = 300;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getProjects();
  return ["/", "/privacy", ...projects.map(project=>"/projects/"+project.slug)].map(path => ({ url: new URL(path, siteOrigin()).href }));
}
