"use client";
import { useState, useEffect } from "react";
import { collection, onSnapshot, addDoc, updateDoc, deleteDoc, doc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { Plus, Pencil, Trash2, Eye, EyeOff, X } from "lucide-react";
import MediaUpload from "@/components/admin/MediaUpload";

const empty = { title:"", slug:"", excerpt:"", content:"", tags:"", published:true, imageUrl:"", authorName:"Школа Ход Конём" };

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<any[]>([]);
  const [form, setForm] = useState<any>(empty);
  const [editId, setEditId] = useState<string|null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => { return onSnapshot(collection(db,"blog"), s => setPosts(s.docs.map(d=>({id:d.id,...d.data()}))), ()=>{}); }, []);

  const slugify = (t: string) => t.toLowerCase().replace(/[^a-zа-я0-9\s]/gi,"").replace(/\s+/g,"-").replace(/[а-я]/g, c=>({"а":"a","б":"b","в":"v","г":"g","д":"d","е":"e","ё":"yo","ж":"zh","з":"z","и":"i","й":"y","к":"k","л":"l","м":"m","н":"n","о":"o","п":"p","р":"r","с":"s","т":"t","у":"u","ф":"f","х":"h","ц":"ts","ч":"ch","ш":"sh","щ":"sch","ъ":"","ы":"y","ь":"","э":"e","ю":"yu","я":"ya"}[c]||c));

  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    try {
      const data = { ...form, tags: form.tags.split(",").map((t:string)=>t.trim()).filter(Boolean), slug: form.slug || slugify(form.title) };
      if (editId) { await updateDoc(doc(db,"blog",editId), data); toast.success("Обновлено!"); }
      else { await addDoc(collection(db,"blog"), { ...data, createdAt: serverTimestamp() }); toast.success("Статья добавлена!"); }
      setForm(empty); setEditId(null); setShowForm(false);
    } catch { toast.error("Ошибка"); } finally { setLoading(false); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold" style={{ fontFamily:"'Playfair Display',serif", color:"var(--text-primary)" }}>Блог</h1>
        <motion.button onClick={()=>{setForm(empty);setEditId(null);setShowForm(!showForm);}} whileHover={{ scale:1.02 }} whileTap={{ scale:0.98 }} className="btn-gold px-4 py-2 text-sm flex items-center gap-2">
          <Plus size={15}/> Написать статью
        </motion.button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity:0, height:0 }} animate={{ opacity:1, height:"auto" }} exit={{ opacity:0, height:0 }} className="overflow-hidden mb-6">
            <div className="p-6 rounded-2xl" style={{ background:"var(--bg-card)", border:"1px solid var(--border)" }}>
              <div className="flex justify-between mb-4">
                <h2 className="font-bold" style={{ color:"var(--text-primary)" }}>{editId?"Редактировать":"Новая"} статья</h2>
                <button onClick={()=>setShowForm(false)} style={{ background:"none", border:"none", cursor:"pointer", color:"var(--text-muted)" }}><X size={18}/></button>
              </div>
              <form onSubmit={save} className="flex flex-col gap-4">
                <input placeholder="Заголовок статьи" value={form.title} onChange={e=>setForm({...form,title:e.target.value,slug:slugify(e.target.value)})} required/>
                <input placeholder="slug (auto)" value={form.slug} onChange={e=>setForm({...form,slug:e.target.value})}/>
                <textarea placeholder="Краткое описание (excerpt)" value={form.excerpt} onChange={e=>setForm({...form,excerpt:e.target.value})} rows={2} required/>
                <textarea placeholder="Текст статьи" value={form.content} onChange={e=>setForm({...form,content:e.target.value})} rows={8} required/>
                <input placeholder="Теги через запятую: шахматы, дети" value={form.tags} onChange={e=>setForm({...form,tags:e.target.value})}/>
                <input placeholder="Автор" value={form.authorName} onChange={e=>setForm({...form,authorName:e.target.value})}/>
                <MediaUpload value={form.imageUrl} onChange={url=>setForm({...form,imageUrl:url})} label="Обложка статьи" accept="image" folder="blog"/>
                <div className="flex items-center gap-2">
                  <input type="checkbox" id="pub" checked={form.published} onChange={e=>setForm({...form,published:e.target.checked})} style={{ width:"auto" }}/>
                  <label htmlFor="pub" className="text-sm" style={{ color:"var(--text-secondary)" }}>Опубликована</label>
                </div>
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={()=>setShowForm(false)} style={{ background:"var(--bg-secondary)", border:"none", padding:"0.6rem 1.2rem", borderRadius:"0.75rem", cursor:"pointer", color:"var(--text-secondary)" }}>Отмена</button>
                  <motion.button type="submit" disabled={loading} whileHover={{ scale:1.02 }} className="btn-gold px-5 py-2.5 text-sm">{loading?"...":"Сохранить"}</motion.button>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col gap-3">
        {posts.map((p,i) => (
          <motion.div key={p.id} initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:i*0.04 }}
            className="flex items-center gap-3 p-4 rounded-2xl" style={{ background:"var(--bg-card)", border:"1px solid var(--border)" }}>
            {p.imageUrl && <img src={p.imageUrl} alt="" className="w-12 h-12 rounded-xl object-cover flex-shrink-0"/>}
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm truncate" style={{ color:"var(--text-primary)" }}>{p.title}</div>
              <div className="text-xs flex gap-2 mt-0.5" style={{ color:"var(--text-muted)" }}>
                <span>{p.authorName}</span>
                <span className={`px-1.5 rounded-full ${p.published?"bg-green-500/15 text-green-500":"bg-gray-500/15 text-gray-400"}`}>{p.published?"Опубл.":"Скрыта"}</span>
              </div>
            </div>
            <div className="flex gap-1.5">
              <button onClick={()=>updateDoc(doc(db,"blog",p.id),{published:!p.published})} style={{ background:"none", border:"none", cursor:"pointer", color:p.published?"#10b981":"var(--text-muted)" }}>
                {p.published?<Eye size={15}/>:<EyeOff size={15}/>}
              </button>
              <button onClick={()=>{setForm({...p,tags:(p.tags||[]).join(", ")});setEditId(p.id);setShowForm(true);}} style={{ background:"none", border:"none", cursor:"pointer", color:"var(--gold)" }}><Pencil size={15}/></button>
              <button onClick={async()=>{if(confirm("Удалить?"))await deleteDoc(doc(db,"blog",p.id));}} style={{ background:"none", border:"none", cursor:"pointer", color:"#ef4444" }}><Trash2 size={15}/></button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
