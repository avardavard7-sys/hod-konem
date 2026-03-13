"use client";
import { useState, useEffect } from "react";
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import toast from "react-hot-toast";
import { motion } from "framer-motion";

export default function AdminHomepagePage() {
  const [hero, setHero] = useState({ title:"", subtitle:"", mission:"", ctaText:"" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    return onSnapshot(doc(db,"homepage","main"), snap => {
      if (snap.exists() && snap.data().hero) setHero(snap.data().hero);
    }, ()=>{});
  }, []);

  const save = async () => {
    setLoading(true);
    try { await setDoc(doc(db,"homepage","main"), { hero }, { merge:true }); toast.success("Сохранено!"); }
    catch { toast.error("Ошибка"); } finally { setLoading(false); }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6" style={{ fontFamily:"'Playfair Display',serif", color:"var(--text-primary)" }}>Главная страница</h1>
      <div className="p-6 rounded-2xl max-w-2xl" style={{ background:"var(--bg-card)", border:"1px solid var(--border)" }}>
        <div className="flex flex-col gap-4 mb-5">
          <div>
            <label className="text-sm font-medium block mb-1.5" style={{ color:"var(--text-secondary)" }}>Главный заголовок</label>
            <input value={hero.title} onChange={e=>setHero({...hero,title:e.target.value})}/>
          </div>
          <div>
            <label className="text-sm font-medium block mb-1.5" style={{ color:"var(--text-secondary)" }}>Подзаголовок</label>
            <input value={hero.subtitle} onChange={e=>setHero({...hero,subtitle:e.target.value})}/>
          </div>
          <div>
            <label className="text-sm font-medium block mb-1.5" style={{ color:"var(--text-secondary)" }}>Миссия</label>
            <textarea value={hero.mission} onChange={e=>setHero({...hero,mission:e.target.value})} rows={2}/>
          </div>
          <div>
            <label className="text-sm font-medium block mb-1.5" style={{ color:"var(--text-secondary)" }}>Текст кнопки</label>
            <input value={hero.ctaText} onChange={e=>setHero({...hero,ctaText:e.target.value})}/>
          </div>
        </div>
        <motion.button onClick={save} disabled={loading} whileHover={{ scale:1.02 }} whileTap={{ scale:0.98 }} className="btn-gold w-full py-3 rounded-xl justify-center">
          {loading ? "Сохранение..." : "Сохранить"}
        </motion.button>
      </div>
    </div>
  );
}
