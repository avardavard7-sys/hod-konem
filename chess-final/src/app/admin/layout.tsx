"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/auth-context";
import {
  LayoutDashboard, BookOpen, Users, Star, FileText,
  MapPin, Settings, BarChart3, GraduationCap, Image,
  ClipboardList, LogOut, ChevronRight, Shield
} from "lucide-react";

const menu = [
  { href: "/admin", label: "Дашборд", icon: LayoutDashboard },
  { href: "/admin/stats", label: "Статистика", icon: BarChart3 },
  { href: "/admin/users", label: "Пользователи", icon: Users },
  { href: "/admin/teachers", label: "Преподаватели", icon: GraduationCap },
  { href: "/admin/trainers", label: "Тренеры", icon: Star },
  { href: "/admin/courses", label: "Курсы", icon: BookOpen },
  { href: "/admin/homework", label: "Домашние задания", icon: ClipboardList },
  { href: "/admin/reviews", label: "Отзывы", icon: Star },
  { href: "/admin/blog", label: "Блог", icon: FileText },
  { href: "/admin/branches", label: "Филиалы", icon: MapPin },
  { href: "/admin/homepage", label: "Главная страница", icon: Image },
  { href: "/admin/settings", label: "Настройки", icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, userProfile, logout, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && (!user || userProfile?.role !== "admin")) {
      router.push("/login");
    }
  }, [user, userProfile, loading, router]);

  if (loading || !user || userProfile?.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg-primary)" }}>
        <div className="text-center">
          <div className="text-6xl mb-4 animate-glow">♞</div>
          <p style={{ color: "var(--text-muted)" }}>Проверка доступа...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex" style={{ background: "var(--bg-primary)" }}>
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 flex flex-col hidden lg:flex"
        style={{ background: "var(--bg-card)", borderRight: "1px solid var(--border)", position: "sticky", top: 0, height: "100vh", overflowY: "auto" }}>
        <div className="p-5 flex items-center gap-3" style={{ borderBottom: "1px solid var(--border)" }}>
          <span className="text-2xl" style={{ filter: "drop-shadow(0 0 8px rgba(240,180,41,0.7))" }}>♞</span>
          <div>
            <div className="font-bold text-sm" style={{ color: "var(--gold)", fontFamily: "'Playfair Display',serif" }}>Ход Конём</div>
            <div className="flex items-center gap-1 text-xs" style={{ color: "var(--text-muted)" }}>
              <Shield size={10} /> Панель Админа
            </div>
          </div>
        </div>
        <nav className="flex-1 p-3 flex flex-col gap-0.5">
          {menu.map(item => {
            const active = pathname === item.href;
            return (
              <Link key={item.href} href={item.href}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all"
                style={{
                  background: active ? "rgba(200,150,12,0.12)" : "transparent",
                  color: active ? "var(--gold)" : "var(--text-secondary)",
                  borderLeft: active ? "3px solid var(--gold)" : "3px solid transparent"
                }}>
                <item.icon size={16} />
                {item.label}
                {active && <ChevronRight size={14} className="ml-auto" />}
              </Link>
            );
          })}
        </nav>
        <div className="p-3" style={{ borderTop: "1px solid var(--border)" }}>
          <div className="flex items-center gap-2 px-3 py-2 mb-2 rounded-xl" style={{ background: "var(--bg-secondary)" }}>
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
              style={{ background: "linear-gradient(135deg,#f0b429,#c8960c)", color: "white" }}>
              {(user.displayName || user.email || "A")[0].toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold truncate" style={{ color: "var(--text-primary)" }}>{user.displayName || "Админ"}</div>
              <div className="text-xs truncate" style={{ color: "var(--text-muted)" }}>{user.email}</div>
            </div>
          </div>
          <button onClick={logout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm transition-colors hover:bg-red-500/10"
            style={{ color: "#ef4444", background: "none", border: "none", cursor: "pointer" }}>
            <LogOut size={15} /> Выйти
          </button>
        </div>
      </aside>

      {/* Content */}
      <main className="flex-1 overflow-auto">
        <div className="p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
