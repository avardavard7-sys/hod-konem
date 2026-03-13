"use client";

import { useState, useEffect } from "react";
import { collection, query, where, getDocs, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Course } from "@/types";
import MainLayout from "@/components/layout/MainLayout";
import { motion } from "framer-motion";
import { BookOpen, Filter, Search, MessageCircle } from "lucide-react";

const ageGroups = [
  { value: "", label: "Все возрасты" },
  { value: "4-6", label: "4–6 лет" },
  { value: "7-10", label: "7–10 лет" },
  { value: "10-13", label: "10–13 лет" },
  { value: "13-16", label: "13–16 лет" },
  { value: "18+", label: "18+" },
];

const levels = [
  { value: "", label: "Все уровни" },
  { value: "beginner", label: "Начинающий" },
  { value: "intermediate", label: "Средний" },
  { value: "advanced", label: "Продвинутый" },
];

const levelColors: Record<string, string> = {
  beginner: "#22c55e",
  intermediate: "#f59e0b",
  advanced: "#ef4444",
};

const levelLabels: Record<string, string> = {
  beginner: "Начинающий",
  intermediate: "Средний",
  advanced: "Продвинутый",
};

export default function CatalogPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [filtered, setFiltered] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [ageFilter, setAgeFilter] = useState("");
  const [levelFilter, setLevelFilter] = useState("");

  useEffect(() => {
    const loadCourses = async () => {
      try {
        const q = query(
          collection(db, "courses"),
          where("published", "==", true)
        );
        const snap = await getDocs(q);
        const data = snap.docs.map(
          (d) => ({ id: d.id, ...d.data() } as Course)
        );
        setCourses(data);
        setFiltered(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadCourses();
  }, []);

  useEffect(() => {
    let result = courses;
    if (search)
      result = result.filter(
        (c) =>
          c.title.toLowerCase().includes(search.toLowerCase()) ||
          c.description.toLowerCase().includes(search.toLowerCase())
      );
    if (ageFilter) result = result.filter((c) => c.ageGroup === ageFilter);
    if (levelFilter) result = result.filter((c) => c.level === levelFilter);
    setFiltered(result);
  }, [search, ageFilter, levelFilter, courses]);

  return (
    <MainLayout>
      <section
        className="py-16 lg:py-24"
        style={{ background: "var(--bg-primary)" }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-12"
          >
            <div
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider mb-4"
              style={{
                background: "rgba(245,158,11,0.1)",
                border: "1px solid rgba(245,158,11,0.2)",
                color: "#b45309",
              }}
            >
              ♟ Программы обучения
            </div>
            <h1
              className="font-display text-4xl lg:text-5xl font-bold mb-3"
              style={{ color: "var(--text-primary)" }}
            >
              Каталог курсов
            </h1>
            <p className="text-lg" style={{ color: "var(--text-secondary)" }}>
              Выберите программу, подходящую для вашего ребёнка
            </p>
          </motion.div>

          {/* Filters */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="flex flex-wrap gap-3 mb-10"
          >
            {/* Search */}
            <div className="relative flex-1 min-w-[200px]">
              <Search
                size={15}
                className="absolute left-4 top-1/2 -translate-y-1/2"
                style={{ color: "var(--text-muted)" }}
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Поиск курсов..."
                className="w-full pl-11 pr-4 py-3 rounded-xl outline-none text-sm transition-all focus:ring-2 focus:ring-gold-400/30"
                style={{
                  background: "var(--bg-card)",
                  border: "1px solid var(--border)",
                  color: "var(--text-primary)",
                }}
              />
            </div>

            {/* Age filter */}
            <select
              value={ageFilter}
              onChange={(e) => setAgeFilter(e.target.value)}
              className="px-4 py-3 rounded-xl outline-none text-sm cursor-pointer"
              style={{
                background: "var(--bg-card)",
                border: "1px solid var(--border)",
                color: "var(--text-primary)",
              }}
            >
              {ageGroups.map((a) => (
                <option key={a.value} value={a.value}>
                  {a.label}
                </option>
              ))}
            </select>

            {/* Level filter */}
            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="px-4 py-3 rounded-xl outline-none text-sm cursor-pointer"
              style={{
                background: "var(--bg-card)",
                border: "1px solid var(--border)",
                color: "var(--text-primary)",
              }}
            >
              {levels.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.label}
                </option>
              ))}
            </select>
          </motion.div>

          {/* Count */}
          <p className="text-sm mb-6" style={{ color: "var(--text-muted)" }}>
            Найдено курсов: {filtered.length}
          </p>

          {/* Grid */}
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="text-4xl animate-float">♟</div>
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-5xl mb-4">🔍</div>
              <p
                className="text-lg font-display"
                style={{ color: "var(--text-secondary)" }}
              >
                Курсы не найдены
              </p>
              <p className="text-sm mt-2" style={{ color: "var(--text-muted)" }}>
                Попробуйте изменить параметры фильтра
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {filtered.map((course, i) => (
                <motion.div
                  key={course.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: i * 0.05 }}
                  whileHover={{ y: -6, transition: { duration: 0.2 } }}
                  className="rounded-2xl overflow-hidden flex flex-col"
                  style={{
                    background: "var(--bg-card)",
                    border: "1px solid var(--border)",
                  }}
                >
                  {/* Cover */}
                  <div
                    className="h-40 flex items-center justify-center text-5xl"
                    style={{
                      background: `linear-gradient(135deg, ${levelColors[course.level]}15, ${levelColors[course.level]}08)`,
                    }}
                  >
                    {course.ageGroup === "4-6" ? "🌱" :
                     course.ageGroup === "7-10" ? "⭐" :
                     course.ageGroup === "10-13" ? "🎯" : "🏆"}
                  </div>

                  <div className="p-5 flex flex-col flex-1">
                    <div className="flex items-center gap-2 mb-3">
                      <span
                        className="text-xs font-medium px-2 py-1 rounded-lg"
                        style={{
                          background: `${levelColors[course.level]}15`,
                          color: levelColors[course.level],
                        }}
                      >
                        {levelLabels[course.level]}
                      </span>
                      <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                        {course.ageGroup} лет
                      </span>
                    </div>

                    <h3
                      className="font-display font-bold text-base mb-2"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {course.title}
                    </h3>

                    <p
                      className="text-sm leading-relaxed mb-4 line-clamp-2 flex-1"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {course.description}
                    </p>

                    <div
                      className="flex items-center gap-3 text-xs mb-4"
                      style={{ color: "var(--text-muted)" }}
                    >
                      <div className="flex items-center gap-1">
                        <BookOpen size={12} />
                        {course.lessonsCount} уроков
                      </div>
                      <span
                        className="px-2 py-0.5 rounded text-xs"
                        style={{ background: "var(--bg-secondary)" }}
                      >
                        {course.topic}
                      </span>
                    </div>

                    <div className="flex items-center justify-between mt-auto">
                      <span
                        className="font-display font-bold text-xl"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {course.price.toLocaleString("ru-KZ")} ₸
                      </span>
                      <motion.a
                        href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}?text=${encodeURIComponent(`Хочу купить курс "${course.title}"`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-green-500 hover:bg-green-600 transition-colors"
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.96 }}
                      >
                        <MessageCircle size={13} />
                        Купить
                      </motion.a>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>
    </MainLayout>
  );
}
