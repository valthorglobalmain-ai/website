import { PageMotion } from "./page-motion";
import Link from "next/link";
export default function Missing() {
  return (
    <div className="inner missing">
      <title>Page not found | VALTHOR</title>
      <PageMotion />
      <h1>
        <span>404.</span> Page not found.
      </h1>
      <Link className="cta" href="/">
        Return home ↗
      </Link>
      <img alt="" loading="lazy" src="/visuals/9.webp" />
      <img alt="" loading="lazy" src="/visuals/23.webp" />
    </div>
  );
}
