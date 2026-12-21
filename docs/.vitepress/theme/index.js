import { h } from "vue";
import DefaultTheme from "vitepress/theme-without-fonts";
import BranchedMenu from "./components/BranchedMenu.vue";
import HomeSlats from "./components/HomeSlats.vue";
import CopyMarkdownButton from "./components/CopyMarkdownButton.vue";
import AskTab from "./components/AskTab.vue";
import ScrollProgress from "./components/ScrollProgress.vue";
import FaqAccordion from "./components/FaqAccordion.vue";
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

const Layout = () => h(DefaultTheme.Layout, null, {
  "sidebar-nav-before": () => h(BranchedMenu),
  "home-hero-before": () => h(HomeSlats),
  "aside-outline-after": () => [h(CopyMarkdownButton), h(CopyMarkdownButton, { mobile: true })],
  "layout-top": () => [h(ScrollProgress), h(FaqAccordion)],
  "layout-bottom": () => h(AskTab)
});

export default { ...DefaultTheme, Layout };
