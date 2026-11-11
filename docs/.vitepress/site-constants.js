const PRODUCTION_SITE = "https://docs.ace-base.cc";
const vercelPreview = process.env.VERCEL_URL && process.env.VERCEL_ENV !== "production"
  ? `https://${process.env.VERCEL_URL}`
  : null;
const trimTrailingSlashes = (value) => String(value || "").replace(/\/+$/, "");

// VITEPRESS_SITE lets non-Vercel previews set their own canonical host.
// Vercel preview deployments use their unique URL instead of production canonicals.
export const SITE = trimTrailingSlashes(process.env.VITEPRESS_SITE || vercelPreview || PRODUCTION_SITE);
export const ORG = trimTrailingSlashes(process.env.VITEPRESS_ORG || "https://ace-base.cc");
export const BLUESKY = process.env.VITEPRESS_BLUESKY || "https://bsky.app/profile/ace-base.cc";
export const TYPOGRAPHY_URL = trimTrailingSlashes(process.env.VITEPRESS_TYPACE_URL || "https://typace.ace-base.cc") + "/";
export const AERO_DOCK_URL = process.env.VITEPRESS_AERO_DOCK_URL || "https://intridium.com/d/tabgl";
export const LANGUAGE = "en-US";
export const ROBOTS = "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1";
export const SITE_ICON = `${SITE}/icon.png`;
export const DOCS_PATHS = Object.freeze({
  home: "/",
  about: "/about",
  projects: "/projects",
  typace: "/projects/typace",
  typaceApi: "/projects/typace-api",
  aceIdSdk: "/projects/ace-id-sdk",
  aceIdSdkApi: "/projects/ace-id-sdk-api"
});
export const PROJECTS = Object.freeze([
  {
    name: "Typace",
    url: TYPOGRAPHY_URL,
    pages: ["projects/typace.md", "projects/typace-api.md"],
    overviewPath: DOCS_PATHS.typace,
    apiPath: DOCS_PATHS.typaceApi
  },
  {
    name: "Ace ID SDK",
    url: "https://github.com/aceyash-dev/ace-id-sdk",
    pages: ["projects/ace-id-sdk.md", "projects/ace-id-sdk-api.md"],
    overviewPath: DOCS_PATHS.aceIdSdk,
    apiPath: DOCS_PATHS.aceIdSdkApi
  }
]);
export const TYPOGRAPHY_FONT_URL = process.env.VITEPRESS_TYPOGRAPHY_FONT_URL || "https://api.fontshare.com/v2/css?f[]=satoshi@300,400,500,700,900&display=swap";
export const DISPLAY_FONT_URL = process.env.VITEPRESS_DISPLAY_FONT_URL || "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap";
