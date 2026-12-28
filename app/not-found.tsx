import { EmberIcon } from "./ember";
export default function Missing() {
  return (
    <main className="lost">
      <figure aria-label="404">
        4<EmberIcon mood="puzzled" />4
      </figure>
      <h1>That trail went cold.</h1>
      <p>Our little fox couldn’t find this page.</p>
      <a className="pill blue" href="/">
        Back to home ↗
      </a>
    </main>
  );
}
