import type { MetadataRoute } from "next";
import siteCopy from "@/content/copy";

const SITE_URL = "https://allostasis.ai";

// The four built routes.
export default function sitemap(): MetadataRoute.Sitemap {
  // updatedISO may be commented out in copy.ts; entries then omit lastModified.
  const g: typeof siteCopy.fieldGuide & { updatedISO?: string } =
    siteCopy.fieldGuide;
  const lastModified = g.updatedISO ? new Date(g.updatedISO) : undefined;
  const routes = ["/", "/agent-readiness", "/about", "/contact"];

  return routes.map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified,
    changeFrequency: "monthly",
    priority: route === "/" ? 1 : route === "/agent-readiness" ? 0.9 : 0.8,
  }));
}
