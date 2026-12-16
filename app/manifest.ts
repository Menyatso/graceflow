import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "GRACEFLOW",
    short_name: "GRACEFLOW",
    description: "Create. Flow. Grace.",
    start_url: "/",
    display: "standalone",
    background_color: "#F2F2F2",
    theme_color: "#0A1A3A",
    icons: []
  };
}
