import type { CloudflareConfig } from "cf/config";

export default {
  worker: {
    "name": "money-skills-for-everyone",
    "compatibilityDate": "2026-12-03",
    "observability": {
      "enabled": true
    },
    "assets": {
      "notFoundHandling": "single-page-application"
    }
  }
} satisfies CloudflareConfig;
