"use client";
import { useState, useEffect } from "react";
import { collection, onSnapshot, addDoc, updateDoc, deleteDoc, doc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { Plus, Pencil, Trash2, MapPin, X } from "lucide-react";

const empty = { city:"Астана", district:"", address:"", phone:"", schedule:"" };

export default function AdminBranchesPage() {
  const [branches, setBranches] = useState<any[]>([]);
  const [form, setForm] = useState<any>(empty);
  const [editId, setEditId] = useState<string|null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => { return onSnapshot(collection(db,"branches"), s => setBranches(s.docs.map(d=>({id:d.id,...d.data()}))), ()=>{}); }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    try {
      if (editId) { await updateDoc(doc(db,"branches",editId), form); toast.success("Обновлено!"); }
      else { await addDoc(collection(db,"branches"), { ...form, createdAt: serverTimestamp() }); toast.success("Филиал добавлен!"); }
      setForm(empty); setEditId(null); setShowForm(false);
    } catch { toast.error("Ошибка"); } finally { setLoading(false); }
  };

  const cities = [...new Set(branches.map(b=>b.city))];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold" style={{ fontFamily:"'Playfair Display',serif", color:"var(--text-primary)" }}>
          Филиалы <span className="text-lg" style={{ color:"var(--text-muted)" }}>({branches.length})</span>
        </h1>
        <motion.button onClick={()=>{setForm(empty);setEditId(null);setShowForm(!showForm);}} whileHover={{ scale:1.02 }} whileTap={{ scale:0.98 }} className="btn-gold px-4 py-2 text-sm flex items-center gap-2">
          <Plus size={15}/> Добавить
        </motion.button>
      </div>

      {showForm && (
        <motion.div initial={{ opacity:0, y:-10 }} animate={{ opacity:1, y:0 }} className="p-6 rounded-2xl mb-6" style={{ background:"var(--bg-card)", border:"1px solid var(--border)" }}>
          <form onSubmit={save} className="grid sm:grid-cols-2 gap-3">
            <select value={form.city} onChange={e=>setForm({...form,city:e.target.value})}>
              {["Астана","Костанай","Тобыл","Кокшетау","Рудный","Другой"].map(c=><option key={c}>{c}</option>)}
            </select>
            <input placeholder="Район (напр: Есиль)" value={form.district} onChange={e=>setForm({...form,district:e.target.value})}/>
            <input placeholder="Адрес" value={form.address} onChange={e=>setForm({...form,address:e.target.value})} required className="sm:col-span-2"/>
            <input placeholder="Телефон" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/>
            <input placeholder="Расписание" value={form.schedule} onChange={e=>setForm({...form,schedule:e.target.value})}/>
            <div className="sm:col-span-2 flex justify-end gap-2">
              <button type="button" onClick={()=>setShowForm(false)} style={{ background:"var(--bg-secondary)", border:"none", padding:"0.6rem 1.2rem", borderRadius:"0.75rem", cursor:"pointer", color:"var(--text-secondary)" }}>Отмена</button>
              <motion.button type="submit" disabled={loading} whileHover={{ scale:1.02 }} className="btn-gold px-5 py-2.5 text-sm">{loading?"...":"Сохранить"}</motion.button>
            </div>
          </form>
        </motion.div>
      )}

      {cities.map(city => (
        <div key={city} className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <MapPin size={15} style={{ color:"var(--gold)" }}/>
            <h2 className="font-bold" style={{ color:"var(--text-primary)" }}>{city}</h2>
            <span className="text-xs px-2 py-0.5 rounded-full" style={{ background:"rgba(200,150,12,0.1)", color:"var(--gold)" }}>{branches.filter(b=>b.city===city).length}</span>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {branches.filter(b=>b.city===city).map((b,i) => (
              <motion.div key={b.id} initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} transition={{ delay:i*0.04 }}
                className="flex items-start gap-3 p-4 rounded-2xl" style={{ background:"var(--bg-card)", border:"1px solid var(--border)" }}>
                <div className="flex-1 min-w-0">
                  {b.district && <div className="text-xs font-medium mb-0.5" style={{ color:"var(--gold)" }}>{b.district}</div>}
                  <div className="text-sm font-medium" style={{ color:"var(--text-primary)" }}>{b.address}</div>
                  <div className="text-xs mt-0.5" style={{ color:"var(--text-muted)" }}>{b.phone}</div>
                  <div className="text-xs" style={{ color:"var(--text-muted)" }}>{b.schedule}</div>
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  <button onClick={()=>{setForm(b);setEditId(b.id);setShowForm(true);}} style={{ background:"none", border:"none", cursor:"pointer", color:"var(--gold)" }}><Pencil size={14}/></button>
                  <button onClick={async()=>{if(confirm("Удалить?"))await deleteDoc(doc(db,"branches",b.id));}} style={{ background:"none", border:"none", cursor:"pointer", color:"#ef4444" }}><Trash2 size={14}/></button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
