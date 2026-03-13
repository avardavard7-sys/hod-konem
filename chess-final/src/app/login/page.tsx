"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/auth-context";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { Eye, EyeOff, Mail, Lock, Shield, GraduationCap, ArrowLeft } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login, loginWithGoogle } = useAuth();
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try { await login(email, password); toast.success("Добро пожаловать!"); router.push("/"); }
    catch { toast.error("Неверный email или пароль"); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{ background:"linear-gradient(135deg,#0d0d14 0%,#13131e 50%,#0d0d20 100%)" }}>
      <div className="absolute inset-0 chess-bg" style={{ opacity:0.25 }} />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl pointer-events-none" style={{ background:"rgba(200,150,12,0.06)" }} />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full blur-3xl pointer-events-none" style={{ background:"rgba(99,102,241,0.06)" }} />

      {/* Кнопка назад на главную */}
      <motion.button onClick={() => router.push("/")}
        whileHover={{ scale:1.05 }} whileTap={{ scale:0.95 }}
        className="absolute top-6 left-6 flex items-center gap-2 px-4 py-2 rounded-2xl text-sm font-semibold"
        style={{ background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.12)", color:"rgba(255,255,255,0.7)", cursor:"pointer" }}>
        <ArrowLeft size={15}/> На главную
      </motion.button>

      <motion.div initial={{ opacity:0, y:32, scale:0.96 }} animate={{ opacity:1, y:0, scale:1 }}
        transition={{ duration:0.7, type:"spring", stiffness:120 }} className="w-full max-w-md">
        <div className="relative rounded-3xl overflow-hidden p-8"
          style={{ background:"rgba(255,255,255,0.04)", backdropFilter:"blur(40px)", WebkitBackdropFilter:"blur(40px)",
            border:"1px solid rgba(255,255,255,0.08)", boxShadow:"0 32px 80px rgba(0,0,0,0.6)" }}>
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-px"
            style={{ background:"linear-gradient(90deg,transparent,rgba(200,150,12,0.7),transparent)" }} />

          {/* Logo */}
          <div className="text-center mb-8">
            <motion.div className="text-6xl mb-3 inline-block"
              style={{ filter:"drop-shadow(0 0 20px rgba(240,180,41,0.8))" }}
              animate={{ rotate:[0,-8,8,0] }} transition={{ duration:3, repeat:Infinity }}>♞</motion.div>
            <h1 className="text-2xl font-bold mb-1"
              style={{ fontFamily:"'Playfair Display',serif",
                background:"linear-gradient(135deg,#f0b429,#c8960c)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
              Ход Конём
            </h1>
            <p className="text-sm" style={{ color:"rgba(255,255,255,0.35)" }}>Войдите в личный кабинет</p>
          </div>

          {/* Quick buttons */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <Link href="/admin"
              className="flex items-center justify-center gap-2 p-3 rounded-2xl text-xs font-bold no-underline transition-all"
              style={{ background:"rgba(200,150,12,0.08)", border:"1px solid rgba(200,150,12,0.25)", color:"#f0b429" }}>
              <Shield size={13}/> Панель Админа
            </Link>
            <Link href="/teacher"
              className="flex items-center justify-center gap-2 p-3 rounded-2xl text-xs font-bold no-underline transition-all"
              style={{ background:"rgba(99,102,241,0.08)", border:"1px solid rgba(99,102,241,0.25)", color:"#818cf8" }}>
              <GraduationCap size={13}/> Я Преподаватель
            </Link>
          </div>

          {/* Google */}
          <motion.button onClick={()=>loginWithGoogle().then(()=>{toast.success("Добро пожаловать!");router.push("/");}).catch(()=>toast.error("Ошибка"))}
            whileHover={{ scale:1.02 }} whileTap={{ scale:0.98 }}
            className="w-full flex items-center justify-center gap-3 py-3.5 rounded-2xl mb-5 font-semibold text-sm transition-all"
            style={{ background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)", color:"white", cursor:"pointer" }}>
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Войти через Google
          </motion.button>

          <div className="flex items-center gap-3 mb-5">
            <div className="flex-1 h-px" style={{ background:"rgba(255,255,255,0.08)" }} />
            <span className="text-xs" style={{ color:"rgba(255,255,255,0.3)" }}>или email</span>
            <div className="flex-1 h-px" style={{ background:"rgba(255,255,255,0.08)" }} />
          </div>

          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <div className="relative">
              <Mail size={15} className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color:"rgba(255,255,255,0.3)" }} />
              <input type="email" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)}
                className="pl-11" style={{ background:"rgba(255,255,255,0.05)", border:"1.5px solid rgba(255,255,255,0.1)", color:"white" }} required />
            </div>
            <div className="relative">
              <Lock size={15} className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color:"rgba(255,255,255,0.3)" }} />
              <input type={showPw?"text":"password"} placeholder="Пароль" value={password} onChange={e=>setPassword(e.target.value)}
                className="pl-11 pr-11" style={{ background:"rgba(255,255,255,0.05)", border:"1.5px solid rgba(255,255,255,0.1)", color:"white" }} required />
              <button type="button" onClick={()=>setShowPw(!showPw)}
                className="absolute right-4 top-1/2 -translate-y-1/2"
                style={{ color:"rgba(255,255,255,0.3)", background:"none", border:"none", cursor:"pointer" }}>
                {showPw ? <EyeOff size={15}/> : <Eye size={15}/>}
              </button>
            </div>
            <motion.button type="submit" disabled={loading} whileHover={{ scale:1.02 }} whileTap={{ scale:0.98 }}
              className="btn-gold w-full py-3.5 rounded-2xl justify-center mt-1">
              {loading ? "Входим..." : "Войти"}
            </motion.button>
          </form>

          <p className="text-center text-sm mt-5" style={{ color:"rgba(255,255,255,0.3)" }}>
            Нет аккаунта?{" "}
            <Link href="/register" style={{ color:"#f0b429" }} className="font-medium hover:underline">Зарегистрироваться</Link>
          </p>

          {/* Назад на главную — внизу тоже */}
          <div className="text-center mt-4">
            <button onClick={() => router.push("/")}
              className="text-sm" style={{ color:"rgba(255,255,255,0.25)", background:"none", border:"none", cursor:"pointer" }}>
              ← Вернуться на главную
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
