"use client";

import { useState, useEffect } from "react";
import { collection, doc, addDoc, updateDoc, deleteDoc, onSnapshot, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Branch } from "@/types";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, X, Save, MapPin } from "lucide-react";
import toast from "react-hot-toast";

const CITIES = ["Астана", "Костанай", "Тобыл", "Кокшетау", "Рудный"];

const empty: Partial<Branch> = { city: "Астана", address: "", phone: "", schedule: "" };

export default function AdminBranchesPage() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [editing, setEditing] = useState<Partial<Branch> | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "branches"), (snap) => {
      setBranches(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Branch)));
    });
    return unsub;
  }, []);

  const save = async () => {
    if (!editing?.address?.trim()) { toast.error("Укажите адрес"); return; }
    setSaving(true);
    try {
      if (editing.id) {
        await updateDoc(doc(db, "branches", editing.id), { ...editing, updatedAt: serverTimestamp() });
      } else {
        await addDoc(collection(db, "branches"), { ...editing, createdAt: serverTimestamp() });
      }
      toast.success("Сохранено"); setEditing(null);
    } catch { toast.error("Ошибка"); }
    finally { setSaving(false); }
  };

  const remove = async (id: string) => {
    if (!confirm("Удалить филиал?")) return;
    try { await deleteDoc(doc(db, "branches", id)); toast.success("Удалён"); }
    catch { toast.error("Ошибка"); }
  };

  // Group by city
  const grouped = branches.reduce<Record<string, Branch[]>>((acc, b) => {
    if (!acc[b.city]) acc[b.city] = [];
    acc[b.city].push(b);
    return acc;
  }, {});

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display font-bold text-3xl mb-1" style={{ color: "var(--text-primary)" }}>Филиалы</h1>
          <p style={{ color: "var(--text-muted)" }}>Всего: {branches.length} · В 5 городах</p>
        </div>
        <motion.button onClick={() => setEditing({ ...empty })}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white"
          style={{ background: "linear-gradient(135deg,#f59e0b,#d97706)" }}
          whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
          <Plus size={16} /> Добавить филиал
        </motion.button>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-8">
        {CITIES.map((city) => (
          <div key={city} className="p-4 rounded-2xl text-center" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
            <div className="font-display font-bold text-2xl text-gold-500">{grouped[city]?.length || 0}</div>
            <div className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>{city}</div>
          </div>
        ))}
      </div>

      {/* Grouped list */}
      {Object.entries(grouped).map(([city, cityBranches]) => (
        <div key={city} className="mb-8">
          <h2 className="font-display font-bold text-xl mb-4 flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
            <MapPin size={18} className="text-gold-500" /> {city}
            <span className="text-sm font-normal px-2 py-0.5 rounded-lg" style={{ background: "rgba(245,158,11,0.1)", color: "#b45309" }}>
              {cityBranches.length} фил.
            </span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {cityBranches.map((branch) => (
              <motion.div key={branch.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                className="p-5 rounded-2xl" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <p className="font-semibold text-sm" style={{ color: "var(--text-primary)" }}>{branch.address}</p>
                    {branch.phone && <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>📞 {branch.phone}</p>}
                    {branch.schedule && <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>🕐 {branch.schedule}</p>}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setEditing({ ...branch })}
                    className="flex-1 py-2 rounded-xl text-xs font-medium transition-all"
                    style={{ background: "var(--bg-secondary)", color: "var(--text-secondary)" }}>
                    Редактировать
                  </button>
                  <button onClick={() => remove(branch.id)}
                    className="w-8 h-8 rounded-xl flex items-center justify-center text-red-400">
                    <Trash2 size={13} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      ))}

      {branches.length === 0 && (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">📍</div>
          <p className="text-lg font-display" style={{ color: "var(--text-secondary)" }}>Филиалы ещё не добавлены</p>
        </div>
      )}

      <AnimatePresence>
        {editing && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: "rgba(0,0,0,0.5)" }}
            onClick={(e) => e.target === e.currentTarget && setEditing(null)}>
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }}
              className="w-full max-w-md rounded-3xl"
              style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
              <div className="flex items-center justify-between p-6 border-b" style={{ borderColor: "var(--border)" }}>
                <h2 className="font-display font-bold text-xl" style={{ color: "var(--text-primary)" }}>
                  {editing.id ? "Редактировать филиал" : "Новый филиал"}
                </h2>
                <button onClick={() => setEditing(null)}><X size={20} style={{ color: "var(--text-muted)" }} /></button>
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: "var(--text-secondary)" }}>Город</label>
                  <select value={editing.city || "Астана"} onChange={(e) => setEditing({ ...editing, city: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl outline-none text-sm"
                    style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--text-primary)" }}>
                    {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                {[
                  { key: "address", label: "Адрес" },
                  { key: "phone", label: "Телефон (необязательно)" },
                  { key: "schedule", label: "Расписание (необязательно)" },
                ].map((f) => (
                  <div key={f.key}>
                    <label className="block text-sm font-medium mb-2" style={{ color: "var(--text-secondary)" }}>{f.label}</label>
                    <input value={(editing as Record<string,unknown>)[f.key] as string || ""}
                      onChange={(e) => setEditing({ ...editing, [f.key]: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl outline-none text-sm"
                      style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
                  </div>
                ))}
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
