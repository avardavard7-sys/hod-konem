"use client";
import { useState, useEffect } from "react";
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { motion } from "framer-motion";
import toast from "react-hot-toast";

export default function AdminStatsPage() {
  const [stats, setStats] = useState({ years:13, branches:18, monthlyStudents:1300, totalStudents:14000, rankedStudents:5000 });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    return onSnapshot(doc(db,"homepage","main"), snap => {
      if (snap.exists() && snap.data().stats) setStats(snap.data().stats);
    }, ()=>{});
  }, []);

  const save = async () => {
    setLoading(true);
    try {
      await setDoc(doc(db,"homepage","main"), { stats }, { merge:true });
      toast.success("Статистика сохранена!");
    } catch { toast.error("Ошибка"); } finally { setLoading(false); }
  };

  const fields = [
    { key:"years", label:"Лет опыта" },
    { key:"branches", label:"Филиалов" },
    { key:"monthlyStudents", label:"Учеников в месяц" },
    { key:"totalStudents", label:"Всего выпускников" },
    { key:"rankedStudents", label:"Разрядников" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6" style={{ fontFamily:"'Playfair Display',serif", color:"var(--text-primary)" }}>Статистика сайта</h1>
      <div className="p-6 rounded-2xl max-w-lg" style={{ background:"var(--bg-card)", border:"1px solid var(--border)" }}>
        <div className="flex flex-col gap-4 mb-5">
          {fields.map(f => (
            <div key={f.key}>
              <label className="text-sm font-medium block mb-1.5" style={{ color:"var(--text-secondary)" }}>{f.label}</label>
              <input type="number" value={(stats as any)[f.key]} onChange={e=>setStats({...stats,[f.key]:Number(e.target.value)})}/>
            </div>
          ))}
        </div>
        <motion.button onClick={save} disabled={loading} whileHover={{ scale:1.02 }} whileTap={{ scale:0.98 }} className="btn-gold w-full py-3 rounded-xl justify-center">
          {loading ? "Сохранение..." : "Сохранить"}
        </motion.button>
      </div>
    </div>
  );
}
