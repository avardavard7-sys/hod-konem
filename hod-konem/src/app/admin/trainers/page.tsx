"use client";

import { useState, useEffect } from "react";
import { collection, doc, addDoc, updateDoc, deleteDoc, onSnapshot, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Trainer } from "@/types";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, X, Save } from "lucide-react";
import toast from "react-hot-toast";
import ImageUpload from "@/components/admin/ImageUpload";

const empty: Partial<Trainer> = { name: "", title: "Тренер по шахматам", achievements: [], description: "", photoUrl: "", order: 0 };

export default function AdminTrainersPage() {
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [editing, setEditing] = useState<Partial<Trainer> | null>(null);
  const [saving, setSaving] = useState(false);
  const [achievementsInput, setAchievementsInput] = useState("");

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "trainers"), (snap) => {
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Trainer));
      setTrainers(data.sort((a, b) => (a.order || 0) - (b.order || 0)));
    });
    return unsub;
  }, []);

  const openEdit = (trainer?: Trainer) => {
    const t = trainer ? { ...trainer } : { ...empty, order: trainers.length };
    setEditing(t);
    setAchievementsInput(t.achievements?.join("\n") || "");
  };

  const save = async () => {
    if (!editing?.name?.trim()) { toast.error("Укажите имя"); return; }
    setSaving(true);
    const achievements = achievementsInput.split("\n").map((s) => s.trim()).filter(Boolean);
    try {
      const data = { ...editing, achievements };
      if (editing.id) {
        await updateDoc(doc(db, "trainers", editing.id), { ...data, updatedAt: serverTimestamp() });
      } else {
        await addDoc(collection(db, "trainers"), { ...data, createdAt: serverTimestamp() });
      }
      toast.success("Сохранено"); setEditing(null);
    } catch { toast.error("Ошибка"); }
    finally { setSaving(false); }
  };

  const remove = async (id: string) => {
    if (!confirm("Удалить тренера?")) return;
    try { await deleteDoc(doc(db, "trainers", id)); toast.success("Удалён"); }
    catch { toast.error("Ошибка"); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display font-bold text-3xl mb-1" style={{ color: "var(--text-primary)" }}>Тренеры</h1>
          <p style={{ color: "var(--text-muted)" }}>Команда школы: {trainers.length} тренеров</p>
        </div>
        <motion.button onClick={() => openEdit()}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white"
          style={{ background: "linear-gradient(135deg,#f59e0b,#d97706)" }}
          whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
          <Plus size={16} /> Добавить тренера
        </motion.button>
      </div>

      {trainers.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">👨‍🏫</div>
          <p className="text-lg font-display mb-2" style={{ color: "var(--text-secondary)" }}>Тренеры ещё не добавлены</p>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>Добавьте информацию о тренерах школы</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {trainers.map((trainer) => (
            <motion.div key={trainer.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              className="p-6 rounded-2xl" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
              <div className="flex items-start gap-4 mb-4">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl font-bold text-white shrink-0"
                  style={{ background: "linear-gradient(135deg,#f59e0b,#d97706)" }}>
                  {trainer.photoUrl ? (
                    <img src={trainer.photoUrl} alt={trainer.name} className="w-full h-full rounded-2xl object-cover" />
                  ) : trainer.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-base truncate" style={{ color: "var(--text-primary)" }}>{trainer.name}</h3>
                  <p className="text-sm" style={{ color: "var(--text-muted)" }}>{trainer.title}</p>
                </div>
              </div>
              {trainer.description && (
                <p className="text-sm line-clamp-2 mb-4" style={{ color: "var(--text-secondary)" }}>{trainer.description}</p>
              )}
              {trainer.achievements?.length > 0 && (
                <div className="space-y-1 mb-4">
                  {trainer.achievements.slice(0, 3).map((a, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs" style={{ color: "var(--text-secondary)" }}>
                      <span className="text-gold-500">🏆</span> {a}
                    </div>
                  ))}
                </div>
              )}
              <div className="flex gap-2">
                <button onClick={() => openEdit(trainer)}
                  className="flex-1 py-2 rounded-xl text-sm font-medium transition-all"
                  style={{ background: "var(--bg-secondary)", color: "var(--text-secondary)" }}>
                  Редактировать
                </button>
                <button onClick={() => remove(trainer.id)}
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all">
                  <Trash2 size={15} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {editing && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: "rgba(0,0,0,0.5)" }}
            onClick={(e) => e.target === e.currentTarget && setEditing(null)}>
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }}
              className="w-full max-w-lg rounded-3xl"
              style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
              <div className="flex items-center justify-between p-6 border-b" style={{ borderColor: "var(--border)" }}>
                <h2 className="font-display font-bold text-xl" style={{ color: "var(--text-primary)" }}>
                  {editing.id ? "Редактировать тренера" : "Новый тренер"}
                </h2>
                <button onClick={() => setEditing(null)}><X size={20} style={{ color: "var(--text-muted)" }} /></button>
              </div>
              <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
                {[
                  { key: "name", label: "Имя и фамилия" },
                  { key: "title", label: "Должность / звание" },
                ].map((f) => (
                  <div key={f.key}>
                    <label className="block text-sm font-medium mb-2" style={{ color: "var(--text-secondary)" }}>{f.label}</label>
                    <input value={(editing as Record<string,unknown>)[f.key] as string || ""}
                      onChange={(e) => setEditing({ ...editing, [f.key]: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl outline-none text-sm"
                      style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
                  </div>
                ))}
                <ImageUpload
                  label="Фото тренера"
                  value={editing.photoUrl || ""}
                  onChange={(url) => setEditing({ ...editing, photoUrl: url })}
                  folder="trainers"
                />
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: "var(--text-secondary)" }}>Описание</label>
                  <textarea value={editing.description || ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} rows={3}
                    className="w-full px-4 py-3 rounded-xl outline-none text-sm resize-none"
                    style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: "var(--text-secondary)" }}>Достижения (по одному на строку)</label>
                  <textarea value={achievementsInput} onChange={(e) => setAchievementsInput(e.target.value)} rows={4}
                    placeholder={"Чемпион РК 2022\nМастер ФИДЕ\n3-е место на турнире Азии"}
                    className="w-full px-4 py-3 rounded-xl outline-none text-sm resize-none"
                    style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: "var(--text-secondary)" }}>Порядок отображения</label>
                  <input type="number" value={editing.order || 0} onChange={(e) => setEditing({ ...editing, order: parseInt(e.target.value) })}
                    className="w-full px-4 py-3 rounded-xl outline-none text-sm"
                    style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
                </div>
              </div>
              <div className="flex justify-end gap-3 p-6 border-t" style={{ borderColor: "var(--border)" }}>
                <button onClick={() => setEditing(null)} className="px-5 py-2.5 rounded-xl text-sm" style={{ background: "var(--bg-secondary)", color: "var(--text-secondary)" }}>Отмена</button>
                <motion.button onClick={save} disabled={saving}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-60"
                  style={{ background: "linear-gradient(135deg,#f59e0b,#d97706)" }}
                  whileHover={!saving ? { scale: 1.02 } : {}} whileTap={!saving ? { scale: 0.98 } : {}}>
                  <Save size={15} /> {saving ? "Сохранение..." : "Сохранить"}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
