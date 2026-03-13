"use client";

import { useState, useEffect } from "react";
import { collection, getDocs, query, where, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { motion } from "framer-motion";
import { Users, BookOpen, FileText, Star, GraduationCap, MapPin, TrendingUp, BarChart2 } from "lucide-react";
import CountUp from "react-countup";

interface DetailedStats {
  totalUsers: number;
  students: number;
  parents: number;
  curators: number;
  admins: number;
  totalCourses: number;
  publishedCourses: number;
  totalPosts: number;
  publishedPosts: number;
  totalReviews: number;
  publishedReviews: number;
  totalTrainers: number;
  totalBranches: number;
  usersWithCourses: number;
  ageGroups: Record<string, number>;
}

export default function AdminStatsPage() {
  const [stats, setStats] = useState<DetailedStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [usersSnap, coursesSnap, blogSnap, reviewsSnap, trainersSnap, branchesSnap] = await Promise.all([
          getDocs(collection(db, "users")),
          getDocs(collection(db, "courses")),
          getDocs(collection(db, "blog")),
          getDocs(collection(db, "reviews")),
          getDocs(collection(db, "trainers")),
          getDocs(collection(db, "branches")),
        ]);

        const users = usersSnap.docs.map((d) => d.data());
        const courses = coursesSnap.docs.map((d) => d.data());
        const posts = blogSnap.docs.map((d) => d.data());
        const reviews = reviewsSnap.docs.map((d) => d.data());

        const ageGroups: Record<string, number> = {};
        users.forEach((u) => {
          if (u.childAge) {
            let group = "18+";
            if (u.childAge <= 6) group = "4-6";
            else if (u.childAge <= 10) group = "7-10";
            else if (u.childAge <= 13) group = "10-13";
            else if (u.childAge <= 16) group = "13-16";
            ageGroups[group] = (ageGroups[group] || 0) + 1;
          }
        });

        setStats({
          totalUsers: usersSnap.size,
          students: users.filter((u) => u.role === "student").length,
          parents: users.filter((u) => u.role === "parent").length,
          curators: users.filter((u) => u.role === "curator").length,
          admins: users.filter((u) => u.role === "admin").length,
          totalCourses: coursesSnap.size,
          publishedCourses: courses.filter((c) => c.published).length,
          totalPosts: blogSnap.size,
          publishedPosts: posts.filter((p) => p.published).length,
          totalReviews: reviewsSnap.size,
          publishedReviews: reviews.filter((r) => r.published).length,
          totalTrainers: trainersSnap.size,
          totalBranches: branchesSnap.size,
          usersWithCourses: users.filter((u) => u.courseAccess?.length > 0).length,
          ageGroups,
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return (
    <div className="flex justify-center py-20"><div className="text-4xl animate-float">♟</div></div>
  );

  if (!stats) return null;

  const mainCards = [
    { label: "Всего пользователей", value: stats.totalUsers, icon: Users, color: "#f59e0b", sub: `${stats.usersWithCourses} с курсами` },
    { label: "Учеников", value: stats.students, icon: GraduationCap, color: "#22c55e", sub: `${stats.parents} родителей` },
    { label: "Курсов", value: stats.totalCourses, icon: BookOpen, color: "#d97706", sub: `${stats.publishedCourses} опубликовано` },
    { label: "Тренеров", value: stats.totalTrainers, icon: Users, color: "#b45309", sub: `${stats.curators} кураторов` },
    { label: "Филиалов", value: stats.totalBranches, icon: MapPin, color: "#92400e", sub: "в 5 городах" },
    { label: "Статей в блоге", value: stats.totalPosts, icon: FileText, color: "#ef4444", sub: `${stats.publishedPosts} опубликовано` },
    { label: "Отзывов", value: stats.totalReviews, icon: Star, color: "#8b5cf6", sub: `${stats.publishedReviews} показано` },
  ];

  const ageGroupData = [
    { label: "4–6 лет", key: "4-6", color: "#fbbf24" },
    { label: "7–10 лет", key: "7-10", color: "#f59e0b" },
    { label: "10–13 лет", key: "10-13", color: "#d97706" },
    { label: "13–16 лет", key: "13-16", color: "#b45309" },
    { label: "18+", key: "18+", color: "#92400e" },
  ];
  const maxAge = Math.max(...ageGroupData.map((g) => stats.ageGroups[g.key] || 0), 1);

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display font-bold text-3xl mb-2" style={{ color: "var(--text-primary)" }}>Статистика</h1>
        <p style={{ color: "var(--text-muted)" }}>Полная аналитика школы в реальном времени</p>
      </div>

      {/* Main stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
        {mainCards.map((card, i) => (
          <motion.div key={card.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
            className="p-5 rounded-2xl" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ background: `${card.color}15` }}>
              <card.icon size={18} style={{ color: card.color }} />
            </div>
            <div className="font-display font-bold text-3xl mb-1" style={{ color: card.color }}>
              <CountUp end={card.value} duration={1.5} />
            </div>
            <div className="font-medium text-sm mb-1" style={{ color: "var(--text-primary)" }}>{card.label}</div>
            <div className="text-xs" style={{ color: "var(--text-muted)" }}>{card.sub}</div>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Age distribution */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="p-6 rounded-2xl" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
          <h3 className="font-display font-bold text-lg mb-6 flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
            <BarChart2 size={18} className="text-gold-500" /> Возрастные группы
          </h3>
          <div className="space-y-4">
            {ageGroupData.map((group) => {
              const count = stats.ageGroups[group.key] || 0;
              const pct = Math.round((count / maxAge) * 100);
              return (
                <div key={group.key}>
                  <div className="flex justify-between text-sm mb-1">
                    <span style={{ color: "var(--text-secondary)" }}>{group.label}</span>
                    <span className="font-semibold" style={{ color: group.color }}>{count}</span>
                  </div>
                  <div className="h-2 rounded-full" style={{ background: "var(--border)" }}>
                    <motion.div className="h-full rounded-full" style={{ background: group.color }}
                      initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8, delay: 0.5 }} />
                  </div>
                </div>
              );
            })}
          </div>
          {Object.keys(stats.ageGroups).length === 0 && (
            <p className="text-center text-sm py-4" style={{ color: "var(--text-muted)" }}>Нет данных о возрасте детей</p>
          )}
        </motion.div>

        {/* Roles distribution */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="p-6 rounded-2xl" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
          <h3 className="font-display font-bold text-lg mb-6 flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
            <TrendingUp size={18} className="text-gold-500" /> Роли пользователей
          </h3>
          <div className="space-y-4">
            {[
              { label: "Ученики", value: stats.students, color: "#22c55e" },
              { label: "Родители", value: stats.parents, color: "#3b82f6" },
              { label: "Кураторы", value: stats.curators, color: "#f59e0b" },
              { label: "Администраторы", value: stats.admins, color: "#ef4444" },
            ].map((role) => {
              const pct = stats.totalUsers > 0 ? Math.round((role.value / stats.totalUsers) * 100) : 0;
              return (
                <div key={role.label}>
                  <div className="flex justify-between text-sm mb-1">
                    <span style={{ color: "var(--text-secondary)" }}>{role.label}</span>
                    <span className="font-semibold" style={{ color: role.color }}>{role.value} ({pct}%)</span>
                  </div>
                  <div className="h-2 rounded-full" style={{ background: "var(--border)" }}>
                    <motion.div className="h-full rounded-full" style={{ background: role.color }}
                      initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8, delay: 0.6 }} />
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Conversion */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
          className="p-6 rounded-2xl lg:col-span-2" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
          <h3 className="font-display font-bold text-lg mb-5 flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
            🎯 Ключевые показатели
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: "Конверсия в курсы", value: stats.totalUsers > 0 ? Math.round((stats.usersWithCourses / stats.totalUsers) * 100) : 0, suffix: "%" },
              { label: "Опубл. курсов", value: stats.totalCourses > 0 ? Math.round((stats.publishedCourses / stats.totalCourses) * 100) : 0, suffix: "%" },
              { label: "Опубл. статей", value: stats.totalPosts > 0 ? Math.round((stats.publishedPosts / stats.totalPosts) * 100) : 0, suffix: "%" },
              { label: "Опубл. отзывов", value: stats.totalReviews > 0 ? Math.round((stats.publishedReviews / stats.totalReviews) * 100) : 0, suffix: "%" },
            ].map((kpi) => (
              <div key={kpi.label} className="text-center p-4 rounded-xl" style={{ background: "var(--bg-secondary)" }}>
                <div className="font-display font-bold text-3xl text-gold-500">
                  <CountUp end={kpi.value} duration={1.5} suffix={kpi.suffix} />
                </div>
                <div className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>{kpi.label}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
