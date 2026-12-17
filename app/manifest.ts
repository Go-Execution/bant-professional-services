import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "BNT Professional Services",
    short_name: "BNT Services",
    description:
      "Business. Notary. Tax. Made Simple. Flat-rate tax preparation, healthcare worker taxes, bookkeeping, and 50-state Remote Online Notarization in Rusk, TX.",
    start_url: "/",
    display: "standalone",
    background_color: "#FFFFFF",
    theme_color: "#0F172A",
    icons: [
      {
        src: "/logo.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
