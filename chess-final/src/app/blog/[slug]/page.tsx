"use client";
import { useState, useEffect } from "react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import MainLayout from "@/components/layout/MainLayout";
import { motion } from "framer-motion";
import Link from "next/link";

export default function BlogPostPage({ params }: { params: { slug: string } }) {
  const [post, setPost] = useState<any>(null);

  useEffect(() => {
    getDocs(query(collection(db,"blog"),where("slug","==",params.slug))).then(s=>{
      if(!s.empty) setPost({id:s.docs[0].id,...s.docs[0].data()});
    }).catch(()=>{});
  }, [params.slug]);

  if (!post) return <MainLayout><div className="min-h-screen flex items-center justify-center pt-16"><div className="text-4xl animate-glow">♞</div></div></MainLayout>;

  return (
    <MainLayout>
      <div className="pt-24 min-h-screen" style={{ background:"var(--bg-primary)" }}>
        <div className="max-w-3xl mx-auto px-4 py-8">
          <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}>
            <div className="flex gap-2 mb-4">
              {post.tags?.map((t:string,i:number)=><span key={i} className="px-2 py-0.5 rounded-full text-xs" style={{ background:"rgba(200,150,12,0.1)", color:"var(--gold)" }}>{t}</span>)}
            </div>
            {post.imageUrl && <img src={post.imageUrl} alt={post.title} className="w-full h-64 object-cover rounded-2xl mb-6"/>}
            <h1 className="text-4xl font-bold mb-4" style={{ fontFamily:"'Playfair Display',serif", color:"var(--text-primary)" }}>{post.title}</h1>
            <p className="text-sm mb-6" style={{ color:"var(--text-muted)" }}>Автор: {post.authorName}</p>
            <div className="prose-content" style={{ color:"var(--text-secondary)", lineHeight:"1.8" }}>
              {post.content?.split("\n").map((p:string,i:number)=><p key={i} className="mb-3">{p}</p>)}
            </div>
            <div className="mt-8 pt-6" style={{ borderTop:"1px solid var(--border)" }}>
              <Link href="/blog" style={{ color:"var(--gold)" }} className="text-sm font-medium hover:underline">← Все статьи</Link>
            </div>
          </motion.div>
        </div>
      </div>
    </MainLayout>
  );
}
