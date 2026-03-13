"use client";
import { useState, useEffect } from "react";
import { collection, onSnapshot, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, query, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { Plus, Pencil, Trash2, Link, Info } from "lucide-react";
import MediaUpload from "@/components/admin/MediaUpload";

const empty = { name:"", title:"", description:"", achievements:"", photoUrl:"", order:0, uid:"" };

export default function AdminTrainersPage() {
  const [trainers, setTrainers] = useState<any[]>([]);
  const [form, setForm] = useState<any>(empty);
  const [editId, setEditId] = useState<string|null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    return onSnapshot(
      query(collection(db,"trainers"), orderBy("order","asc")),
      s => setTrainers(s.docs.map(d=>({id:d.id,...d.data()}))),
      () => {}
    );
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    try {
      const data = {
        ...form,
        achievements: form.achievements.split(",").map((a:string)=>a.trim()).filter(Boolean),
        order: Number(form.order),
        uid: form.uid?.trim() || "",
      };
      if (editId) {
        await updateDoc(doc(db,"trainers",editId), data);
        toast.success("Тренер обновлён!");
      } else {
        await addDoc(collection(db,"trainers"), { ...data, createdAt: serverTimestamp() });
        toast.success("Тренер добавлен! Виден на главной странице.");
      }
      setForm(empty); setEditId(null); setShowForm(false);
    } catch { toast.error("Ошибка сохранения"); } finally { setLoading(false); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{fontFamily:"'Playfair Display',serif",color:"var(--text-primary)"}}>Тренеры</h1>
          <p className="text-xs mt-1" style={{color:"var(--text-muted)"}}>Добавленные тренеры сразу видны на главной странице</p>
        </div>
        <motion.button onClick={()=>{setForm(empty);setEditId(null);setShowForm(!showForm);}}
          whileHover={{scale:1.02}} whileTap={{scale:.98}} className="btn-gold px-4 py-2 text-sm flex items-center gap-2">
          <Plus size={15}/> Добавить тренера
        </motion.button>
      </div>

      {/* Подсказка как привязать препода */}
      <div className="p-4 rounded-2xl mb-5 flex gap-3" style={{background:"rgba(200,150,12,.06)",border:"1px solid rgba(200,150,12,.2)"}}>
        <Info size={16} style={{color:"var(--gold)",flexShrink:0,marginTop:"2px"}}/>
        <div className="text-xs" style={{color:"var(--text-secondary)"}}>
          <b style={{color:"var(--gold)"}}>Как привязать курсы к тренеру:</b><br/>
          1. Создайте тренера здесь<br/>
          2. Препод заходит в <b>/teacher</b> → копирует свой UID (показан на странице профиля)<br/>
          3. Вставьте UID препода в поле «UID препода» при создании/редактировании тренера<br/>
          4. Тогда курсы созданные препод-ом автоматически привяжутся к карточке тренера
        </div>
      </div>

      {showForm && (
        <motion.div initial={{opacity:0,y:-10}} animate={{opacity:1,y:0}}
          className="p-6 rounded-2xl mb-6" style={{background:"var(--bg-card)",border:"1px solid var(--border)"}}>
          <h3 className="font-bold mb-4" style={{color:"var(--text-primary)"}}>{editId?"Редактировать":"Новый тренер"}</h3>
          <form onSubmit={save} className="grid sm:grid-cols-2 gap-4">
            <input placeholder="Имя тренера *" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required/>
            <input placeholder="Звание (напр: Мастер ФИДЕ)" value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/>
            <textarea placeholder="Описание тренера" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} rows={3} className="sm:col-span-2"/>
            <input placeholder="Достижения через запятую: Мастер ФИДЕ, 15 лет опыта" value={form.achievements} onChange={e=>setForm({...form,achievements:e.target.value})} className="sm:col-span-2"/>
            <input type="number" placeholder="Порядок отображения (0, 1, 2...)" value={form.order} onChange={e=>setForm({...form,order:e.target.value})}/>
            <div className="relative">
              <input placeholder="UID препода (для привязки курсов)" value={form.uid} onChange={e=>setForm({...form,uid:e.target.value})}/>
              <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs" style={{color:"var(--text-muted)"}}>
                <Link size={12}/>
              </div>
            </div>
            <p className="text-xs sm:col-span-2 -mt-2" style={{color:"var(--text-muted)"}}>
              💡 UID препода — он видит его в /teacher (страница профиля препода). Без UID курсы всё равно привязываются по имени преподавателя.
            </p>
            <div className="sm:col-span-2">
              <MediaUpload value={form.photoUrl} onChange={url=>setForm({...form,photoUrl:url})} label="Фото тренера" accept="image" folder="trainers"/>
            </div>
            <div className="sm:col-span-2 flex justify-end gap-2">
              <button type="button" onClick={()=>{setShowForm(false);setForm(empty);}}
                style={{background:"var(--bg-secondary)",border:"none",padding:".6rem 1.2rem",borderRadius:".75rem",cursor:"pointer",color:"var(--text-secondary)"}}>
                Отмена
              </button>
              <motion.button type="submit" disabled={loading} whileHover={{scale:1.02}} className="btn-gold px-5 py-2.5 text-sm">
                {loading?"Сохраняем...":"Сохранить"}
              </motion.button>
            </div>
          </form>
        </motion.div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {trainers.length === 0 && (
          <div className="sm:col-span-3 text-center py-12" style={{color:"var(--text-muted)"}}>
            <div className="text-4xl mb-3">👤</div>
            <p>Тренеры пока не добавлены</p>
            <p className="text-xs mt-1">Нажмите «Добавить тренера» выше</p>
          </div>
        )}
        {trainers.map((t,i) => (
          <motion.div key={t.id} initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:i*.07}}
            className="p-5 rounded-2xl" style={{background:"var(--bg-card)",border:"1px solid var(--border)"}}>
            {t.photoUrl && <img src={t.photoUrl} alt="" className="w-16 h-16 rounded-2xl object-cover mb-3"/>}
            <div className="font-bold text-sm mb-0.5" style={{color:"var(--text-primary)"}}>{t.name}</div>
            <div className="text-xs mb-1" style={{color:"var(--gold)"}}>{t.title}</div>
            <p className="text-xs mb-2 line-clamp-2" style={{color:"var(--text-muted)"}}>{t.description}</p>
            <div className="flex gap-1.5 flex-wrap mb-2">
              {t.achievements?.slice(0,2).map((a:string,j:number)=>(
                <span key={j} className="px-2 py-0.5 rounded-full text-xs" style={{background:"rgba(200,150,12,.1)",color:"var(--gold)"}}>{a}</span>
              ))}
            </div>
            {t.uid && (
              <div className="text-xs mb-2 px-2 py-1 rounded-lg" style={{background:"rgba(99,102,241,.1)",color:"#818cf8"}}>
                🔗 Привязан к преподу
              </div>
            )}
            <div className="flex gap-2 pt-2" style={{borderTop:"1px solid var(--border)"}}>
              <button onClick={()=>{setForm({...t,achievements:(t.achievements||[]).join(", ")});setEditId(t.id);setShowForm(true);}}
                className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg"
                style={{background:"rgba(200,150,12,.1)",color:"var(--gold)",border:"none",cursor:"pointer"}}>
                <Pencil size={11}/> Изменить
              </button>
              <button onClick={async()=>{if(confirm(`Удалить тренера ${t.name}?`))await deleteDoc(doc(db,"trainers",t.id));}}
                className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg"
                style={{background:"rgba(239,68,68,.1)",color:"#ef4444",border:"none",cursor:"pointer"}}>
                <Trash2 size={11}/> Удалить
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
