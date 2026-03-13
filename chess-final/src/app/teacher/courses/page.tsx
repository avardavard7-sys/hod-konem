"use client";
import { useState, useEffect } from "react";
import { collection, addDoc, updateDoc, deleteDoc, doc, query, where, onSnapshot, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/auth-context";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { Plus, Pencil, Trash2, BookOpen, Eye, EyeOff, X } from "lucide-react";
import MediaUpload from "@/components/admin/MediaUpload";

const empty = { title:"", description:"", ageGroup:"4-6", level:"beginner", price:12000, lessonsCount:12, published:true, imageUrl:"" };

export default function TeacherCoursesPage() {
  const { user } = useAuth();
  const [myCourses, setMyCourses] = useState<any[]>([]);
  const [form, setForm] = useState<any>(empty);
  const [editId, setEditId] = useState<string|null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    // Слушаем курсы где teacherId = мой uid
    const q = query(collection(db, "courses"), where("teacherId", "==", user.uid));
    return onSnapshot(q, s => setMyCourses(s.docs.map(d => ({ id:d.id, ...d.data() }))), () => {});
  }, [user]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    try {
      const data = {
        ...form,
        price: Number(form.price),
        lessonsCount: Number(form.lessonsCount),
        teacherId: user.uid,
        teacherName: user.displayName || user.email || "Преподаватель",
      };
      if (editId) {
        await updateDoc(doc(db, "courses", editId), data);
        toast.success("Курс обновлён!");
      } else {
        await addDoc(collection(db, "courses"), { ...data, createdAt: serverTimestamp() });
        toast.success("Курс добавлен! Теперь он привязан к вам.");
      }
      setForm(empty); setEditId(null); setShowForm(false);
    } catch { toast.error("Ошибка сохранения"); }
    finally { setLoading(false); }
  };

  const del = async (id: string) => {
    if (!confirm("Удалить курс?")) return;
    await deleteDoc(doc(db, "courses", id));
    toast.success("Удалено");
  };

  const startEdit = (c: any) => { setForm(c); setEditId(c.id); setShowForm(true); };

  const togglePublish = async (c: any) => {
    await updateDoc(doc(db, "courses", c.id), { published: !c.published });
    toast.success(c.published ? "Скрыт" : "Опубликован");
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ fontFamily:"'Playfair Display',serif", color:"var(--text-primary)" }}>
            Мои курсы
          </h1>
          <p className="text-sm mt-0.5" style={{ color:"var(--text-muted)" }}>
            Курсы привязанные к вам — ученики увидят их в вашем профиле
          </p>
        </div>
        <motion.button
          onClick={() => { setForm(empty); setEditId(null); setShowForm(!showForm); }}
          whileHover={{ scale:1.02 }} whileTap={{ scale:0.98 }}
          className="btn-gold px-4 py-2 text-sm flex items-center gap-2">
          <Plus size={15}/> Добавить курс
        </motion.button>
      </div>

      {/* Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity:0, height:0 }} animate={{ opacity:1, height:"auto" }}
            exit={{ opacity:0, height:0 }} className="overflow-hidden mb-6">
            <div className="p-6 rounded-2xl" style={{ background:"var(--bg-card)", border:"1px solid var(--border)" }}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold" style={{ color:"var(--text-primary)" }}>
                  {editId ? "Редактировать курс" : "Новый курс"}
                </h2>
                <button onClick={() => setShowForm(false)}
                  style={{ background:"none", border:"none", cursor:"pointer", color:"var(--text-muted)" }}>
                  <X size={18}/>
                </button>
              </div>

              {/* Info banner */}
              <div className="flex items-center gap-2 p-3 rounded-xl mb-4 text-xs"
                style={{ background:"rgba(99,102,241,0.08)", border:"1px solid rgba(99,102,241,0.2)", color:"#818cf8" }}>
                <BookOpen size={13}/>
                Этот курс будет привязан к вам и отобразится в вашей карточке тренера на главной странице
              </div>

              <form onSubmit={save} className="grid sm:grid-cols-2 gap-4">
                <input placeholder="Название курса" value={form.title}
                  onChange={e => setForm({...form, title:e.target.value})} required className="sm:col-span-2"/>
                <textarea placeholder="Описание курса" value={form.description}
                  onChange={e => setForm({...form, description:e.target.value})} rows={3} className="sm:col-span-2"/>
                <div>
                  <label className="text-xs font-medium block mb-1.5" style={{ color:"var(--text-muted)" }}>Возраст учеников</label>
                  <select value={form.ageGroup} onChange={e => setForm({...form, ageGroup:e.target.value})}>
                    {["4-6","7-10","10-13","13-16","18+"].map(a => <option key={a} value={a}>{a} лет</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium block mb-1.5" style={{ color:"var(--text-muted)" }}>Уровень</label>
                  <select value={form.level} onChange={e => setForm({...form, level:e.target.value})}>
                    <option value="beginner">Начальный</option>
                    <option value="intermediate">Средний</option>
                    <option value="advanced">Продвинутый</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium block mb-1.5" style={{ color:"var(--text-muted)" }}>Цена (₸ в месяц)</label>
                  <input type="number" placeholder="12000" value={form.price}
                    onChange={e => setForm({...form, price:e.target.value})}/>
                </div>
                <div>
                  <label className="text-xs font-medium block mb-1.5" style={{ color:"var(--text-muted)" }}>Количество уроков</label>
                  <input type="number" placeholder="12" value={form.lessonsCount}
                    onChange={e => setForm({...form, lessonsCount:e.target.value})}/>
                </div>
                <div className="sm:col-span-2">
                  <MediaUpload
                    value={form.imageUrl}
                    onChange={url => setForm({...form, imageUrl:url})}
                    label="Обложка курса (фото или видео)"
                    accept="both"
                    folder="courses"
                  />
                </div>
                <div className="sm:col-span-2 flex items-center gap-2">
                  <input type="checkbox" id="pub" checked={form.published}
                    onChange={e => setForm({...form, published:e.target.checked})} style={{ width:"auto" }}/>
                  <label htmlFor="pub" className="text-sm" style={{ color:"var(--text-secondary)" }}>
                    Опубликовать курс (видно на сайте)
                  </label>
                </div>
                <div className="sm:col-span-2 flex justify-end gap-2">
                  <button type="button" onClick={() => setShowForm(false)}
                    style={{ background:"var(--bg-secondary)", border:"none", padding:"0.6rem 1.2rem", borderRadius:"0.75rem", cursor:"pointer", color:"var(--text-secondary)" }}>
                    Отмена
                  </button>
                  <motion.button type="submit" disabled={loading}
                    whileHover={{ scale:1.02 }} whileTap={{ scale:0.98 }}
                    className="btn-gold px-5 py-2.5 text-sm">
                    {loading ? "Сохранение..." : "Сохранить курс"}
                  </motion.button>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* My courses list */}
      {myCourses.length === 0 ? (
        <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }}
          className="text-center py-16 rounded-3xl"
          style={{ background:"var(--bg-card)", border:"2px dashed var(--border)" }}>
          <BookOpen size={44} className="mx-auto mb-3" style={{ color:"var(--text-muted)", opacity:0.3 }}/>
          <p className="font-semibold mb-1" style={{ color:"var(--text-primary)" }}>У вас пока нет курсов</p>
          <p className="text-sm mb-5" style={{ color:"var(--text-muted)" }}>
            Добавьте курс — он появится в вашей карточке на главной странице
          </p>
          <motion.button onClick={() => setShowForm(true)}
            whileHover={{ scale:1.03 }} whileTap={{ scale:0.97 }}
            className="btn-gold px-6 py-2.5 text-sm">
            <Plus size={14} className="inline mr-1.5"/> Добавить первый курс
          </motion.button>
        </motion.div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {myCourses.map((c, i) => (
            <motion.div key={c.id}
              initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}
              transition={{ delay:i*0.07 }}
              className="rounded-2xl overflow-hidden"
              style={{ background:"var(--bg-card)", border:"1px solid var(--border)" }}>

              {/* Cover */}
              <div className="h-36 flex items-center justify-center text-5xl relative"
                style={{ background:"linear-gradient(135deg,rgba(200,150,12,0.1),rgba(200,150,12,0.04))" }}>
                {c.imageUrl
                  ? (c.imageUrl.includes("youtube.com") || c.imageUrl.includes("youtu.be"))
                    ? <div style={{position:"relative",width:"100%",height:"100%",background:"#000"}}>
                        <img src={`https://img.youtube.com/vi/${(c.imageUrl.match(/(?:v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/)||[])[1]}/hqdefault.jpg`} className="w-full h-full object-cover" style={{opacity:.8}}/>
                        <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center"}}>
                          <div style={{width:"36px",height:"36px",borderRadius:"50%",background:"#ff0000",display:"flex",alignItems:"center",justifyContent:"center"}}>
                            <span style={{color:"white",fontSize:"14px",marginLeft:"2px"}}>▶</span>
                          </div>
                        </div>
                      </div>
                    : c.imageUrl.match(/\.(mp4|webm|mov)/i)
                      ? <video src={c.imageUrl} className="w-full h-full object-cover"/>
                      : <img src={c.imageUrl} alt={c.title} className="w-full h-full object-cover"/>
                  : "♟"}
                {/* Published badge */}
                <div className="absolute top-2 right-2">
                  <span className="px-2 py-0.5 rounded-full text-xs font-bold"
                    style={{ background:c.published?"rgba(16,185,129,0.15)":"rgba(107,114,128,0.15)",
                      color:c.published?"#10b981":"#6b7280" }}>
                    {c.published ? "✓ Опубликован" : "Скрыт"}
                  </span>
                </div>
              </div>

              <div className="p-4">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="px-2 py-0.5 rounded-full text-xs font-bold"
                    style={{ background:"rgba(200,150,12,0.12)", color:"var(--gold)" }}>
                    {c.ageGroup} лет
                  </span>
                  <span className="text-xs" style={{ color:"var(--text-muted)" }}>
                    {c.lessonsCount} уроков
                  </span>
                </div>
                <h3 className="font-bold text-sm mb-1"
                  style={{ fontFamily:"'Playfair Display',serif", color:"var(--text-primary)" }}>
                  {c.title}
                </h3>
                <p className="text-xs mb-3 line-clamp-2" style={{ color:"var(--text-muted)" }}>{c.description}</p>

                <div className="flex items-center justify-between">
                  <span className="font-bold" style={{ color:"var(--gold)", fontFamily:"'Playfair Display',serif" }}>
                    {c.price?.toLocaleString()} ₸
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button onClick={() => togglePublish(c)}
                      className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors"
                      style={{ background:"none", border:"none", cursor:"pointer",
                        color:c.published?"#10b981":"var(--text-muted)" }}
                      title={c.published?"Скрыть":"Опубликовать"}>
                      {c.published ? <Eye size={14}/> : <EyeOff size={14}/>}
                    </button>
                    <button onClick={() => startEdit(c)}
                      className="w-7 h-7 rounded-lg flex items-center justify-center"
                      style={{ background:"none", border:"none", cursor:"pointer", color:"var(--gold)" }}>
                      <Pencil size={14}/>
                    </button>
                    <button onClick={() => del(c.id)}
                      className="w-7 h-7 rounded-lg flex items-center justify-center"
                      style={{ background:"none", border:"none", cursor:"pointer", color:"#ef4444" }}>
                      <Trash2 size={14}/>
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Preview hint */}
      {myCourses.length > 0 && (
        <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.3 }}
          className="mt-6 p-4 rounded-2xl flex items-center gap-3"
          style={{ background:"rgba(99,102,241,0.06)", border:"1px solid rgba(99,102,241,0.15)" }}>
          <BookOpen size={16} style={{ color:"#818cf8", flexShrink:0 }}/>
          <p className="text-sm" style={{ color:"#818cf8" }}>
            Ваши курсы отображаются в вашей карточке на главной странице. 
            Ученики могут нажать на вас и сразу записаться через WhatsApp!
          </p>
        </motion.div>
      )}
    </div>
  );
}
