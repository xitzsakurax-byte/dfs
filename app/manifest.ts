import type { MetadataRoute } from "next";

/** Lets the app be added to the home screen and open without browser bars. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "GermanForge",
    short_name: "GermanForge",
    description: "Goethe B1, B2 and C1 practice",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f5f0",
    theme_color: "#f7f5f0",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
