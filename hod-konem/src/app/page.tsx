"use client";

import { useEffect, useState } from "react";
import { doc, onSnapshot, collection, query, where, orderBy, limit, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { seedAll } from "@/lib/seed";
import { HomepageData, Course, Review, BlogPost } from "@/types";
import MainLayout from "@/components/layout/MainLayout";
import HeroSection from "@/components/sections/HeroSection";
import StatsSection from "@/components/sections/StatsSection";
import PyramidSection from "@/components/sections/PyramidSection";
import SegmentsSection from "@/components/sections/SegmentsSection";
import ProblemsSection from "@/components/sections/ProblemsSection";
import CoursesSection from "@/components/sections/CoursesSection";
import ReviewsSection from "@/components/sections/ReviewsSection";
import BlogSection from "@/components/sections/BlogSection";
import { motion } from "framer-motion";

export default function HomePage() {
  const [homepage, setHomepage] = useState<HomepageData | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    seedAll();

    // Realtime homepage data
    const unsubscribeHomepage = onSnapshot(
      doc(db, "homepage", "main"),
      (snap) => {
        if (snap.exists()) {
          setHomepage(snap.data() as HomepageData);
        }
        setLoading(false);
      },
      (err) => {
        console.error("Homepage listener error:", err);
        setLoading(false);
      }
    );

    // Load courses
    const loadCourses = async () => {
      try {
        const q = query(
          collection(db, "courses"),
          where("published", "==", true),
          limit(4)
        );
        const snap = await getDocs(q);
        setCourses(
          snap.docs.map((d) => ({ id: d.id, ...d.data() } as Course))
        );
      } catch (err) {
        console.error("Error loading courses:", err);
      }
    };

    // Load reviews
    const loadReviews = async () => {
      try {
        const q = query(
          collection(db, "reviews"),
          where("published", "==", true),
          limit(5)
        );
        const snap = await getDocs(q);
        setReviews(
          snap.docs.map((d) => ({ id: d.id, ...d.data() } as Review))
        );
      } catch (err) {
        console.error("Error loading reviews:", err);
      }
    };

    // Load blog posts
    const loadPosts = async () => {
      try {
        const q = query(
          collection(db, "blog"),
          where("published", "==", true),
          orderBy("createdAt", "desc"),
          limit(3)
        );
        const snap = await getDocs(q);
        setPosts(
          snap.docs.map((d) => ({ id: d.id, ...d.data() } as BlogPost))
        );
      } catch (err) {
        console.error("Error loading blog posts:", err);
      }
    };

    loadCourses();
    loadReviews();
    loadPosts();

    return () => {
      unsubscribeHomepage();
    };
  }, []);

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="flex flex-col items-center gap-6">
          <div className="text-5xl animate-float">♞</div>
          <div className="loading-chess">
            {Array.from({ length: 16 }).map((_, i) => (
              <div
                key={i}
                className="loading-chess-cell"
                style={{ animationDelay: `${i * 0.075}s` }}
              />
            ))}
          </div>
          <p
            className="font-display text-lg"
            style={{ color: "var(--text-muted)" }}
          >
            Школа Шахмат Ход Конём
          </p>
        </div>
      </div>
    );
  }

  if (!homepage) return null;

  // Get visible, sorted blocks
  const blocks = (homepage.blocks || [])
    .filter((b) => b.visible)
    .sort((a, b) => a.order - b.order);

  const renderBlock = (type: string) => {
    switch (type) {
      case "hero":
        return <HeroSection key="hero" data={homepage.hero} />;
      case "stats":
        return <StatsSection key="stats" data={homepage.stats} />;
      case "pyramid":
        return <PyramidSection key="pyramid" data={homepage.pyramid} />;
      case "segments":
        return (
          <SegmentsSection key="segments" segments={homepage.segments} />
        );
      case "problems":
        return <ProblemsSection key="problems" data={homepage.problems} />;
      case "courses":
        return courses.length > 0 ? (
          <CoursesSection key="courses" courses={courses} />
        ) : null;
      case "reviews":
        return reviews.length > 0 ? (
          <ReviewsSection key="reviews" reviews={reviews} />
        ) : null;
      case "blog":
        return posts.length > 0 ? (
          <BlogSection key="blog" posts={posts} />
        ) : null;
      default:
        return null;
    }
  };

  return (
    <MainLayout>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        {blocks.map((block) => renderBlock(block.type))}

        {/* What we don't sell */}
        <section
          className="py-16 lg:py-24"
          style={{ background: "var(--bg-primary)" }}
        >
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
            >
              <div
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider mb-6"
                style={{
                  background: "rgba(245,158,11,0.1)",
                  border: "1px solid rgba(245,158,11,0.2)",
                  color: "#b45309",
                }}
              >
                ♟ Наша позиция
              </div>
              <h2
                className="font-display text-4xl lg:text-5xl font-bold mb-6"
                style={{ color: "var(--text-primary)" }}
              >
                Что мы <span className="text-gradient-gold">НЕ</span> продаём
              </h2>
              <div
                className="p-8 rounded-2xl mb-8"
                style={{
                  background: "var(--bg-secondary)",
                  border: "1px solid var(--border)",
                }}
              >
                <p
                  className="text-lg leading-relaxed mb-4"
                  style={{ color: "var(--text-primary)" }}
                >
                  Мы не продаём{" "}
                  <strong>быстрые результаты, разряды и чемпионские титулы</strong> как цель.
                </p>
                <p
                  className="text-base"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Турниры — это не инструмент привлечения, а инструмент вовлечения и удержания.
                  Мы создаём среду, где ребёнок учится думать, принимать решения и нести ответственность.
                  Это и есть настоящая победа.
                </p>
              </div>
              <a
                href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}?text=Хочу записаться на пробный урок`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <motion.button
                  className="px-10 py-4 rounded-2xl font-bold text-white text-lg"
                  style={{
                    background:
                      "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
                  }}
                  whileHover={{ scale: 1.03, boxShadow: "0 8px 40px rgba(245,158,11,0.4)" }}
                  whileTap={{ scale: 0.97 }}
                >
                  Записаться на пробный урок бесплатно
                </motion.button>
              </a>
            </motion.div>
          </div>
        </section>
      </motion.div>
    </MainLayout>
  );
}
