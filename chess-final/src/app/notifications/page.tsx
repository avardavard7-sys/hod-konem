"use client";
import { useState, useEffect } from "react";
import { collection, query, where, orderBy, onSnapshot, updateDoc, doc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/auth-context";
import MainLayout from "@/components/layout/MainLayout";
import { motion } from "framer-motion";
import { Bell, CheckCheck, BookOpen, MessageCircle, Trophy } from "lucide-react";

const icons: Record<string,any> = { homework:BookOpen, message:MessageCircle, achievement:Trophy };
const colors: Record<string,string> = { homework:"#f0b429", message:"#6366f1", achievement:"#10b981" };

export default function NotificationsPage() {
  const { user } = useAuth();
  const [notifs, setNotifs] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db,"notifications"),where("userId","==",user.uid),orderBy("createdAt","desc"));
    return onSnapshot(q, s=>setNotifs(s.docs.map(d=>({id:d.id,...d.data()}))), ()=>{});
  }, [user]);

  const markRead = async (id: string) => { await updateDoc(doc(db,"notifications",id),{read:true}); };
  const markAll = async () => { for(const n of notifs.filter(n=>!n.read)) await updateDoc(doc(db,"notifications",n.id),{read:true}); };
  const unread = notifs.filter(n=>!n.read).length;

  if (!user) return <MainLayout><div className="min-h-screen flex items-center justify-center pt-16"><p style={{ color:"var(--text-muted)" }}>Войдите</p></div></MainLayout>;

  return (
    <MainLayout>
      <div className="pt-20 min-h-screen" style={{ background:"var(--bg-primary)" }}>
        <div className="max-w-3xl mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold flex items-center gap-3" style={{ fontFamily:"'Playfair Display',serif", color:"var(--text-primary)" }}>
              <Bell style={{ color:"var(--gold)" }} size={26}/>
              Уведомления
              {unread>0 && <span className="text-sm px-2.5 py-1 rounded-full font-bold" style={{ background:"#ef4444", color:"white" }}>{unread}</span>}
            </h1>
            {unread>0 && (
              <button onClick={markAll} className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm"
                style={{ background:"var(--bg-card)", border:"1px solid var(--border)", color:"var(--text-secondary)", cursor:"pointer" }}>
                <CheckCheck size={14}/> Все прочитаны
              </button>
            )}
          </div>
          {notifs.length===0 ? (
            <div className="text-center py-16"><Bell size={44} style={{ color:"var(--text-muted)", margin:"0 auto 1rem", opacity:0.3 }}/><p style={{ color:"var(--text-muted)" }}>Уведомлений пока нет</p></div>
          ) : (
            <div className="flex flex-col gap-3">
              {notifs.map((n,i) => {
                const Icon = icons[n.type]||Bell;
                const color = colors[n.type]||"#6b7280";
                return (
                  <motion.div key={n.id} initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }} transition={{ delay:i*0.05 }}
                    onClick={()=>!n.read&&markRead(n.id)} className="flex items-start gap-4 p-4 rounded-2xl cursor-pointer"
                    style={{ background:"var(--bg-card)", border:`1px solid ${n.read?"var(--border)":color+"40"}` }}>
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background:color+"18" }}>
                      <Icon size={18} style={{ color }}/>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold text-sm" style={{ color:"var(--text-primary)" }}>{n.title}</p>
                        {!n.read && <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background:color }}/>}
                      </div>
                      <p className="text-sm mt-0.5" style={{ color:"var(--text-secondary)" }}>{n.message}</p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}
