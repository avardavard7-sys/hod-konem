"use client";
import { useAuth } from "@/lib/auth-context";
import MainLayout from "@/components/layout/MainLayout";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Shield, GraduationCap, TrendingUp, MessageCircle, Bell, BookOpen } from "lucide-react";

export default function ProfilePage() {
  const { user, userProfile, logout } = useAuth();
  const router = useRouter();
  useEffect(() => { if (!user) router.push("/login"); }, [user, router]);
  if (!user) return null;

  const links = [
    { href:"/progress", icon:TrendingUp, label:"Мой прогресс", color:"#10b981" },
    { href:"/chat", icon:MessageCircle, label:"Сообщения", color:"#6366f1" },
    { href:"/notifications", icon:Bell, label:"Уведомления", color:"#f0b429" },
    { href:"/catalog", icon:BookOpen, label:"Курсы", color:"#8b5cf6" },
  ];

  return (
    <MainLayout>
      <div className="pt-24 min-h-screen" style={{ background:"var(--bg-primary)" }}>
        <div className="max-w-2xl mx-auto px-4 py-8">
          <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}
            className="p-7 rounded-3xl mb-6" style={{ background:"var(--bg-card)", border:"1px solid var(--border)" }}>
            <div className="flex items-center gap-5 mb-5">
              <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-3xl font-bold"
                style={{ background:"linear-gradient(135deg,#f0b429,#c8960c)", color:"white" }}>
                {(user.displayName||user.email||"U")[0].toUpperCase()}
              </div>
              <div>
                <h1 className="text-2xl font-bold" style={{ fontFamily:"'Playfair Display',serif", color:"var(--text-primary)" }}>{user.displayName||"Пользователь"}</h1>
                <p className="text-sm mt-0.5" style={{ color:"var(--text-muted)" }}>{user.email}</p>
                <div className="flex items-center gap-1.5 mt-1.5 text-xs font-medium"
                  style={{ color:userProfile?.role==="admin"?"var(--gold)":userProfile?.role==="curator"?"#818cf8":"var(--text-muted)" }}>
                  {userProfile?.role==="admin"?<><Shield size={12}/>Администратор</>:userProfile?.role==="curator"?<><GraduationCap size={12}/>Преподаватель</>:"Ученик"}
                </div>
              </div>
            </div>
            {(userProfile?.role==="admin"||userProfile?.role==="curator") && (
              <div className="flex gap-3">
                {userProfile?.role==="admin" && <Link href="/admin" className="flex-1 text-center py-2.5 rounded-xl text-xs font-bold no-underline" style={{ background:"rgba(200,150,12,0.1)", border:"1px solid rgba(200,150,12,0.25)", color:"var(--gold)" }}>Панель Админа</Link>}
                <Link href="/teacher" className="flex-1 text-center py-2.5 rounded-xl text-xs font-bold no-underline" style={{ background:"rgba(99,102,241,0.1)", border:"1px solid rgba(99,102,241,0.25)", color:"#818cf8" }}>Кабинет Препода</Link>
              </div>
            )}
          </motion.div>
          <div className="grid grid-cols-2 gap-3 mb-6">
            {links.map((l,i) => (
              <motion.div key={i} initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:i*0.08 }} whileHover={{ y:-3 }}>
                <Link href={l.href} className="flex items-center gap-3 p-4 rounded-2xl no-underline" style={{ background:"var(--bg-card)", border:"1px solid var(--border)" }}>
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background:l.color+"18" }}><l.icon size={16} style={{ color:l.color }}/></div>
                  <span className="text-sm font-medium" style={{ color:"var(--text-primary)" }}>{l.label}</span>
                </Link>
              </motion.div>
            ))}
          </div>
          <motion.button onClick={()=>{logout();router.push("/");}} whileHover={{ scale:1.02 }} whileTap={{ scale:0.98 }}
            className="w-full py-3 rounded-2xl text-sm font-semibold" style={{ background:"rgba(239,68,68,0.08)", border:"1px solid rgba(239,68,68,0.2)", color:"#ef4444", cursor:"pointer" }}>
            Выйти из аккаунта
          </motion.button>
        </div>
      </div>
    </MainLayout>
  );
}
