import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PromptHussle — Festival AI Photo Prompts",
    short_name: "PromptHussle",
    description: "India-first festival AI image prompt library. Keep your face, celebrate your culture.",
    start_url: "/",
    display: "standalone",
    background_color: "#f6f3ee",
    theme_color: "#b23a2e",
    icons: [
      { src: "/favicon.ico", sizes: "any", type: "image/x-icon" },
    ],
  };
}
