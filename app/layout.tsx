import { Interactions } from "./interactions";
import "./interactions.css";
import "@fontsource-variable/geist/index.css";
import "./tokens.css";
import "./style.css";
import "./brand-intro.css";
import { BrandIntro } from "./brand-intro";
import { Header, Logo, CTA } from "./ui";
import { core, groups, services } from "../lib/data";
import Link from "next/link";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body id="top">
        <Interactions />
        <BrandIntro />
        <Header />
        <main id="main">{children}</main>
        <footer>
          <div className="flex justify-between">
            <Link href="/">
              <Logo />
            </Link>
            <a href="#top">Back to top ↑</a>
          </div>
          <p>
            Business consulting, technology and workforce development.
            <br />
            Coimbatore, Tamil Nadu, India.
          </p>
          <div className="mega">
            {Object.entries(groups).map(([g, ids]) => (
              <div key={g}>
                <b>{g}</b>
                {ids.map((i) => (
                  <Link key={i} href={services[i].url}>
                    {services[i].name}
                  </Link>
                ))}
              </div>
            ))}
            <div>
              <b>Company</b>
              {Object.entries(core)
                .slice(0, 12)
                .map(([k, v]) => (
                  <Link key={k} href={"/" + k}>
                    {v}
                  </Link>
                ))}
            </div>
          </div>
          <div className="large">
            <Logo large />
          </div>
          <div className="flex flex-wrap gap-6 text-sm">
            © {new Date().getFullYear()} VALTHOR
            <Link href="/privacy">Privacy policy</Link>
            <Link href="/terms">Terms and conditions</Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
