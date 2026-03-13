"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { AgeSegment } from "@/types";

interface SegmentsSectionProps {
  segments: AgeSegment[];
}

export default function SegmentsSection({ segments }: SegmentsSectionProps) {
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
            ♟ Возрастные группы
          </div>
          <h2
            className="font-display text-4xl lg:text-5xl font-bold mb-4"
            style={{ color: "var(--text-primary)" }}
          >
            Программы для каждого возраста
          </h2>
          <p
            className="text-lg max-w-2xl mx-auto"
            style={{ color: "var(--text-secondary)" }}
          >
            Система обучения адаптирована под особенности развития ребёнка на каждом этапе жизни
          </p>
        </motion.div>

        {/* Timeline bar */}
        <motion.div
          initial={{ opacity: 0, scaleX: 0 }}
          animate={inView ? { opacity: 1, scaleX: 1 } : {}}
          transition={{ duration: 1, delay: 0.3 }}
          className="relative mb-12 hidden lg:block"
        >
          <div className="h-2 rounded-full" style={{ background: "var(--border)" }}>
            <div
              className="h-full rounded-full"
              style={{
                background: "linear-gradient(90deg, #fbbf24, #f59e0b, #d97706, #b45309, #92400e)",
                width: "100%",
              }}
            />
          </div>
          <div className="flex justify-between mt-2">
            {segments.map((seg) => (
              <div key={seg.id} className="text-xs" style={{ color: "var(--text-muted)" }}>
                {seg.ageRange}
              </div>
            ))}
          </div>
        </motion.div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5">
          {segments.map((seg, i) => (
            <motion.div
              key={seg.id}
              initial={{ opacity: 0, y: 40 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: i * 0.1 }}
              whileHover={{ y: -8, transition: { duration: 0.2 } }}
              className="relative p-6 rounded-2xl flex flex-col gap-3 cursor-default group overflow-hidden"
              style={{
                background: "var(--bg-card)",
                border: "1px solid var(--border)",
              }}
            >
              {/* Top color accent */}
              <div
                className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl"
                style={{ background: seg.color }}
              />

              {/* Emoji */}
              <div className="text-4xl">{seg.emoji}</div>

              {/* Age range */}
              <div>
                <span
                  className="text-xs font-bold uppercase tracking-wider"
                  style={{ color: seg.color }}
                >
                  {seg.ageRange}
                </span>
                <h3
                  className="font-display font-bold text-lg mt-1"
                  style={{ color: "var(--text-primary)" }}
                >
                  {seg.title}
                </h3>
              </div>

              {/* Info rows */}
              <div className="space-y-3 text-sm flex-1">
                <div>
                  <span className="font-semibold" style={{ color: "var(--text-secondary)" }}>
                    Родители:
                  </span>
                  <p style={{ color: "var(--text-muted)" }}>{seg.parentGoals}</p>
                </div>
                <div>
                  <span className="font-semibold" style={{ color: "var(--text-secondary)" }}>
                    Дети:
                  </span>
                  <p style={{ color: "var(--text-muted)" }}>{seg.childGoals}</p>
                </div>
                <div>
                  <span className="font-semibold" style={{ color: "var(--text-secondary)" }}>
                    Особенности:
                  </span>
                  <p style={{ color: "var(--text-muted)" }}>{seg.features}</p>
                </div>
              </div>

              {/* Role of school */}
              <div
                className="mt-2 px-3 py-2 rounded-xl text-xs font-medium text-center"
                style={{
                  background: `${seg.color}15`,
                  color: seg.color,
                  border: `1px solid ${seg.color}30`,
                }}
              >
                {seg.schoolRole}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Age pyramid visual */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.7 }}
          className="mt-12 p-8 rounded-2xl"
          style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)" }}
        >
          <h3
            className="font-display font-bold text-xl text-center mb-6"
            style={{ color: "var(--text-primary)" }}
          >
            Роль возрастов в системе школы
          </h3>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {[
              { label: "4–6 лет", role: "Вход", width: "w-24", color: "#fbbf24" },
              { label: "→", role: "", width: "w-8", color: "transparent" },
              { label: "7–10 лет", role: "Ядро", width: "w-32", color: "#f59e0b" },
              { label: "→", role: "", width: "w-8", color: "transparent" },
              { label: "10–16 лет", role: "Продолжение", width: "w-36", color: "#d97706" },
              { label: "→", role: "", width: "w-8", color: "transparent" },
              { label: "18+", role: "Дополнительно", width: "w-28", color: "#b45309" },
            ].map((item, i) =>
              item.role ? (
                <div key={i} className="flex flex-col items-center gap-1">
                  <div
                    className={`${item.width} h-10 rounded-xl flex items-center justify-center text-white text-xs font-bold`}
                    style={{ background: item.color }}
                  >
                    {item.label}
                  </div>
                  <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                    {item.role}
                  </span>
                </div>
              ) : (
                <div
                  key={i}
                  className="text-2xl font-bold"
                  style={{ color: "var(--text-muted)" }}
                >
                  →
                </div>
              )
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
