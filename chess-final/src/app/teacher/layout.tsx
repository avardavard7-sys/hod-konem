"use client";
import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/auth-context";
import { LayoutDashboard, Users, BookOpen, ClipboardList, User, LogOut, GraduationCap, ChevronRight } from "lucide-react";

const menu = [
  { href: "/teacher", label: "Дашборд", icon: LayoutDashboard },
  { href: "/teacher/students", label: "Мои ученики", icon: Users },
  { href: "/teacher/courses", label: "Мои курсы", icon: BookOpen },
  { href: "/teacher/homework", label: "Домашние задания", icon: ClipboardList },
  { href: "/teacher/profile", label: "Мой профиль", icon: User },
];

export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  const { user, userProfile, logout, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && (!user || (userProfile?.role !== "curator" && userProfile?.role !== "admin"))) {
      router.push("/login");
    }
  }, [user, userProfile, loading, router]);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg-primary)" }}>
        <div className="text-center">
          <div className="text-6xl mb-4 animate-glow">♞</div>
          <p style={{ color: "var(--text-muted)" }}>Проверка доступа...</p>
        </div>
      </div>
    );
  }

  if (userProfile?.role !== "curator" && userProfile?.role !== "admin") return null;

  return (
    <div className="min-h-screen flex" style={{ background: "var(--bg-primary)" }}>
      <aside className="w-60 flex-shrink-0 hidden lg:flex flex-col"
        style={{ background: "var(--bg-card)", borderRight: "1px solid var(--border)", position: "sticky", top: 0, height: "100vh", overflowY: "auto" }}>
        <div className="p-5 flex items-center gap-3" style={{ borderBottom: "1px solid var(--border)" }}>
          <span className="text-2xl" style={{ filter: "drop-shadow(0 0 8px rgba(99,102,241,0.7))" }}>♞</span>
          <div>
            <div className="font-bold text-sm" style={{ color: "#818cf8", fontFamily: "'Playfair Display',serif" }}>Кабинет</div>
            <div className="flex items-center gap-1 text-xs" style={{ color: "var(--text-muted)" }}>
              <GraduationCap size={10} /> Преподавателя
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
                  background: active ? "rgba(99,102,241,0.1)" : "transparent",
                  color: active ? "#818cf8" : "var(--text-secondary)",
                  borderLeft: active ? "3px solid #818cf8" : "3px solid transparent"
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
              style={{ background: "linear-gradient(135deg,#818cf8,#6366f1)", color: "white" }}>
              {(user.displayName || user.email || "T")[0].toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold truncate" style={{ color: "var(--text-primary)" }}>{user.displayName || "Преподаватель"}</div>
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
      <main className="flex-1 overflow-auto">
        <div className="p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
