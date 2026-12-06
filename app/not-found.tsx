import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="not-found">
      <p className="kicker">404</p>
      <h1>This page has wandered off.</h1>
      <p>Check the address or return to the documentation home.</p>
      <Link className="btn-primary" href="/">
        Documentation home
      </Link>
    </main>
  );
}
