"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/lib/auth-context";
import { useTheme } from "@/lib/theme-context";
import {
  Menu,
  X,
  Sun,
  Moon,
  ChevronDown,
  User,
  BookOpen,
  Settings,
  LogOut,
  Shield,
  MessageCircle,
} from "lucide-react";

const navLinks = [
  { href: "/", label: "Главная" },
  { href: "/catalog", label: "Курсы" },
  { href: "/community", label: "Чат" },
  { href: "/blog", label: "Блог" },
  { href: "/about", label: "О школе" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const { user, userProfile, logout, isAdmin } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    setProfileOpen(false);
  };

  const whatsappUrl = `https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}?text=Хочу записаться на пробный урок`;

  return (
    <>
      <motion.header
        initial={{ y: -80 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-[var(--bg-primary)]/90 backdrop-blur-md shadow-[0_2px_20px_rgba(0,0,0,0.08)] border-b border-[var(--border)]"
            : "bg-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 lg:h-20">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-3 group">
              <div className="relative w-10 h-10 lg:w-12 lg:h-12">
                <motion.div
                  className="absolute inset-0 rounded-xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-xl lg:text-2xl shadow-gold"
                  whileHover={{ scale: 1.05, rotate: 5 }}
                  transition={{ type: "spring", stiffness: 400 }}
                >
                  ♞
                </motion.div>
              </div>
              <div className="hidden sm:block">
                <div
                  className="font-display font-bold text-base lg:text-lg leading-tight"
                  style={{ color: "var(--text-primary)" }}
                >
                  Ход Конём
                </div>
                <div
                  className="text-xs"
                  style={{ color: "var(--text-muted)" }}
                >
                  Школа шахмат
                </div>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    pathname === link.href
                      ? "bg-gold-100 dark:bg-gold-900/30 text-gold-700 dark:text-gold-400"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-2 lg:gap-3">
              {/* Theme toggle */}
              <motion.button
                onClick={toggleTheme}
                className="w-9 h-9 lg:w-10 lg:h-10 rounded-xl flex items-center justify-center transition-all"
                style={{
                  background: "var(--bg-secondary)",
                  color: "var(--text-secondary)",
                }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                aria-label="Переключить тему"
              >
                <AnimatePresence mode="wait">
                  {theme === "light" ? (
                    <motion.div
                      key="moon"
                      initial={{ scale: 0, rotate: -90 }}
                      animate={{ scale: 1, rotate: 0 }}
                      exit={{ scale: 0, rotate: 90 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Moon size={16} />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="sun"
                      initial={{ scale: 0, rotate: 90 }}
                      animate={{ scale: 1, rotate: 0 }}
                      exit={{ scale: 0, rotate: -90 }}
                      transition={{ duration: 0.2 }}
                      className="text-gold-400"
                    >
                      <Sun size={16} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.button>

              {/* WhatsApp CTA */}
              <motion.a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden lg:flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-green-500 hover:bg-green-600 text-white transition-all"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <MessageCircle size={15} />
                Записаться
              </motion.a>

              {/* User menu */}
              {user ? (
                <div className="relative">
                  <motion.button
                    onClick={() => setProfileOpen(!profileOpen)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl transition-all"
                    style={{ background: "var(--bg-secondary)" }}
                    whileHover={{ scale: 1.02 }}
                  >
                    <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-white text-xs font-bold">
                      {userProfile?.displayName?.charAt(0).toUpperCase() || "У"}
                    </div>
                    <ChevronDown
                      size={14}
                      className={`text-[var(--text-muted)] transition-transform ${profileOpen ? "rotate-180" : ""}`}
                    />
                  </motion.button>

                  <AnimatePresence>
                    {profileOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.96 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 top-full mt-2 w-52 rounded-2xl shadow-card-hover border overflow-hidden"
                        style={{
                          background: "var(--bg-card)",
                          borderColor: "var(--border)",
                        }}
                      >
                        <div
                          className="px-4 py-3 border-b"
                          style={{ borderColor: "var(--border)" }}
                        >
                          <div
                            className="text-sm font-semibold"
                            style={{ color: "var(--text-primary)" }}
                          >
                            {userProfile?.displayName}
                          </div>
                          <div
                            className="text-xs"
                            style={{ color: "var(--text-muted)" }}
                          >
                            {userProfile?.email}
                          </div>
                        </div>
                        <div className="p-2">
                          {[
                            {
                              href: "/profile",
                              icon: User,
                              label: "Мой профиль",
                            },
                            {
                              href: "/courses",
                              icon: BookOpen,
                              label: "Мои курсы",
                            },
                            ...(isAdmin
                              ? [
                                  {
                                    href: "/admin",
                                    icon: Shield,
                                    label: "Админ-панель",
                                  },
                                ]
                              : []),
                          ].map((item) => (
                            <Link
                              key={item.href}
                              href={item.href}
                              onClick={() => setProfileOpen(false)}
                              className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all hover:bg-[var(--bg-secondary)]"
                              style={{ color: "var(--text-secondary)" }}
                            >
                              <item.icon size={15} />
                              {item.label}
                            </Link>
                          ))}
                          <button
                            onClick={handleLogout}
                            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500"
                          >
                            <LogOut size={15} />
                            Выйти
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="hidden lg:flex items-center gap-2">
                  <Link
                    href="/login"
                    className="px-4 py-2 rounded-xl text-sm font-medium transition-all hover:bg-[var(--bg-secondary)]"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    Войти
                  </Link>
                  <Link
                    href="/register"
                    className="px-4 py-2 rounded-xl text-sm font-bold bg-gradient-to-r from-gold-500 to-gold-600 text-white hover:shadow-gold transition-all"
                  >
                    Регистрация
                  </Link>
                </div>
              )}

              {/* Mobile menu button */}
              <motion.button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="lg:hidden w-9 h-9 rounded-xl flex items-center justify-center"
                style={{
                  background: "var(--bg-secondary)",
                  color: "var(--text-primary)",
                }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {mobileOpen ? <X size={18} /> : <Menu size={18} />}
              </motion.button>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, x: "100%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed inset-0 z-40 lg:hidden"
            style={{ background: "var(--bg-primary)" }}
          >
            <div className="flex flex-col h-full pt-20 pb-8 px-6">
              <nav className="flex flex-col gap-2 mb-8">
                {navLinks.map((link, i) => (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.07 }}
                  >
                    <Link
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={`block px-5 py-4 rounded-2xl text-lg font-medium transition-all ${
                        pathname === link.href
                          ? "bg-gold-100 dark:bg-gold-900/30 text-gold-700 dark:text-gold-400"
                          : ""
                      }`}
                      style={{
                        color:
                          pathname === link.href
                            ? undefined
                            : "var(--text-primary)",
                      }}
                    >
                      {link.label}
                    </Link>
                  </motion.div>
                ))}
              </nav>

              <div className="mt-auto flex flex-col gap-3">
                {user ? (
                  <>
                    <Link
                      href="/profile"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-3 px-5 py-4 rounded-2xl"
                      style={{ background: "var(--bg-secondary)" }}
                    >
                      <User size={18} className="text-gold-500" />
                      <span style={{ color: "var(--text-primary)" }}>
                        Профиль
                      </span>
                    </Link>
                    <button
                      onClick={() => {
                        handleLogout();
                        setMobileOpen(false);
                      }}
                      className="flex items-center gap-3 px-5 py-4 rounded-2xl text-red-500"
                      style={{ background: "var(--bg-secondary)" }}
                    >
                      <LogOut size={18} />
                      <span>Выйти</span>
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setMobileOpen(false)}
                      className="px-5 py-4 rounded-2xl text-center font-medium"
                      style={{
                        background: "var(--bg-secondary)",
                        color: "var(--text-primary)",
                      }}
                    >
                      Войти
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setMobileOpen(false)}
                      className="px-5 py-4 rounded-2xl text-center font-bold text-white bg-gradient-to-r from-gold-500 to-gold-600"
                    >
                      Регистрация
                    </Link>
                  </>
                )}
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-2 px-5 py-4 rounded-2xl font-medium text-white bg-green-500"
                >
                  <MessageCircle size={18} />
                  Записаться в WhatsApp
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Backdrop */}
      {profileOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setProfileOpen(false)}
        />
      )}
    </>
  );
}
