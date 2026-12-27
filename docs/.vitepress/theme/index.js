import { h } from "vue";
import DefaultTheme from "vitepress/theme-without-fonts";
import BranchedMenu from "./components/BranchedMenu.vue";
import HomeSlats from "./components/HomeSlats.vue";
import AskTab from "./components/AskTab.vue";
import RareScrollProgress from "./components/RareScrollProgress.vue";
import CodeBlockIslands from "./components/CodeBlockIslands.vue";
import RareRailToc from "./components/RareRailToc.vue";
import RareMobileToc from "./components/RareMobileToc.vue";
import FaqIslands from "./components/FaqIslands.vue";
import NewsFeed from "./components/NewsFeed.vue";
import AdminNews from "./components/AdminNews.vue";
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/layout.css";
import "./styles/content.css";
import "./styles/components.css";
import "./styles/footer.css";
import "./styles/responsive.css";
import "./styles/a11y.css";
import "./styles/typography.css";
import "./styles/branched-menu.css";
import "./styles/home-background.css";
import "./styles/ask-tab.css";
import "./styles/news.css";
import "./styles/admin-news.css";
// Astryx (React) styles, then the ACE token mapping that themes them.
import "@astryxdesign/core/reset.css";
import "@astryxdesign/core/astryx.css";
import "./styles/astryx-ace.css";
import "./styles/tailwind.css";
import "./styles/rareui-ace.css";

const Layout = () => h(DefaultTheme.Layout, null, {
  "sidebar-nav-before": () => h(BranchedMenu),
  "home-hero-before": () => h(HomeSlats),
  "aside-outline-before": () => h(RareRailToc),
  "layout-top": () => [h(CodeBlockIslands), h(FaqIslands)],
  "doc-top": () => h(RareMobileToc),
  "layout-bottom": () => [h(RareScrollProgress), h(AskTab)]
});

export default {
  ...DefaultTheme,
  Layout,
  // The news page is Markdown; its feed is a component, registered globally so
  // docs/news.md can mount it with <NewsFeed />. docs/admin/news.md mounts
  // <AdminNews /> the same way.
  enhanceApp(context) {
    DefaultTheme.enhanceApp?.(context);
    context.app.component("NewsFeed", NewsFeed);
    context.app.component("AdminNews", AdminNews);
  }
};
