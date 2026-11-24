import { h } from "vue";
import DefaultTheme from "vitepress/theme-without-fonts";
import BranchedMenu from "./components/BranchedMenu.vue";
import MicroSlats from "./components/MicroSlats.vue";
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

const Layout = () => h(DefaultTheme.Layout, null, {
  "sidebar-nav-before": () => h(BranchedMenu),
  "home-hero-before": () => h("div", { class: "home-micro-slats", "aria-hidden": "true" }, [
    h(MicroSlats, {
      preset: "swell",
      color: "#a1a1aa",
      glintColor: "#ffffff",
      backgroundColor: "transparent",
      slatWidth: 10,
      slatHeight: 25,
      gap: 3,
      roundness: 0.75,
      interactive: false,
      fog: 0.72
    })
  ])
});

export default { ...DefaultTheme, Layout };
