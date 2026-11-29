import Link from 'next/link';

export default function HomePage() {
  return (
    <main>
      <h1>Insert Disk 404</h1>
      <p>
        Minimal routing shell for the FILE 04-C: OLD COMPUTER 404 terminal.
        <br />
        Valid endpoints return HTTP 200; missing URLs return real HTTP 404.
      </p>

      <nav aria-label="Valid routes">
        <ul>
          <li>
            <Link href="/archive">/archive</Link>
          </li>
          <li>
            <Link href="/status">/status</Link>
          </li>
          <li>
            <Link href="/about">/about</Link>
          </li>
        </ul>
      </nav>

      <section aria-labelledby="test-404-heading">
        <h2 id="test-404-heading">Test the 404</h2>
        <ul>
          <li>
            <a href="/missing-sector">/missing-sector</a> (single-segment 404)
          </li>
          <li>
            <a href="/deep/lost/directory">/deep/lost/directory</a> (nested 404)
          </li>
          <li>
            <a href="/archve">/archve</a> (typo of /archive)
          </li>
        </ul>
      </section>
    </main>
  );
}
