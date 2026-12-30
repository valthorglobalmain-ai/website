import { Attribution } from "./attribution";
import { SocialLinks } from "./social-links";
import { Interactions } from "./interactions";
import "./interactions.css";
import "@fontsource-variable/geist/index.css";
import "./tokens.css";
import "./style.css";
import "./brand-intro.css";
import { BrandIntro } from "./brand-intro";
import { Header, Logo, CTA } from "./ui";
import { core, services } from "../lib/data";
import { legalEnabled } from "../lib/legal";
import Link from "next/link";

const footerServices = {
  Business: [0, 8, 10, 7, 4, 11, ...(legalEnabled ? [12] : [])],
  "Digital & talent": [1, 2, 3, 9, 6, 5],
};
const footerPages = {
  Explore: [
    "services",
    "industries",
    "solutions",
    "insights",
    "academy",
    "faq",
  ],
  Company: ["about", "approach", "work", "careers", "partners", "contact"],
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body id="top">
        <Interactions />
        <BrandIntro />
        <Header />
        <main id="main">
          <Attribution />
          {children}
        </main>
        <footer>
          <div className="footer-top">
            <div className="footer-brand">
              <Link href="/">
                <Logo />
              </Link>
              <p>
                Business consulting, technology and workforce development.
                <br />
                Coimbatore, Tamil Nadu, India.
              </p>
              <div>
                <Link href="/assessment">
                  {core.assessment} <span aria-hidden="true">↗</span>
                </Link>
                <SocialLinks />
              </div>
            </div>
            <div className="mega">
              {Object.entries(footerServices).map(([group, ids]) => (
                <div key={group}>
                  <b>{group}</b>
                  {ids.map((i) => (
                    <Link key={i} href={services[i].url}>
                      {services[i].name}
                    </Link>
                  ))}
                </div>
              ))}
              {Object.entries(footerPages).map(([group, pages]) => (
                <div key={group}>
                  <b>{group}</b>
                  {pages.map((key) => (
                    <Link key={key} href={"/" + key}>
                      {key === "partners" ? "Partner With Us" : core[key]}
                    </Link>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <div className="large">
            <Logo large />
          </div>
          <div className="flex flex-wrap gap-6 text-sm">
            <span>© {new Date().getFullYear()} VALTHOR</span>
            <Link href="/privacy">Privacy policy</Link>
            <Link href="/terms">Terms and conditions</Link>
            <a href="#top">Back to top ↑</a>
          </div>
        </footer>
      </body>
    </html>
  );
}
