"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";

interface PyramidData {
  brand: string;
  promise: string[];
  boundaries: string;
  values: string[];
  emotionalBenefits: string[];
  rationalBenefits: string[];
  reasonToBelieve: string[];
}

interface PyramidSectionProps {
  data: PyramidData;
}

export default function PyramidSection({ data }: PyramidSectionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  const levels = [
    { label: "Суть бренда", content: data.brand, color: "#b45309", bgOpacity: "30", height: "py-5" },
    { label: "Идеологическое обещание", content: data.promise.join(" · "), color: "#d97706", bgOpacity: "25", height: "py-5" },
    { label: "Эмоциональные преимущества", content: data.emotionalBenefits.join(", "), color: "#f59e0b", bgOpacity: "20", height: "py-4" },
    { label: "Рациональные преимущества", content: data.rationalBenefits.join(", "), color: "#fbbf24", bgOpacity: "15", height: "py-4" },
    { label: "Ценности", content: data.values.join(", "), color: "#fcd34d", bgOpacity: "12", height: "py-4" },
    { label: "Reason to Believe", content: data.reasonToBelieve.join(" · "), color: "#fde68a", bgOpacity: "10", height: "py-4" },
  ];

  return (
    <section
      ref={ref}
      className="py-20 lg:py-32"
      style={{ background: "var(--bg-secondary)" }}
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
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
            ♟ ДНК бренда
          </div>
          <h2
            className="font-display text-4xl lg:text-5xl font-bold mb-4"
            style={{ color: "var(--text-primary)" }}
          >
            Пирамида бренда
          </h2>
          <p
            className="text-lg max-w-2xl mx-auto"
            style={{ color: "var(--text-secondary)" }}
          >
            Наша философия — это не маркетинг. Это основа каждого урока, каждой встречи с родителями и каждого решения тренера.
          </p>
        </motion.div>

        {/* Pyramid */}
        <div className="flex flex-col items-center gap-1">
          {levels.map((level, i) => {
            const widthClasses = [
              "w-full max-w-[200px]",
              "w-full max-w-[320px]",
              "w-full max-w-[420px]",
              "w-full max-w-[520px]",
              "w-full max-w-[620px]",
              "w-full max-w-[720px]",
            ];
            return (
              <motion.div
                key={level.label}
                initial={{ opacity: 0, scaleX: 0.6 }}
                animate={inView ? { opacity: 1, scaleX: 1 } : {}}
                transition={{ duration: 0.6, delay: i * 0.1, ease: "easeOut" }}
                whileHover={{ scaleX: 1.01, transition: { duration: 0.2 } }}
                className={`${widthClasses[i]} ${level.height} px-6 rounded-xl text-center cursor-default relative overflow-hidden`}
                style={{
                  background: `${level.color}${level.bgOpacity}`,
                  border: `1px solid ${level.color}40`,
                }}
              >
                <div
                  className="font-semibold text-xs uppercase tracking-wider mb-1"
                  style={{ color: level.color }}
                >
                  {level.label}
                </div>
                <div
                  className="text-sm leading-relaxed"
                  style={{ color: "var(--text-primary)" }}
                >
                  {level.content}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Boundaries card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.7 }}
          className="mt-10 p-6 rounded-2xl flex items-start gap-4"
          style={{
            background: "rgba(239,68,68,0.06)",
            border: "1px solid rgba(239,68,68,0.15)",
          }}
        >
          <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center shrink-0 text-lg">
            🚫
          </div>
          <div>
            <div className="font-semibold text-sm mb-1 text-red-500">
              Границы бренда
            </div>
            <p style={{ color: "var(--text-secondary)" }}>{data.boundaries}</p>
            <p
              className="text-sm mt-2 italic"
              style={{ color: "var(--text-muted)" }}
            >
              Турниры — не инструмент привлечения, а инструмент вовлечения и удержания.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
