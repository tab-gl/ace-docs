const PRODUCTION_SITE = "https://docs.ace-base.cc";
const vercelPreview = process.env.VERCEL_URL && process.env.VERCEL_ENV !== "production"
  ? `https://${process.env.VERCEL_URL}`
  : null;
const trimTrailingSlashes = (value) => String(value || "").replace(/\/+$/, "");
export const SITE = trimTrailingSlashes(process.env.VITEPRESS_SITE || vercelPreview || PRODUCTION_SITE);
export const ORG = trimTrailingSlashes(process.env.VITEPRESS_ORG || "https://ace-base.cc");
export const BLUESKY = process.env.VITEPRESS_BLUESKY || "https://bsky.app/profile/ace-base.cc";
export const TYPOGRAPHY_URL = trimTrailingSlashes(process.env.VITEPRESS_TYPACE_URL || "https://typace.ace-base.cc") + "/";
export const AERO_DOCK_URL = process.env.VITEPRESS_AERO_DOCK_URL || "https://intridium.com/d/tabgl";
export const LANGUAGE = "en-US";
export const ROBOTS = "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1";
export const SITE_ICON = `${SITE}/icon.png`;
export const DOCS_PATHS = Object.freeze({
  home: "/", about: "/about", projects: "/projects",
  typace: "/projects/typace", typaceApi: "/projects/typace-api",
  aidc: "/projects/aidc",
  aceId: "/projects/ace-id",
  aceIdSdk: "/projects/ace-id-sdk",
  aceIdSdkReact: "/projects/ace-id-sdk-react",
  aceIdSdkServer: "/projects/ace-id-sdk-server",
  aceIdSdkAndroid: "/projects/ace-id-sdk-android",
  aceIdSdkErrors: "/projects/ace-id-sdk-errors",
  aceIdSdkMigration: "/projects/ace-id-sdk-migration",
  aceIdSdkExamples: "/projects/ace-id-sdk-examples",
  aceIdSdkPython: "/projects/ace-id-sdk-python",
  aceIdSdkGo: "/projects/ace-id-sdk-go",
  aceIdSdkRust: "/projects/ace-id-sdk-rust",
  aceIdSdkDart: "/projects/ace-id-sdk-dart",
  aceIdSdkFlutter: "/projects/ace-id-sdk-flutter",
  aceIdSdkPhp: "/projects/ace-id-sdk-php",
  aceIdSdkIos: "/projects/ace-id-sdk-ios",
  aidCli: "/projects/aid-cli",
  aidCliCommands: "/projects/aid-cli-commands"
});
export const PROJECTS = Object.freeze([
  {
    name: "Ace ID", url: "https://identity.ace-base.cc/", overviewPath: DOCS_PATHS.aceId,
    items: [{ text: "Overview", link: DOCS_PATHS.aceId }]
  },
  {
    name: "Typace", url: TYPOGRAPHY_URL, overviewPath: DOCS_PATHS.typace,
    items: [
      { text: "Overview", link: DOCS_PATHS.typace },
      { text: "API", link: DOCS_PATHS.typaceApi }
    ]
  },
  {
    name: "AIDC", url: "https://console.ace-base.cc/", overviewPath: DOCS_PATHS.aidc,
    items: [{ text: "Overview", link: DOCS_PATHS.aidc }]
  },
  {
    name: "Ace ID SDK", url: "https://github.com/tab-gl/aid-sdk", overviewPath: DOCS_PATHS.aceIdSdk,
    items: [
      { text: "Overview", link: DOCS_PATHS.aceIdSdk },
      { text: "React", link: DOCS_PATHS.aceIdSdkReact },
      { text: "Server / SSR", link: DOCS_PATHS.aceIdSdkServer },
      { text: "Android", link: DOCS_PATHS.aceIdSdkAndroid },
      { text: "iOS", link: DOCS_PATHS.aceIdSdkIos },
      { text: "Python", link: DOCS_PATHS.aceIdSdkPython },
      { text: "Go", link: DOCS_PATHS.aceIdSdkGo },
      { text: "Rust", link: DOCS_PATHS.aceIdSdkRust },
      { text: "Dart", link: DOCS_PATHS.aceIdSdkDart },
      { text: "Flutter", link: DOCS_PATHS.aceIdSdkFlutter },
      { text: "PHP", link: DOCS_PATHS.aceIdSdkPhp },
      { text: "Errors", link: DOCS_PATHS.aceIdSdkErrors },
      { text: "Migration", link: DOCS_PATHS.aceIdSdkMigration },
      { text: "Examples", link: DOCS_PATHS.aceIdSdkExamples }
    ]
  },
  {
    name: "Ace ID CLI", url: "https://github.com/tab-gl/aid-cli", overviewPath: DOCS_PATHS.aidCli,
    items: [
      { text: "Overview", link: DOCS_PATHS.aidCli },
      { text: "Command reference", link: DOCS_PATHS.aidCliCommands }
    ]
  }
]);
// Only the weights the theme and the Astryx/Rare UI islands actually use (400,
// 500, 600, 700); requesting 300/800/900 added font files nothing renders.
export const TYPOGRAPHY_FONT_URL = "https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&display=swap";
export const DISPLAY_FONT_URL = process.env.VITEPRESS_DISPLAY_FONT_URL || "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap";
