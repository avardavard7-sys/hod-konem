"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { doc, getDoc, collection, query, where, getDocs, addDoc, serverTimestamp, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/auth-context";
import { Course, Lesson, Homework } from "@/types";
import MainLayout from "@/components/layout/MainLayout";
import ChessBoard from "@/components/chess/ChessBoard";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronRight, CheckCircle, Circle, Send, Lock, MessageCircle, BookOpen } from "lucide-react";
import toast from "react-hot-toast";

export default function CoursePage() {
  const params = useParams();
  const router = useRouter();
  const { user, userProfile } = useAuth();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasAccess, setHasAccess] = useState(false);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());
  const [completedLessons, setCompletedLessons] = useState<Set<string>>(new Set());
  const [hwText, setHwText] = useState("");
  const [hwSubmitting, setHwSubmitting] = useState(false);
  const [lessonHw, setLessonHw] = useState<Homework | null>(null);
  const [comments, setComments] = useState<{ id: string; text: string; userName: string; createdAt: unknown }[]>([]);
  const [commentText, setCommentText] = useState("");

  useEffect(() => {
    const load = async () => {
      const snap = await getDoc(doc(db, "courses", params.id as string));
      if (!snap.exists()) { router.push("/catalog"); return; }
      const c = { id: snap.id, ...snap.data() } as Course;
      setCourse(c);
      if (userProfile) {
        const access = userProfile.courseAccess?.includes(c.id) || userProfile.role === "admin" || userProfile.role === "curator";
        setHasAccess(access);
        if (access && c.modules?.[0]?.lessons?.[0]) {
          const firstLesson = c.modules[0].lessons[0];
          setActiveLesson(firstLesson);
          setExpandedModules(new Set([c.modules[0].id]));
        }
      }
      setLoading(false);
    };
    if (params.id) load();
  }, [params.id, userProfile, router]);

  useEffect(() => {
    if (!activeLesson || !user) return;
    // Load homework for this lesson
    const q = query(collection(db, "homework"),
      where("lessonId", "==", activeLesson.id),
      where("studentId", "==", user.uid));
    getDocs(q).then((snap) => {
      setLessonHw(snap.empty ? null : { id: snap.docs[0].id, ...snap.docs[0].data() } as Homework);
    });
    // Load comments
    const cq = query(collection(db, "lessonComments"), where("lessonId", "==", activeLesson.id));
    const unsub = onSnapshot(cq, (snap) => {
      setComments(snap.docs.map((d) => ({ id: d.id, ...d.data() } as { id: string; text: string; userName: string; createdAt: unknown })));
    });
    return unsub;
  }, [activeLesson, user]);

  const toggleModule = (id: string) => {
    setExpandedModules((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const markComplete = (lessonId: string) => {
    setCompletedLessons((prev) => new Set([...prev, lessonId]));
    toast.success("Урок отмечен как пройденный! ✅");
  };

  const submitHomework = async () => {
    if (!hwText.trim() || !activeLesson || !user || !course) return;
    setHwSubmitting(true);
    try {
      await addDoc(collection(db, "homework"), {
        lessonId: activeLesson.id,
        courseId: course.id,
        studentId: user.uid,
        studentName: userProfile?.displayName || "Ученик",
        content: hwText,
        submittedAt: serverTimestamp(),
        status: "pending",
      });
      toast.success("Домашнее задание отправлено куратору!");
      setHwText("");
      setLessonHw({ lessonId: activeLesson.id, courseId: course.id, studentId: user.uid, studentName: "", content: hwText, submittedAt: new Date(), status: "pending", id: "" });
    } catch { toast.error("Ошибка отправки"); }
    finally { setHwSubmitting(false); }
  };

  const submitComment = async () => {
    if (!commentText.trim() || !activeLesson || !user) return;
    try {
      await addDoc(collection(db, "lessonComments"), {
        lessonId: activeLesson.id,
        userId: user.uid,
        userName: userProfile?.displayName || "Ученик",
        text: commentText,
        createdAt: serverTimestamp(),
      });
      setCommentText("");
    } catch { toast.error("Ошибка"); }
  };

  const totalLessons = course?.modules?.reduce((sum, m) => sum + (m.lessons?.length || 0), 0) || 0;
  const progress = totalLessons > 0 ? Math.round((completedLessons.size / totalLessons) * 100) : 0;

  if (loading) return (
    <MainLayout>
      <div className="flex justify-center py-32"><div className="text-5xl animate-float">♟</div></div>
    </MainLayout>
  );

  if (!course) return null;

  // No access view
  if (!hasAccess) return (
    <MainLayout>
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="text-6xl mb-6">🔒</div>
        <h1 className="font-display font-bold text-3xl mb-3" style={{ color: "var(--text-primary)" }}>{course.title}</h1>
        <p className="text-lg mb-8" style={{ color: "var(--text-secondary)" }}>У вас пока нет доступа к этому курсу. Свяжитесь с менеджером для получения доступа после оплаты.</p>
        <a href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}?text=${encodeURIComponent(`Хочу купить курс "${course.title}"`)}`}
          target="_blank" rel="noopener noreferrer"
          className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl font-bold text-white text-lg"
          style={{ background: "linear-gradient(135deg,#25d366,#128c7e)" }}>
          <MessageCircle size={20} /> Купить курс в WhatsApp — {course.price?.toLocaleString("ru-KZ")} ₸
        </a>
      </div>
    </MainLayout>
  );

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-display font-bold text-2xl lg:text-3xl mb-2" style={{ color: "var(--text-primary)" }}>{course.title}</h1>
          {/* Progress bar */}
          <div className="flex items-center gap-4 mt-3">
            <div className="flex-1 h-2 rounded-full" style={{ background: "var(--border)" }}>
              <motion.div className="h-full rounded-full" style={{ background: "linear-gradient(90deg,#f59e0b,#d97706)" }}
                initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 0.8 }} />
            </div>
            <span className="text-sm font-semibold whitespace-nowrap" style={{ color: "var(--text-secondary)" }}>
              {progress}% — {completedLessons.size}/{totalLessons} уроков
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Sidebar — lessons list */}
          <div className="lg:col-span-1">
            <div className="rounded-2xl overflow-hidden sticky top-24" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
              <div className="p-4 border-b" style={{ borderColor: "var(--border)" }}>
                <h2 className="font-bold" style={{ color: "var(--text-primary)" }}>Содержание курса</h2>
              </div>
              <div className="overflow-y-auto max-h-[70vh]">
                {course.modules?.length > 0 ? course.modules.map((module) => (
                  <div key={module.id}>
                    <button onClick={() => toggleModule(module.id)}
                      className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold transition-all hover:bg-[var(--bg-secondary)]"
                      style={{ color: "var(--text-primary)" }}>
                      <span>{module.title}</span>
                      {expandedModules.has(module.id) ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                    </button>
                    <AnimatePresence>
                      {expandedModules.has(module.id) && (
                        <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                          {module.lessons?.map((lesson) => (
                            <button key={lesson.id}
                              onClick={() => setActiveLesson(lesson)}
                              className={`w-full flex items-center gap-3 px-5 py-3 text-sm text-left transition-all ${activeLesson?.id === lesson.id ? "bg-gold-50 dark:bg-gold-900/20" : "hover:bg-[var(--bg-secondary)]"}`}>
                              {completedLessons.has(lesson.id)
                                ? <CheckCircle size={15} className="text-green-500 shrink-0" />
                                : <Circle size={15} className="shrink-0" style={{ color: "var(--text-muted)" }} />}
                              <span style={{ color: activeLesson?.id === lesson.id ? "#b45309" : "var(--text-secondary)" }}>{lesson.title}</span>
                            </button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )) : (
                  <div className="p-6 text-center">
                    <BookOpen size={30} className="mx-auto mb-2 opacity-30" style={{ color: "var(--text-muted)" }} />
                    <p className="text-sm" style={{ color: "var(--text-muted)" }}>Уроки ещё добавляются</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">
            {activeLesson ? (
              <motion.div key={activeLesson.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                {/* Lesson title */}
                <div className="p-6 rounded-2xl" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
                  <h2 className="font-display font-bold text-2xl mb-4" style={{ color: "var(--text-primary)" }}>{activeLesson.title}</h2>

                  {/* Video */}
                  {activeLesson.videoUrl && (
                    <div className="mb-6 rounded-xl overflow-hidden aspect-video">
                      {activeLesson.videoUrl.includes("youtube") || activeLesson.videoUrl.includes("youtu.be") ? (
                        <iframe src={activeLesson.videoUrl.replace("watch?v=", "embed/")} className="w-full h-full" allowFullScreen title={activeLesson.title} />
                      ) : activeLesson.videoUrl.includes("vimeo") ? (
                        <iframe src={activeLesson.videoUrl.replace("vimeo.com/", "player.vimeo.com/video/")} className="w-full h-full" allowFullScreen title={activeLesson.title} />
                      ) : (
                        <video src={activeLesson.videoUrl} controls className="w-full h-full" />
                      )}
                    </div>
                  )}

                  {/* Text content */}
                  {activeLesson.content && (
                    <div className="prose max-w-none mb-6 leading-relaxed whitespace-pre-wrap" style={{ color: "var(--text-primary)" }}>
                      {activeLesson.content}
                    </div>
                  )}

                  {/* Mark complete */}
                  {!completedLessons.has(activeLesson.id) && (
                    <motion.button onClick={() => markComplete(activeLesson.id)}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm text-white"
                      style={{ background: "linear-gradient(135deg,#22c55e,#16a34a)" }}
                      whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                      <CheckCircle size={16} /> Отметить урок как пройденный
                    </motion.button>
                  )}
                  {completedLessons.has(activeLesson.id) && (
                    <div className="flex items-center gap-2 text-green-500 text-sm font-semibold">
                      <CheckCircle size={16} /> Урок пройден!
                    </div>
                  )}
                </div>

                {/* Chess board */}
                {activeLesson.boardFen && (
                  <div className="p-6 rounded-2xl" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
                    <h3 className="font-bold text-lg mb-4" style={{ color: "var(--text-primary)" }}>🎯 Интерактивное задание</h3>
                    <div className="flex justify-center">
                      <ChessBoard initialFen={activeLesson.boardFen} task={activeLesson.boardTask} showControls />
                    </div>
                  </div>
                )}

                {/* PGN */}
                {activeLesson.pgn && (
                  <div className="p-6 rounded-2xl" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
                    <h3 className="font-bold text-lg mb-3" style={{ color: "var(--text-primary)" }}>📄 PGN партии</h3>
                    <pre className="text-xs p-4 rounded-xl overflow-x-auto" style={{ background: "var(--bg-secondary)", color: "var(--text-secondary)" }}>
                      {activeLesson.pgn}
                    </pre>
                  </div>
                )}

                {/* Homework */}
                {activeLesson.hasHomework && (
                  <div className="p-6 rounded-2xl" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
                    <h3 className="font-bold text-lg mb-2" style={{ color: "var(--text-primary)" }}>📝 Домашнее задание</h3>
                    {activeLesson.homeworkDescription && (
                      <p className="text-sm mb-4" style={{ color: "var(--text-secondary)" }}>{activeLesson.homeworkDescription}</p>
                    )}
                    {lessonHw ? (
                      <div className="p-4 rounded-xl" style={{ background: "var(--bg-secondary)" }}>
                        <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold mb-3 ${lessonHw.status === "approved" ? "text-green-600 bg-green-100 dark:bg-green-900/30" : lessonHw.status === "reviewed" ? "text-blue-600 bg-blue-100 dark:bg-blue-900/30" : "text-gold-600 bg-gold-100 dark:bg-gold-900/30"}`}>
                          {lessonHw.status === "approved" ? "✅ Принято" : lessonHw.status === "reviewed" ? "👀 Проверяется" : "⏳ Ожидает проверки"}
                        </div>
                        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>{lessonHw.content}</p>
                        {lessonHw.curatorComment && (
                          <div className="mt-3 p-3 rounded-lg border-l-2 border-gold-400">
                            <p className="text-xs font-semibold mb-1 text-gold-600">Комментарий куратора:</p>
                            <p className="text-sm" style={{ color: "var(--text-primary)" }}>{lessonHw.curatorComment}</p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <textarea value={hwText} onChange={(e) => setHwText(e.target.value)} rows={4}
                          placeholder="Напишите ответ, ссылку на партию или описание выполненного задания..."
                          className="w-full px-4 py-3 rounded-xl outline-none text-sm resize-none"
                          style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
                        <motion.button onClick={submitHomework} disabled={!hwText.trim() || hwSubmitting}
                          className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm text-white disabled:opacity-50"
                          style={{ background: "linear-gradient(135deg,#f59e0b,#d97706)" }}
                          whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                          <Send size={14} /> {hwSubmitting ? "Отправка..." : "Отправить куратору"}
                        </motion.button>
                      </div>
                    )}
                  </div>
                )}

                {/* Comments */}
                <div className="p-6 rounded-2xl" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
                  <h3 className="font-bold text-lg mb-4" style={{ color: "var(--text-primary)" }}>💬 Обсуждение урока</h3>
                  <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
                    {comments.length === 0 && (
                      <p className="text-sm text-center py-4" style={{ color: "var(--text-muted)" }}>Первым задайте вопрос тренеру</p>
                    )}
                    {comments.map((c) => (
                      <div key={c.id} className="flex gap-3">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold shrink-0" style={{ background: "linear-gradient(135deg,#f59e0b,#d97706)" }}>
                          {c.userName?.charAt(0)}
                        </div>
                        <div className="flex-1 p-3 rounded-xl text-sm" style={{ background: "var(--bg-secondary)" }}>
                          <span className="font-semibold mr-2" style={{ color: "var(--text-primary)" }}>{c.userName}</span>
                          <span style={{ color: "var(--text-secondary)" }}>{c.text}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input value={commentText} onChange={(e) => setCommentText(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && submitComment()}
                      placeholder="Задайте вопрос тренеру..."
                      className="flex-1 px-4 py-3 rounded-xl outline-none text-sm"
                      style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
                    <motion.button onClick={submitComment} disabled={!commentText.trim()}
                      className="px-4 py-3 rounded-xl text-white disabled:opacity-40"
                      style={{ background: "linear-gradient(135deg,#f59e0b,#d97706)" }}
                      whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
                      <Send size={15} />
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 rounded-2xl" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
                <div className="text-5xl mb-4">👈</div>
                <p className="font-display font-bold text-xl mb-2" style={{ color: "var(--text-primary)" }}>Выберите урок</p>
                <p className="text-sm" style={{ color: "var(--text-muted)" }}>Нажмите на урок в списке слева</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
