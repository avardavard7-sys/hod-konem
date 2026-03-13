"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import Link from "next/link";
import { BookOpen, Users, ArrowRight, MessageCircle } from "lucide-react";
import { Course } from "@/types";

interface CoursesSectionProps {
  courses: Course[];
}

const levelLabels: Record<string, string> = {
  beginner: "Начинающий",
  intermediate: "Средний",
  advanced: "Продвинутый",
};

const levelColors: Record<string, string> = {
  beginner: "#22c55e",
  intermediate: "#f59e0b",
  advanced: "#ef4444",
};

export default function CoursesSection({ courses }: CoursesSectionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section
      ref={ref}
      className="py-20 lg:py-32"
      style={{ background: "var(--bg-secondary)" }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-12"
        >
          <div>
            <div
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider mb-4"
              style={{
                background: "rgba(245,158,11,0.1)",
                border: "1px solid rgba(245,158,11,0.2)",
                color: "#b45309",
              }}
            >
              ♟ Наши программы
            </div>
            <h2
              className="font-display text-4xl lg:text-5xl font-bold"
              style={{ color: "var(--text-primary)" }}
            >
              Популярные курсы
            </h2>
            <p
              className="mt-3 text-lg"
              style={{ color: "var(--text-secondary)" }}
            >
              Программы для всех возрастов и уровней подготовки
            </p>
          </div>
          <Link
            href="/catalog"
            className="flex items-center gap-2 text-sm font-medium text-gold-600 dark:text-gold-400 hover:underline whitespace-nowrap"
          >
            Все курсы
            <ArrowRight size={15} />
          </Link>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {courses.slice(0, 4).map((course, i) => (
            <motion.div
              key={course.id}
              initial={{ opacity: 0, y: 40 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: i * 0.1 }}
              whileHover={{ y: -8, transition: { duration: 0.2 } }}
              className="rounded-2xl overflow-hidden flex flex-col group"
              style={{
                background: "var(--bg-card)",
                border: "1px solid var(--border)",
              }}
            >
              {/* Cover */}
              <div
                className="h-44 flex items-center justify-center relative overflow-hidden"
                style={{
                  background: `linear-gradient(135deg, ${levelColors[course.level]}20, ${levelColors[course.level]}10)`,
                }}
              >
                <div className="text-6xl group-hover:scale-110 transition-transform duration-300">
                  {course.ageGroup === "4-6" ? "🌱" :
                   course.ageGroup === "7-10" ? "⭐" :
                   course.ageGroup === "10-13" ? "🎯" : "🏆"}
                </div>
                {/* Topic badge */}
                <div
                  className="absolute top-3 left-3 px-2 py-1 rounded-lg text-xs font-semibold"
                  style={{
                    background: `${levelColors[course.level]}20`,
                    color: levelColors[course.level],
                    border: `1px solid ${levelColors[course.level]}30`,
                  }}
                >
                  {course.topic}
                </div>
              </div>

              {/* Content */}
              <div className="p-5 flex flex-col flex-1">
                <div className="flex items-center gap-2 mb-3">
                  <span
                    className="text-xs font-medium px-2 py-1 rounded-lg"
                    style={{
                      background: `${levelColors[course.level]}15`,
                      color: levelColors[course.level],
                    }}
                  >
                    {levelLabels[course.level]}
                  </span>
                  <span
                    className="text-xs"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {course.ageGroup} лет
                  </span>
                </div>

                <h3
                  className="font-display font-bold text-lg mb-2 flex-1"
                  style={{ color: "var(--text-primary)" }}
                >
                  {course.title}
                </h3>

                <p
                  className="text-sm leading-relaxed mb-4 line-clamp-2"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {course.description}
                </p>

                <div
                  className="flex items-center gap-3 text-xs mb-4"
                  style={{ color: "var(--text-muted)" }}
                >
                  <div className="flex items-center gap-1">
                    <BookOpen size={12} />
                    {course.lessonsCount} уроков
                  </div>
                </div>

                <div className="flex items-center justify-between mt-auto">
                  <div>
                    <span
                      className="font-display font-bold text-xl"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {course.price.toLocaleString("ru-KZ")} ₸
                    </span>
                  </div>
                  <motion.a
                    href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}?text=Хочу купить курс ${course.title}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-green-500 hover:bg-green-600 transition-colors"
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                  >
                    <MessageCircle size={13} />
                    Купить
                  </motion.a>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.5 }}
          className="mt-10 text-center"
        >
          <Link href="/catalog">
            <motion.button
              className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl font-bold text-white"
              style={{ background: "linear-gradient(135deg, #f59e0b, #d97706)" }}
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.97 }}
            >
              Смотреть все курсы
              <ArrowRight size={18} />
            </motion.button>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
