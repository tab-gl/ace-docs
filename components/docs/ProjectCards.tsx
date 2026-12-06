import type { ReactNode } from 'react';
import Link from 'next/link';
import SpotlightCard from '@/components/reactbits/SpotlightCard';

export function ProjectGrid({ children }: { children: ReactNode }) {
  return <div className="project-grid">{children}</div>;
}

export function ProjectCard({
  href,
  kicker,
  title,
  children,
}: {
  href: string;
  kicker: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className="project-card-link">
      <SpotlightCard
        className="project-card"
        style={{}}
        theme="light"
        spotlightColor="rgb(230 111 32)"
        intensity={0.12}
        spotlightSize={220}
        borderGlow={0.9}
      >
        <span className="project-kicker">{kicker}</span>
        <strong>{title}</strong>
        <span className="project-card__body">{children}</span>
      </SpotlightCard>
    </Link>
  );
}
