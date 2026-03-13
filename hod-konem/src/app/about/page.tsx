"use client";

import MainLayout from "@/components/layout/MainLayout";
import { motion } from "framer-motion";
import { MessageCircle } from "lucide-react";

export default function AboutPage() {
  const whatsappUrl = `https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}?text=Хочу узнать больше о школе`;
  return (
    <MainLayout>
      <section className="py-16 lg:py-24" style={{ background: "var(--bg-primary)" }}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-14">
            <div className="text-6xl mb-4">♞</div>
            <h1 className="font-display font-bold text-4xl lg:text-5xl mb-4" style={{ color: "var(--text-primary)" }}>
              О школе «Ход Конём»
            </h1>
            <p className="text-lg" style={{ color: "var(--text-secondary)" }}>
              Более 13 лет мы формируем думающих и осознанных детей через системную работу с мышлением
            </p>
          </motion.div>

          <div className="space-y-8">
            {[
              {
                title: "Наша миссия",
                content: "Мы учим детей думать, принимать решения и не бояться ответственности — через шахматы. Это не просто кружок, это система развития личности через стратегическую игру.",
                emoji: "🎯",
              },
              {
                title: "13+ лет на рынке",
                content: "Школа основана в 2011 году. За это время более 14 000 учеников прошли обучение. Среди них — чемпионы Республики Казахстан, Азии и мира.",
                emoji: "⏰",
              },
              {
                title: "18 филиалов",
                content: "Мы работаем в Астане (14 филиалов), а также в Костанае, Тобыле, Кокшетау и Рудном. Удобное расположение — рядом с вашим домом.",
                emoji: "📍",
              },
              {
                title: "Что делает нас особенными",
                content: "Мы не обещаем быстрых побед и чемпиона за полгода. Наша ценность — долгосрочное развитие: концентрация, системное мышление, дисциплина без давления. Турниры — не цель, а инструмент мотивации.",
                emoji: "⭐",
              },
            ].map((item, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                className="p-7 rounded-2xl flex gap-5" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
                <div className="text-4xl shrink-0">{item.emoji}</div>
                <div>
                  <h3 className="font-display font-bold text-xl mb-2" style={{ color: "var(--text-primary)" }}>{item.title}</h3>
                  <p style={{ color: "var(--text-secondary)" }}>{item.content}</p>
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="mt-12 text-center">
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              <motion.button className="inline-flex items-center gap-3 px-10 py-4 rounded-2xl font-bold text-white text-lg"
                style={{ background: "linear-gradient(135deg,#f59e0b,#d97706)" }}
                whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                <MessageCircle size={20} />
                Связаться с нами в WhatsApp
              </motion.button>
            </a>
          </motion.div>
        </div>
      </section>
    </MainLayout>
  );
}
