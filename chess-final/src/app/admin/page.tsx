"use client";
import { useEffect, useState } from "react";
import { collection, query, onSnapshot, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { motion } from "framer-motion";
import Link from "next/link";
import { Users, BookOpen, Star, FileText, MapPin, GraduationCap, TrendingUp, ClipboardList } from "lucide-react";

export default function AdminDashboard() {
  const [counts, setCounts] = useState({ users: 0, courses: 0, reviews: 0, posts: 0, branches: 0, trainers: 0, homework: 0 });

  useEffect(() => {
    const unsubs = [
      onSnapshot(collection(db, "users"), s => setCounts(c => ({ ...c, users: s.size })), () => {}),
      onSnapshot(collection(db, "courses"), s => setCounts(c => ({ ...c, courses: s.size })), () => {}),
      onSnapshot(collection(db, "reviews"), s => setCounts(c => ({ ...c, reviews: s.size })), () => {}),
      onSnapshot(collection(db, "blog"), s => setCounts(c => ({ ...c, posts: s.size })), () => {}),
      onSnapshot(collection(db, "branches"), s => setCounts(c => ({ ...c, branches: s.size })), () => {}),
      onSnapshot(collection(db, "trainers"), s => setCounts(c => ({ ...c, trainers: s.size })), () => {}),
      onSnapshot(collection(db, "homework"), s => setCounts(c => ({ ...c, homework: s.size })), () => {}),
    ];
    return () => unsubs.forEach(u => u());
  }, []);

  const cards = [
    { label: "Пользователей", value: counts.users, icon: Users, href: "/admin/users", color: "#6366f1" },
    { label: "Курсов", value: counts.courses, icon: BookOpen, href: "/admin/courses", color: "#f0b429" },
    { label: "Тренеров", value: counts.trainers, icon: GraduationCap, href: "/admin/trainers", color: "#10b981" },
    { label: "Отзывов", value: counts.reviews, icon: Star, href: "/admin/reviews", color: "#f59e0b" },
    { label: "Статей блога", value: counts.posts, icon: FileText, href: "/admin/blog", color: "#8b5cf6" },
    { label: "Филиалов", value: counts.branches, icon: MapPin, href: "/admin/branches", color: "#ec4899" },
    { label: "Домашних заданий", value: counts.homework, icon: ClipboardList, href: "/admin/homework", color: "#14b8a6" },
  ];

  const quickLinks = [
    { href: "/admin/teachers", label: "Добавить преподавателя", color: "#6366f1" },
    { href: "/admin/courses", label: "Добавить курс", color: "#f0b429" },
    { href: "/admin/blog", label: "Написать статью", color: "#8b5cf6" },
    { href: "/admin/reviews", label: "Управление отзывами", color: "#f59e0b" },
    { href: "/admin/homepage", label: "Редактировать главную", color: "#10b981" },
    { href: "/admin/branches", label: "Управление филиалами", color: "#ec4899" },
  ];

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-bold" style={{ fontFamily: "'Playfair Display',serif", color: "var(--text-primary)" }}>
          Панель управления
        </h1>
        <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>Добро пожаловать в панель администратора школы «Ход Конём»</p>
      </motion.div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
        {cards.map((card, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            whileHover={{ y: -4, boxShadow: `0 12px 40px ${card.color}20` }}>
            <Link href={card.href} className="block p-5 rounded-2xl no-underline"
              style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
                style={{ background: card.color + "18" }}>
                <card.icon size={18} style={{ color: card.color }} />
              </div>
              <div className="text-2xl font-bold" style={{ color: card.color, fontFamily: "'Playfair Display',serif" }}>{card.value}</div>
              <div className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>{card.label}</div>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Quick actions */}
      <h2 className="text-lg font-bold mb-4" style={{ color: "var(--text-primary)", fontFamily: "'Playfair Display',serif" }}>Быстрые действия</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {quickLinks.map((l, i) => (
          <motion.div key={i} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Link href={l.href}
              className="flex items-center gap-3 p-4 rounded-2xl font-medium text-sm no-underline transition-all"
              style={{ background: "var(--bg-card)", border: "1px solid var(--border)", color: "var(--text-primary)" }}>
              <div className="w-2 h-2 rounded-full" style={{ background: l.color }} />
              {l.label}
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
