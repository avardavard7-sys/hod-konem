"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { BlogPost } from "@/types";
import MainLayout from "@/components/layout/MainLayout";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowLeft, Calendar, User } from "lucide-react";
import { format } from "date-fns";
import { ru } from "date-fns/locale";

export default function BlogPostPage() {
  const params = useParams();
  const router = useRouter();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const q = query(collection(db, "blog"), where("slug", "==", params.slug));
        const snap = await getDocs(q);
        if (!snap.empty) {
          setPost({ id: snap.docs[0].id, ...snap.docs[0].data() } as BlogPost);
        } else {
          router.push("/blog");
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (params.slug) load();
  }, [params.slug, router]);

  if (loading) return (
    <MainLayout>
      <div className="flex justify-center py-32">
        <div className="text-5xl animate-float">♟</div>
      </div>
    </MainLayout>
  );

  if (!post) return null;

  const date = post.createdAt
    ? format(new Date((post.createdAt as { seconds: number }).seconds * 1000), "d MMMM yyyy", { locale: ru })
    : "";

  return (
    <MainLayout>
      <article className="py-12 lg:py-20" style={{ background: "var(--bg-primary)" }}>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Back */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="mb-8">
            <Link href="/blog" className="inline-flex items-center gap-2 text-sm transition-colors hover:text-gold-500" style={{ color: "var(--text-muted)" }}>
              <ArrowLeft size={15} /> Все статьи
            </Link>
          </motion.div>

          {/* Tags */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap gap-2 mb-5">
            {post.tags?.map((t) => (
              <span key={t} className="px-3 py-1 rounded-full text-xs font-semibold" style={{ background: "rgba(245,158,11,0.12)", color: "#b45309" }}>{t}</span>
            ))}
          </motion.div>

          {/* Title */}
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="font-display font-bold text-3xl lg:text-5xl mb-6 leading-tight" style={{ color: "var(--text-primary)" }}>
            {post.title}
          </motion.h1>

          {/* Meta */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}
            className="flex flex-wrap items-center gap-5 mb-10 pb-8 border-b" style={{ borderColor: "var(--border)" }}>
            <div className="flex items-center gap-2 text-sm" style={{ color: "var(--text-muted)" }}>
              <User size={14} /> {post.authorName}
            </div>
            <div className="flex items-center gap-2 text-sm" style={{ color: "var(--text-muted)" }}>
              <Calendar size={14} /> {date}
            </div>
          </motion.div>

          {/* Excerpt */}
          {post.excerpt && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
              className="text-lg leading-relaxed mb-8 italic font-light" style={{ color: "var(--text-secondary)" }}>
              {post.excerpt}
            </motion.p>
          )}

          {/* Content */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
            className="prose prose-lg max-w-none leading-relaxed whitespace-pre-wrap"
            style={{ color: "var(--text-primary)" }}>
            {post.content}
          </motion.div>

          {/* Footer */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
            className="mt-14 pt-8 border-t flex flex-col sm:flex-row items-center justify-between gap-4"
            style={{ borderColor: "var(--border)" }}>
            <Link href="/blog" className="flex items-center gap-2 text-sm font-medium transition-colors hover:text-gold-500" style={{ color: "var(--text-secondary)" }}>
              <ArrowLeft size={15} /> Все статьи блога
            </Link>
            <a href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}?text=Хочу записаться на пробный урок`}
              target="_blank" rel="noopener noreferrer"
              className="px-6 py-3 rounded-xl font-semibold text-sm text-white"
              style={{ background: "linear-gradient(135deg,#f59e0b,#d97706)" }}>
              Записаться на урок
            </a>
          </motion.div>
        </div>
      </article>
    </MainLayout>
  );
}
