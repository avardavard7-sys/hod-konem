"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/lib/auth-context";
import {
  LayoutDashboard,
  FileText,
  BookOpen,
  Users,
  MessageSquare,
  Star,
  Settings,
  ChevronRight,
  Menu,
  X,
  LogOut,
  GraduationCap,
  MapPin,
  BarChart3,
  Globe,
  ClipboardList,
} from "lucide-react";

const navItems = [
  { href: "/admin", icon: LayoutDashboard, label: "Дашборд" },
  { href: "/admin/homepage", icon: Globe, label: "Главная страница" },
  { href: "/admin/courses", icon: BookOpen, label: "Курсы" },
  { href: "/admin/users", icon: Users, label: "Пользователи" },
  { href: "/admin/homework", icon: ClipboardList, label: "Домашние задания" },
  { href: "/admin/blog", icon: FileText, label: "Блог" },
  { href: "/admin/reviews", icon: Star, label: "Отзывы" },
  { href: "/admin/trainers", icon: GraduationCap, label: "Тренеры" },
  { href: "/admin/branches", icon: MapPin, label: "Филиалы" },
  { href: "/admin/stats", icon: BarChart3, label: "Статистика" },
  { href: "/admin/settings", icon: Settings, label: "Настройки" },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, userProfile, loading, isAdmin, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) {
      router.push("/login");
    }
  }, [user, loading, isAdmin, router]);

  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: "var(--bg-primary)" }}
      >
        <div className="text-4xl animate-float">♞</div>
      </div>
    );
  }

  if (!user || !isAdmin) return null;

  return (
    <div
      className="min-h-screen flex"
      style={{ background: "var(--bg-primary)" }}
    >
      {/* Sidebar Desktop */}
      <aside
        className="hidden lg:flex flex-col w-64 shrink-0 h-screen sticky top-0 border-r"
        style={{
          background: "var(--bg-card)",
          borderColor: "var(--border)",
        }}
      >
        {/* Logo */}
        <div
          className="p-6 border-b"
          style={{ borderColor: "var(--border)" }}
        >
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-xl">
              ♞
            </div>
            <div>
              <div
                className="font-display font-bold text-sm"
                style={{ color: "var(--text-primary)" }}
              >
                Ход Конём
              </div>
              <div className="text-xs" style={{ color: "var(--text-muted)" }}>
                Админ-панель
              </div>
            </div>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 overflow-y-auto">
          {navItems.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/admin" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all mb-1 group ${
                  active ? "bg-gold-50 dark:bg-gold-900/20" : "hover:bg-[var(--bg-secondary)]"
                }`}
                style={{
                  color: active ? "#b45309" : "var(--text-secondary)",
                }}
              >
                <item.icon size={17} />
                {item.label}
                {active && (
                  <ChevronRight size={14} className="ml-auto opacity-60" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* User */}
        <div
          className="p-4 border-t"
          style={{ borderColor: "var(--border)" }}
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-white text-sm font-bold">
              {userProfile?.displayName?.charAt(0) || "А"}
            </div>
            <div className="flex-1 min-w-0">
              <div
                className="text-sm font-medium truncate"
                style={{ color: "var(--text-primary)" }}
              >
                {userProfile?.displayName}
              </div>
              <div className="text-xs" style={{ color: "var(--text-muted)" }}>
                Администратор
              </div>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
          >
            <LogOut size={15} />
            Выйти
          </button>
        </div>
      </aside>

      {/* Mobile sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="fixed left-0 top-0 bottom-0 w-64 z-50 flex flex-col border-r lg:hidden"
              style={{
                background: "var(--bg-card)",
                borderColor: "var(--border)",
              }}
            >
              <div
                className="p-6 border-b flex items-center justify-between"
                style={{ borderColor: "var(--border)" }}
              >
                <span
                  className="font-display font-bold"
                  style={{ color: "var(--text-primary)" }}
                >
                  Админ-панель
                </span>
                <button onClick={() => setSidebarOpen(false)}>
                  <X size={20} style={{ color: "var(--text-muted)" }} />
                </button>
              </div>
              <nav className="flex-1 p-3 overflow-y-auto">
                {navItems.map((item) => {
                  const active =
                    pathname === item.href ||
                    (item.href !== "/admin" && pathname.startsWith(item.href));
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setSidebarOpen(false)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all mb-1 ${
                        active ? "bg-gold-50 dark:bg-gold-900/20" : "hover:bg-[var(--bg-secondary)]"
                      }`}
                      style={{
                        color: active ? "#b45309" : "var(--text-secondary)",
                      }}
                    >
                      <item.icon size={17} />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile header */}
        <header
          className="lg:hidden flex items-center gap-3 px-4 h-14 border-b"
          style={{
            background: "var(--bg-card)",
            borderColor: "var(--border)",
          }}
        >
          <button onClick={() => setSidebarOpen(true)}>
            <Menu size={20} style={{ color: "var(--text-primary)" }} />
          </button>
          <span
            className="font-display font-bold"
            style={{ color: "var(--text-primary)" }}
          >
            Ход Конём — Админ
          </span>
        </header>

        {/* Content */}
        <main className="flex-1 p-4 lg:p-8 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
