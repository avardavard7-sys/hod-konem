"use client";
import { useState, useEffect } from "react";
import { collection, query, where, orderBy, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import MainLayout from "@/components/layout/MainLayout";
import { motion } from "framer-motion";
import Link from "next/link";

export default function BlogPage() {
  const [posts, setPosts] = useState<any[]>([]);
  useEffect(() => { return onSnapshot(query(collection(db,"blog"),where("published","==",true),orderBy("createdAt","desc")), s=>setPosts(s.docs.map(d=>({id:d.id,...d.data()}))), ()=>{}); }, []);
  return (
    <MainLayout>
      <div className="pt-24 min-h-screen" style={{ background:"var(--bg-primary)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} className="text-center mb-10">
            <span className="section-tag mb-3">📝 Полезные материалы</span>
            <h1 className="text-4xl font-bold mt-3" style={{ fontFamily:"'Playfair Display',serif", color:"var(--text-primary)" }}>Блог школы</h1>
          </motion.div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((p,i)=>(
              <motion.div key={p.id} initial={{ opacity:0, y:30 }} animate={{ opacity:1, y:0 }} transition={{ delay:i*0.07 }}
                whileHover={{ y:-5 }} className="rounded-2xl overflow-hidden" style={{ background:"var(--bg-card)", border:"1px solid var(--border)" }}>
                <div className="h-44 flex items-center justify-center text-5xl" style={{ background:"linear-gradient(135deg,rgba(200,150,12,0.08),rgba(200,150,12,0.02))" }}>
                  {p.imageUrl?<img src={p.imageUrl} alt={p.title} className="w-full h-full object-cover"/>:"📖"}
                </div>
                <div className="p-5">
                  <div className="flex gap-1.5 mb-2 flex-wrap">{p.tags?.slice(0,2).map((t:string,j:number)=><span key={j} className="px-2 py-0.5 rounded-full text-xs" style={{ background:"rgba(200,150,12,0.1)", color:"var(--gold)" }}>{t}</span>)}</div>
                  <h3 className="font-bold mb-2 line-clamp-2" style={{ fontFamily:"'Playfair Display',serif", color:"var(--text-primary)" }}>{p.title}</h3>
                  <p className="text-sm mb-3 line-clamp-2" style={{ color:"var(--text-muted)" }}>{p.excerpt}</p>
                  <Link href={`/blog/${p.slug}`} className="text-sm font-semibold hover:underline" style={{ color:"var(--gold)" }}>Читать →</Link>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
