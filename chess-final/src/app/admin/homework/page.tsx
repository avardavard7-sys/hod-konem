"use client";
import { useState, useEffect } from "react";
import { collection, onSnapshot, deleteDoc, doc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { motion } from "framer-motion";
import { Trash2, ClipboardList } from "lucide-react";
import toast from "react-hot-toast";

export default function AdminHomeworkPage() {
  const [hw, setHw] = useState<any[]>([]);
  useEffect(() => { return onSnapshot(collection(db,"homework"), s => setHw(s.docs.map(d=>({id:d.id,...d.data()}))), ()=>{}); }, []);
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6" style={{ fontFamily:"'Playfair Display',serif", color:"var(--text-primary)" }}>Домашние задания</h1>
      <div className="flex flex-col gap-3">
        {hw.length===0 && <div className="text-center py-12 rounded-2xl" style={{ background:"var(--bg-card)", border:"1px solid var(--border)" }}><p style={{ color:"var(--text-muted)" }}>Заданий нет</p></div>}
        {hw.map((h,i) => (
          <motion.div key={h.id} initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }} transition={{ delay:i*0.04 }}
            className="flex items-start gap-3 p-4 rounded-2xl" style={{ background:"var(--bg-card)", border:"1px solid var(--border)" }}>
            <ClipboardList size={18} style={{ color:"var(--gold)", flexShrink:0, marginTop:2 }}/>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm" style={{ color:"var(--text-primary)" }}>{h.title}</div>
              <div className="text-xs mt-0.5" style={{ color:"var(--text-muted)" }}>От: {h.teacherName} {h.dueDate && `· Срок: ${h.dueDate}`}</div>
              <p className="text-sm mt-1 line-clamp-2" style={{ color:"var(--text-secondary)" }}>{h.description}</p>
            </div>
            <button onClick={async()=>{if(confirm("Удалить?"))await deleteDoc(doc(db,"homework",h.id));}} style={{ background:"none", border:"none", cursor:"pointer", color:"#ef4444", flexShrink:0 }}><Trash2 size={14}/></button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
