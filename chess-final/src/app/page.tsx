"use client";
import { useState, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import LoadingScreen from "@/components/layout/LoadingScreen";
import MainLayout from "@/components/layout/MainLayout";
import HeroSection from "@/components/sections/HeroSection";
import CoursesSection from "@/components/sections/CoursesSection";
import TeachersSection from "@/components/sections/TeachersSection";
import ReviewsSection from "@/components/sections/ReviewsSection";
import BlogSection from "@/components/sections/BlogSection";

export default function HomePage() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 4000);
    return () => clearTimeout(t);
  }, []);

  return (
    <>
      <AnimatePresence>
        {loading && <LoadingScreen onComplete={() => setLoading(false)} />}
      </AnimatePresence>
      <MainLayout>
        <HeroSection />
        <CoursesSection />
        <TeachersSection />
        <ReviewsSection />
        <BlogSection />
        <section className="py-20" style={{ background:"var(--bg-primary)" }}>
          <div className="max-w-3xl mx-auto px-4 text-center">
            <div className="text-6xl mb-4 inline-block" style={{animation:"float 4s ease-in-out infinite",filter:"drop-shadow(0 0 20px rgba(240,180,41,.8))"}}>♟</div>
            <h2 className="text-3xl lg:text-4xl font-bold mb-4" style={{fontFamily:"'Playfair Display',serif",color:"var(--text-primary)"}}>
              Запишите ребёнка <span style={{color:"var(--gold)"}}>сегодня</span>
            </h2>
            <p className="text-base mb-8" style={{color:"var(--text-muted)"}}>Первый урок бесплатно. Оцените качество без риска.</p>
            <a href={`https://wa.me/77751405299?text=${encodeURIComponent("Здравствуйте! Хочу записать ребёнка на бесплатный пробный урок.")}`}
              target="_blank" rel="noopener noreferrer" className="btn-gold text-base px-8 py-4">
              Записаться — это бесплатно
            </a>
          </div>
        </section>
      </MainLayout>
    </>
  );
}
