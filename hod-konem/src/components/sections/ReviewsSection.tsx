"use client";

import { useState, useRef } from "react";
import { motion, useInView, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Star, Quote } from "lucide-react";
import { Review } from "@/types";

interface ReviewsSectionProps {
  reviews: Review[];
}

export default function ReviewsSection({ reviews }: ReviewsSectionProps) {
  const [current, setCurrent] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  const prev = () =>
    setCurrent((c) => (c - 1 + reviews.length) % reviews.length);
  const next = () => setCurrent((c) => (c + 1) % reviews.length);

  if (!reviews.length) return null;

  return (
    <section ref={ref} className="py-20 lg:py-32" style={{ background: "var(--bg-primary)" }}>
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
            ♟ Отзывы
          </div>
          <h2
            className="font-display text-4xl lg:text-5xl font-bold"
            style={{ color: "var(--text-primary)" }}
          >
            Что говорят родители
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="relative"
        >
          {/* Card */}
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.35 }}
              className="p-8 lg:p-12 rounded-3xl relative overflow-hidden"
              style={{
                background: "var(--bg-secondary)",
                border: "1px solid var(--border)",
              }}
            >
              <Quote
                size={60}
                className="absolute top-6 right-8 opacity-5"
                style={{ color: "var(--gold)" }}
              />

              {reviews[current].videoUrl ? (
                <div className="mb-6 rounded-2xl overflow-hidden aspect-video">
                  <iframe
                    src={reviews[current].videoUrl}
                    className="w-full h-full"
                    allowFullScreen
                    title="Видеоотзыв"
                  />
                </div>
              ) : null}

              <div className="flex mb-4 gap-1">
                {Array.from({ length: reviews[current].rating }).map((_, i) => (
                  <Star key={i} size={18} className="text-gold-500 fill-gold-500" />
                ))}
              </div>

              <p
                className="text-lg lg:text-xl leading-relaxed mb-8 font-light italic"
                style={{ color: "var(--text-primary)" }}
              >
                &ldquo;{reviews[current].text}&rdquo;
              </p>

              <div className="flex items-center gap-4">
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg text-white"
                  style={{ background: "linear-gradient(135deg, #f59e0b, #d97706)" }}
                >
                  {reviews[current].name.charAt(0)}
                </div>
                <div>
                  <div
                    className="font-semibold"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {reviews[current].name}
                  </div>
                  {reviews[current].ageGroup && (
                    <div className="text-sm" style={{ color: "var(--text-muted)" }}>
                      Возрастная группа: {reviews[current].ageGroup} лет
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Controls */}
          <div className="flex items-center justify-center gap-4 mt-8">
            <motion.button
              onClick={prev}
              className="w-12 h-12 rounded-xl flex items-center justify-center transition-all"
              style={{
                background: "var(--bg-secondary)",
                border: "1px solid var(--border)",
                color: "var(--text-secondary)",
              }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <ChevronLeft size={20} />
            </motion.button>

            {/* Dots */}
            <div className="flex gap-2">
              {reviews.map((_, i) => (
                <motion.button
                  key={i}
                  onClick={() => setCurrent(i)}
                  className="h-2 rounded-full transition-all"
                  style={{
                    background: i === current ? "#f59e0b" : "var(--border)",
                    width: i === current ? "24px" : "8px",
                  }}
                />
              ))}
            </div>

            <motion.button
              onClick={next}
              className="w-12 h-12 rounded-xl flex items-center justify-center transition-all"
              style={{
                background: "var(--bg-secondary)",
                border: "1px solid var(--border)",
                color: "var(--text-secondary)",
              }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <ChevronRight size={20} />
            </motion.button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
