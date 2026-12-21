import { h } from "vue";
import DefaultTheme from "vitepress/theme-without-fonts";
import BranchedMenu from "./components/BranchedMenu.vue";
import HomeSlats from "./components/HomeSlats.vue";
import CopyMarkdownButton from "./components/CopyMarkdownButton.vue";
import AskTab from "./components/AskTab.vue";
import AstryxProgress from "./components/AstryxProgress.vue";
import FaqIslands from "./components/FaqIslands.vue";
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
// Astryx (React) styles, then the ACE token mapping that themes them.
import "@astryxdesign/core/reset.css";
import "@astryxdesign/core/astryx.css";
import "./styles/astryx-ace.css";

const Layout = () => h(DefaultTheme.Layout, null, {
  "sidebar-nav-before": () => h(BranchedMenu),
  "home-hero-before": () => h(HomeSlats),
  "aside-outline-after": () => [h(CopyMarkdownButton), h(CopyMarkdownButton, { mobile: true })],
  "layout-top": () => [h(AstryxProgress), h(FaqIslands)],
  "layout-bottom": () => h(AskTab)
});

export default { ...DefaultTheme, Layout };
