"use client";
import { useState, useEffect } from "react";
import { collection, addDoc, query, where, onSnapshot, serverTimestamp, deleteDoc, doc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/auth-context";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { Plus, Trash2, ClipboardList } from "lucide-react";

export default function TeacherHomeworkPage() {
  const { user } = useAuth();
  const [hw, setHw] = useState<any[]>([]);
  const [form, setForm] = useState({ title:"", description:"", dueDate:"" });
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    return onSnapshot(query(collection(db,"homework"),where("teacherId","==",user.uid)), s=>setHw(s.docs.map(d=>({id:d.id,...d.data()}))), ()=>{});
  }, [user]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault(); if (!user) return; setLoading(true);
    try {
      await addDoc(collection(db,"homework"), { ...form, teacherId:user.uid, teacherName:user.displayName||user.email, createdAt:serverTimestamp() });
      toast.success("Задание добавлено!"); setForm({ title:"", description:"", dueDate:"" }); setShowForm(false);
    } catch { toast.error("Ошибка"); } finally { setLoading(false); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold" style={{ fontFamily:"'Playfair Display',serif", color:"var(--text-primary)" }}>Домашние задания</h1>
        <motion.button onClick={()=>setShowForm(!showForm)} whileHover={{ scale:1.02 }} whileTap={{ scale:0.98 }} className="btn-gold px-4 py-2 text-sm flex items-center gap-2">
          <Plus size={15}/> Добавить задание
        </motion.button>
      </div>
      {showForm && (
        <motion.div initial={{ opacity:0, y:-10 }} animate={{ opacity:1, y:0 }} className="p-6 rounded-2xl mb-6" style={{ background:"var(--bg-card)", border:"1px solid var(--border)" }}>
          <form onSubmit={save} className="flex flex-col gap-4">
            <input placeholder="Название задания" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} required/>
            <textarea placeholder="Описание задания" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} rows={4}/>
            <input type="date" value={form.dueDate} onChange={e=>setForm({...form,dueDate:e.target.value})}/>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={()=>setShowForm(false)} style={{ background:"var(--bg-secondary)", border:"none", padding:"0.6rem 1.2rem", borderRadius:"0.75rem", cursor:"pointer", color:"var(--text-secondary)" }}>Отмена</button>
              <motion.button type="submit" disabled={loading} whileHover={{ scale:1.02 }} className="btn-gold px-5 py-2.5 text-sm">{loading?"...":"Сохранить"}</motion.button>
            </div>
          </form>
        </motion.div>
      )}
      <div className="flex flex-col gap-3">
        {hw.map((h,i) => (
          <motion.div key={h.id} initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }} transition={{ delay:i*0.04 }}
            className="flex items-start gap-3 p-4 rounded-2xl" style={{ background:"var(--bg-card)", border:"1px solid var(--border)" }}>
            <ClipboardList size={18} style={{ color:"var(--gold)", flexShrink:0, marginTop:2 }}/>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm" style={{ color:"var(--text-primary)" }}>{h.title}</div>
              {h.dueDate && <div className="text-xs mt-0.5" style={{ color:"var(--gold)" }}>Срок: {h.dueDate}</div>}
              <p className="text-sm mt-1" style={{ color:"var(--text-secondary)" }}>{h.description}</p>
            </div>
            <button onClick={async()=>{if(confirm("Удалить?"))await deleteDoc(doc(db,"homework",h.id));}} style={{ background:"none", border:"none", cursor:"pointer", color:"#ef4444", flexShrink:0 }}><Trash2 size={14}/></button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
