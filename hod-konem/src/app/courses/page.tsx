"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getDocs, collection } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/auth-context";
import MainLayout from "@/components/layout/MainLayout";
import { motion } from "framer-motion";
import { BookOpen, ArrowRight, Lock, MessageCircle } from "lucide-react";
import { Course } from "@/types";
import Link from "next/link";

export default function MyCoursesPage() {
  const { user, userProfile, loading } = useAuth();
  const router = useRouter();
  const [courses, setCourses] = useState<Course[]>([]);
  const [allCourses, setAllCourses] = useState<Course[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(true);

  useEffect(() => {
    if (!loading && !user) router.push("/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (!userProfile) return;
    const load = async () => {
      const snap = await getDocs(collection(db, "courses"));
      const all = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Course)).filter((c) => c.published);
      setAllCourses(all);
      if (userProfile.role === "admin" || userProfile.role === "curator") {
        setCourses(all);
      } else {
        setCourses(all.filter((c) => userProfile.courseAccess?.includes(c.id)));
      }
      setLoadingCourses(false);
    };
    load();
  }, [userProfile]);

  if (loading || !userProfile) return (
    <MainLayout>
      <div className="flex justify-center py-32"><div className="text-5xl animate-float">♟</div></div>
    </MainLayout>
  );

  const levelColors: Record<string, string> = { beginner: "#22c55e", intermediate: "#f59e0b", advanced: "#ef4444" };

  return (
    <MainLayout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider mb-4"
            style={{ background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.2)", color: "#b45309" }}>
            ♟ Обучение
          </div>
          <h1 className="font-display font-bold text-4xl mb-2" style={{ color: "var(--text-primary)" }}>Мои курсы</h1>
          <p style={{ color: "var(--text-secondary)" }}>
            {courses.length > 0 ? `У вас ${courses.length} курс${courses.length === 1 ? "" : courses.length < 5 ? "а" : "ов"}` : "Курсы ещё не подключены"}
          </p>
        </motion.div>

        {loadingCourses ? (
          <div className="flex justify-center py-20"><div className="text-4xl animate-float">♟</div></div>
        ) : courses.length === 0 ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="text-center py-16 rounded-3xl" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
            <div className="text-6xl mb-5">🔒</div>
            <h2 className="font-display font-bold text-2xl mb-3" style={{ color: "var(--text-primary)" }}>У вас пока нет доступных курсов</h2>
            <p className="text-base mb-8 max-w-md mx-auto" style={{ color: "var(--text-secondary)" }}>
              Выберите курс в каталоге и свяжитесь с менеджером для получения доступа после оплаты
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link href="/catalog">
                <motion.button className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white"
                  style={{ background: "linear-gradient(135deg,#f59e0b,#d97706)" }}
                  whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                  <BookOpen size={16} /> Каталог курсов
                </motion.button>
              </Link>
              <a href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}?text=Хочу купить курс`} target="_blank" rel="noopener noreferrer">
                <motion.button className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white bg-green-500"
                  whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                  <MessageCircle size={16} /> WhatsApp менеджеру
                </motion.button>
              </a>
            </div>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {courses.map((course, i) => (
              <motion.div key={course.id} initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                whileHover={{ y: -5, transition: { duration: 0.2 } }}
                className="rounded-2xl overflow-hidden flex flex-col group"
                style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
                <div className="h-40 flex items-center justify-center text-5xl relative"
                  style={{ background: `linear-gradient(135deg,${levelColors[course.level] || "#f59e0b"}15,${levelColors[course.level] || "#f59e0b"}08)` }}>
                  {course.ageGroup === "4-6" ? "🌱" : course.ageGroup === "7-10" ? "⭐" : course.ageGroup === "10-13" ? "🎯" : "🏆"}
                  <div className="absolute top-3 right-3 px-2 py-1 rounded-lg text-xs font-semibold"
                    style={{ background: `${levelColors[course.level]}20`, color: levelColors[course.level] }}>
                    {course.topic}
                  </div>
                </div>
                <div className="p-5 flex flex-col flex-1">
                  <h3 className="font-display font-bold text-lg mb-2" style={{ color: "var(--text-primary)" }}>{course.title}</h3>
                  <p className="text-sm line-clamp-2 mb-4 flex-1" style={{ color: "var(--text-secondary)" }}>{course.description}</p>
                  <div className="flex items-center gap-3 text-xs mb-4" style={{ color: "var(--text-muted)" }}>
                    <span><BookOpen size={12} className="inline mr-1" />{course.lessonsCount} уроков</span>
                    <span>· {course.ageGroup} лет</span>
                  </div>
                  <Link href={`/courses/${course.id}`}>
                    <motion.button className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm text-white"
                      style={{ background: "linear-gradient(135deg,#f59e0b,#d97706)" }}
                      whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                      Перейти к курсу <ArrowRight size={15} />
                    </motion.button>
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
