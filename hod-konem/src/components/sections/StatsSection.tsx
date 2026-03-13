"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import CountUp from "react-countup";

interface StatsData {
  years: number;
  branches: number;
  monthlyStudents: number;
  totalStudents: number;
  rankedStudents: number;
  champions: string;
}

interface StatsSectionProps {
  data: StatsData;
}

export default function StatsSection({ data }: StatsSectionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  const stats = [
    {
      value: data.years,
      suffix: "+",
      label: "лет опыта",
      description: "Основана в 2011 году",
      icon: "⏰",
      color: "#f59e0b",
    },
    {
      value: data.branches,
      suffix: "",
      label: "филиалов",
      description: "В Астане, Костанае, Кокшетау, Тобыле, Рудном",
      icon: "📍",
      color: "#d97706",
    },
    {
      value: data.monthlyStudents,
      suffix: "+",
      label: "учеников ежемесячно",
      description: "Активно занимаются прямо сейчас",
      icon: "🎓",
      color: "#b45309",
    },
    {
      value: data.totalStudents,
      suffix: "+",
      label: "выпускников",
      description: "Прошли обучение за всё время",
      icon: "🏆",
      color: "#92400e",
    },
    {
      value: data.rankedStudents,
      suffix: "+",
      label: "получили разряды",
      description: "Официально подтверждённый уровень",
      icon: "🥇",
      color: "#78350f",
    },
  ];

  return (
    <section
      ref={ref}
      className="py-20 lg:py-32 relative overflow-hidden"
    >
      {/* Background */}
      <div
        className="absolute inset-0"
        style={{
          background: "linear-gradient(135deg, var(--bg-secondary) 0%, var(--bg-primary) 100%)",
        }}
      />
      <div className="absolute inset-0 bg-dots opacity-30" />

      {/* Gold accent line */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold-400 to-transparent opacity-50" />
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold-400 to-transparent opacity-50" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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
            ♟ Наши результаты
          </div>
          <h2
            className="font-display text-4xl lg:text-5xl font-bold"
            style={{ color: "var(--text-primary)" }}
          >
            Цифры говорят за нас
          </h2>
          <p
            className="mt-3 text-lg max-w-xl mx-auto"
            style={{ color: "var(--text-secondary)" }}
          >
            {data.champions}
          </p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 lg:gap-6">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 40, scale: 0.9 }}
              animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
              transition={{ duration: 0.6, delay: i * 0.1, ease: "easeOut" }}
              whileHover={{ y: -6, transition: { duration: 0.2 } }}
              className="relative p-6 rounded-2xl text-center group cursor-default"
              style={{
                background: "var(--bg-card)",
                border: "1px solid var(--border)",
                boxShadow: "var(--shadow-card, 0 2px 20px rgba(0,0,0,0.06))",
              }}
            >
              {/* Icon */}
              <div className="text-3xl mb-3">{stat.icon}</div>

              {/* Counter */}
              <div
                className="font-display font-bold text-3xl lg:text-4xl mb-1"
                style={{ color: stat.color }}
              >
                {inView ? (
                  <CountUp
                    start={0}
                    end={stat.value}
                    duration={2.5}
                    delay={i * 0.15}
                    separator=" "
                    suffix={stat.suffix}
                  />
                ) : (
                  "0" + stat.suffix
                )}
              </div>

              <div
                className="font-semibold text-sm mb-2"
                style={{ color: "var(--text-primary)" }}
              >
                {stat.label}
              </div>

              <div
                className="text-xs leading-relaxed"
                style={{ color: "var(--text-muted)" }}
              >
                {stat.description}
              </div>

              {/* Hover accent */}
              <motion.div
                className="absolute bottom-0 left-0 right-0 h-0.5 rounded-b-2xl"
                style={{ background: stat.color }}
                initial={{ scaleX: 0 }}
                whileHover={{ scaleX: 1 }}
                transition={{ duration: 0.3 }}
              />
            </motion.div>
          ))}
        </div>

        {/* Champions banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.6 }}
          className="mt-8 p-6 rounded-2xl text-center"
          style={{
            background: "linear-gradient(135deg, rgba(245,158,11,0.08), rgba(245,158,11,0.04))",
            border: "1px solid rgba(245,158,11,0.2)",
          }}
        >
          <div className="text-2xl mb-2">🌍</div>
          <p
            className="font-display font-semibold text-lg"
            style={{ color: "var(--text-primary)" }}
          >
            Среди наших учеников — чемпионы Республики Казахстан, Азии и мира
          </p>
        </motion.div>
      </div>
    </section>
  );
}
