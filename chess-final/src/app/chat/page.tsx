"use client";
import { useState, useEffect, useRef } from "react";
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/auth-context";
import MainLayout from "@/components/layout/MainLayout";
import { motion } from "framer-motion";
import { Send, Search, MessageCircle } from "lucide-react";
import toast from "react-hot-toast";

export default function ChatPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return onSnapshot(collection(db,"users"), s=>setUsers(s.docs.map(d=>({id:d.id,...d.data()})).filter(u=>u.id!==user?.uid)), ()=>{});
  }, [user]);

  useEffect(() => {
    if (!user || !selected) return;
    const chatId = [user.uid, selected.id].sort().join("_");
    const q = query(collection(db,"chats",chatId,"messages"), orderBy("createdAt","asc"));
    const unsub = onSnapshot(q, s=>{
      setMessages(s.docs.map(d=>({id:d.id,...d.data()})));
      setTimeout(()=>endRef.current?.scrollIntoView({behavior:"smooth"}),100);
    }, ()=>{});
    return () => unsub();
  }, [user, selected]);

  const send = async () => {
    if (!text.trim()||!user||!selected) return;
    const chatId = [user.uid, selected.id].sort().join("_");
    try {
      await addDoc(collection(db,"chats",chatId,"messages"), { text:text.trim(), senderId:user.uid, senderName:user.displayName||user.email||"Пользователь", createdAt:serverTimestamp() });
      setText("");
    } catch { toast.error("Ошибка"); }
  };

  const filtered = users.filter(u=>(u.displayName||"").toLowerCase().includes(search.toLowerCase())||(u.email||"").toLowerCase().includes(search.toLowerCase()));
  const roleLabel = (r:string)=>r==="admin"?"Администратор":r==="curator"?"Преподаватель":"Ученик";

  if (!user) return <MainLayout><div className="min-h-screen flex items-center justify-center pt-16"><p style={{ color:"var(--text-muted)" }}>Войдите чтобы открыть чат</p></div></MainLayout>;

  return (
    <MainLayout>
      <div className="pt-20 min-h-screen" style={{ background:"var(--bg-primary)" }}>
        <div className="max-w-6xl mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold mb-6" style={{ fontFamily:"'Playfair Display',serif", color:"var(--text-primary)" }}>💬 Сообщения</h1>
          <div className="grid lg:grid-cols-3 gap-0 rounded-3xl overflow-hidden" style={{ border:"1px solid var(--border)", height:"68vh" }}>
            {/* Users */}
            <div className="flex flex-col" style={{ background:"var(--bg-card)", borderRight:"1px solid var(--border)" }}>
              <div className="p-3" style={{ borderBottom:"1px solid var(--border)" }}>
                <div className="relative">
                  <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color:"var(--text-muted)" }}/>
                  <input placeholder="Поиск..." value={search} onChange={e=>setSearch(e.target.value)} className="pl-8 py-2 text-sm" style={{ background:"var(--bg-secondary)" }}/>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto">
                {filtered.map(u=>(
                  <button key={u.id} onClick={()=>setSelected(u)}
                    className="w-full flex items-center gap-3 p-3.5 text-left transition-all"
                    style={{ background:selected?.id===u.id?"rgba(200,150,12,0.08)":"transparent", borderLeft:selected?.id===u.id?"3px solid var(--gold)":"3px solid transparent", border:"none", cursor:"pointer" }}>
                    <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                      style={{ background:"linear-gradient(135deg,#f0b429,#c8960c)", color:"white" }}>
                      {(u.displayName||u.email||"?")[0].toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="font-medium text-sm truncate" style={{ color:"var(--text-primary)" }}>{u.displayName||u.email}</div>
                      <div className="text-xs" style={{ color:"var(--text-muted)" }}>{roleLabel(u.role)}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
            {/* Messages */}
            <div className="lg:col-span-2 flex flex-col" style={{ background:"var(--bg-primary)" }}>
              {selected ? (
                <>
                  <div className="flex items-center gap-3 p-4" style={{ borderBottom:"1px solid var(--border)", background:"var(--bg-card)" }}>
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
                      style={{ background:"linear-gradient(135deg,#f0b429,#c8960c)", color:"white" }}>
                      {(selected.displayName||"?")[0].toUpperCase()}
                    </div>
                    <div>
                      <div className="font-semibold text-sm" style={{ color:"var(--text-primary)" }}>{selected.displayName||selected.email}</div>
                      <div className="text-xs" style={{ color:"var(--text-muted)" }}>{roleLabel(selected.role)}</div>
                    </div>
                  </div>
                  <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2.5">
                    {messages.map(msg=>{
                      const isMe = msg.senderId===user.uid;
                      return (
                        <motion.div key={msg.id} initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }}
                          className={`flex ${isMe?"justify-end":"justify-start"}`}>
                          <div className="max-w-xs lg:max-w-sm px-4 py-2.5 rounded-2xl text-sm"
                            style={{ background:isMe?"linear-gradient(135deg,#f0b429,#c8960c)":"var(--bg-card)",
                              color:isMe?"white":"var(--text-primary)", border:isMe?"none":"1px solid var(--border)",
                              borderBottomRightRadius:isMe?"4px":"1rem", borderBottomLeftRadius:isMe?"1rem":"4px" }}>
                            {msg.text}
                          </div>
                        </motion.div>
                      );
                    })}
                    <div ref={endRef}/>
                  </div>
                  <div className="p-3 flex gap-2" style={{ borderTop:"1px solid var(--border)", background:"var(--bg-card)" }}>
                    <input value={text} onChange={e=>setText(e.target.value)} onKeyDown={e=>e.key==="Enter"&&!e.shiftKey&&send()}
                      placeholder="Написать сообщение..." className="flex-1 text-sm py-2.5" style={{ background:"var(--bg-secondary)" }}/>
                    <motion.button onClick={send} disabled={!text.trim()} whileHover={{ scale:1.05 }} whileTap={{ scale:0.95 }}
                      className="w-10 h-10 rounded-xl flex items-center justify-center disabled:opacity-40"
                      style={{ background:"linear-gradient(135deg,#f0b429,#c8960c)", border:"none", cursor:"pointer", color:"white" }}>
                      <Send size={15}/>
                    </motion.button>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center gap-3" style={{ color:"var(--text-muted)" }}>
                  <MessageCircle size={44} style={{ opacity:0.25 }}/>
                  <p className="text-sm">Выберите собеседника</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
