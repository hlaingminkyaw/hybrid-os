import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Hybrid OS — Myanmar Online Shop Marketplace",
    short_name: "Hybrid OS",
    description:
      "မြန်မာ Online Shop များအတွက် Hybrid Marketplace — MMK ဈေးနှုန်း၊ Direct Contact နှင့် AI Helper",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#111827",
    orientation: "portrait-primary",
    lang: "my",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
