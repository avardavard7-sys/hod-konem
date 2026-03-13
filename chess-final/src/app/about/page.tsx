"use client";
import MainLayout from "@/components/layout/MainLayout";
import { motion } from "framer-motion";

export default function AboutPage() {
  return (
    <MainLayout>
      <div className="pt-24 min-h-screen" style={{ background:"var(--bg-primary)" }}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}>
            <span className="section-tag mb-4">♟ О школе</span>
            <h1 className="text-4xl font-bold mt-3 mb-6" style={{ fontFamily:"'Playfair Display',serif", color:"var(--text-primary)" }}>
              Школа шахмат <span style={{ color:"var(--gold)" }}>«Ход Конём»</span>
            </h1>
            <div className="grid sm:grid-cols-4 gap-4 mb-8">
              {[{v:"13",l:"лет"},{v:"18",l:"филиалов"},{v:"14 000+",l:"выпускников"},{v:"5 000+",l:"разрядников"}].map((s,i)=>(
                <div key={i} className="p-5 rounded-2xl text-center" style={{ background:"var(--bg-card)", border:"1px solid var(--border)" }}>
                  <div className="text-3xl font-bold" style={{ color:"var(--gold)", fontFamily:"'Playfair Display',serif" }}>{s.v}</div>
                  <div className="text-sm mt-1" style={{ color:"var(--text-muted)" }}>{s.l}</div>
                </div>
              ))}
            </div>
            <div className="p-6 rounded-2xl" style={{ background:"var(--bg-card)", border:"1px solid var(--border)" }}>
              <p className="text-base leading-relaxed mb-4" style={{ color:"var(--text-secondary)" }}>
                Школа «Ход Конём» — это не просто обучение шахматам. Это система развития мышления, которая строится на 13-летнем опыте работы с детьми.
              </p>
              <p className="text-base leading-relaxed mb-4" style={{ color:"var(--text-secondary)" }}>
                Мы работаем в 18 городах Казахстана — 14 филиалов в Астане, а также в Костанае, Тобыле, Кокшетау и Рудном. Ежемесячно у нас занимаются более 1 300 учеников.
              </p>
              <p className="text-base leading-relaxed" style={{ color:"var(--text-secondary)" }}>
                Наши воспитанники становятся чемпионами Казахстана, Азии и мира. Но главная наша победа — это дети, которые научились думать системно.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </MainLayout>
  );
}
