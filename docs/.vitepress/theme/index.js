import { h } from 'vue';
import DefaultTheme from 'vitepress/theme-without-fonts';
import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/content.css';
import './styles/components.css';
import './styles/footer.css';
import './styles/responsive.css';
import './styles/a11y.css';
import './styles/typography.css';
import './styles/assistant.css';
import AceAssistant from './components/AceAssistant.vue';

// Extend the stock theme instead of replacing it: navigation, local search,
// sidebar and styling stay untouched, and ACE Assistant mounts beside them.
export default {
  extends: DefaultTheme,
  Layout() {
    return h(DefaultTheme.Layout, null, {
      'layout-bottom': () => h(AceAssistant)
    });
  }
};
