import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://www.punisaresident.com";
  const routes = [
    "",
    "/properties",
    "/properties/greenplace",
    "/properties/baanpunisa",
    "/properties/punisavilla",
    "/properties/onesaensuk",
    "/properties/the-beach-bangsaen",
    "/properties/baan-fahkram",
    "/properties/punisa-town",
    "/booking",
    "/reviews",
    "/faq",
    "/contact",
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: route === "" ? 1 : 0.8,
  }));
}
