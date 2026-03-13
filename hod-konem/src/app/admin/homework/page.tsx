"use client";

import { useState, useEffect } from "react";
import { collection, onSnapshot, doc, updateDoc, serverTimestamp, query, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Homework } from "@/types";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, Clock, Eye, X, Save, MessageSquare } from "lucide-react";
import toast from "react-hot-toast";
import { format } from "date-fns";
import { ru } from "date-fns/locale";

const STATUS_CONFIG = {
  pending:  { label: "Ожидает проверки", color: "#f59e0b", bg: "rgba(245,158,11,0.1)", icon: Clock },
  reviewed: { label: "Проверяется",      color: "#3b82f6", bg: "rgba(59,130,246,0.1)", icon: Eye },
  approved: { label: "Принято",          color: "#22c55e", bg: "rgba(34,197,94,0.1)",  icon: CheckCircle },
};

export default function AdminHomeworkPage() {
  const [homeworks, setHomeworks] = useState<Homework[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Homework | null>(null);
  const [comment, setComment] = useState("");
  const [filter, setFilter] = useState<"all" | "pending" | "reviewed" | "approved">("pending");

  useEffect(() => {
    const q = query(collection(db, "homework"), orderBy("submittedAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      setHomeworks(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Homework)));
      setLoading(false);
    });
    return unsub;
  }, []);

  const updateStatus = async (hw: Homework, status: Homework["status"]) => {
    try {
      await updateDoc(doc(db, "homework", hw.id), {
        status,
        curatorComment: comment || hw.curatorComment || "",
        reviewedAt: serverTimestamp(),
      });
      toast.success(status === "approved" ? "✅ Принято!" : "📝 Статус обновлён");
      setSelected(null);
      setComment("");
    } catch { toast.error("Ошибка"); }
  };

  const filtered = filter === "all" ? homeworks : homeworks.filter((h) => h.status === filter);

  const counts = {
    all: homeworks.length,
    pending: homeworks.filter((h) => h.status === "pending").length,
    reviewed: homeworks.filter((h) => h.status === "reviewed").length,
    approved: homeworks.filter((h) => h.status === "approved").length,
  };

  const formatDate = (ts: unknown) => {
    if (!ts) return "";
    const date = new Date((ts as { seconds: number }).seconds * 1000);
    return format(date, "d MMM, HH:mm", { locale: ru });
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display font-bold text-3xl mb-1" style={{ color: "var(--text-primary)" }}>Домашние задания</h1>
        <p style={{ color: "var(--text-muted)" }}>Проверяйте работы учеников и оставляйте комментарии</p>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {(["all", "pending", "reviewed", "approved"] as const).map((f) => {
          const cfg = f === "all" ? { label: "Все", color: "var(--text-secondary)", bg: "var(--bg-secondary)" } : STATUS_CONFIG[f];
          return (
            <button key={f} onClick={() => setFilter(f)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all"
              style={{
                background: filter === f ? cfg.bg : "var(--bg-card)",
                color: filter === f ? cfg.color : "var(--text-muted)",
                border: `1px solid ${filter === f ? cfg.color + "40" : "var(--border)"}`,
              }}>
              {f !== "all" && <STATUS_CONFIG[f].icon size={13} />}
              {f === "all" ? "Все" : STATUS_CONFIG[f].label}
              <span className="px-1.5 py-0.5 rounded-md text-xs font-bold" style={{ background: "rgba(0,0,0,0.08)" }}>
                {counts[f]}
              </span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><div className="text-4xl animate-float">♟</div></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">📭</div>
          <p className="text-lg font-display" style={{ color: "var(--text-secondary)" }}>
            {filter === "pending" ? "Нет непроверенных заданий!" : "Нет заданий в этой категории"}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((hw) => {
            const cfg = STATUS_CONFIG[hw.status] || STATUS_CONFIG.pending;
            return (
              <motion.div key={hw.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-4 p-5 rounded-2xl cursor-pointer transition-all hover:shadow-md"
                style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}
                onClick={() => { setSelected(hw); setComment(hw.curatorComment || ""); }}>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white shrink-0"
                  style={{ background: "linear-gradient(135deg,#f59e0b,#d97706)" }}>
                  {hw.studentName?.charAt(0) || "?"}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-semibold text-sm" style={{ color: "var(--text-primary)" }}>{hw.studentName}</span>
                    <span className="text-xs" style={{ color: "var(--text-muted)" }}>· {formatDate(hw.submittedAt)}</span>
                  </div>
                  <p className="text-sm line-clamp-1" style={{ color: "var(--text-secondary)" }}>{hw.content}</p>
                </div>
                <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0"
                  style={{ background: cfg.bg, color: cfg.color }}>
                  <cfg.icon size={12} /> {cfg.label}
                </span>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Review modal */}
      <AnimatePresence>
        {selected && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: "rgba(0,0,0,0.5)" }}
            onClick={(e) => e.target === e.currentTarget && setSelected(null)}>
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }}
              className="w-full max-w-lg rounded-3xl overflow-hidden"
              style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
              <div className="flex items-center justify-between p-6 border-b" style={{ borderColor: "var(--border)" }}>
                <div>
                  <div className="font-bold text-base" style={{ color: "var(--text-primary)" }}>{selected.studentName}</div>
                  <div className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                    Отправлено: {formatDate(selected.submittedAt)}
                  </div>
                </div>
                <button onClick={() => setSelected(null)}><X size={20} style={{ color: "var(--text-muted)" }} /></button>
              </div>

              <div className="p-6 space-y-5">
                {/* Student answer */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>
                    Ответ ученика
                  </label>
                  <div className="p-4 rounded-xl text-sm leading-relaxed whitespace-pre-wrap"
                    style={{ background: "var(--bg-secondary)", color: "var(--text-primary)" }}>
                    {selected.content}
                  </div>
                </div>

                {/* Curator comment */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>
                    <MessageSquare size={12} className="inline mr-1" /> Комментарий куратора
                  </label>
                  <textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={4}
                    placeholder="Напишите обратную связь ученику: что сделано хорошо, что улучшить..."
                    className="w-full px-4 py-3 rounded-xl outline-none text-sm resize-none"
                    style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
                </div>

                {/* Status buttons */}
                <div className="flex gap-2">
                  <button onClick={() => updateStatus(selected, "reviewed")}
                    className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold"
                    style={{ background: "rgba(59,130,246,0.1)", color: "#3b82f6", border: "1px solid rgba(59,130,246,0.3)" }}>
                    <Eye size={15} /> Отправить отзыв
                  </button>
                  <button onClick={() => updateStatus(selected, "approved")}
                    className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold text-white"
                    style={{ background: "linear-gradient(135deg,#22c55e,#16a34a)" }}>
                    <CheckCircle size={15} /> Принять работу ✅
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
