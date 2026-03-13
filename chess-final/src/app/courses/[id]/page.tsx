"use client";
import { useState, useEffect } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import MainLayout from "@/components/layout/MainLayout";
import { motion } from "framer-motion";
import Link from "next/link";
import { MessageCircle, Clock, Users, BookOpen } from "lucide-react";

export default function CourseDetailPage({ params }: { params: { id: string } }) {
  const [course, setCourse] = useState<any>(null);
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER||"77751405299";

  useEffect(() => {
    getDoc(doc(db,"courses",params.id)).then(s=>{ if(s.exists())setCourse({id:s.id,...s.data()}); }).catch(()=>{});
  }, [params.id]);

  if (!course) return <MainLayout><div className="min-h-screen flex items-center justify-center pt-16"><div className="text-4xl animate-glow">♞</div></div></MainLayout>;

  return (
    <MainLayout>
      <div className="pt-24 min-h-screen" style={{ background:"var(--bg-primary)" }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Link href="/catalog" className="text-sm mb-6 inline-block" style={{ color:"var(--text-muted)" }}>← Все курсы</Link>
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}>
                <div className="flex gap-2 mb-3">
                  <span className="px-2 py-0.5 rounded-full text-xs font-bold" style={{ background:"rgba(200,150,12,0.12)", color:"var(--gold)" }}>{course.ageGroup} лет</span>
                </div>
                <h1 className="text-3xl font-bold mb-4" style={{ fontFamily:"'Playfair Display',serif", color:"var(--text-primary)" }}>{course.title}</h1>
                <p className="text-base mb-6" style={{ color:"var(--text-secondary)" }}>{course.description}</p>
                <div className="flex gap-6 p-5 rounded-2xl mb-6" style={{ background:"var(--bg-card)", border:"1px solid var(--border)" }}>
                  <div className="text-center"><Clock size={18} style={{ color:"var(--gold)", margin:"0 auto 4px" }}/><div className="text-sm font-semibold" style={{ color:"var(--text-primary)" }}>{course.lessonsCount}</div><div className="text-xs" style={{ color:"var(--text-muted)" }}>уроков</div></div>
                  <div className="text-center"><Users size={18} style={{ color:"var(--gold)", margin:"0 auto 4px" }}/><div className="text-sm font-semibold" style={{ color:"var(--text-primary)" }}>4-8</div><div className="text-xs" style={{ color:"var(--text-muted)" }}>чел в группе</div></div>
                  <div className="text-center"><BookOpen size={18} style={{ color:"var(--gold)", margin:"0 auto 4px" }}/><div className="text-sm font-semibold" style={{ color:"var(--text-primary)" }}>55 мин</div><div className="text-xs" style={{ color:"var(--text-muted)" }}>урок</div></div>
                </div>
              </motion.div>
            </div>
            <motion.div initial={{ opacity:0, x:20 }} animate={{ opacity:1, x:0 }}
              className="p-6 rounded-3xl h-fit" style={{ background:"var(--bg-card)", border:"1px solid var(--border)" }}>
              <div className="text-3xl font-bold mb-1" style={{ color:"var(--gold)", fontFamily:"'Playfair Display',serif" }}>{course.price?.toLocaleString()} ₸</div>
              <div className="text-sm mb-5" style={{ color:"var(--text-muted)" }}>в месяц</div>
              <motion.a href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(`Хочу записаться на курс: ${course.title}`)}`}
                target="_blank" rel="noopener noreferrer" whileHover={{ scale:1.03 }} whileTap={{ scale:0.97 }}
                className="flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl font-bold text-white no-underline mb-3"
                style={{ background:"linear-gradient(135deg,#f0b429,#c8960c)" }}>
                <MessageCircle size={16}/> Записаться на курс
              </motion.a>
            </motion.div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
