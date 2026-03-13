"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import Link from "next/link";
import { ArrowRight, Play, ChevronDown } from "lucide-react";

interface HeroData {
  title: string;
  subtitle: string;
  mission: string;
  ctaText: string;
  ctaLink: string;
  videoUrl?: string;
  backgroundImage?: string;
}

interface HeroSectionProps {
  data: HeroData;
}

export default function HeroSection({ data }: HeroSectionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [0, 150]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const whatsappUrl = `https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}?text=Хочу записаться на пробный урок`;

  const titleLines = data.title.split("\n");

  return (
    <section
      ref={ref}
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
      style={{ background: "var(--bg-primary)" }}
    >
      {/* Decorative chess background */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Animated chess pieces */}
        {["♔", "♕", "♖", "♗", "♘", "♙"].map((piece, i) => (
          <motion.div
            key={i}
            className="absolute text-4xl lg:text-6xl select-none pointer-events-none"
            style={{
              left: `${10 + i * 15}%`,
              top: `${15 + (i % 3) * 25}%`,
              opacity: 0.04,
              filter: "blur(0.5px)",
              fontFamily: "serif",
              color: "var(--text-primary)",
            }}
            animate={{
              y: [0, -15, 0],
              rotate: [0, 3, 0, -3, 0],
            }}
            transition={{
              duration: 4 + i * 0.7,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 0.5,
            }}
          >
            {piece}
          </motion.div>
        ))}

        {/* Grid pattern */}
        <div className="absolute inset-0 bg-grid opacity-60" />

        {/* Gradient overlays */}
        <div
          className="absolute top-0 left-0 w-1/2 h-1/2 rounded-full blur-[120px] opacity-20"
          style={{
            background: "radial-gradient(circle, #f59e0b, transparent)",
          }}
        />
        <div
          className="absolute bottom-0 right-0 w-2/3 h-2/3 rounded-full blur-[150px] opacity-10"
          style={{
            background: "radial-gradient(circle, #4f46e5, transparent)",
          }}
        />
      </div>

      {/* Main content */}
      <motion.div
        style={{ y, opacity }}
        className="relative z-10 text-center max-w-5xl mx-auto px-4 sm:px-6 py-20"
      >
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium mb-8"
          style={{
            background: "var(--bg-secondary)",
            border: "1px solid var(--border)",
            color: "var(--text-secondary)",
          }}
        >
          <span className="w-2 h-2 rounded-full bg-gold-500 animate-pulse" />
          Более 13 лет на рынке · 18 филиалов
          <span className="w-2 h-2 rounded-full bg-gold-500 animate-pulse" />
        </motion.div>

        {/* Title */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="font-display text-5xl sm:text-6xl lg:text-8xl font-bold mb-6 leading-tight tracking-tight"
        >
          {titleLines.map((line, i) => (
            <span key={i} className="block">
              {i === 1 ? (
                <span className="text-gradient-gold">{line}</span>
              ) : (
                <span style={{ color: "var(--text-primary)" }}>{line}</span>
              )}
            </span>
          ))}
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="text-lg sm:text-xl lg:text-2xl mb-4 font-light"
          style={{ color: "var(--text-secondary)" }}
        >
          {data.subtitle}
        </motion.p>

        {/* Mission */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="text-sm sm:text-base max-w-2xl mx-auto mb-12 leading-relaxed italic"
          style={{ color: "var(--text-muted)" }}
        >
          &ldquo;{data.mission}&rdquo;
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.7 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <motion.a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-3 px-8 py-4 rounded-2xl font-bold text-white text-base shadow-gold-lg hover-gold-glow transition-all"
            style={{
              background: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
            }}
            whileHover={{ scale: 1.03, y: -2 }}
            whileTap={{ scale: 0.97 }}
          >
            {data.ctaText}
            <ArrowRight
              size={18}
              className="group-hover:translate-x-1 transition-transform"
            />
          </motion.a>

          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <Link
              href="/catalog"
              className="flex items-center gap-3 px-8 py-4 rounded-2xl font-medium text-base transition-all"
              style={{
                background: "var(--bg-secondary)",
                border: "1px solid var(--border)",
                color: "var(--text-primary)",
              }}
            >
              Смотреть курсы
            </Link>
          </motion.div>

          {data.videoUrl && (
            <motion.a
              href={data.videoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 px-8 py-4 rounded-2xl font-medium text-base transition-all"
              style={{
                border: "1px solid var(--border)",
                color: "var(--text-secondary)",
              }}
              whileHover={{ scale: 1.03 }}
            >
              <div className="w-8 h-8 rounded-full flex items-center justify-center bg-gold-100 dark:bg-gold-900/30">
                <Play size={14} className="text-gold-600 ml-0.5" />
              </div>
              Смотреть видео
            </motion.a>
          )}
        </motion.div>

        {/* Stats preview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.9 }}
          className="mt-16 flex flex-wrap items-center justify-center gap-8 text-center"
        >
          {[
            { value: "13+", label: "лет опыта" },
            { value: "18", label: "филиалов" },
            { value: "1300+", label: "учеников в месяц" },
            { value: "14 000+", label: "выпускников" },
          ].map((stat) => (
            <div key={stat.label} className="flex flex-col items-center">
              <span
                className="font-display font-bold text-2xl sm:text-3xl text-gradient-gold"
              >
                {stat.value}
              </span>
              <span
                className="text-xs mt-1"
                style={{ color: "var(--text-muted)" }}
              >
                {stat.label}
              </span>
            </div>
          ))}
        </motion.div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
      >
        <span className="text-xs" style={{ color: "var(--text-muted)" }}>
          Прокрутите вниз
        </span>
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          style={{ color: "var(--text-muted)" }}
        >
          <ChevronDown size={18} />
        </motion.div>
      </motion.div>
    </section>
  );
}
