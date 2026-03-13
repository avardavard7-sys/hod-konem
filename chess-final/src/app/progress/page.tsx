"use client";
import { useState, useEffect } from "react";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/auth-context";
import MainLayout from "@/components/layout/MainLayout";
import { motion } from "framer-motion";
import { TrendingUp, CheckCircle, Clock, Trophy, BookOpen } from "lucide-react";
import Link from "next/link";

export default function ProgressPage() {
  const { user } = useAuth();
  const [progress, setProgress] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    return onSnapshot(query(collection(db,"progress"),where("userId","==",user.uid)), s=>setProgress(s.docs.map(d=>({id:d.id,...d.data()}))), ()=>{});
  }, [user]);

  const totalLessons = progress.reduce((a,b)=>a+b.completedLessons,0);
  const done = progress.filter(p=>p.progress>=100).length;

  if (!user) return <MainLayout><div className="min-h-screen flex items-center justify-center pt-16"><p style={{ color:"var(--text-muted)" }}>Войдите</p></div></MainLayout>;

  return (
    <MainLayout>
      <div className="pt-20 min-h-screen" style={{ background:"var(--bg-primary)" }}>
        <div className="max-w-5xl mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold mb-8" style={{ fontFamily:"'Playfair Display',serif", color:"var(--text-primary)" }}>📈 Мой прогресс</h1>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              { icon:CheckCircle, label:"Уроков пройдено", value:totalLessons, color:"#10b981" },
              { icon:Clock, label:"Часов обучения", value:Math.round(totalLessons*0.75), color:"#f0b429" },
              { icon:Trophy, label:"Курсов завершено", value:done, color:"#8b5cf6" },
              { icon:BookOpen, label:"Курсов активно", value:progress.length, color:"#3b82f6" },
            ].map((s,i) => (
              <motion.div key={i} initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:i*0.08 }}
                whileHover={{ y:-4 }} className="p-5 rounded-2xl" style={{ background:"var(--bg-card)", border:"1px solid var(--border)" }}>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ background:s.color+"18" }}>
                  <s.icon size={18} style={{ color:s.color }}/>
                </div>
                <div className="text-2xl font-bold mb-0.5" style={{ color:s.color, fontFamily:"'Playfair Display',serif" }}>{s.value}</div>
                <div className="text-xs" style={{ color:"var(--text-muted)" }}>{s.label}</div>
              </motion.div>
            ))}
          </div>

          {progress.length===0 ? (
            <div className="text-center py-16 rounded-3xl" style={{ background:"var(--bg-card)", border:"1px solid var(--border)" }}>
              <BookOpen size={44} style={{ color:"var(--text-muted)", margin:"0 auto 1rem", opacity:0.4 }}/>
              <p className="mb-3" style={{ color:"var(--text-muted)" }}>Вы ещё не начали ни одного курса</p>
              <Link href="/catalog" className="btn-gold px-6 py-2.5 rounded-xl text-sm">Выбрать курс</Link>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {progress.map((p,i) => (
                <motion.div key={p.id} initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }} transition={{ delay:i*0.07 }}
                  className="p-5 rounded-2xl" style={{ background:"var(--bg-card)", border:"1px solid var(--border)" }}>
                  <div className="flex justify-between mb-3">
                    <div>
                      <h3 className="font-semibold" style={{ color:"var(--text-primary)" }}>{p.courseTitle}</h3>
                      <p className="text-sm" style={{ color:"var(--text-muted)" }}>{p.completedLessons} из {p.totalLessons} уроков</p>
                    </div>
                    <div className="text-2xl font-bold" style={{ color:"var(--gold)", fontFamily:"'Playfair Display',serif" }}>{Math.round(p.progress)}%</div>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ background:"var(--bg-secondary)" }}>
                    <motion.div initial={{ width:0 }} animate={{ width:`${p.progress}%` }} transition={{ duration:1, delay:0.3 }}
                      className="h-full rounded-full"
                      style={{ background:`linear-gradient(90deg,${p.progress>=100?"#10b981":"#f0b429"},${p.progress>=100?"#059669":"#c8960c"})` }}/>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}
