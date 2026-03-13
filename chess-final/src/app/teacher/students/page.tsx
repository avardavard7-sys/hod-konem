"use client";
import { useState, useEffect } from "react";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { motion } from "framer-motion";
import { Users } from "lucide-react";
import Link from "next/link";

export default function TeacherStudentsPage() {
  const [students, setStudents] = useState<any[]>([]);
  useEffect(() => {
    return onSnapshot(query(collection(db,"users"),where("role","==","student")), s=>setStudents(s.docs.map(d=>({id:d.id,...d.data()}))), ()=>{});
  }, []);
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6" style={{ fontFamily:"'Playfair Display',serif", color:"var(--text-primary)" }}>Ученики ({students.length})</h1>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {students.map((s,i) => (
          <motion.div key={s.id} initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:i*0.05 }}
            className="p-4 rounded-2xl" style={{ background:"var(--bg-card)", border:"1px solid var(--border)" }}>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center font-bold"
                style={{ background:"linear-gradient(135deg,#f0b429,#c8960c)", color:"white" }}>
                {(s.displayName||s.email||"U")[0].toUpperCase()}
              </div>
              <div>
                <div className="font-semibold text-sm" style={{ color:"var(--text-primary)" }}>{s.displayName||"—"}</div>
                <div className="text-xs" style={{ color:"var(--text-muted)" }}>{s.email}</div>
              </div>
            </div>
            <Link href={`/chat?userId=${s.id}`} className="block text-center py-2 rounded-xl text-xs font-bold no-underline"
              style={{ background:"rgba(99,102,241,0.1)", color:"#818cf8", border:"1px solid rgba(99,102,241,0.2)" }}>
              Написать
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
