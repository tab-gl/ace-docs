import { h } from "vue";
import DefaultTheme from "vitepress/theme-without-fonts";
import BranchedMenu from "./components/BranchedMenu.vue";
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

const Layout = () => h(DefaultTheme.Layout, null, {
  "sidebar-nav-before": () => h(BranchedMenu)
});

export default { ...DefaultTheme, Layout };
