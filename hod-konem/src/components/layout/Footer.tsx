"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Phone, Mail, MapPin, Instagram, MessageCircle, Send } from "lucide-react";
import { useState } from "react";

export default function Footer() {
  const [email, setEmail] = useState("");

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    setEmail("");
    alert("Спасибо за подписку!");
  };

  const year = new Date().getFullYear();

  return (
    <footer
      className="border-t mt-20"
      style={{ borderColor: "var(--border)", background: "var(--bg-secondary)" }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-2xl shadow-gold">
                ♞
              </div>
              <div>
                <div
                  className="font-display font-bold text-lg"
                  style={{ color: "var(--text-primary)" }}
                >
                  Ход Конём
                </div>
                <div className="text-xs" style={{ color: "var(--text-muted)" }}>
                  Школа шахмат
                </div>
              </div>
            </div>
            <p
              className="text-sm leading-relaxed mb-5"
              style={{ color: "var(--text-secondary)" }}
            >
              Более 13 лет формируем думающих и осознанных детей через системную работу с мышлением.
            </p>
            <div className="flex gap-3">
              <motion.a
                href="https://www.instagram.com/schoolhodkonem"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-xl flex items-center justify-center transition-all"
                style={{ background: "var(--bg-primary)", color: "var(--text-secondary)" }}
                whileHover={{ scale: 1.05, color: "#f59e0b" }}
              >
                <Instagram size={18} />
              </motion.a>
              <motion.a
                href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-xl flex items-center justify-center transition-all"
                style={{ background: "var(--bg-primary)", color: "var(--text-secondary)" }}
                whileHover={{ scale: 1.05, color: "#25d366" }}
              >
                <MessageCircle size={18} />
              </motion.a>
              <motion.a
                href="https://www.threads.com/@schoolhodkonem"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-xl flex items-center justify-center transition-all"
                style={{ background: "var(--bg-primary)", color: "var(--text-secondary)" }}
                whileHover={{ scale: 1.05, color: "var(--text-primary)" }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.569c-1.104-3.96-3.898-5.984-8.304-6.015-2.91.022-5.11.936-6.54 2.717C4.307 6.504 3.616 8.914 3.589 12c.027 3.086.718 5.496 2.057 7.164 1.43 1.783 3.631 2.698 6.54 2.717 2.623-.02 4.358-.631 5.8-2.045 1.647-1.613 1.618-3.593 1.09-4.798-.31-.71-.873-1.3-1.634-1.75-.192 1.352-.622 2.446-1.284 3.272-.886 1.102-2.14 1.704-3.73 1.79-1.202.065-2.361-.218-3.259-.801-1.063-.689-1.685-1.74-1.752-2.964-.065-1.19.408-2.285 1.33-3.082.88-.76 2.119-1.207 3.583-1.291a13.853 13.853 0 0 1 3.02.142c-.126-.742-.375-1.332-.75-1.757-.513-.586-1.3-.883-2.39-.896h-.048c-.832 0-1.584.213-2.233.633-.876.567-1.33 1.365-1.33 1.365l-1.658-1.109S8.053 4.86 10.727 4.285c.966-.21 1.996-.226 3.009.001 2.268.506 3.756 2.138 4.184 4.827.155.967.208 1.967.162 2.986.374.219.721.476 1.034.77 1.07.993 1.72 2.326 1.98 3.932.485 2.975-.497 5.401-2.756 6.97C16.94 23.584 14.95 24 12.186 24zm.645-12.553c-.97 0-1.902.128-2.617.37-.73.247-1.137.62-1.105 1.03.052.66.535 1.038.808 1.215.565.367 1.287.551 2.143.507.928-.05 1.647-.373 2.136-.959.552-.664.832-1.68.857-3.02a11.945 11.945 0 0 0-2.222-.143z"/>
                </svg>
              </motion.a>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h4
              className="font-display font-semibold text-sm mb-5 uppercase tracking-wider"
              style={{ color: "var(--text-muted)" }}
            >
              Навигация
            </h4>
            <ul className="space-y-3">
              {[
                { href: "/", label: "Главная" },
                { href: "/catalog", label: "Каталог курсов" },
                { href: "/blog", label: "Блог" },
                { href: "/about", label: "О школе" },
                { href: "/community", label: "Сообщество" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm transition-colors hover:text-gold-500"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contacts */}
          <div>
            <h4
              className="font-display font-semibold text-sm mb-5 uppercase tracking-wider"
              style={{ color: "var(--text-muted)" }}
            >
              Контакты
            </h4>
            <ul className="space-y-4">
              <li>
                <a
                  href={`tel:+${process.env.NEXT_PUBLIC_PHONE_NUMBER}`}
                  className="flex items-start gap-3 text-sm transition-colors hover:text-gold-500 group"
                  style={{ color: "var(--text-secondary)" }}
                >
                  <Phone
                    size={15}
                    className="mt-0.5 shrink-0 group-hover:text-gold-500"
                  />
                  +7 (700) 836-81-84
                </a>
              </li>
              <li>
                <a
                  href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3 text-sm transition-colors hover:text-green-500 group"
                  style={{ color: "var(--text-secondary)" }}
                >
                  <MessageCircle
                    size={15}
                    className="mt-0.5 shrink-0 group-hover:text-green-500"
                  />
                  WhatsApp +7 (775) 140-52-99
                </a>
              </li>
              <li>
                <div
                  className="flex items-start gap-3 text-sm"
                  style={{ color: "var(--text-secondary)" }}
                >
                  <MapPin size={15} className="mt-0.5 shrink-0" />
                  <span>
                    Астана — 14 филиалов
                    <br />
                    Костанай, Тобыл, Кокшетау, Рудный
                  </span>
                </div>
              </li>
            </ul>
          </div>

          {/* Subscribe */}
          <div>
            <h4
              className="font-display font-semibold text-sm mb-5 uppercase tracking-wider"
              style={{ color: "var(--text-muted)" }}
            >
              Подписка на новости
            </h4>
            <p
              className="text-sm mb-4"
              style={{ color: "var(--text-secondary)" }}
            >
              Получайте новости, статьи и советы о развитии детей
            </p>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Ваш email"
                required
                className="flex-1 px-4 py-2.5 rounded-xl text-sm outline-none transition-all focus:ring-2 focus:ring-gold-400/50"
                style={{
                  background: "var(--bg-primary)",
                  border: "1px solid var(--border)",
                  color: "var(--text-primary)",
                }}
              />
              <motion.button
                type="submit"
                className="w-10 h-10 rounded-xl flex items-center justify-center bg-gold-500 text-white shrink-0"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Send size={15} />
              </motion.button>
            </form>
          </div>
        </div>

        {/* Bottom */}
        <div
          className="mt-12 pt-8 border-t flex flex-col sm:flex-row items-center justify-between gap-4"
          style={{ borderColor: "var(--border)" }}
        >
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            © {year} Школа шахмат «Ход Конём». Все права защищены.
          </p>
          <div className="flex gap-5">
            <Link
              href="/privacy"
              className="text-xs transition-colors hover:text-gold-500"
              style={{ color: "var(--text-muted)" }}
            >
              Политика конфиденциальности
            </Link>
            <Link
              href="/terms"
              className="text-xs transition-colors hover:text-gold-500"
              style={{ color: "var(--text-muted)" }}
            >
              Условия использования
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
