"use client";
import { useState, useEffect } from "react";
import { collection, onSnapshot, updateDoc, doc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { Shield, GraduationCap, User } from "lucide-react";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => { return onSnapshot(collection(db,"users"), s => setUsers(s.docs.map(d=>({id:d.id,...d.data()}))), ()=>{}); }, []);

  const setRole = async (id: string, role: string) => {
    await updateDoc(doc(db,"users",id), { role });
    toast.success("Роль обновлена");
  };

  const filtered = users.filter(u => (u.displayName||"").toLowerCase().includes(search.toLowerCase()) || (u.email||"").toLowerCase().includes(search.toLowerCase()));
  const roleIcon = (role: string) => role==="admin"?<Shield size={13}/>:role==="curator"?<GraduationCap size={13}/>:<User size={13}/>;
  const roleColor = (role: string) => role==="admin"?"#f0b429":role==="curator"?"#818cf8":"var(--text-muted)";

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6" style={{ fontFamily:"'Playfair Display',serif", color:"var(--text-primary)" }}>Пользователи</h1>
      <input placeholder="Поиск по имени или email..." value={search} onChange={e=>setSearch(e.target.value)} className="mb-5" style={{ maxWidth:"360px" }}/>
      <div className="flex flex-col gap-2">
        {filtered.map((u,i) => (
          <motion.div key={u.id} initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }} transition={{ delay:i*0.03 }}
            className="flex items-center gap-3 p-4 rounded-2xl" style={{ background:"var(--bg-card)", border:"1px solid var(--border)" }}>
            <div className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0"
              style={{ background:"linear-gradient(135deg,#f0b429,#c8960c)", color:"white" }}>
              {(u.displayName||u.email||"U")[0].toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm truncate" style={{ color:"var(--text-primary)" }}>{u.displayName||"—"}</div>
              <div className="text-xs truncate" style={{ color:"var(--text-muted)" }}>{u.email}</div>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium"
                style={{ background:roleColor(u.role)+"18", color:roleColor(u.role) }}>
                {roleIcon(u.role)} {u.role||"student"}
              </span>
              <select value={u.role||"student"} onChange={e=>setRole(u.id,e.target.value)}
                className="text-xs py-1 pl-2 pr-6" style={{ width:"auto" }}>
                <option value="student">Ученик</option>
                <option value="curator">Препод</option>
                <option value="admin">Админ</option>
              </select>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
