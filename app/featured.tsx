"use client";
import { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { insights, num, slug } from "../lib/data";
import { articleFor } from "../lib/journal";

export function Featured() {
  const [i, set] = useState(0),
    reduce = useReducedMotion();
  const [title] = insights[i],
    post = articleFor(title);
  return (
    <div className="featured" role="region" aria-label="Featured insights">
      <Link href="/insights" className="journal-link">
        Insights ↗
      </Link>
      <div aria-live="polite">
        <motion.div
          key={title}
          initial={reduce ? false : { opacity: 0.2, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <h2>{post.headline}</h2>
          <Link href={"/insights/" + slug(title)} className="read-link">
            Read the guide <span aria-hidden>↗</span>
          </Link>
        </motion.div>
      </div>
      <div className="feature-nav">
        <button
          aria-label="Previous insight"
          onClick={() => set((i + insights.length - 1) % insights.length)}
        >
          ←
        </button>
        <span>
          {num(i)} / {num(insights.length - 1)}
        </span>
        <button
          aria-label="Next insight"
          onClick={() => set((i + 1) % insights.length)}
        >
          →
        </button>
      </div>
    </div>
  );
}
