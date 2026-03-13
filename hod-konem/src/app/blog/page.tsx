"use client";

import { useState, useEffect } from "react";
import { collection, query, where, orderBy, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { BlogPost } from "@/types";
import MainLayout from "@/components/layout/MainLayout";
import { motion } from "framer-motion";
import Link from "next/link";
import { Calendar } from "lucide-react";
import { format } from "date-fns";
import { ru } from "date-fns/locale";

export default function BlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const q = query(collection(db, "blog"), where("published", "==", true), orderBy("createdAt", "desc"));
        const snap = await getDocs(q);
        setPosts(snap.docs.map((d) => ({ id: d.id, ...d.data() } as BlogPost)));
      } catch { }
      finally { setLoading(false); }
    };
    load();
  }, []);

  return (
    <MainLayout>
      <section className="py-16 lg:py-24" style={{ background: "var(--bg-primary)" }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider mb-4" style={{ background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.2)", color: "#b45309" }}>
              ♟ Знания
            </div>
            <h1 className="font-display font-bold text-4xl lg:text-5xl mb-3" style={{ color: "var(--text-primary)" }}>Блог школы</h1>
            <p className="text-lg" style={{ color: "var(--text-secondary)" }}>Советы, статьи и новости от команды «Ход Конём»</p>
          </motion.div>

          {loading ? (
            <div className="flex justify-center py-20"><div className="animate-spin text-3xl">♟</div></div>
          ) : posts.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-5xl mb-4">📝</div>
              <p className="text-lg font-display" style={{ color: "var(--text-secondary)" }}>Статей пока нет</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {posts.map((post, i) => (
                <motion.article key={post.id} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                  whileHover={{ y: -5, transition: { duration: 0.2 } }}
                  className="rounded-2xl overflow-hidden" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
                  <div className="h-44 flex items-center justify-center text-5xl" style={{ background: "rgba(245,158,11,0.06)" }}>
                    {i % 3 === 0 ? "🧠" : i % 3 === 1 ? "♟" : "📚"}
                  </div>
                  <div className="p-6">
                    <div className="flex gap-2 mb-3 flex-wrap">
                      {post.tags?.slice(0, 3).map((t) => (
                        <span key={t} className="px-2 py-1 rounded-lg text-xs" style={{ background: "rgba(245,158,11,0.1)", color: "#b45309" }}>{t}</span>
                      ))}
                    </div>
                    <Link href={`/blog/${post.slug}`}>
                      <h2 className="font-display font-bold text-xl mb-2 hover:text-gold-600 transition-colors" style={{ color: "var(--text-primary)" }}>{post.title}</h2>
                    </Link>
                    <p className="text-sm line-clamp-3 mb-4" style={{ color: "var(--text-secondary)" }}>{post.excerpt}</p>
                    <div className="flex items-center gap-2 text-xs" style={{ color: "var(--text-muted)" }}>
                      <Calendar size={12} />
                      {post.createdAt ? format(new Date((post.createdAt as { seconds: number }).seconds * 1000), "d MMMM yyyy", { locale: ru }) : ""}
                      <span>·</span>
                      <span>{post.authorName}</span>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </section>
    </MainLayout>
  );
}
