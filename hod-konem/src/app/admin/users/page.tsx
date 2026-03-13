"use client";

import { useState, useEffect } from "react";
import { collection, doc, updateDoc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { UserProfile, Course } from "@/types";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, Plus, Minus } from "lucide-react";
import toast from "react-hot-toast";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [adminNote, setAdminNote] = useState("");

  useEffect(() => {
    const unsubUsers = onSnapshot(collection(db, "users"), (snap) => {
      setUsers(snap.docs.map((d) => d.data() as UserProfile));
      setLoading(false);
    });
    const unsubCourses = onSnapshot(collection(db, "courses"), (snap) => {
      setCourses(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Course)));
    });
    return () => { unsubUsers(); unsubCourses(); };
  }, []);

  const filtered = users.filter(
    (u) =>
      u.displayName?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase())
  );

  const toggleBlock = async (user: UserProfile) => {
    try {
      await updateDoc(doc(db, "users", user.uid), { blocked: !user.blocked });
      toast.success(user.blocked ? "Разблокирован" : "Заблокирован");
    } catch { toast.error("Ошибка"); }
  };

  const toggleCourseAccess = async (user: UserProfile, courseId: string) => {
    const has = (user.courseAccess || []).includes(courseId);
    const newAccess = has
      ? (user.courseAccess || []).filter((id) => id !== courseId)
      : [...(user.courseAccess || []), courseId];
    try {
      await updateDoc(doc(db, "users", user.uid), { courseAccess: newAccess });
      setSelectedUser({ ...user, courseAccess: newAccess });
      toast.success(has ? "Доступ закрыт" : "Доступ открыт");
    } catch { toast.error("Ошибка"); }
  };

  const setRole = async (uid: string, role: string) => {
    try {
      await updateDoc(doc(db, "users", uid), { role });
      toast.success("Роль изменена");
    } catch { toast.error("Ошибка"); }
  };

  const saveNote = async () => {
    if (!selectedUser) return;
    try {
      await updateDoc(doc(db, "users", selectedUser.uid), { adminNotes: adminNote });
      toast.success("Заметка сохранена");
    } catch { toast.error("Ошибка"); }
  };

  const roleColors: Record<string, string> = {
    admin: "#ef4444", curator: "#f59e0b", student: "#22c55e", parent: "#3b82f6",
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display font-bold text-3xl mb-2" style={{ color: "var(--text-primary)" }}>
          Пользователи
        </h1>
        <p style={{ color: "var(--text-muted)" }}>Всего: {users.length}</p>
      </div>

      <div className="relative mb-6">
        <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: "var(--text-muted)" }} />
        <input
          type="text" value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Поиск по имени или email..."
          className="w-full pl-11 pr-4 py-3.5 rounded-xl outline-none text-sm"
          style={{ background: "var(--bg-card)", border: "1px solid var(--border)", color: "var(--text-primary)" }}
        />
      </div>

      <div className="rounded-2xl overflow-hidden" style={{ border: "1px solid var(--border)" }}>
        {loading ? (
          <div className="flex justify-center py-16"><div className="animate-spin text-3xl">♟</div></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ background: "var(--bg-secondary)" }}>
                  {["Пользователь", "Email", "Роль", "Курсы", "Статус", ""].map((h) => (
                    <th key={h} className="text-left px-5 py-4 text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((user) => (
                  <tr key={user.uid} className="border-t transition-colors hover:bg-[var(--bg-secondary)] cursor-pointer" style={{ borderColor: "var(--border)" }}
                    onClick={() => { setSelectedUser(user); setAdminNote(user.adminNotes || ""); }}>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm text-white" style={{ background: "linear-gradient(135deg,#f59e0b,#d97706)" }}>
                          {user.displayName?.charAt(0) || "?"}
                        </div>
                        <div>
                          <div className="font-medium text-sm" style={{ color: "var(--text-primary)" }}>{user.displayName}</div>
                          {user.childAge && <div className="text-xs" style={{ color: "var(--text-muted)" }}>Ребёнок: {user.childAge} лет</div>}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-sm" style={{ color: "var(--text-secondary)" }}>{user.email}</td>
                    <td className="px-5 py-4">
                      <span className="px-2 py-1 rounded-lg text-xs font-semibold" style={{ background: `${roleColors[user.role] || "#999"}20`, color: roleColors[user.role] || "#999" }}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-sm" style={{ color: "var(--text-muted)" }}>{user.courseAccess?.length || 0}</td>
                    <td className="px-5 py-4">
                      <span className={`px-2 py-1 rounded-lg text-xs font-semibold ${user.blocked ? "text-red-500 bg-red-50 dark:bg-red-900/20" : "text-green-600 bg-green-50 dark:bg-green-900/20"}`}>
                        {user.blocked ? "Заблокирован" : "Активен"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <button onClick={(e) => { e.stopPropagation(); toggleBlock(user); }}
                        className={`text-xs px-3 py-1.5 rounded-lg font-medium ${user.blocked ? "bg-green-100 dark:bg-green-900/30 text-green-600" : "bg-red-100 dark:bg-red-900/30 text-red-500"}`}>
                        {user.blocked ? "Разблок." : "Заблок."}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      <AnimatePresence>
        {selectedUser && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: "rgba(0,0,0,0.5)" }}
            onClick={(e) => e.target === e.currentTarget && setSelectedUser(null)}>
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }}
              className="w-full max-w-xl rounded-3xl overflow-hidden"
              style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
              <div className="flex items-center justify-between p-6 border-b" style={{ borderColor: "var(--border)" }}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white" style={{ background: "linear-gradient(135deg,#f59e0b,#d97706)" }}>
                    {selectedUser.displayName?.charAt(0)}
                  </div>
                  <div>
                    <div className="font-bold" style={{ color: "var(--text-primary)" }}>{selectedUser.displayName}</div>
                    <div className="text-sm" style={{ color: "var(--text-muted)" }}>{selectedUser.email}</div>
                  </div>
                </div>
                <button onClick={() => setSelectedUser(null)}><X size={20} style={{ color: "var(--text-muted)" }} /></button>
              </div>

              <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
                {/* Role */}
                <div>
                  <label className="block text-sm font-semibold mb-3" style={{ color: "var(--text-primary)" }}>Роль</label>
                  <div className="flex flex-wrap gap-2">
                    {["student","parent","curator","admin"].map((r) => (
                      <button key={r} onClick={() => setRole(selectedUser.uid, r)}
                        className="px-4 py-2 rounded-xl text-sm font-medium transition-all"
                        style={{ background: selectedUser.role === r ? "rgba(245,158,11,0.2)" : "var(--bg-secondary)", color: selectedUser.role === r ? "#b45309" : "var(--text-secondary)", border: `1px solid ${selectedUser.role === r ? "#f59e0b" : "var(--border)"}` }}>
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Course access */}
                <div>
                  <label className="block text-sm font-semibold mb-3" style={{ color: "var(--text-primary)" }}>Доступ к курсам</label>
                  <div className="space-y-2">
                    {courses.map((course) => {
                      const has = (selectedUser.courseAccess || []).includes(course.id);
                      return (
                        <div key={course.id} className="flex items-center justify-between p-3 rounded-xl" style={{ background: "var(--bg-secondary)" }}>
                          <span className="text-sm" style={{ color: "var(--text-primary)" }}>{course.title}</span>
                          <button onClick={() => toggleCourseAccess(selectedUser, course.id)}
                            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${has ? "bg-red-100 dark:bg-red-900/30 text-red-500" : "bg-green-100 dark:bg-green-900/30 text-green-600"}`}>
                            {has ? <><Minus size={11} /> Закрыть</> : <><Plus size={11} /> Открыть</>}
                          </button>
                        </div>
                      );
                    })}
                    {courses.length === 0 && <p className="text-sm" style={{ color: "var(--text-muted)" }}>Курсы ещё не созданы</p>}
                  </div>
                </div>

                {/* Admin note */}
                <div>
                  <label className="block text-sm font-semibold mb-2" style={{ color: "var(--text-primary)" }}>Заметка администратора</label>
                  <textarea value={adminNote} onChange={(e) => setAdminNote(e.target.value)} rows={3}
                    placeholder="Например: оплатил 15.03, пробный период..."
                    className="w-full px-4 py-3 rounded-xl outline-none text-sm resize-none"
                    style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
                  <button onClick={saveNote} className="mt-2 px-4 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: "linear-gradient(135deg,#f59e0b,#d97706)" }}>
                    Сохранить заметку
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
