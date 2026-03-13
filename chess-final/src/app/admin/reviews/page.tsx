"use client";
import { useState, useEffect } from "react";
import { collection, onSnapshot, updateDoc, deleteDoc, doc, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { Star, Eye, EyeOff, Trash2, Plus, X } from "lucide-react";
import MediaUpload from "@/components/admin/MediaUpload";

const empty = { name:"", text:"", rating:5, published:true, photoUrl:"", videoUrl:"", ageGroup:"" };

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<any[]>([]);
  const [form, setForm] = useState<any>(empty);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => { return onSnapshot(collection(db,"reviews"), s => setReviews(s.docs.map(d=>({id:d.id,...d.data()}))), ()=>{}); }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    try {
      await addDoc(collection(db,"reviews"), { ...form, rating: Number(form.rating), createdAt: serverTimestamp() });
      toast.success("Отзыв добавлен!"); setForm(empty); setShowForm(false);
    } catch { toast.error("Ошибка"); } finally { setLoading(false); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold" style={{ fontFamily:"'Playfair Display',serif", color:"var(--text-primary)" }}>Отзывы</h1>
        <motion.button onClick={()=>setShowForm(!showForm)} whileHover={{ scale:1.02 }} whileTap={{ scale:0.98 }} className="btn-gold px-4 py-2 text-sm flex items-center gap-2">
          <Plus size={15}/> Добавить
        </motion.button>
      </div>

      {showForm && (
        <motion.div initial={{ opacity:0, y:-10 }} animate={{ opacity:1, y:0 }} className="p-6 rounded-2xl mb-6"
          style={{ background:"var(--bg-card)", border:"1px solid var(--border)" }}>
          <form onSubmit={save} className="grid sm:grid-cols-2 gap-4">
            <input placeholder="Имя" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required/>
            <input placeholder="Возраст ребёнка (напр: 7 лет)" value={form.ageGroup} onChange={e=>setForm({...form,ageGroup:e.target.value})}/>
            <textarea placeholder="Текст отзыва" value={form.text} onChange={e=>setForm({...form,text:e.target.value})} rows={3} className="sm:col-span-2" required/>
            <select value={form.rating} onChange={e=>setForm({...form,rating:e.target.value})}>
              {[5,4,3,2,1].map(r=><option key={r} value={r}>{r} звёзд</option>)}
            </select>
            <div/>
            <MediaUpload value={form.photoUrl} onChange={url=>setForm({...form,photoUrl:url})} label="Фото (опционально)" accept="image" folder="reviews"/>
            <MediaUpload value={form.videoUrl} onChange={url=>setForm({...form,videoUrl:url})} label="Видео-отзыв (опционально)" accept="video" folder="reviews"/>
            <div className="sm:col-span-2 flex justify-end gap-2">
              <button type="button" onClick={()=>setShowForm(false)} style={{ background:"var(--bg-secondary)", border:"none", padding:"0.6rem 1.2rem", borderRadius:"0.75rem", cursor:"pointer", color:"var(--text-secondary)" }}>Отмена</button>
              <motion.button type="submit" disabled={loading} whileHover={{ scale:1.02 }} className="btn-gold px-5 py-2.5 text-sm">{loading?"...":"Сохранить"}</motion.button>
            </div>
          </form>
        </motion.div>
      )}

      <div className="flex flex-col gap-3">
        {reviews.map((r,i) => (
          <motion.div key={r.id} initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }} transition={{ delay:i*0.04 }}
            className="flex items-start gap-3 p-4 rounded-2xl" style={{ background:"var(--bg-card)", border:"1px solid var(--border)" }}>
            {r.photoUrl && <img src={r.photoUrl} alt="" className="w-10 h-10 rounded-xl object-cover flex-shrink-0"/>}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <span className="font-semibold text-sm" style={{ color:"var(--text-primary)" }}>{r.name}</span>
                <div className="flex gap-0.5">{Array.from({length:r.rating||5}).map((_,j)=><Star key={j} size={11} fill="#f0b429" style={{ color:"#f0b429" }}/>)}</div>
              </div>
              <p className="text-sm line-clamp-2" style={{ color:"var(--text-muted)" }}>{r.text}</p>
            </div>
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <button onClick={()=>updateDoc(doc(db,"reviews",r.id),{published:!r.published})} style={{ background:"none", border:"none", cursor:"pointer", color:r.published?"#10b981":"var(--text-muted)" }}>
                {r.published?<Eye size={15}/>:<EyeOff size={15}/>}
              </button>
              <button onClick={async()=>{if(confirm("Удалить?"))await deleteDoc(doc(db,"reviews",r.id));}} style={{ background:"none", border:"none", cursor:"pointer", color:"#ef4444" }}><Trash2 size={15}/></button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
