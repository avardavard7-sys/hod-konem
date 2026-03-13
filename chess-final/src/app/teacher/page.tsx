"use client";
import { useState, useEffect } from "react";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/auth-context";
import { motion } from "framer-motion";
import Link from "next/link";
import { Users, BookOpen, ClipboardList, MessageCircle } from "lucide-react";

export default function TeacherDashboard() {
  const { user } = useAuth();
  const [counts, setCounts] = useState({ students:0, courses:0, homework:0 });

  useEffect(() => {
    if (!user) return;
    const u1 = onSnapshot(query(collection(db,"homework"),where("teacherId","==",user.uid)), s=>setCounts(c=>({...c,homework:s.size})), ()=>{});
    const u2 = onSnapshot(collection(db,"courses"), s=>setCounts(c=>({...c,courses:s.size})), ()=>{});
    return () => { u1(); u2(); };
  }, [user]);

  const cards = [
    { label:"Моих учеников", value:counts.students, icon:Users, href:"/teacher/students", color:"#818cf8" },
    { label:"Курсов", value:counts.courses, icon:BookOpen, href:"/teacher/courses", color:"#f0b429" },
    { label:"Заданий задано", value:counts.homework, icon:ClipboardList, href:"/teacher/homework", color:"#10b981" },
  ];

  return (
    <div>
      <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} className="mb-8">
        <h1 className="text-3xl font-bold" style={{ fontFamily:"'Playfair Display',serif", color:"var(--text-primary)" }}>
          Добро пожаловать, {user?.displayName?.split(" ")[0] || "Преподаватель"}!
        </h1>
        <p className="mt-1 text-sm" style={{ color:"var(--text-muted)" }}>Ваш личный кабинет преподавателя</p>
      </motion.div>
      <div className="grid grid-cols-3 gap-4 mb-8">
        {cards.map((c,i) => (
          <motion.div key={i} initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:i*0.08 }} whileHover={{ y:-4 }}>
            <Link href={c.href} className="block p-5 rounded-2xl no-underline" style={{ background:"var(--bg-card)", border:"1px solid var(--border)" }}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ background:c.color+"18" }}>
                <c.icon size={18} style={{ color:c.color }}/>
              </div>
              <div className="text-2xl font-bold" style={{ color:c.color, fontFamily:"'Playfair Display',serif" }}>{c.value}</div>
              <div className="text-xs mt-0.5" style={{ color:"var(--text-muted)" }}>{c.label}</div>
            </Link>
          </motion.div>
        ))}
      </div>
      <div className="p-5 rounded-2xl flex items-center gap-4" style={{ background:"var(--bg-card)", border:"1px solid var(--border)" }}>
        <MessageCircle size={20} style={{ color:"#818cf8" }}/>
        <div>
          <div className="font-semibold text-sm" style={{ color:"var(--text-primary)" }}>Чат с учениками</div>
          <div className="text-xs" style={{ color:"var(--text-muted)" }}>Отвечайте на вопросы учеников в реальном времени</div>
        </div>
        <Link href="/chat" className="btn-gold px-4 py-2 text-sm ml-auto" style={{ whiteSpace:"nowrap" }}>Открыть чат</Link>
      </div>
    </div>
  );
}
