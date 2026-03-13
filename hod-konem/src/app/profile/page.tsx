"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { collection, getDocs, doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/auth-context";
import MainLayout from "@/components/layout/MainLayout";
import { motion } from "framer-motion";
import { BookOpen, LogOut, Camera } from "lucide-react";
import { Course } from "@/types";
import { uploadImage } from "@/lib/storage";
import toast from "react-hot-toast";

export default function ProfilePage() {
  const { user, userProfile, loading, logout } = useAuth();
  const router = useRouter();
  const [myCourses, setMyCourses] = useState<Course[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setUploadingPhoto(true);
    try {
      const url = await uploadImage(file);
      await updateDoc(doc(db, "users", user.uid), { photoURL: url });
      toast.success("Фото обновлено!");
    } catch { toast.error("Ошибка загрузки"); }
    finally { setUploadingPhoto(false); }
  };

  useEffect(() => {
    if (!loading && !user) router.push("/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (!userProfile?.courseAccess?.length) { setLoadingCourses(false); return; }
    const loadCourses = async () => {
      const snap = await getDocs(collection(db, "courses"));
      const all = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Course));
      setMyCourses(all.filter((c) => userProfile.courseAccess.includes(c.id)));
      setLoadingCourses(false);
    };
    loadCourses();
  }, [userProfile]);

  if (loading || !userProfile) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg-primary)" }}>
      <div className="text-4xl animate-float">♞</div>
    </div>
  );

  const achievements = [
    { id: "debut", name: "Дебютант", emoji: "🌱", earned: true },
    { id: "tactic", name: "Тактик", emoji: "⚔️", earned: (userProfile.courseAccess?.length || 0) > 0 },
    { id: "silver", name: "Серебряный конь", emoji: "🥈", earned: false },
    { id: "golden", name: "Золотой конь", emoji: "🥇", earned: false },
  ];

  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="flex items-start gap-6 mb-10 flex-wrap">
          <div className="relative w-20 h-20 shrink-0">
            <div className="w-20 h-20 rounded-2xl overflow-hidden flex items-center justify-center text-3xl font-bold text-white" style={{ background: "linear-gradient(135deg,#f59e0b,#d97706)" }}>
              {userProfile.photoURL
                ? <img src={userProfile.photoURL} alt="" className="w-full h-full object-cover" />
                : userProfile.displayName?.charAt(0) || "?"
              }
            </div>
            <label className="absolute -bottom-1 -right-1 w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer text-white shadow-md" style={{ background: "linear-gradient(135deg,#f59e0b,#d97706)" }}>
              {uploadingPhoto ? <div className="animate-spin text-xs">⟳</div> : <Camera size={13} />}
              <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} disabled={uploadingPhoto} />
            </label>
          </div>
          <div className="flex-1">
            <h1 className="font-display font-bold text-3xl" style={{ color: "var(--text-primary)" }}>{userProfile.displayName}</h1>
            <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>{userProfile.email}</p>
            <div className="flex flex-wrap gap-2 mt-3">
              <span className="px-3 py-1 rounded-xl text-xs font-semibold" style={{ background: "rgba(245,158,11,0.15)", color: "#b45309" }}>
                {userProfile.role === "student" ? "Ученик" : userProfile.role === "parent" ? "Родитель" : userProfile.role}
              </span>
              <span className="px-3 py-1 rounded-xl text-xs font-semibold" style={{ background: "var(--bg-secondary)", color: "var(--text-secondary)" }}>
                ELO: {userProfile.elo || 800}
              </span>
            </div>
          </div>
          <button onClick={logout} className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20">
            <LogOut size={15} /> Выйти
          </button>
        </motion.div>

        {/* Achievements */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mb-8">
          <h2 className="font-display font-bold text-xl mb-4" style={{ color: "var(--text-primary)" }}>🏆 Достижения</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {achievements.map((a) => (
              <div key={a.id} className={`p-4 rounded-2xl text-center transition-all ${a.earned ? "" : "opacity-40"}`}
                style={{ background: "var(--bg-card)", border: `1px solid ${a.earned ? "rgba(245,158,11,0.3)" : "var(--border)"}` }}>
                <div className="text-3xl mb-2">{a.emoji}</div>
                <div className="text-xs font-semibold" style={{ color: a.earned ? "#b45309" : "var(--text-muted)" }}>{a.name}</div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* My courses */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <h2 className="font-display font-bold text-xl mb-4" style={{ color: "var(--text-primary)" }}>📚 Мои курсы</h2>
          {loadingCourses ? (
            <div className="flex justify-center py-10"><div className="animate-spin text-3xl">♟</div></div>
          ) : myCourses.length === 0 ? (
            <div className="p-8 rounded-2xl text-center" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
              <div className="text-4xl mb-3">📭</div>
              <p className="font-semibold mb-2" style={{ color: "var(--text-primary)" }}>У вас пока нет доступных курсов</p>
              <p className="text-sm mb-4" style={{ color: "var(--text-muted)" }}>Выберите курс в каталоге и свяжитесь с менеджером для получения доступа</p>
              <a href="/catalog" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-white text-sm" style={{ background: "linear-gradient(135deg,#f59e0b,#d97706)" }}>
                <BookOpen size={15} /> Каталог курсов
              </a>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {myCourses.map((course) => (
                <div key={course.id} className="p-5 rounded-2xl" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
                  <div className="text-3xl mb-3">{course.ageGroup === "4-6" ? "🌱" : course.ageGroup === "7-10" ? "⭐" : "🎯"}</div>
                  <h3 className="font-bold mb-1" style={{ color: "var(--text-primary)" }}>{course.title}</h3>
                  <p className="text-sm line-clamp-2 mb-3" style={{ color: "var(--text-secondary)" }}>{course.description}</p>
                  <div className="flex items-center gap-2 text-xs" style={{ color: "var(--text-muted)" }}>
                    <BookOpen size={12} />
                    {course.lessonsCount} уроков
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </MainLayout>
  );
}
