"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/lib/auth-context";
import { useTheme } from "@/lib/theme-context";
import { Menu, X, Sun, Moon, Shield, GraduationCap, LogOut, User, Bell } from "lucide-react";

const NAV = [
  { href:"/", label:"Главная" },
  { href:"/catalog", label:"Курсы" },
  { href:"/#trainers", label:"Преподаватели", anchor:"trainers" },
  { href:"/blog", label:"Блог" },
  { href:"/about", label:"О школе" },
];

export default function Navbar() {
  const [scrolled,setScrolled]=useState(false);
  const [mob,setMob]=useState(false);
  const [uMenu,setUMenu]=useState(false);
  const {user,userProfile,logout}=useAuth();
  const {theme,toggle}=useTheme();
  const pathname=usePathname();
  const router=useRouter();

  useEffect(()=>{
    const fn=()=>setScrolled(window.scrollY>20);
    window.addEventListener("scroll",fn); return ()=>window.removeEventListener("scroll",fn);
  },[]);

  const handleLink=(href:string,anchor?:string)=>{
    setMob(false);
    if(anchor){
      if(pathname==="/"){
        setTimeout(()=>document.getElementById(anchor)?.scrollIntoView({behavior:"smooth"}),50);
      } else {
        router.push("/");
        setTimeout(()=>document.getElementById(anchor)?.scrollIntoView({behavior:"smooth"}),600);
      }
    }
  };

  return (
    <motion.nav initial={{y:-80}} animate={{y:0}} transition={{duration:.6,type:"spring"}}
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-500"
      style={{background:scrolled?"var(--bg-card)":"transparent",backdropFilter:scrolled?"blur(24px)":"none",
        borderBottom:scrolled?"1px solid var(--border)":"none",boxShadow:scrolled?"var(--shadow)":"none"}}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2.5">
            <motion.span className="text-3xl select-none" style={{filter:"drop-shadow(0 0 8px rgba(240,180,41,.7))"}}>♞</motion.span>
            <div>
              <div className="font-bold text-base leading-none" style={{fontFamily:"'Playfair Display',serif",color:"var(--gold)"}}>Ход Конём</div>
              <div className="text-xs" style={{color:"var(--text-muted)",letterSpacing:".1em"}}>ШКОЛА ШАХМАТ</div>
            </div>
          </Link>

          <div className="hidden lg:flex items-center gap-0.5">
            {NAV.map(l=>(
              l.anchor ? (
                <button key={l.href} onClick={()=>handleLink(l.href,l.anchor)}
                  className="px-3.5 py-2 rounded-xl text-sm font-medium transition-all"
                  style={{color:"var(--text-secondary)",background:"transparent",border:"none",cursor:"pointer"}}>
                  {l.label}
                </button>
              ) : (
                <Link key={l.href} href={l.href}
                  className="px-3.5 py-2 rounded-xl text-sm font-medium transition-all"
                  style={{color:pathname===l.href?"var(--gold)":"var(--text-secondary)",background:pathname===l.href?"rgba(200,150,12,.1)":"transparent"}}>
                  {l.label}
                </Link>
              )
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <motion.button onClick={toggle} whileHover={{scale:1.1}} whileTap={{scale:.9}}
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{background:"var(--bg-secondary)",border:"1px solid var(--border)",color:"var(--gold)",cursor:"pointer"}}>
              {theme==="dark"?<Sun size={15}/>:<Moon size={15}/>}
            </motion.button>

            <Link href="/admin" className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold"
              style={{background:"rgba(200,150,12,.1)",border:"1px solid rgba(200,150,12,.3)",color:"var(--gold)"}}>
              <Shield size={12}/> Админ
            </Link>
            <Link href="/teacher" className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold"
              style={{background:"rgba(99,102,241,.1)",border:"1px solid rgba(99,102,241,.3)",color:"#818cf8"}}>
              <GraduationCap size={12}/> Преподаватель
            </Link>

            {user ? (
              <div className="relative">
                <motion.button onClick={()=>setUMenu(!uMenu)} whileHover={{scale:1.02}}
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl"
                  style={{background:"var(--bg-secondary)",border:"1px solid var(--border)",cursor:"pointer"}}>
                  <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                    style={{background:"linear-gradient(135deg,#f0b429,#c8960c)",color:"#fff"}}>
                    {(user.displayName||user.email||"U")[0].toUpperCase()}
                  </div>
                </motion.button>
                <AnimatePresence>
                  {uMenu&&(
                    <motion.div initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:8}}
                      className="absolute right-0 top-full mt-2 w-44 rounded-2xl overflow-hidden z-50"
                      style={{background:"var(--bg-card)",border:"1px solid var(--border)",boxShadow:"var(--shadow-lg)"}}>
                      <div className="p-1.5 flex flex-col gap-0.5">
                        {[{href:"/profile",label:"Профиль"},{href:"/progress",label:"Прогресс"},{href:"/notifications",label:"Уведомления"},{href:"/chat",label:"Сообщения"}].map(i=>(
                          <Link key={i.href} href={i.href} onClick={()=>setUMenu(false)}
                            className="px-3 py-2.5 rounded-xl text-sm hover:bg-yellow-500/10 transition-colors"
                            style={{color:"var(--text-primary)"}}>
                            {i.label}
                          </Link>
                        ))}
                        <div className="h-px mx-2 my-1" style={{background:"var(--border)"}}/>
                        <button onClick={()=>{logout();setUMenu(false);}}
                          className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm hover:bg-red-500/10 w-full"
                          style={{color:"#ef4444",background:"none",border:"none",cursor:"pointer"}}>
                          <LogOut size={13}/> Выйти
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ):(
              <Link href="/login" className="btn-gold px-4 py-2 text-sm hidden sm:flex">Войти</Link>
            )}

            <motion.button onClick={()=>setMob(!mob)} whileTap={{scale:.9}}
              className="lg:hidden w-9 h-9 rounded-xl flex items-center justify-center"
              style={{background:"var(--bg-secondary)",border:"1px solid var(--border)",color:"var(--text-primary)",cursor:"pointer"}}>
              {mob?<X size={16}/>:<Menu size={16}/>}
            </motion.button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {mob&&(
          <motion.div initial={{opacity:0,height:0}} animate={{opacity:1,height:"auto"}} exit={{opacity:0,height:0}}
            className="lg:hidden overflow-hidden" style={{background:"var(--bg-card)",borderTop:"1px solid var(--border)"}}>
            <div className="p-4 flex flex-col gap-2">
              {NAV.map(l=>(
                l.anchor?(
                  <button key={l.href} onClick={()=>handleLink(l.href,l.anchor)}
                    className="px-4 py-3 rounded-xl text-sm font-medium text-left w-full"
                    style={{color:"var(--text-primary)",background:"var(--bg-secondary)",border:"none",cursor:"pointer"}}>
                    {l.label}
                  </button>
                ):(
                  <Link key={l.href} href={l.href} onClick={()=>setMob(false)}
                    className="px-4 py-3 rounded-xl text-sm font-medium"
                    style={{color:"var(--text-primary)",background:"var(--bg-secondary)"}}>
                    {l.label}
                  </Link>
                )
              ))}
              <div className="grid grid-cols-2 gap-2 mt-1">
                <Link href="/admin" onClick={()=>setMob(false)} className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold"
                  style={{background:"rgba(200,150,12,.1)",border:"1px solid rgba(200,150,12,.3)",color:"var(--gold)"}}>
                  <Shield size={12}/> Админ
                </Link>
                <Link href="/teacher" onClick={()=>setMob(false)} className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold"
                  style={{background:"rgba(99,102,241,.1)",border:"1px solid rgba(99,102,241,.3)",color:"#818cf8"}}>
                  <GraduationCap size={12}/> Преподаватель
                </Link>
              </div>
              {!user&&<Link href="/login" onClick={()=>setMob(false)} className="btn-gold text-center justify-center py-3 text-sm mt-1">Войти</Link>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
