"use client";

import { useState, useEffect } from "react";
import { collection, doc, addDoc, updateDoc, deleteDoc, onSnapshot, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Review } from "@/types";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Eye, EyeOff, X, Save, Star } from "lucide-react";
import toast from "react-hot-toast";
import ImageUpload from "@/components/admin/ImageUpload";

const empty: Partial<Review> = { name: "", text: "", rating: 5, published: false, videoUrl: "", ageGroup: "" };

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [editing, setEditing] = useState<Partial<Review> | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "reviews"), (snap) => {
      setReviews(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Review)));
    });
    return unsub;
  }, []);

  const save = async () => {
    if (!editing?.name?.trim() || !editing?.text?.trim()) { toast.error("Заполните имя и текст"); return; }
    setSaving(true);
    try {
      if (editing.id) {
        await updateDoc(doc(db, "reviews", editing.id), { ...editing, updatedAt: serverTimestamp() });
      } else {
        await addDoc(collection(db, "reviews"), { ...editing, createdAt: serverTimestamp() });
      }
      toast.success("Сохранено"); setEditing(null);
    } catch { toast.error("Ошибка"); }
    finally { setSaving(false); }
  };

  const remove = async (id: string) => {
    if (!confirm("Удалить?")) return;
    try { await deleteDoc(doc(db, "reviews", id)); toast.success("Удалён"); }
    catch { toast.error("Ошибка"); }
  };

  const togglePublish = async (r: Review) => {
    try { await updateDoc(doc(db, "reviews", r.id), { published: !r.published }); }
    catch { toast.error("Ошибка"); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display font-bold text-3xl mb-1" style={{ color: "var(--text-primary)" }}>Отзывы</h1>
          <p style={{ color: "var(--text-muted)" }}>Всего: {reviews.length}</p>
        </div>
        <motion.button onClick={() => setEditing({ ...empty })}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white"
          style={{ background: "linear-gradient(135deg,#f59e0b,#d97706)" }}
          whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
          <Plus size={16} /> Добавить отзыв
        </motion.button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {reviews.map((r) => (
          <div key={r.id} className="p-5 rounded-2xl" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl overflow-hidden flex items-center justify-center font-bold text-white" style={{ background: "linear-gradient(135deg,#f59e0b,#d97706)" }}>
                  {r.photoUrl
                    ? <img src={r.photoUrl} alt={r.name} className="w-full h-full object-cover" />
                    : r.name.charAt(0)
                  }
                </div>
                <div>
                  <div className="font-semibold text-sm" style={{ color: "var(--text-primary)" }}>{r.name}</div>
                  <div className="flex">{Array.from({ length: r.rating }).map((_, i) => <Star key={i} size={12} className="text-gold-500 fill-gold-500" />)}</div>
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => togglePublish(r)} className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ color: "var(--text-muted)" }}>
                  {r.published ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
                <button onClick={() => setEditing({ ...r })} className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ color: "var(--text-muted)" }}>
                  ✏️
                </button>
                <button onClick={() => remove(r.id)} className="w-8 h-8 rounded-lg flex items-center justify-center text-red-400">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
            <p className="text-sm line-clamp-3 italic" style={{ color: "var(--text-secondary)" }}>"{r.text}"</p>
            {!r.published && <span className="mt-2 inline-block text-xs px-2 py-1 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-500">Скрыт</span>}
          </div>
        ))}
      </div>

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
                <h2 className="font-display font-bold text-xl" style={{ color: "var(--text-primary)" }}>{editing.id ? "Редактировать" : "Новый отзыв"}</h2>
                <button onClick={() => setEditing(null)}><X size={20} style={{ color: "var(--text-muted)" }} /></button>
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: "var(--text-secondary)" }}>Имя</label>
                  <input value={editing.name || ""} onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl outline-none text-sm"
                    style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: "var(--text-secondary)" }}>Текст отзыва</label>
                  <textarea value={editing.text || ""} onChange={(e) => setEditing({ ...editing, text: e.target.value })} rows={4}
                    className="w-full px-4 py-3 rounded-xl outline-none text-sm resize-none"
                    style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: "var(--text-secondary)" }}>Рейтинг</label>
                  <div className="flex gap-2">
                    {[1,2,3,4,5].map((n) => (
                      <button key={n} onClick={() => setEditing({ ...editing, rating: n })}>
                        <Star size={24} className={n <= (editing.rating || 5) ? "text-gold-500 fill-gold-500" : "text-gray-300"} />
                      </button>
                    ))}
                  </div>
                </div>
                <ImageUpload
                  label="Фото автора отзыва (необязательно)"
                  value={editing.photoUrl || ""}
                  onChange={(url) => setEditing({ ...editing, photoUrl: url })}
                  folder="reviews"
                />
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: "var(--text-secondary)" }}>URL видео (YouTube/Vimeo, необязательно)</label>
                  <input value={editing.videoUrl || ""} onChange={(e) => setEditing({ ...editing, videoUrl: e.target.value })}
                    placeholder="https://youtube.com/embed/..."
                    className="w-full px-4 py-3 rounded-xl outline-none text-sm"
                    style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: "var(--text-secondary)" }}>Возрастная группа (необязательно)</label>
                  <input value={editing.ageGroup || ""} onChange={(e) => setEditing({ ...editing, ageGroup: e.target.value })}
                    placeholder="Например: 7-10"
                    className="w-full px-4 py-3 rounded-xl outline-none text-sm"
                    style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
                </div>
                <div className="flex items-center gap-3">
                  <button onClick={() => setEditing({ ...editing, published: !editing.published })}
                    className={`w-12 h-6 rounded-full transition-all relative ${editing.published ? "bg-gold-500" : "bg-gray-300 dark:bg-gray-600"}`}>
                    <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${editing.published ? "left-7" : "left-1"}`} />
                  </button>
                  <span className="text-sm" style={{ color: "var(--text-secondary)" }}>{editing.published ? "Опубликован" : "Скрыт"}</span>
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
