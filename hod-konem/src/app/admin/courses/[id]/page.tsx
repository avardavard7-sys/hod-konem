"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { doc, getDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Course, Module, Lesson } from "@/types";
import { motion } from "framer-motion";
import { ArrowLeft, Plus, Trash2, Save, RefreshCw, ChevronDown, ChevronRight } from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import ChessBoard from "@/components/chess/ChessBoard";
import Link from "next/link";
import toast from "react-hot-toast";

export default function AdminCourseLessonsPage() {
  const params = useParams();
  const router = useRouter();
  const [course, setCourse] = useState<Course | null>(null);
  const [saving, setSaving] = useState(false);
  const [activeLesson, setActiveLesson] = useState<{ moduleId: string; lesson: Lesson } | null>(null);
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());

  useEffect(() => {
    const load = async () => {
      const snap = await getDoc(doc(db, "courses", params.id as string));
      if (snap.exists()) {
        const c = { id: snap.id, ...snap.data() } as Course;
        if (!c.modules) c.modules = [];
        setCourse(c);
        if (c.modules[0]) setExpandedModules(new Set([c.modules[0].id]));
      }
    };
    if (params.id) load();
  }, [params.id]);

  const save = async () => {
    if (!course) return;
    setSaving(true);
    try {
      await updateDoc(doc(db, "courses", course.id), {
        modules: course.modules,
        lessonsCount: course.modules.reduce((s, m) => s + (m.lessons?.length || 0), 0),
        updatedAt: serverTimestamp(),
      });
      toast.success("Сохранено!");
    } catch { toast.error("Ошибка"); }
    finally { setSaving(false); }
  };

  const addModule = () => {
    if (!course) return;
    const newModule: Module = { id: uuidv4(), title: "Новый модуль", order: course.modules.length, lessons: [] };
    setCourse({ ...course, modules: [...course.modules, newModule] });
    setExpandedModules((prev) => new Set([...prev, newModule.id]));
  };

  const updateModuleTitle = (moduleId: string, title: string) => {
    if (!course) return;
    setCourse({ ...course, modules: course.modules.map((m) => m.id === moduleId ? { ...m, title } : m) });
  };

  const removeModule = (moduleId: string) => {
    if (!course || !confirm("Удалить модуль со всеми уроками?")) return;
    setCourse({ ...course, modules: course.modules.filter((m) => m.id !== moduleId) });
    if (activeLesson?.moduleId === moduleId) setActiveLesson(null);
  };

  const addLesson = (moduleId: string) => {
    if (!course) return;
    const newLesson: Lesson = {
      id: uuidv4(), title: "Новый урок", order: 0,
      content: "", videoUrl: "", hasHomework: false,
    };
    setCourse({
      ...course,
      modules: course.modules.map((m) =>
        m.id === moduleId ? { ...m, lessons: [...(m.lessons || []), newLesson] } : m
      ),
    });
    setActiveLesson({ moduleId, lesson: newLesson });
  };

  const updateLesson = (moduleId: string, updatedLesson: Lesson) => {
    if (!course) return;
    setCourse({
      ...course,
      modules: course.modules.map((m) =>
        m.id === moduleId
          ? { ...m, lessons: m.lessons.map((l) => l.id === updatedLesson.id ? updatedLesson : l) }
          : m
      ),
    });
    setActiveLesson({ moduleId, lesson: updatedLesson });
  };

  const removeLesson = (moduleId: string, lessonId: string) => {
    if (!course || !confirm("Удалить урок?")) return;
    setCourse({
      ...course,
      modules: course.modules.map((m) =>
        m.id === moduleId ? { ...m, lessons: m.lessons.filter((l) => l.id !== lessonId) } : m
      ),
    });
    if (activeLesson?.lesson.id === lessonId) setActiveLesson(null);
  };

  if (!course) return <div className="flex justify-center py-20"><div className="text-4xl animate-float">♟</div></div>;

  const al = activeLesson;

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <Link href="/admin/courses" className="flex items-center gap-1 text-sm" style={{ color: "var(--text-muted)" }}>
            <ArrowLeft size={15} /> Курсы
          </Link>
          <span style={{ color: "var(--text-muted)" }}>/</span>
          <h1 className="font-display font-bold text-xl" style={{ color: "var(--text-primary)" }}>{course.title}</h1>
        </div>
        <motion.button onClick={save} disabled={saving}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-60"
          style={{ background: "linear-gradient(135deg,#f59e0b,#d97706)" }}
          whileHover={!saving ? { scale: 1.02 } : {}} whileTap={!saving ? { scale: 0.98 } : {}}>
          {saving ? <RefreshCw size={15} className="animate-spin" /> : <Save size={15} />}
          {saving ? "Сохранение..." : "Сохранить всё"}
        </motion.button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Modules/Lessons tree */}
        <div className="lg:col-span-1">
          <div className="rounded-2xl overflow-hidden" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
            <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: "var(--border)" }}>
              <span className="font-bold text-sm" style={{ color: "var(--text-primary)" }}>Структура курса</span>
              <button onClick={addModule} className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg font-medium text-white" style={{ background: "linear-gradient(135deg,#f59e0b,#d97706)" }}>
                <Plus size={12} /> Модуль
              </button>
            </div>
            <div className="p-2 max-h-[70vh] overflow-y-auto">
              {course.modules.length === 0 && (
                <p className="text-center py-8 text-sm" style={{ color: "var(--text-muted)" }}>Добавьте первый модуль</p>
              )}
              {course.modules.map((module) => (
                <div key={module.id} className="mb-1">
                  <div className="flex items-center gap-1">
                    <button onClick={() => setExpandedModules((p) => { const n = new Set(p); n.has(module.id) ? n.delete(module.id) : n.add(module.id); return n; })}
                      className="p-1" style={{ color: "var(--text-muted)" }}>
                      {expandedModules.has(module.id) ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    </button>
                    <input value={module.title} onChange={(e) => updateModuleTitle(module.id, e.target.value)}
                      className="flex-1 px-2 py-1.5 rounded-lg text-sm font-semibold outline-none"
                      style={{ background: "transparent", color: "var(--text-primary)" }} />
                    <button onClick={() => addLesson(module.id)} className="p-1 text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg">
                      <Plus size={13} />
                    </button>
                    <button onClick={() => removeModule(module.id)} className="p-1 text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg">
                      <Trash2 size={13} />
                    </button>
                  </div>
                  {expandedModules.has(module.id) && (
                    <div className="ml-6 space-y-0.5 mt-0.5">
                      {module.lessons?.map((lesson) => (
                        <div key={lesson.id}
                          className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer group ${activeLesson?.lesson.id === lesson.id ? "bg-gold-50 dark:bg-gold-900/20" : "hover:bg-[var(--bg-secondary)]"}`}
                          onClick={() => setActiveLesson({ moduleId: module.id, lesson })}>
                          <span className="flex-1 text-sm truncate" style={{ color: activeLesson?.lesson.id === lesson.id ? "#b45309" : "var(--text-secondary)" }}>
                            {lesson.title}
                          </span>
                          <button onClick={(e) => { e.stopPropagation(); removeLesson(module.id, lesson.id); }}
                            className="opacity-0 group-hover:opacity-100 text-red-400 p-0.5 rounded">
                            <Trash2 size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Lesson editor */}
        <div className="lg:col-span-2">
          {al ? (
            <motion.div key={al.lesson.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="space-y-5">
              {/* Basic fields */}
              <div className="p-6 rounded-2xl space-y-4" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
                <h3 className="font-bold text-lg" style={{ color: "var(--text-primary)" }}>Настройки урока</h3>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: "var(--text-secondary)" }}>Название урока</label>
                  <input value={al.lesson.title} onChange={(e) => updateLesson(al.moduleId, { ...al.lesson, title: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl outline-none text-sm"
                    style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: "var(--text-secondary)" }}>URL видео (YouTube/Vimeo или прямая ссылка)</label>
                  <input value={al.lesson.videoUrl || ""} onChange={(e) => updateLesson(al.moduleId, { ...al.lesson, videoUrl: e.target.value })}
                    placeholder="https://youtube.com/watch?v=..."
                    className="w-full px-4 py-3 rounded-xl outline-none text-sm"
                    style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: "var(--text-secondary)" }}>Текстовый материал урока</label>
                  <textarea value={al.lesson.content || ""} onChange={(e) => updateLesson(al.moduleId, { ...al.lesson, content: e.target.value })} rows={6}
                    placeholder="Теоретический материал, объяснения, советы..."
                    className="w-full px-4 py-3 rounded-xl outline-none text-sm resize-none"
                    style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
                </div>
              </div>

              {/* Chess board */}
              <div className="p-6 rounded-2xl space-y-4" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
                <h3 className="font-bold text-lg" style={{ color: "var(--text-primary)" }}>♟ Шахматная доска</h3>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: "var(--text-secondary)" }}>FEN позиции (необязательно)</label>
                  <input value={al.lesson.boardFen || ""} onChange={(e) => updateLesson(al.moduleId, { ...al.lesson, boardFen: e.target.value })}
                    placeholder="rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
                    className="w-full px-4 py-3 rounded-xl outline-none text-sm font-mono"
                    style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: "var(--text-secondary)" }}>Описание задания на доске</label>
                  <input value={al.lesson.boardTask || ""} onChange={(e) => updateLesson(al.moduleId, { ...al.lesson, boardTask: e.target.value })}
                    placeholder="Найдите мат в 2 хода / Найдите лучший ход для белых..."
                    className="w-full px-4 py-3 rounded-xl outline-none text-sm"
                    style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
                </div>
                {al.lesson.boardFen && (
                  <div className="flex justify-center">
                    <ChessBoard initialFen={al.lesson.boardFen} task={al.lesson.boardTask} readOnly showControls={false} />
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: "var(--text-secondary)" }}>PGN партии (вставьте текст)</label>
                  <textarea value={al.lesson.pgn || ""} onChange={(e) => updateLesson(al.moduleId, { ...al.lesson, pgn: e.target.value })} rows={4}
                    placeholder={'[Event "Example"]\n1. e4 e5 2. Nf3 Nc6 ...'}
                    className="w-full px-4 py-3 rounded-xl outline-none text-sm resize-none font-mono"
                    style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
                </div>
              </div>

              {/* Homework */}
              <div className="p-6 rounded-2xl space-y-4" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-lg" style={{ color: "var(--text-primary)" }}>📝 Домашнее задание</h3>
                  <button onClick={() => updateLesson(al.moduleId, { ...al.lesson, hasHomework: !al.lesson.hasHomework })}
                    className={`w-12 h-6 rounded-full transition-all relative ${al.lesson.hasHomework ? "bg-gold-500" : "bg-gray-300 dark:bg-gray-600"}`}>
                    <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${al.lesson.hasHomework ? "left-7" : "left-1"}`} />
                  </button>
                </div>
                {al.lesson.hasHomework && (
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: "var(--text-secondary)" }}>Описание домашнего задания</label>
                    <textarea value={al.lesson.homeworkDescription || ""} onChange={(e) => updateLesson(al.moduleId, { ...al.lesson, homeworkDescription: e.target.value })} rows={3}
                      placeholder="Что должен сделать ученик? Проанализируйте партию, решите задачи..."
                      className="w-full px-4 py-3 rounded-xl outline-none text-sm resize-none"
                      style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
                  </div>
                )}
              </div>
            </motion.div>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 rounded-2xl" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
              <div className="text-5xl mb-4">👈</div>
              <p className="font-display font-bold text-lg" style={{ color: "var(--text-primary)" }}>Выберите урок</p>
              <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>Или создайте новый модуль и урок</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
