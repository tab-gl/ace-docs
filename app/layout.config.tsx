import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';

export const baseOptions: BaseLayoutProps = {
  nav: {
    title: (
      <span className="brand">
        <img src="/icon.png" alt="" width={28} height={28} />
        <span className="brand-word">ACE-DOCS</span>
      </span>
    ),
  },
  links: [
    {
      text: 'Bluesky',
      url: 'https://bsky.app/profile/ace-base.cc',
      external: true,
    },
  ],
};
