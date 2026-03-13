"use client";
import { useState, useEffect } from "react";
import { collection, onSnapshot, addDoc, updateDoc, deleteDoc, doc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { Plus, Pencil, Trash2, X, Eye, EyeOff } from "lucide-react";
import MediaUpload from "@/components/admin/MediaUpload";

const empty = { title:"", description:"", ageGroup:"4-6", level:"beginner", price:12000, lessonsCount:12, published:true, imageUrl:"" };

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [form, setForm] = useState<any>(empty);
  const [editId, setEditId] = useState<string|null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => { return onSnapshot(collection(db,"courses"), s => setCourses(s.docs.map(d=>({id:d.id,...d.data()}))), ()=>{}); }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    try {
      const data = { ...form, price: Number(form.price), lessonsCount: Number(form.lessonsCount) };
      if (editId) { await updateDoc(doc(db,"courses",editId), data); toast.success("Обновлено!"); }
      else { await addDoc(collection(db,"courses"), { ...data, createdAt: serverTimestamp() }); toast.success("Курс добавлен!"); }
      setForm(empty); setEditId(null); setShowForm(false);
    } catch { toast.error("Ошибка сохранения"); } finally { setLoading(false); }
  };

  const del = async (id: string) => {
    if (!confirm("Удалить курс?")) return;
    await deleteDoc(doc(db,"courses",id)); toast.success("Удалено");
  };

  const startEdit = (c: any) => { setForm(c); setEditId(c.id); setShowForm(true); };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold" style={{ fontFamily:"'Playfair Display',serif", color:"var(--text-primary)" }}>Курсы</h1>
        <motion.button onClick={()=>{setForm(empty);setEditId(null);setShowForm(!showForm);}} whileHover={{ scale:1.02 }} whileTap={{ scale:0.98 }} className="btn-gold px-4 py-2 text-sm flex items-center gap-2">
          <Plus size={15}/> Добавить
        </motion.button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity:0, height:0 }} animate={{ opacity:1, height:"auto" }} exit={{ opacity:0, height:0 }}
            className="overflow-hidden mb-6">
            <div className="p-6 rounded-2xl" style={{ background:"var(--bg-card)", border:"1px solid var(--border)" }}>
              <div className="flex justify-between mb-4">
                <h2 className="font-bold" style={{ color:"var(--text-primary)" }}>{editId?"Редактировать":"Добавить"} курс</h2>
                <button onClick={()=>setShowForm(false)} style={{ background:"none", border:"none", cursor:"pointer", color:"var(--text-muted)" }}><X size={18}/></button>
              </div>
              <form onSubmit={save} className="grid sm:grid-cols-2 gap-4">
                <input placeholder="Название курса" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} required className="sm:col-span-2"/>
                <textarea placeholder="Описание" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} rows={3} className="sm:col-span-2"/>
                <select value={form.ageGroup} onChange={e=>setForm({...form,ageGroup:e.target.value})}>
                  {["4-6","7-10","10-13","13-16","18+"].map(a=><option key={a} value={a}>{a} лет</option>)}
                </select>
                <select value={form.level} onChange={e=>setForm({...form,level:e.target.value})}>
                  <option value="beginner">Начальный</option>
                  <option value="intermediate">Средний</option>
                  <option value="advanced">Продвинутый</option>
                </select>
                <input type="number" placeholder="Цена (₸)" value={form.price} onChange={e=>setForm({...form,price:e.target.value})}/>
                <input type="number" placeholder="Кол-во уроков" value={form.lessonsCount} onChange={e=>setForm({...form,lessonsCount:e.target.value})}/>
                <div className="sm:col-span-2">
                  <MediaUpload value={form.imageUrl} onChange={url=>setForm({...form,imageUrl:url})} label="Обложка курса" accept="image" folder="courses"/>
                </div>
                <div className="sm:col-span-2 flex items-center gap-2">
                  <input type="checkbox" id="pub" checked={form.published} onChange={e=>setForm({...form,published:e.target.checked})} style={{ width:"auto" }}/>
                  <label htmlFor="pub" className="text-sm" style={{ color:"var(--text-secondary)" }}>Опубликован</label>
                </div>
                <div className="sm:col-span-2 flex justify-end gap-2">
                  <button type="button" onClick={()=>setShowForm(false)} style={{ background:"var(--bg-secondary)", border:"none", padding:"0.6rem 1.2rem", borderRadius:"0.75rem", cursor:"pointer", color:"var(--text-secondary)" }}>Отмена</button>
                  <motion.button type="submit" disabled={loading} whileHover={{ scale:1.02 }} whileTap={{ scale:0.98 }} className="btn-gold px-5 py-2.5 text-sm">{loading?"Сохранение...":"Сохранить"}</motion.button>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col gap-3">
        {courses.map((c,i) => (
          <motion.div key={c.id} initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }} transition={{ delay:i*0.04 }}
            className="flex items-center gap-4 p-4 rounded-2xl" style={{ background:"var(--bg-card)", border:"1px solid var(--border)" }}>
            {c.imageUrl && <img src={c.imageUrl} alt="" className="w-12 h-12 rounded-xl object-cover flex-shrink-0"/>}
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm truncate" style={{ color:"var(--text-primary)" }}>{c.title}</div>
              <div className="text-xs flex items-center gap-2 mt-0.5" style={{ color:"var(--text-muted)" }}>
                <span>{c.ageGroup} лет</span><span>·</span><span>{c.price?.toLocaleString()} ₸</span><span>·</span>
                <span className={`px-1.5 py-0.5 rounded-full ${c.published?"bg-green-500/15 text-green-500":"bg-gray-500/15 text-gray-400"}`}>{c.published?"Опубликован":"Скрыт"}</span>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button onClick={()=>updateDoc(doc(db,"courses",c.id),{published:!c.published})} style={{ background:"none", border:"none", cursor:"pointer", color:"var(--text-muted)" }}>
                {c.published ? <EyeOff size={15}/> : <Eye size={15}/>}
              </button>
              <button onClick={()=>startEdit(c)} style={{ background:"none", border:"none", cursor:"pointer", color:"var(--gold)" }}><Pencil size={15}/></button>
              <button onClick={()=>del(c.id)} style={{ background:"none", border:"none", cursor:"pointer", color:"#ef4444" }}><Trash2 size={15}/></button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
