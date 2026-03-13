"use client";

import { useState, useEffect } from "react";
import { collection, doc, addDoc, updateDoc, deleteDoc, onSnapshot, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Course } from "@/types";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Pencil, Trash2, Eye, EyeOff, X, Save } from "lucide-react";
import toast from "react-hot-toast";
import ImageUpload from "@/components/admin/ImageUpload";

const empty: Partial<Course> = {
  title: "", description: "", ageGroup: "7-10", level: "beginner",
  topic: "Основы", price: 15000, lessonsCount: 0, published: false, modules: [],
};

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [editing, setEditing] = useState<Partial<Course> | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "courses"), (snap) => {
      setCourses(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Course)));
      setLoading(false);
    });
    return unsub;
  }, []);

  const save = async () => {
    if (!editing) return;
    if (!editing.title?.trim()) { toast.error("Укажите название"); return; }
    setSaving(true);
    try {
      if (editing.id) {
        await updateDoc(doc(db, "courses", editing.id), { ...editing, updatedAt: serverTimestamp() });
        toast.success("Курс обновлён");
      } else {
        await addDoc(collection(db, "courses"), { ...editing, createdAt: serverTimestamp() });
        toast.success("Курс создан");
      }
      setEditing(null);
    } catch { toast.error("Ошибка сохранения"); }
    finally { setSaving(false); }
  };

  const remove = async (id: string) => {
    if (!confirm("Удалить курс?")) return;
    try { await deleteDoc(doc(db, "courses", id)); toast.success("Удалён"); }
    catch { toast.error("Ошибка"); }
  };

  const togglePublish = async (course: Course) => {
    try {
      await updateDoc(doc(db, "courses", course.id), { published: !course.published });
      toast.success(course.published ? "Скрыт" : "Опубликован");
    } catch { toast.error("Ошибка"); }
  };

  const levelColors: Record<string, string> = { beginner: "#22c55e", intermediate: "#f59e0b", advanced: "#ef4444" };
  const levelLabels: Record<string, string> = { beginner: "Начинающий", intermediate: "Средний", advanced: "Продвинутый" };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display font-bold text-3xl mb-1" style={{ color: "var(--text-primary)" }}>Курсы</h1>
          <p style={{ color: "var(--text-muted)" }}>Всего: {courses.length}</p>
        </div>
        <motion.button onClick={() => setEditing({ ...empty })}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white"
          style={{ background: "linear-gradient(135deg,#f59e0b,#d97706)" }}
          whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
          <Plus size={16} /> Новый курс
        </motion.button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><div className="animate-spin text-3xl">♟</div></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {courses.map((course) => (
            <div key={course.id} className="rounded-2xl overflow-hidden" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
              <div className="h-32 flex items-center justify-center text-4xl overflow-hidden" style={{ background: `${levelColors[course.level]}10` }}>
                  {course.coverImage
                    ? <img src={course.coverImage} alt={course.title} className="w-full h-full object-cover" />
                    : course.ageGroup === "4-6" ? "🌱" : course.ageGroup === "7-10" ? "⭐" : course.ageGroup === "10-13" ? "🎯" : "🏆"
                  }
              </div>
              <div className="p-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-lg" style={{ background: `${levelColors[course.level]}15`, color: levelColors[course.level] }}>
                    {levelLabels[course.level]}
                  </span>
                  <span className="text-xs" style={{ color: "var(--text-muted)" }}>{course.ageGroup} лет</span>
                  {!course.published && <span className="text-xs px-2 py-0.5 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-500">Скрыт</span>}
                </div>
                <h3 className="font-bold text-base mb-1" style={{ color: "var(--text-primary)" }}>{course.title}</h3>
                <p className="text-sm line-clamp-2 mb-4" style={{ color: "var(--text-secondary)" }}>{course.description}</p>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-lg" style={{ color: "var(--text-primary)" }}>{course.price?.toLocaleString("ru-KZ")} ₸</span>
                  <div className="flex gap-2">
                    <button onClick={() => togglePublish(course)} className="w-8 h-8 rounded-lg flex items-center justify-center transition-all hover:bg-[var(--bg-secondary)]" style={{ color: "var(--text-muted)" }}>
                      {course.published ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                    <button onClick={() => setEditing({ ...course })} className="w-8 h-8 rounded-lg flex items-center justify-center transition-all hover:bg-[var(--bg-secondary)]" style={{ color: "var(--text-muted)" }}>
                      <Pencil size={15} />
                    </button>
                    <button onClick={() => remove(course.id)} className="w-8 h-8 rounded-lg flex items-center justify-center transition-all hover:bg-red-50 dark:hover:bg-red-900/20 text-red-400">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      <AnimatePresence>
        {editing && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: "rgba(0,0,0,0.5)" }}
            onClick={(e) => e.target === e.currentTarget && setEditing(null)}>
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }}
              className="w-full max-w-2xl rounded-3xl"
              style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
              <div className="flex items-center justify-between p-6 border-b" style={{ borderColor: "var(--border)" }}>
                <h2 className="font-display font-bold text-xl" style={{ color: "var(--text-primary)" }}>
                  {editing.id ? "Редактировать курс" : "Новый курс"}
                </h2>
                <button onClick={() => setEditing(null)}><X size={20} style={{ color: "var(--text-muted)" }} /></button>
              </div>
              <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
                {[
                  { key: "title", label: "Название курса", type: "text" },
                  { key: "topic", label: "Тема (Дебют, Тактика, Эндшпиль...)", type: "text" },
                ].map((f) => (
                  <div key={f.key}>
                    <label className="block text-sm font-medium mb-2" style={{ color: "var(--text-secondary)" }}>{f.label}</label>
                    <input type={f.type} value={(editing as Record<string,unknown>)[f.key] as string || ""}
                      onChange={(e) => setEditing({ ...editing, [f.key]: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl outline-none text-sm"
                      style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
                  </div>
                ))}
                <ImageUpload
                  label="Обложка курса"
                  value={(editing as Record<string,unknown>).coverImage as string || ""}
                  onChange={(url) => setEditing({ ...editing, coverImage: url })}
                  folder="courses"
                />
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: "var(--text-secondary)" }}>Описание</label>
                  <textarea value={editing.description || ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} rows={3}
                    className="w-full px-4 py-3 rounded-xl outline-none text-sm resize-none"
                    style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: "var(--text-secondary)" }}>Возрастная группа</label>
                    <select value={editing.ageGroup || "7-10"} onChange={(e) => setEditing({ ...editing, ageGroup: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl outline-none text-sm"
                      style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--text-primary)" }}>
                      {["4-6","7-10","10-13","13-16","18+"].map((a) => <option key={a} value={a}>{a} лет</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: "var(--text-secondary)" }}>Уровень</label>
                    <select value={editing.level || "beginner"} onChange={(e) => setEditing({ ...editing, level: e.target.value as Course["level"] })}
                      className="w-full px-4 py-3 rounded-xl outline-none text-sm"
                      style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--text-primary)" }}>
                      <option value="beginner">Начинающий</option>
                      <option value="intermediate">Средний</option>
                      <option value="advanced">Продвинутый</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: "var(--text-secondary)" }}>Цена (₸)</label>
                    <input type="number" value={editing.price || 0} onChange={(e) => setEditing({ ...editing, price: parseInt(e.target.value) })}
                      className="w-full px-4 py-3 rounded-xl outline-none text-sm"
                      style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: "var(--text-secondary)" }}>Кол-во уроков</label>
                    <input type="number" value={editing.lessonsCount || 0} onChange={(e) => setEditing({ ...editing, lessonsCount: parseInt(e.target.value) })}
                      className="w-full px-4 py-3 rounded-xl outline-none text-sm"
                      style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
                  </div>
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
                <button onClick={() => setEditing(null)} className="px-5 py-2.5 rounded-xl text-sm font-medium" style={{ background: "var(--bg-secondary)", color: "var(--text-secondary)" }}>
                  Отмена
                </button>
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
