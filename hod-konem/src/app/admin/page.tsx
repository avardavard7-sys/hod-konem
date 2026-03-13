"use client";

import { useEffect, useState } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { motion } from "framer-motion";
import Link from "next/link";
import { Users, BookOpen, FileText, Star, ArrowRight, TrendingUp } from "lucide-react";

interface Stats {
  totalUsers: number;
  totalCourses: number;
  totalPosts: number;
  totalReviews: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats>({
    totalUsers: 0,
    totalCourses: 0,
    totalPosts: 0,
    totalReviews: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [usersSnap, coursesSnap, postsSnap, reviewsSnap] = await Promise.all([
          getDocs(collection(db, "users")),
          getDocs(collection(db, "courses")),
          getDocs(collection(db, "blog")),
          getDocs(collection(db, "reviews")),
        ]);
        setStats({
          totalUsers: usersSnap.size,
          totalCourses: coursesSnap.size,
          totalPosts: postsSnap.size,
          totalReviews: reviewsSnap.size,
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const cards = [
    { label: "Пользователей", value: stats.totalUsers, icon: Users, href: "/admin/users", color: "#f59e0b" },
    { label: "Курсов", value: stats.totalCourses, icon: BookOpen, href: "/admin/courses", color: "#d97706" },
    { label: "Статей в блоге", value: stats.totalPosts, icon: FileText, href: "/admin/blog", color: "#b45309" },
    { label: "Отзывов", value: stats.totalReviews, icon: Star, href: "/admin/reviews", color: "#92400e" },
  ];

  const quickLinks = [
    { href: "/admin/homepage", label: "Редактор главной", desc: "Изменить контент главной страницы", icon: "🏠" },
    { href: "/admin/courses/new", label: "Создать курс", desc: "Добавить новый учебный курс", icon: "📚" },
    { href: "/admin/users", label: "Управление доступом", desc: "Открыть или закрыть доступ к курсам", icon: "🔑" },
    { href: "/admin/blog/new", label: "Написать статью", desc: "Опубликовать новую статью в блог", icon: "✍️" },
    { href: "/admin/reviews/new", label: "Добавить отзыв", desc: "Добавить отзыв от родителя", icon: "⭐" },
    { href: "/admin/settings", label: "Настройки сайта", desc: "Контакты, WhatsApp, SEO", icon: "⚙️" },
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1
          className="font-display font-bold text-3xl mb-2"
          style={{ color: "var(--text-primary)" }}
        >
          Добро пожаловать 👋
        </h1>
        <p style={{ color: "var(--text-secondary)" }}>
          Управляйте контентом и пользователями школы «Ход Конём»
        </p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {cards.map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
          >
            <Link
              href={card.href}
              className="flex flex-col p-5 rounded-2xl transition-all hover:shadow-card-hover group"
              style={{
                background: "var(--bg-card)",
                border: "1px solid var(--border)",
              }}
            >
              <div className="flex items-start justify-between mb-4">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: `${card.color}15` }}
                >
                  <card.icon size={20} style={{ color: card.color }} />
                </div>
                <ArrowRight
                  size={14}
                  className="opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ color: "var(--text-muted)" }}
                />
              </div>
              <div
                className="font-display font-bold text-2xl mb-1"
                style={{ color: "var(--text-primary)" }}
              >
                {loading ? "—" : card.value}
              </div>
              <div className="text-sm" style={{ color: "var(--text-muted)" }}>
                {card.label}
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Quick links */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <h2
          className="font-display font-bold text-xl mb-5"
          style={{ color: "var(--text-primary)" }}
        >
          Быстрые действия
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickLinks.map((link, i) => (
            <motion.div
              key={link.href}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.06 }}
            >
              <Link
                href={link.href}
                className="flex items-start gap-4 p-5 rounded-2xl transition-all hover:shadow-card-hover group"
                style={{
                  background: "var(--bg-card)",
                  border: "1px solid var(--border)",
                }}
              >
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center text-xl shrink-0"
                  style={{ background: "var(--bg-secondary)" }}
                >
                  {link.icon}
                </div>
                <div className="flex-1">
                  <div
                    className="font-semibold text-sm mb-1 group-hover:text-gold-600 dark:group-hover:text-gold-400 transition-colors"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {link.label}
                  </div>
                  <div className="text-xs" style={{ color: "var(--text-muted)" }}>
                    {link.desc}
                  </div>
                </div>
                <ArrowRight
                  size={14}
                  className="mt-1 opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ color: "var(--text-muted)" }}
                />
              </Link>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Tips */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="mt-8 p-6 rounded-2xl"
        style={{
          background: "rgba(245,158,11,0.06)",
          border: "1px solid rgba(245,158,11,0.2)",
        }}
      >
        <div className="flex items-start gap-3">
          <div className="text-2xl">💡</div>
          <div>
            <h3
              className="font-semibold text-sm mb-1"
              style={{ color: "var(--text-primary)" }}
            >
              Совет: Realtime обновления
            </h3>
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              Все изменения, которые вы делаете в админ-панели, мгновенно отображаются у всех пользователей сайта в реальном времени через Firebase Firestore.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
