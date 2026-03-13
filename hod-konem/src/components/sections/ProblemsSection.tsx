"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { ArrowRight, AlertCircle, CheckCircle } from "lucide-react";

interface Problem {
  title: string;
  description: string;
}

interface ProblemsData {
  current: Problem[];
  solutions: string[];
}

interface ProblemsSectionProps {
  data: ProblemsData;
}

export default function ProblemsSection({ data }: ProblemsSectionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section ref={ref} className="py-20 lg:py-32" style={{ background: "var(--bg-primary)" }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="text-center mb-14"
        >
          <div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider mb-4"
            style={{
              background: "rgba(245,158,11,0.1)",
              border: "1px solid rgba(245,158,11,0.2)",
              color: "#b45309",
            }}
          >
            ♟ Наш путь
          </div>
          <h2
            className="font-display text-4xl lg:text-5xl font-bold"
            style={{ color: "var(--text-primary)" }}
          >
            Как мы растём
          </h2>
        </motion.div>

        {/* Point A / Point B */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center mb-16">
          {/* Point A */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="p-8 rounded-2xl"
            style={{
              background: "rgba(239,68,68,0.05)",
              border: "1px solid rgba(239,68,68,0.15)",
            }}
          >
            <div className="flex items-center gap-3 mb-5">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg text-white"
                style={{ background: "#ef4444" }}
              >
                А
              </div>
              <h3 className="font-display font-bold text-lg" style={{ color: "var(--text-primary)" }}>
                Где мы сейчас
              </h3>
            </div>
            <ul className="space-y-4">
              {data.current.map((problem, i) => (
                <li key={i} className="flex items-start gap-3">
                  <AlertCircle size={16} className="mt-0.5 shrink-0 text-red-400" />
                  <div>
                    <p className="font-semibold text-sm" style={{ color: "var(--text-primary)" }}>
                      {problem.title}
                    </p>
                    <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
                      {problem.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Arrow */}
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={inView ? { opacity: 1, scale: 1 } : {}}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="flex items-center justify-center"
          >
            <div className="relative flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-full flex items-center justify-center shadow-gold"
                style={{ background: "linear-gradient(135deg, #f59e0b, #d97706)" }}>
                <ArrowRight size={24} className="text-white" />
              </div>
              <p className="font-display font-semibold text-center text-sm"
                style={{ color: "var(--text-secondary)" }}>
                Бренд-<br />платформа
              </p>
            </div>
          </motion.div>

          {/* Point B */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="p-8 rounded-2xl"
            style={{
              background: "rgba(34,197,94,0.05)",
              border: "1px solid rgba(34,197,94,0.15)",
            }}
          >
            <div className="flex items-center gap-3 mb-5">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg text-white"
                style={{ background: "#22c55e" }}
              >
                В
              </div>
              <h3 className="font-display font-bold text-lg" style={{ color: "var(--text-primary)" }}>
                К чему мы идём
              </h3>
            </div>
            <p className="text-sm mb-5" style={{ color: "var(--text-secondary)" }}>
              Родитель видит смысл, а не просто кружок. Осознанный выбор вместо случайной записи.
            </p>
            <ul className="space-y-3">
              {data.solutions.map((solution, i) => (
                <li key={i} className="flex items-center gap-3">
                  <CheckCircle size={16} className="shrink-0 text-green-500" />
                  <span className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
                    {solution}
                  </span>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        {/* Parent journey */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.5 }}
          className="p-8 rounded-2xl"
          style={{
            background: "var(--bg-secondary)",
            border: "1px solid var(--border)",
          }}
        >
          <h3
            className="font-display font-bold text-xl mb-6 text-center"
            style={{ color: "var(--text-primary)" }}
          >
            Как родитель принимает решение
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <div className="font-semibold mb-3 text-red-400 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center text-xs font-bold text-red-500">А</span>
                Точка А — перегрузка выбором
              </div>
              <ul className="space-y-2">
                {["Слишком много кружков и секций", "Нет понимания зачем именно шахматы", "Конкуренция с плаванием, футболом, рисованием", "Кажется, что «шахматы — это скучно»"].map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm" style={{ color: "var(--text-secondary)" }}>
                    <span className="mt-1 w-1.5 h-1.5 rounded-full bg-red-400 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <div className="font-semibold mb-3 text-green-500 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center text-xs font-bold text-green-600">В</span>
                Точка В — осознанный выбор
              </div>
              <ul className="space-y-2">
                {["Понимание ценности: мышление, не разряды", "Вера в результат через 6–12 месяцев", "Доверие к школе как системе, а не кружку", "Ребёнок хочет идти сам"].map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm" style={{ color: "var(--text-secondary)" }}>
                    <span className="mt-1 w-1.5 h-1.5 rounded-full bg-green-400 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
