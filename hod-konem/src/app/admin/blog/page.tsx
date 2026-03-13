"use client";

import { useState, useEffect } from "react";
import { collection, doc, addDoc, updateDoc, deleteDoc, onSnapshot, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { BlogPost } from "@/types";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Eye, EyeOff, X, Save } from "lucide-react";
import toast from "react-hot-toast";
import ImageUpload from "@/components/admin/ImageUpload";

const empty: Partial<BlogPost> = { title: "", slug: "", excerpt: "", content: "", tags: [], published: false, authorName: "Школа Ход Конём" };

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [editing, setEditing] = useState<Partial<BlogPost> | null>(null);
  const [saving, setSaving] = useState(false);
  const [tagsInput, setTagsInput] = useState("");

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "blog"), (snap) => {
      setPosts(snap.docs.map((d) => ({ id: d.id, ...d.data() } as BlogPost)));
    });
    return unsub;
  }, []);

  const openEdit = (post?: BlogPost) => {
    const p = post ? { ...post } : { ...empty };
    setEditing(p);
    setTagsInput(p.tags?.join(", ") || "");
  };

  const save = async () => {
    if (!editing?.title?.trim()) { toast.error("Укажите заголовок"); return; }
    setSaving(true);
    const tags = tagsInput.split(",").map((t) => t.trim()).filter(Boolean);
    const slug = editing.slug || editing.title!.toLowerCase().replace(/[^a-zA-Zа-яА-Я0-9]/g, "-");
    try {
      const data = { ...editing, tags, slug };
      if (editing.id) {
        await updateDoc(doc(db, "blog", editing.id), { ...data, updatedAt: serverTimestamp() });
      } else {
        await addDoc(collection(db, "blog"), { ...data, createdAt: serverTimestamp() });
      }
      toast.success("Сохранено"); setEditing(null);
    } catch { toast.error("Ошибка"); }
    finally { setSaving(false); }
  };

  const remove = async (id: string) => {
    if (!confirm("Удалить статью?")) return;
    try { await deleteDoc(doc(db, "blog", id)); toast.success("Удалена"); }
    catch { toast.error("Ошибка"); }
  };

  const togglePublish = async (p: BlogPost) => {
    try { await updateDoc(doc(db, "blog", p.id), { published: !p.published }); }
    catch { toast.error("Ошибка"); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display font-bold text-3xl mb-1" style={{ color: "var(--text-primary)" }}>Блог</h1>
          <p style={{ color: "var(--text-muted)" }}>Всего: {posts.length}</p>
        </div>
        <motion.button onClick={() => openEdit()}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white"
          style={{ background: "linear-gradient(135deg,#f59e0b,#d97706)" }}
          whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
          <Plus size={16} /> Написать статью
        </motion.button>
      </div>

      <div className="space-y-4">
        {posts.map((post) => (
          <div key={post.id} className="flex items-center gap-4 p-5 rounded-2xl" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
            {(post as Record<string,unknown>).coverImage && (
              <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0">
                <img src={(post as Record<string,unknown>).coverImage as string} alt={post.title} className="w-full h-full object-cover" />
              </div>
            )}
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-semibold" style={{ color: "var(--text-primary)" }}>{post.title}</h3>
                {!post.published && <span className="text-xs px-2 py-0.5 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-500">Скрыт</span>}
              </div>
              <p className="text-sm line-clamp-1" style={{ color: "var(--text-secondary)" }}>{post.excerpt}</p>
              {post.tags?.length > 0 && (
                <div className="flex gap-1 mt-2">
                  {post.tags.slice(0,3).map((t) => <span key={t} className="text-xs px-2 py-0.5 rounded-lg" style={{ background: "rgba(245,158,11,0.1)", color: "#b45309" }}>{t}</span>)}
                </div>
              )}
            </div>
            <div className="flex gap-2 shrink-0">
              <button onClick={() => togglePublish(post)} className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ color: "var(--text-muted)" }}>
                {post.published ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
              <button onClick={() => openEdit(post)} className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ color: "var(--text-muted)" }}>✏️</button>
              <button onClick={() => remove(post.id)} className="w-8 h-8 rounded-lg flex items-center justify-center text-red-400"><Trash2 size={14} /></button>
            </div>
          </div>
        ))}
        {posts.length === 0 && (
          <div className="text-center py-16">
            <div className="text-5xl mb-4">📝</div>
            <p style={{ color: "var(--text-secondary)" }}>Статей пока нет. Напишите первую!</p>
          </div>
        )}
      </div>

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
                <h2 className="font-display font-bold text-xl" style={{ color: "var(--text-primary)" }}>{editing.id ? "Редактировать" : "Новая статья"}</h2>
                <button onClick={() => setEditing(null)}><X size={20} style={{ color: "var(--text-muted)" }} /></button>
              </div>
              <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
                {[
                  { key: "title", label: "Заголовок" },
                  { key: "authorName", label: "Автор" },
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
                  label="Обложка статьи (необязательно)"
                  value={(editing as Record<string,unknown>).coverImage as string || ""}
                  onChange={(url) => setEditing({ ...editing, coverImage: url })}
                  folder="blog"
                />
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: "var(--text-secondary)" }}>Краткое описание (для превью)</label>
                  <textarea value={editing.excerpt || ""} onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })} rows={2}
                    className="w-full px-4 py-3 rounded-xl outline-none text-sm resize-none"
                    style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: "var(--text-secondary)" }}>Содержание статьи</label>
                  <textarea value={editing.content || ""} onChange={(e) => setEditing({ ...editing, content: e.target.value })} rows={8}
                    className="w-full px-4 py-3 rounded-xl outline-none text-sm resize-none"
                    style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: "var(--text-secondary)" }}>Теги (через запятую)</label>
                  <input value={tagsInput} onChange={(e) => setTagsInput(e.target.value)} placeholder="шахматы, дети, мышление"
                    className="w-full px-4 py-3 rounded-xl outline-none text-sm"
                    style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
                </div>
                <div className="flex items-center gap-3">
                  <button onClick={() => setEditing({ ...editing, published: !editing.published })}
                    className={`w-12 h-6 rounded-full transition-all relative ${editing.published ? "bg-gold-500" : "bg-gray-300 dark:bg-gray-600"}`}>
                    <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${editing.published ? "left-7" : "left-1"}`} />
                  </button>
                  <span className="text-sm" style={{ color: "var(--text-secondary)" }}>{editing.published ? "Опубликована" : "Скрыта"}</span>
                </div>
              </div>
              <div className="flex justify-end gap-3 p-6 border-t" style={{ borderColor: "var(--border)" }}>
                <button onClick={() => setEditing(null)} className="px-5 py-2.5 rounded-xl text-sm" style={{ background: "var(--bg-secondary)", color: "var(--text-secondary)" }}>Отмена</button>
                <motion.button onClick={save} disabled={saving}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-60"
                  style={{ background: "linear-gradient(135deg,#f59e0b,#d97706)" }}
                  whileHover={!saving ? { scale: 1.02 } : {}} whileTap={!saving ? { scale: 0.98 } : {}}>
                  <Save size={15} /> {saving ? "Сохранение..." : "Опубликовать"}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
