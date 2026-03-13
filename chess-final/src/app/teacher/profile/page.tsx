"use client";
import { useState, useEffect } from "react";
import { doc, getDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/auth-context";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { Copy, CheckCircle, User, Info } from "lucide-react";
import MediaUpload from "@/components/admin/MediaUpload";

export default function TeacherProfilePage() {
  const { user, userProfile } = useAuth();
  const [form, setForm] = useState({ displayName:"", bio:"", photoUrl:"", specialization:"", experience:"" });
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!user) return;
    getDoc(doc(db,"users",user.uid)).then(s => {
      if (s.exists()) {
        const d = s.data();
        setForm({ displayName:d.displayName||"", bio:d.bio||"", photoUrl:d.photoURL||"", specialization:d.specialization||"", experience:d.experience||"" });
      }
    });
  }, [user]);

  const copyUid = () => {
    if (!user) return;
    navigator.clipboard.writeText(user.uid);
    setCopied(true);
    toast.success("UID скопирован!");
    setTimeout(() => setCopied(false), 2500);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    try {
      await updateDoc(doc(db,"users",user.uid), { ...form, updatedAt: serverTimestamp() });
      toast.success("Профиль сохранён!");
    } catch { toast.error("Ошибка"); } finally { setLoading(false); }
  };

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-6" style={{fontFamily:"'Playfair Display',serif",color:"var(--text-primary)"}}>Мой профиль</h1>

      {/* UID блок — самое важное для привязки */}
      <div className="p-5 rounded-2xl mb-6" style={{background:"rgba(200,150,12,.06)",border:"1px solid rgba(200,150,12,.25)"}}>
        <div className="flex items-start gap-3">
          <Info size={18} style={{color:"var(--gold)",flexShrink:0,marginTop:"2px"}}/>
          <div className="flex-1">
            <p className="font-bold text-sm mb-1" style={{color:"var(--gold)"}}>Ваш UID для привязки курсов к тренерской карточке</p>
            <p className="text-xs mb-3" style={{color:"var(--text-muted)"}}>
              Скопируйте этот UID и передайте администратору. Он вставит его в карточку тренера на сайте — тогда ваши курсы автоматически появятся в вашей карточке на главной странице.
            </p>
            <div className="flex items-center gap-2">
              <code className="flex-1 px-3 py-2 rounded-xl text-xs font-mono overflow-hidden text-ellipsis"
                style={{background:"var(--bg-card)",border:"1px solid var(--border)",color:"var(--text-primary)"}}>
                {user?.uid || "Загрузка..."}
              </code>
              <motion.button onClick={copyUid} whileHover={{scale:1.05}} whileTap={{scale:.95}}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold"
                style={{background:copied?"#10b981":"var(--gold)",color:"white",border:"none",cursor:"pointer",whiteSpace:"nowrap"}}>
                {copied ? <><CheckCircle size={12}/> Скопировано!</> : <><Copy size={12}/> Копировать</>}
              </motion.button>
            </div>
          </div>
        </div>
      </div>

      <form onSubmit={save} className="flex flex-col gap-5">
        <MediaUpload value={form.photoUrl} onChange={url=>setForm({...form,photoUrl:url})} label="Фото профиля" accept="image" folder="avatars"/>
        <div>
          <label className="block text-xs font-medium mb-1.5" style={{color:"var(--text-muted)"}}>Имя и фамилия</label>
          <input value={form.displayName} onChange={e=>setForm({...form,displayName:e.target.value})} placeholder="Алибек Жунусов"/>
        </div>
        <div>
          <label className="block text-xs font-medium mb-1.5" style={{color:"var(--text-muted)"}}>Специализация</label>
          <input value={form.specialization} onChange={e=>setForm({...form,specialization:e.target.value})} placeholder="Напр: тренер по дебютам, детский тренер..."/>
        </div>
        <div>
          <label className="block text-xs font-medium mb-1.5" style={{color:"var(--text-muted)"}}>Опыт работы</label>
          <input value={form.experience} onChange={e=>setForm({...form,experience:e.target.value})} placeholder="Напр: 10 лет, Мастер ФИДЕ..."/>
        </div>
        <div>
          <label className="block text-xs font-medium mb-1.5" style={{color:"var(--text-muted)"}}>О себе</label>
          <textarea value={form.bio} onChange={e=>setForm({...form,bio:e.target.value})} rows={4} placeholder="Расскажите о себе, достижениях, методике обучения..."/>
        </div>
        <motion.button type="submit" disabled={loading} whileHover={{scale:1.02}} whileTap={{scale:.98}} className="btn-gold py-3 justify-center">
          {loading ? "Сохраняем..." : "Сохранить профиль"}
        </motion.button>
      </form>
    </div>
  );
}
