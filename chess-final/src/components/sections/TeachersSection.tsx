"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { X, MessageCircle, BookOpen, Star, Clock, ChevronRight, Play, ShoppingCart, Users } from "lucide-react";
import { isYoutubeUrl, toYoutubeEmbed } from "@/components/admin/MediaUpload";

export default function TeachersSection() {
  const [trainers, setTrainers] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [tab, setTab] = useState<"info"|"courses">("info");
  const WA = "77751405299";

  useEffect(() => {
    // БЕЗ orderBy — не требует индекс, сортируем на клиенте
    const u1 = onSnapshot(
      collection(db, "trainers"),
      s => {
        const data = s.docs.map(d => ({ id: d.id, ...d.data() }));
        // Сортировка по order на клиенте
        data.sort((a: any, b: any) => (a.order || 0) - (b.order || 0));
        setTrainers(data);
      },
      err => console.error("Trainers error:", err)
    );
    const u2 = onSnapshot(
      query(collection(db, "courses"), where("published", "==", true)),
      s => setCourses(s.docs.map(d => ({ id: d.id, ...d.data() }))),
      err => console.error("Courses error:", err)
    );
    return () => { u1(); u2(); };
  }, []);

  const trainerCourses = (t: any) =>
    courses.filter(c => c.teacherId === t.id || c.teacherId === t.uid || c.teacherName === t.name);

  const waMsg = (trainer: any, course: any) =>
    encodeURIComponent(
      `Здравствуйте! Я хочу купить курс:\n\n` +
      `📚 Курс: *${course.title}*\n` +
      `👨‍🏫 Преподаватель: ${trainer.name}\n` +
      `👶 Возраст: ${course.ageGroup} лет\n` +
      `💰 Стоимость: ${course.price?.toLocaleString()} ₸/мес\n` +
      `📖 Количество уроков: ${course.lessonsCount}\n\n` +
      `Как можно оплатить и получить доступ?`
    );

  return (
    <section id="trainers" className="py-24 lg:py-32" style={{ background: "var(--bg-secondary)" }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div className="text-center mb-14"
          initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <span className="section-tag mb-4">👨‍🏫 Наша команда</span>
          <h2 className="text-4xl lg:text-5xl font-bold mt-3"
            style={{ fontFamily: "'Playfair Display',serif", color: "var(--text-primary)" }}>
            Преподаватели <span style={{ color: "var(--gold)" }}>и тренеры</span>
          </h2>
          <p className="mt-3 text-base max-w-xl mx-auto" style={{ color: "var(--text-muted)" }}>
            Нажмите на преподавателя чтобы узнать о нём и записаться на его курс
          </p>
        </motion.div>

        {trainers.length === 0 ? (
          <div className="text-center py-16" style={{ color: "var(--text-muted)" }}>
            <Users size={48} className="mx-auto mb-4 opacity-20"/>
            <p>Преподаватели появятся здесь после добавления администратором</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {trainers.map((trainer, i) => {
              const tc = trainerCourses(trainer);
              return (
                <motion.div key={trainer.id}
                  initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }} transition={{ delay: i * 0.1, type: "spring", stiffness: 100 }}
                  whileHover={{ y: -8, boxShadow: "0 32px 72px rgba(200,150,12,0.18)" }}
                  onClick={() => { setSelected(trainer); setTab("info"); }}
                  className="rounded-3xl overflow-hidden cursor-pointer group"
                  style={{ background: "var(--bg-card)", border: "1px solid var(--border)", position: "relative" }}>
                  <div style={{ position:"absolute", top:0, left:0, right:0, height:"3px",
                    background:"linear-gradient(90deg,#f0b429,#c8960c)", transform:"scaleX(0)",
                    transition:"transform .4s", transformOrigin:"left" }} className="group-hover:[transform:scaleX(1)]"/>
                  <div style={{ height:"220px", overflow:"hidden", background:"linear-gradient(135deg,rgba(200,150,12,.12),rgba(200,150,12,.03))", position:"relative" }}>
                    {trainer.photoUrl
                      ? <img src={trainer.photoUrl} alt={trainer.name} style={{ width:"100%", height:"100%", objectFit:"cover", transition:"transform .5s" }} className="group-hover:[transform:scale(1.05)]"/>
                      : <div style={{ width:"100%", height:"100%", display:"flex", alignItems:"center", justifyContent:"center" }}><span style={{ fontSize:"5rem", opacity:.2 }}>👤</span></div>}
                    <div style={{ position:"absolute", top:"12px", right:"12px", padding:"4px 10px", borderRadius:"10px", fontSize:"11px", fontWeight:700,
                      background:"rgba(13,13,20,.8)", backdropFilter:"blur(8px)",
                      color: tc.length > 0 ? "#f0b429" : "rgba(255,255,255,.4)",
                      border: tc.length > 0 ? "1px solid rgba(240,180,41,.3)" : "1px solid rgba(255,255,255,.1)" }}>
                      {tc.length > 0 ? `${tc.length} ${tc.length===1?"курс":tc.length<5?"курса":"курсов"}` : "Курсы скоро"}
                    </div>
                    <div style={{ position:"absolute", inset:0, background:"linear-gradient(to top, rgba(0,0,0,.4) 0%, transparent 60%)" }}/>
                  </div>
                  <div style={{ padding:"20px" }}>
                    <h3 style={{ fontFamily:"'Playfair Display',serif", fontSize:"1.2rem", fontWeight:700, color:"var(--text-primary)", marginBottom:"4px" }}>{trainer.name}</h3>
                    <p style={{ color:"var(--gold)", fontSize:".85rem", fontWeight:600, marginBottom:"10px" }}>{trainer.title}</p>
                    <p style={{ color:"var(--text-muted)", fontSize:".85rem", lineHeight:1.5, marginBottom:"14px",
                      display:"-webkit-box", WebkitLineClamp:2, WebkitBoxOrient:"vertical", overflow:"hidden" }}>{trainer.description}</p>
                    <div style={{ display:"flex", flexWrap:"wrap", gap:"6px", marginBottom:"14px" }}>
                      {trainer.achievements?.slice(0,2).map((a: string, j: number) => (
                        <span key={j} style={{ padding:"3px 10px", borderRadius:"999px", fontSize:"11px", fontWeight:600,
                          background:"rgba(200,150,12,.1)", color:"var(--gold)", border:"1px solid rgba(200,150,12,.2)" }}>{a}</span>
                      ))}
                    </div>
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", paddingTop:"12px", borderTop:"1px solid var(--border)" }}>
                      <div style={{ display:"flex", alignItems:"center", gap:"6px", fontSize:"12px", color:"var(--text-muted)" }}>
                        <BookOpen size={13}/> {tc.length > 0 ? `${tc.length} курс${tc.length>1?"а":""}` : "Нет курсов"}
                      </div>
                      <div style={{ display:"flex", alignItems:"center", gap:"4px", fontSize:"13px", fontWeight:700, color:"var(--gold)" }}>
                        Смотреть <ChevronRight size={15}/>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* МОДАЛЬНОЕ ОКНО */}
      <AnimatePresence>
        {selected && (
          <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
            style={{ position:"fixed", inset:0, zIndex:1000, background:"rgba(0,0,0,.85)", backdropFilter:"blur(20px)",
              display:"flex", alignItems:"center", justifyContent:"center", padding:"16px" }}
            onClick={() => setSelected(null)}>
            <motion.div initial={{ scale:.9, opacity:0, y:24 }} animate={{ scale:1, opacity:1, y:0 }} exit={{ scale:.9, opacity:0, y:24 }}
              transition={{ type:"spring", stiffness:220, damping:24 }}
              onClick={e => e.stopPropagation()}
              style={{ width:"100%", maxWidth:"520px", borderRadius:"24px", overflow:"hidden",
                background:"var(--bg-card)", border:"1px solid var(--border)", maxHeight:"90vh", overflowY:"auto", position:"relative" }}>
              <div style={{ height:"3px", background:"linear-gradient(90deg,#f0b429,#c8960c,rgba(200,150,12,.1))" }}/>
              <button onClick={() => setSelected(null)}
                style={{ position:"absolute", top:"16px", right:"16px", width:"34px", height:"34px", borderRadius:"10px",
                  display:"flex", alignItems:"center", justifyContent:"center",
                  background:"var(--bg-secondary)", border:"1px solid var(--border)", cursor:"pointer", color:"var(--text-muted)", zIndex:10 }}>
                <X size={15}/>
              </button>
              <div style={{ display:"flex", gap:"8px", padding:"16px 20px 0" }}>
                {(["info","courses"] as const).map(t => (
                  <button key={t} onClick={() => setTab(t)}
                    style={{ flex:1, padding:"10px", borderRadius:"14px", fontSize:"13px", fontWeight:700,
                      background: tab===t ? "linear-gradient(135deg,#f0b429,#c8960c)" : "var(--bg-secondary)",
                      color: tab===t ? "white" : "var(--text-secondary)", border:"none", cursor:"pointer" }}>
                    {t==="info" ? "👤 О преподавателе" : `📚 Курсы (${trainerCourses(selected).length})`}
                  </button>
                ))}
              </div>
              <div style={{ padding:"20px" }}>
                <AnimatePresence mode="wait">
                  {tab==="info" && (
                    <motion.div key="info" initial={{ opacity:0, x:-16 }} animate={{ opacity:1, x:0 }} exit={{ opacity:0, x:16 }} transition={{ duration:.2 }}>
                      <div style={{ display:"flex", alignItems:"center", gap:"16px", marginBottom:"20px" }}>
                        <div style={{ width:"88px", height:"88px", borderRadius:"18px", overflow:"hidden", flexShrink:0,
                          background:"linear-gradient(135deg,rgba(200,150,12,.15),rgba(200,150,12,.05))", border:"2px solid var(--border)" }}>
                          {selected.photoUrl
                            ? <img src={selected.photoUrl} alt={selected.name} style={{ width:"100%", height:"100%", objectFit:"cover" }}/>
                            : <div style={{ width:"100%", height:"100%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"2.5rem" }}>👤</div>}
                        </div>
                        <div>
                          <h3 style={{ fontFamily:"'Playfair Display',serif", fontSize:"1.5rem", fontWeight:700, color:"var(--text-primary)", marginBottom:"4px" }}>{selected.name}</h3>
                          <p style={{ color:"var(--gold)", fontSize:".9rem", fontWeight:600 }}>{selected.title}</p>
                        </div>
                      </div>
                      <p style={{ color:"var(--text-secondary)", fontSize:".9rem", lineHeight:1.7, marginBottom:"20px" }}>{selected.description}</p>
                      {selected.achievements?.length > 0 && (
                        <div style={{ marginBottom:"24px" }}>
                          <p style={{ fontSize:"11px", fontWeight:700, letterSpacing:".1em", textTransform:"uppercase", color:"var(--text-muted)", marginBottom:"10px" }}>ДОСТИЖЕНИЯ</p>
                          <div style={{ display:"flex", flexWrap:"wrap", gap:"8px" }}>
                            {selected.achievements.map((a: string, i: number) => (
                              <div key={i} style={{ display:"flex", alignItems:"center", gap:"6px", padding:"6px 14px", borderRadius:"10px", fontSize:"13px",
                                background:"rgba(200,150,12,.08)", border:"1px solid rgba(200,150,12,.2)", color:"var(--gold)" }}>
                                <Star size={11} fill="currentColor"/> {a}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      <div style={{ display:"flex", gap:"10px" }}>
                        <motion.button onClick={() => setTab("courses")} whileHover={{ scale:1.02 }} whileTap={{ scale:.97 }}
                          style={{ flex:1, padding:"13px", borderRadius:"14px", fontSize:"14px", fontWeight:600,
                            background:"var(--bg-secondary)", border:"1px solid var(--border)", color:"var(--text-primary)", cursor:"pointer" }}>
                          <BookOpen size={15} style={{ display:"inline", marginRight:"6px" }}/> Курсы тренера
                        </motion.button>
                        <motion.a href={`https://wa.me/${WA}?text=${encodeURIComponent(`Здравствуйте! Хочу записаться к тренеру ${selected.name}`)}`}
                          target="_blank" rel="noopener noreferrer" whileHover={{ scale:1.02 }} whileTap={{ scale:.97 }}
                          style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center", gap:"6px",
                            padding:"13px", borderRadius:"14px", fontWeight:700, color:"white",
                            background:"linear-gradient(135deg,#f0b429,#c8960c)", textDecoration:"none", fontSize:"14px" }}>
                          <MessageCircle size={15}/> Записаться
                        </motion.a>
                      </div>
                    </motion.div>
                  )}
                  {tab==="courses" && (
                    <motion.div key="courses" initial={{ opacity:0, x:16 }} animate={{ opacity:1, x:0 }} exit={{ opacity:0, x:-16 }} transition={{ duration:.2 }}>
                      <h4 style={{ fontFamily:"'Playfair Display',serif", fontWeight:700, marginBottom:"16px", color:"var(--text-primary)", fontSize:"1.1rem" }}>
                        Курсы: {selected.name}
                      </h4>
                      {trainerCourses(selected).length === 0 ? (
                        <div style={{ textAlign:"center", padding:"40px 20px", borderRadius:"16px", background:"var(--bg-secondary)" }}>
                          <BookOpen size={40} style={{ color:"var(--text-muted)", opacity:.3, margin:"0 auto 12px" }}/>
                          <p style={{ fontWeight:600, color:"var(--text-muted)", marginBottom:"6px" }}>Курсы пока не добавлены</p>
                          <p style={{ fontSize:".8rem", color:"var(--text-muted)", marginBottom:"16px" }}>Преподаватель добавит курсы в своём личном кабинете</p>
                          <motion.a href={`https://wa.me/${WA}?text=${encodeURIComponent(`Здравствуйте! Хочу узнать о курсах тренера ${selected.name}`)}`}
                            target="_blank" rel="noopener noreferrer"
                            style={{ display:"inline-flex", alignItems:"center", gap:"6px", padding:"10px 20px", borderRadius:"12px",
                              fontWeight:700, color:"white", background:"linear-gradient(135deg,#f0b429,#c8960c)", textDecoration:"none", fontSize:"13px" }}>
                            <MessageCircle size={13}/> Уточнить в WhatsApp
                          </motion.a>
                        </div>
                      ) : (
                        <div style={{ display:"flex", flexDirection:"column", gap:"12px" }}>
                          {trainerCourses(selected).map((course, i) => (
                            <motion.div key={course.id} initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} transition={{ delay:i*.06 }}
                              style={{ borderRadius:"16px", overflow:"hidden", background:"var(--bg-secondary)", border:"1px solid var(--border)" }}>
                              {course.imageUrl && (
                                <div style={{ overflow:"hidden", position:"relative" }}>
                                  {isYoutubeUrl(course.imageUrl) ? (
                                    <div style={{ position:"relative", paddingBottom:"56.25%", background:"#000" }}>
                                      <iframe src={(toYoutubeEmbed(course.imageUrl)||"") + "?rel=0&modestbranding=1"}
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                        allowFullScreen style={{ position:"absolute", top:0, left:0, width:"100%", height:"100%", border:"none" }}/>
                                    </div>
                                  ) : course.imageUrl.match(/\.(mp4|webm|mov)/i) ? (
                                    <div style={{ height:"130px", position:"relative" }}>
                                      <video src={course.imageUrl} style={{ width:"100%", height:"100%", objectFit:"cover" }}/>
                                      <div style={{ position:"absolute", inset:0, background:"rgba(0,0,0,.4)", display:"flex", alignItems:"center", justifyContent:"center" }}>
                                        <div style={{ width:"44px", height:"44px", borderRadius:"50%", background:"rgba(240,180,41,.9)", display:"flex", alignItems:"center", justifyContent:"center" }}>
                                          <Play size={18} fill="white" style={{ color:"white", marginLeft:"2px" }}/>
                                        </div>
                                      </div>
                                    </div>
                                  ) : (
                                    <img src={course.imageUrl} alt={course.title} style={{ width:"100%", height:"130px", objectFit:"cover" }}/>
                                  )}
                                </div>
                              )}
                              <div style={{ padding:"14px" }}>
                                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:"10px", marginBottom:"8px" }}>
                                  <h5 style={{ fontFamily:"'Playfair Display',serif", fontWeight:700, fontSize:"1rem", color:"var(--text-primary)", flex:1, lineHeight:1.3 }}>{course.title}</h5>
                                  <div style={{ textAlign:"right", flexShrink:0 }}>
                                    <div style={{ fontFamily:"'Playfair Display',serif", fontWeight:700, fontSize:"1.3rem", color:"var(--gold)" }}>{course.price?.toLocaleString()} ₸</div>
                                    <div style={{ fontSize:"11px", color:"var(--text-muted)" }}>в месяц</div>
                                  </div>
                                </div>
                                <div style={{ display:"flex", gap:"6px", flexWrap:"wrap", marginBottom:"8px" }}>
                                  <span style={{ padding:"3px 10px", borderRadius:"999px", fontSize:"12px", fontWeight:700, background:"rgba(200,150,12,.12)", color:"var(--gold)" }}>👶 {course.ageGroup} лет</span>
                                  {course.lessonsCount && <span style={{ display:"flex", alignItems:"center", gap:"4px", fontSize:"12px", color:"var(--text-muted)" }}><Clock size={11}/> {course.lessonsCount} уроков</span>}
                                  <span style={{ padding:"3px 10px", borderRadius:"999px", fontSize:"12px", background:"var(--bg-card)", color:"var(--text-muted)" }}>
                                    {course.level==="beginner"?"Начальный":course.level==="intermediate"?"Средний":"Продвинутый"}
                                  </span>
                                </div>
                                {course.description && <p style={{ fontSize:"13px", color:"var(--text-muted)", marginBottom:"12px", display:"-webkit-box", WebkitLineClamp:2, WebkitBoxOrient:"vertical", overflow:"hidden" }}>{course.description}</p>}
                                <motion.a href={`https://wa.me/${WA}?text=${waMsg(selected, course)}`}
                                  target="_blank" rel="noopener noreferrer"
                                  whileHover={{ scale:1.02, boxShadow:"0 10px 36px rgba(200,150,12,.55)" }} whileTap={{ scale:.97 }}
                                  style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:"8px", width:"100%", padding:"13px",
                                    borderRadius:"14px", fontWeight:700, color:"white", background:"linear-gradient(135deg,#f0b429,#c8960c)",
                                    textDecoration:"none", fontSize:"14px", boxShadow:"0 4px 20px rgba(200,150,12,.3)" }}>
                                  <ShoppingCart size={16}/> Купить курс — {course.price?.toLocaleString()} ₸/мес
                                </motion.a>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      )}
                      <div style={{ marginTop:"14px", paddingTop:"14px", borderTop:"1px solid var(--border)" }}>
                        <motion.a href={`https://wa.me/${WA}?text=${encodeURIComponent(`Здравствуйте! Хочу узнать о курсах тренера ${selected.name}`)}`}
                          target="_blank" rel="noopener noreferrer" whileHover={{ scale:1.01 }}
                          style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:"8px", width:"100%", padding:"11px", borderRadius:"12px",
                            fontSize:"13px", fontWeight:600, textDecoration:"none", background:"rgba(37,211,102,.08)", border:"1px solid rgba(37,211,102,.25)", color:"#25d366" }}>
                          <MessageCircle size={14}/> Задать вопрос в WhatsApp
                        </motion.a>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
