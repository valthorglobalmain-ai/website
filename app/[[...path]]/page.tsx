import { Masthead } from "../masthead";
import { socialProfiles } from "../social-links";
import { PageMotion } from "../page-motion";
import "../inner.css";
import { notFound } from "next/navigation";
import { paths, core, lists, slug } from "../../lib/data";
import { content } from "../../lib/db";
import {
  legalEnabled,
  legalPreview,
  legalPaths,
  legalServicePath,
  legalTitle,
} from "../../lib/legal";
import { Home, Closing, Body } from "../content";
import { cache } from "react";
export const dynamic = "force-dynamic";
const read = cache(content);
type Props = { params: Promise<{ path?: string[] }> };
import { base, searchCopy } from "../../lib/seo";
async function info({ params }: Props) {
  const [kind = "", id = "", ...extra] = (await params).path || [],
    key = [kind, id, ...extra].filter(Boolean).join("/");
  if (!legalEnabled && legalPaths.includes(key)) notFound();
  const posts = (await read()).filter(
      (p) => legalEnabled || !legalPaths.includes(p.path),
    ),
    entry = legalPaths.includes(key)
      ? undefined
      : posts.find((p) => p.path === key),
    url = base + "/" + key;
  const title = entry?.title || (Object.hasOwn(paths, key) ? paths[key] : null);
  if (!title) notFound();
  return { kind, id, key, posts, title, url, entry };
}
export async function generateMetadata(props: Props) {
  const { kind, id, title, url, entry } = await info(props);
  const { heading, description, article, service } = searchCopy(
    kind,
    id,
    title,
    entry?.body,
  );
  const row = lists.insights.find((r) => slug(r[0]) === id);
  const image = new URL(
    entry?.media ||
      (article && row
        ? article?.image || "/visuals/22.webp"
        : service
          ? "/visuals/" + service.i + ".webp"
          : "/logo.png"),
    base,
  ).href;
  return {
    title: heading + " | VALTHOR",
    description,
    alternates: { canonical: url },
    ...(legalPreview ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      type: kind === "insights" && id ? "article" : "website",
      title: heading,
      description,
      url,
      siteName: "VALTHOR",
      locale: "en_IN",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: heading,
      description,
      images: [image],
    },
  };
}
export default async function Page(props: Props) {
  const { kind, id, key, posts, title, url, entry } = await info(props);
  const { description, article } = searchCopy(kind, id, title, entry?.body);
  const author = { "@type": "Organization", name: "VALTHOR", url: base };
  const row = lists.insights.find((r) => slug(r[0]) === id);
  const schema = [
    {
      "@type": "Organization",
      name: "VALTHOR",
      url: base,
      logo: base + "/logo.png",
      sameAs: Object.values(socialProfiles),
      address: {
        "@type": "PostalAddress",
        addressLocality: "Coimbatore",
        addressRegion: "Tamil Nadu",
        addressCountry: "IN",
      },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: ["", kind, key]
        .filter((x, i, a) => a.indexOf(x) === i)
        .map((x, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: x === key ? title : core[x] || "Home",
          item: base + "/" + x,
        })),
    },
  ];
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              ...schema.slice(0, kind ? 2 : 1),
              ...(!kind
                ? [{ "@type": "WebSite", url: base, name: "VALTHOR" }]
                : kind === "insights" && !id
                  ? [
                      {
                        "@type": "Blog",
                        name: "VALTHOR Insights",
                        description,
                        url,
                        publisher: author,
                      },
                    ]
                  : []),
              ...(id && ["services", "insights"].includes(kind)
                ? [
                    {
                      ...(kind === "services"
                        ? {
                            "@type": "Service",
                            name: key === legalServicePath ? legalTitle : title,
                            provider: author,
                          }
                        : {
                            "@type": "BlogPosting",
                            headline: article?.headline ?? title,
                            author,
                            publisher: author,
                            mainEntityOfPage: url,
                            keywords: article?.topics,
                            articleSection: "Insights",
                            image: new URL(
                              entry?.media ||
                                (row
                                  ? article?.image || "/visuals/22.webp"
                                  : "/logo.png"),
                              base,
                            ).href,
                          }),
                      description,
                      url,
                    },
                  ]
                : []),
            ],
          }).replace(/</g, "\\u003c"),
        }}
      />
      <PageMotion key={key} />
      {!kind ? (
        <Home posts={posts} />
      ) : (
        <>
          <Masthead kind={kind} id={id} title={article?.headline ?? title} />
          <div
            id="overview"
            className="inner"
            data-page={kind}
            data-detail={id || undefined}
          >
            {entry?.media && <img className="cover" alt="" src={entry.media} />}
            <p className="whitespace-pre-line">{entry?.body}</p>
            <Body kind={kind} id={id} posts={posts} />
          </div>
          {!["contact", "start-a-project"].includes(kind) && <Closing />}
        </>
      )}
    </>
  );
}
