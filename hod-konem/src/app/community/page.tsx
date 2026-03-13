"use client";

import { useState, useEffect, useRef } from "react";
import { collection, addDoc, onSnapshot, orderBy, query, limit, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/auth-context";
import MainLayout from "@/components/layout/MainLayout";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Users, MessageCircle } from "lucide-react";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import Link from "next/link";

interface Message {
  id: string;
  userId: string;
  userName: string;
  text: string;
  createdAt: { seconds: number } | null;
  role?: string;
}

const roleColors: Record<string, string> = {
  admin: "#ef4444",
  curator: "#f59e0b",
  student: "#22c55e",
  parent: "#3b82f6",
};

const roleLabels: Record<string, string> = {
  admin: "Админ",
  curator: "Куратор",
  student: "Ученик",
  parent: "Родитель",
};

export default function CommunityPage() {
  const { user, userProfile } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [onlineCount] = useState(Math.floor(Math.random() * 20) + 5);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = query(collection(db, "chat"), orderBy("createdAt", "asc"), limit(100));
    const unsub = onSnapshot(q, (snap) => {
      setMessages(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Message)));
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    });
    return unsub;
  }, []);

  const send = async () => {
    if (!text.trim() || !user || sending) return;
    setSending(true);
    try {
      await addDoc(collection(db, "chat"), {
        userId: user.uid,
        userName: userProfile?.displayName || "Ученик",
        text: text.trim(),
        role: userProfile?.role || "student",
        createdAt: serverTimestamp(),
      });
      setText("");
    } catch (err) {
      console.error(err);
    } finally {
      setSending(false);
    }
  };

  const formatTime = (ts: { seconds: number } | null) => {
    if (!ts) return "";
    return format(new Date(ts.seconds * 1000), "HH:mm", { locale: ru });
  };

  const groupedMessages = messages.reduce<{ date: string; msgs: Message[] }[]>((acc, msg) => {
    const date = msg.createdAt ? format(new Date(msg.createdAt.seconds * 1000), "d MMMM", { locale: ru }) : "Сегодня";
    const last = acc[acc.length - 1];
    if (last?.date === date) last.msgs.push(msg);
    else acc.push({ date, msgs: [msg] });
    return acc;
  }, []);

  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider mb-3"
                style={{ background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.2)", color: "#b45309" }}>
                ♟ Сообщество
              </div>
              <h1 className="font-display font-bold text-3xl" style={{ color: "var(--text-primary)" }}>Общий чат</h1>
              <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>Общайтесь с другими учениками и тренерами</p>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm"
              style={{ background: "var(--bg-card)", border: "1px solid var(--border)", color: "var(--text-secondary)" }}>
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <Users size={14} />
              {onlineCount} онлайн
            </div>
          </div>
        </motion.div>

        {/* Chat area */}
        <div className="rounded-3xl overflow-hidden flex flex-col" style={{ background: "var(--bg-card)", border: "1px solid var(--border)", height: "65vh" }}>
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full">
                <div className="text-5xl mb-3">💬</div>
                <p className="font-display font-bold text-lg mb-1" style={{ color: "var(--text-primary)" }}>Начните общение!</p>
                <p className="text-sm text-center" style={{ color: "var(--text-muted)" }}>Будьте первым, кто напишет в чате сообщества</p>
              </div>
            )}

            {groupedMessages.map(({ date, msgs }) => (
              <div key={date}>
                <div className="flex items-center gap-3 my-4">
                  <div className="flex-1 h-px" style={{ background: "var(--border)" }} />
                  <span className="text-xs px-3 py-1 rounded-full" style={{ background: "var(--bg-secondary)", color: "var(--text-muted)" }}>{date}</span>
                  <div className="flex-1 h-px" style={{ background: "var(--border)" }} />
                </div>
                {msgs.map((msg, i) => {
                  const isMe = msg.userId === user?.uid;
                  const showAvatar = i === 0 || msgs[i - 1]?.userId !== msg.userId;
                  return (
                    <motion.div key={msg.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                      className={`flex items-end gap-2 ${isMe ? "flex-row-reverse" : "flex-row"} ${!showAvatar ? (isMe ? "pr-10" : "pl-10") : ""}`}>
                      {showAvatar && (
                        <div className="w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs text-white shrink-0"
                          style={{ background: isMe ? "linear-gradient(135deg,#f59e0b,#d97706)" : `linear-gradient(135deg,${roleColors[msg.role || "student"]}99,${roleColors[msg.role || "student"]})` }}>
                          {msg.userName?.charAt(0)}
                        </div>
                      )}
                      <div className={`max-w-[70%] ${isMe ? "items-end" : "items-start"} flex flex-col gap-1`}>
                        {showAvatar && (
                          <div className={`flex items-center gap-2 ${isMe ? "flex-row-reverse" : ""}`}>
                            <span className="text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>{msg.userName}</span>
                            {msg.role && msg.role !== "student" && (
                              <span className="text-xs px-1.5 py-0.5 rounded" style={{ background: `${roleColors[msg.role]}20`, color: roleColors[msg.role] }}>
                                {roleLabels[msg.role]}
                              </span>
                            )}
                          </div>
                        )}
                        <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${isMe ? "rounded-br-sm" : "rounded-bl-sm"}`}
                          style={{ background: isMe ? "linear-gradient(135deg,#f59e0b,#d97706)" : "var(--bg-secondary)", color: isMe ? "white" : "var(--text-primary)" }}>
                          {msg.text}
                        </div>
                        <span className="text-xs" style={{ color: "var(--text-muted)" }}>{formatTime(msg.createdAt)}</span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t" style={{ borderColor: "var(--border)" }}>
            {user ? (
              <div className="flex gap-3 items-end">
                <textarea value={text} onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
                  placeholder="Напишите сообщение... (Enter для отправки)"
                  rows={1} maxLength={500}
                  className="flex-1 px-4 py-3 rounded-xl outline-none text-sm resize-none"
                  style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--text-primary)", minHeight: "46px", maxHeight: "120px" }} />
                <motion.button onClick={send} disabled={!text.trim() || sending}
                  className="w-11 h-11 rounded-xl flex items-center justify-center text-white disabled:opacity-40 shrink-0"
                  style={{ background: "linear-gradient(135deg,#f59e0b,#d97706)" }}
                  whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Send size={16} />
                </motion.button>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-3 py-2">
                <MessageCircle size={18} style={{ color: "var(--text-muted)" }} />
                <span className="text-sm" style={{ color: "var(--text-muted)" }}>
                  <Link href="/login" className="text-gold-500 font-semibold hover:underline">Войдите</Link>, чтобы писать в чате
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Rules */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
          className="mt-4 p-4 rounded-2xl text-sm" style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)" }}>
          <span className="font-semibold" style={{ color: "var(--text-primary)" }}>Правила чата: </span>
          <span style={{ color: "var(--text-muted)" }}>Уважайте друг друга · Не спам · Только тематические обсуждения · Вопросы тренеру — в личные сообщения</span>
        </motion.div>
      </div>
    </MainLayout>
  );
}
