import { defineManifest } from "@crxjs/vite-plugin";

const isFirefox = process.env.BROWSER === "firefox";

export default defineManifest({
  manifest_version: 3,
  name: "Video History",
  version: "1.0.0",
  description: "A visual timeline of your video browsing history.",

  permissions: ["history", "storage"],

  ...(isFirefox
    ? {
        background: {
          scripts: ["src/background.ts"],
        },
        browser_specific_settings: {
          gecko: {
            id: "video-history@example.com",
            strict_min_version: "128.0",
          },
        },
      }
    : {
        background: {
          service_worker: "src/background.ts",
          type: "module",
        },
      }),

  action: {
    // default_popup: "index.html",
    default_title: "Video History",
  },
});
