"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Calendar } from "lucide-react";
import { BlogPost } from "@/types";
import { format } from "date-fns";
import { ru } from "date-fns/locale";

interface BlogSectionProps {
  posts: BlogPost[];
}

export default function BlogSection({ posts }: BlogSectionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  if (!posts.length) return null;

  return (
    <section ref={ref} className="py-20 lg:py-32" style={{ background: "var(--bg-secondary)" }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-12"
        >
          <div>
            <div
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider mb-4"
              style={{
                background: "rgba(245,158,11,0.1)",
                border: "1px solid rgba(245,158,11,0.2)",
                color: "#b45309",
              }}
            >
              ♟ Знания
            </div>
            <h2
              className="font-display text-4xl lg:text-5xl font-bold"
              style={{ color: "var(--text-primary)" }}
            >
              Блог школы
            </h2>
          </div>
          <Link
            href="/blog"
            className="flex items-center gap-2 text-sm font-medium text-gold-600 dark:text-gold-400 hover:underline"
          >
            Все статьи
            <ArrowRight size={15} />
          </Link>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {posts.slice(0, 3).map((post, i) => (
            <motion.article
              key={post.id}
              initial={{ opacity: 0, y: 40 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: i * 0.1 }}
              whileHover={{ y: -6, transition: { duration: 0.2 } }}
              className="rounded-2xl overflow-hidden flex flex-col group cursor-pointer"
              style={{
                background: "var(--bg-card)",
                border: "1px solid var(--border)",
              }}
            >
              {/* Cover placeholder */}
              <div
                className="h-48 flex items-center justify-center text-5xl"
                style={{
                  background: `linear-gradient(135deg, rgba(245,158,11,${0.08 + i * 0.04}), rgba(245,158,11,0.04))`,
                }}
              >
                {i === 0 ? "🧠" : i === 1 ? "♟" : "📚"}
              </div>

              <div className="p-6 flex flex-col flex-1">
                {/* Tags */}
                <div className="flex gap-2 mb-3 flex-wrap">
                  {post.tags.slice(0, 2).map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-1 rounded-lg text-xs"
                      style={{
                        background: "rgba(245,158,11,0.1)",
                        color: "#b45309",
                      }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <Link href={`/blog/${post.slug}`}>
                  <h3
                    className="font-display font-bold text-lg mb-2 group-hover:text-gold-600 transition-colors flex-1"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {post.title}
                  </h3>
                </Link>

                <p
                  className="text-sm leading-relaxed mb-4 line-clamp-2"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {post.excerpt}
                </p>

                <div
                  className="flex items-center gap-2 text-xs mt-auto"
                  style={{ color: "var(--text-muted)" }}
                >
                  <Calendar size={12} />
                  {post.createdAt
                    ? format(
                        post.createdAt instanceof Date
                          ? post.createdAt
                          : new Date((post.createdAt as { seconds: number }).seconds * 1000),
                        "d MMMM yyyy",
                        { locale: ru }
                      )
                    : ""}
                  <span>·</span>
                  <span>{post.authorName}</span>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
