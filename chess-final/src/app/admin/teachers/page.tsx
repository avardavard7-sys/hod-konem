"use client";
import { useState, useEffect } from "react";
import { collection, onSnapshot, deleteDoc, doc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { Plus, Trash2, Eye, EyeOff, Copy } from "lucide-react";

export default function AdminTeachersPage() {
  const [teachers, setTeachers] = useState<any[]>([]);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    return onSnapshot(collection(db, "users"), snap => {
      setTeachers(snap.docs.map(d => ({ id: d.id, ...d.data() })).filter((u: any) => u.role === "curator"));
    }, () => {});
  }, []);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/create-teacher", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success(`Преподаватель ${form.name} создан!`);
      setForm({ name: "", email: "", password: "" });
      setShowForm(false);
    } catch (err: any) {
      toast.error(err.message || "Ошибка создания");
    } finally { setLoading(false); }
  };

  const deleteTeacher = async (id: string) => {
    if (!confirm("Удалить преподавателя?")) return;
    await deleteDoc(doc(db, "users", id));
    toast.success("Удалено");
  };

  const copyPw = (pw: string) => { navigator.clipboard.writeText(pw); toast.success("Пароль скопирован"); };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold" style={{ fontFamily: "'Playfair Display',serif", color: "var(--text-primary)" }}>
          Преподаватели
        </h1>
        <motion.button onClick={() => setShowForm(!showForm)} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
          className="btn-gold px-4 py-2 text-sm flex items-center gap-2">
          <Plus size={15} /> Добавить
        </motion.button>
      </div>

      {showForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="p-6 rounded-2xl mb-6" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
          <h2 className="font-bold mb-4 text-sm" style={{ color: "var(--text-primary)" }}>Создать преподавателя</h2>
          <form onSubmit={create} className="grid sm:grid-cols-3 gap-3">
            <input placeholder="Имя и фамилия" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
            <input type="email" placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
            <div className="relative">
              <input type={showPw ? "text" : "password"} placeholder="Пароль" value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })} className="pr-10" required />
              <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2"
                style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)" }}>
                {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
            <div className="sm:col-span-3 flex justify-end gap-2">
              <button type="button" onClick={() => setShowForm(false)}
                className="px-4 py-2 rounded-xl text-sm" style={{ background: "var(--bg-secondary)", color: "var(--text-secondary)", border: "none", cursor: "pointer" }}>
                Отмена
              </button>
              <motion.button type="submit" disabled={loading} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="btn-gold px-4 py-2 text-sm">
                {loading ? "Создаём..." : "Создать аккаунт"}
              </motion.button>
            </div>
          </form>
          <p className="text-xs mt-3" style={{ color: "var(--text-muted)" }}>
            ⚠ Для создания аккаунта преподавателя нужен Firebase Admin SDK. Настройте /api/create-teacher или создайте аккаунт вручную в Firebase Console → Authentication.
          </p>
        </motion.div>
      )}

      <div className="flex flex-col gap-3">
        {teachers.length === 0 && (
          <div className="text-center py-12 rounded-2xl" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
            <p style={{ color: "var(--text-muted)" }}>Преподавателей пока нет</p>
          </div>
        )}
        {teachers.map((t, i) => (
          <motion.div key={t.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="flex items-center justify-between p-4 rounded-2xl"
            style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm"
                style={{ background: "rgba(99,102,241,0.15)", color: "#818cf8" }}>
                {(t.displayName || t.email || "T")[0].toUpperCase()}
              </div>
              <div>
                <div className="font-semibold text-sm" style={{ color: "var(--text-primary)" }}>{t.displayName || "—"}</div>
                <div className="text-xs" style={{ color: "var(--text-muted)" }}>{t.email}</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {t.savedPassword && (
                <button onClick={() => copyPw(t.savedPassword)}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs"
                  style={{ background: "var(--bg-secondary)", color: "var(--text-muted)", border: "none", cursor: "pointer" }}>
                  <Copy size={12} /> Пароль
                </button>
              )}
              <button onClick={() => deleteTeacher(t.id)}
                className="w-8 h-8 rounded-xl flex items-center justify-center hover:bg-red-500/10 transition-colors"
                style={{ background: "none", border: "none", cursor: "pointer", color: "#ef4444" }}>
                <Trash2 size={14} />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
