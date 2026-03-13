"use client";
import { useEffect, useState } from "react";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { motion } from "framer-motion";
import Link from "next/link";
export default function BlogSection() {
  const [posts, setPosts] = useState<any[]>([]);
  useEffect(() => {
    // БЕЗ orderBy — сортируем на клиенте, не требует составной индекс
    return onSnapshot(
      query(collection(db, "blog"), where("published", "==", true)),
      s => {
        const data = s.docs.map(d => ({ id: d.id, ...d.data() }));
        // Сортируем по createdAt на клиенте
        data.sort((a: any, b: any) => {
          const ta = a.createdAt?.seconds || 0;
          const tb = b.createdAt?.seconds || 0;
          return tb - ta;
        });
        setPosts(data.slice(0, 3));
      },
      err => console.error("Blog error:", err)
    );
  }, []);
  if (!posts.length) return null;
  return (
    <section className="py-24 lg:py-32" style={{ background:"var(--bg-primary)" }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <span className="section-tag mb-3">📝 Блог</span>
          <h2 className="text-4xl lg:text-5xl font-bold mt-3" style={{ fontFamily:"'Playfair Display',serif", color:"var(--text-primary)" }}>
            Полезные <span style={{ color:"var(--gold)" }}>статьи</span>
          </h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((p, i) => (
            <motion.div key={p.id} initial={{ opacity:0, y:30 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }} transition={{ delay:i*.07 }}
              whileHover={{ y:-5 }} className="rounded-2xl overflow-hidden" style={{ background:"var(--bg-card)", border:"1px solid var(--border)" }}>
              <div className="h-40 flex items-center justify-center text-4xl"
                style={{ background:"linear-gradient(135deg,rgba(200,150,12,.08),rgba(200,150,12,.02))" }}>
                {p.imageUrl ? <img src={p.imageUrl} alt={p.title} style={{ width:"100%", height:"100%", objectFit:"cover" }}/> : "📖"}
              </div>
              <div className="p-5">
                <div className="flex gap-1.5 mb-2 flex-wrap">
                  {p.tags?.slice(0,2).map((t: string, j: number) => (
                    <span key={j} className="px-2 py-0.5 rounded-full text-xs" style={{ background:"rgba(200,150,12,.1)", color:"var(--gold)" }}>{t}</span>
                  ))}
                </div>
                <h3 className="font-bold mb-2 line-clamp-2" style={{ fontFamily:"'Playfair Display',serif", color:"var(--text-primary)" }}>{p.title}</h3>
                <p className="text-sm mb-3 line-clamp-2" style={{ color:"var(--text-muted)" }}>{p.excerpt}</p>
                <Link href={`/blog/${p.slug}`} className="text-sm font-semibold" style={{ color:"var(--gold)" }}>Читать →</Link>
              </div>
            </motion.div>
          ))}
        </div>
        <div className="text-center mt-10">
          <Link href="/blog" className="btn-gold px-8 py-3 text-sm">Все статьи →</Link>
        </div>
      </div>
    </section>
  );
}
