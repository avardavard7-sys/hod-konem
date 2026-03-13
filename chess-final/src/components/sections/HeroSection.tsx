"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import { MessageCircle, ChevronDown } from "lucide-react";
export default function HeroSection() {
  const wa=process.env.NEXT_PUBLIC_WHATSAPP_NUMBER||"77751405299";
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16"
      style={{background:"linear-gradient(135deg,#0d0d14 0%,#13131e 50%,#0d0d20 100%)"}}>
      <div className="absolute inset-0 chess-bg opacity-20"/>
      <div className="absolute top-1/4 right-1/4 w-96 h-96 rounded-full blur-3xl pointer-events-none" style={{background:"rgba(200,150,12,.06)"}}/>
      <div className="relative z-10 max-w-5xl mx-auto px-4 text-center">
        <motion.div initial={{opacity:0,y:-20}} animate={{opacity:1,y:0}} transition={{delay:.2}}
          className="text-8xl mb-6 select-none inline-block" style={{animation:"float 4s ease-in-out infinite",filter:"drop-shadow(0 0 40px rgba(240,180,41,.9))"}}>♞</motion.div>
        <motion.p initial={{opacity:0}} animate={{opacity:1}} transition={{delay:.4}} className="section-tag mb-5">Школа шахмат · 13 лет · 18 филиалов · Казахстан</motion.p>
        <motion.h1 initial={{opacity:0,y:30}} animate={{opacity:1,y:0}} transition={{delay:.6}}
          className="text-4xl sm:text-5xl lg:text-7xl font-bold mb-6 leading-tight" style={{fontFamily:"'Playfair Display',serif",color:"white"}}>
          Шахматы — это{" "}
          <span style={{background:"linear-gradient(135deg,#f0b429,#c8960c)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>мышление</span>.<br/>
          Мышление — это всё.
        </motion.h1>
        <motion.p initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:.8}} className="text-lg mb-10 max-w-2xl mx-auto" style={{color:"rgba(255,255,255,.6)"}}>
          Дать детям систему мышления через шахматы. Ваш ребёнок научится думать системно.
        </motion.p>
        <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:1}} className="flex flex-col sm:flex-row gap-4 justify-center mb-14">
          <motion.a href={`https://wa.me/${wa}?text=${encodeURIComponent("Здравствуйте! Хочу записать ребёнка на пробный урок.")}`}
            target="_blank" rel="noopener noreferrer" whileHover={{scale:1.04,boxShadow:"0 16px 48px rgba(200,150,12,.6)"}} whileTap={{scale:.97}}
            className="btn-gold text-base px-8 py-4"><MessageCircle size={18}/> Записаться на пробный урок</motion.a>
          <Link href="/catalog" className="flex items-center justify-center gap-2 px-8 py-4 rounded-2xl font-semibold text-base"
            style={{background:"rgba(255,255,255,.06)",border:"1px solid rgba(255,255,255,.15)",color:"white",textDecoration:"none"}}>Смотреть курсы</Link>
        </motion.div>
        <motion.div initial={{opacity:0}} animate={{opacity:1}} transition={{delay:1.2}} className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto">
          {[["13","лет опыта"],["18","филиалов"],["14 000+","выпускников"],["5 000+","разрядников"]].map(([v,l],i)=>(
            <div key={i} className="p-4 rounded-2xl text-center" style={{background:"rgba(255,255,255,.04)",border:"1px solid rgba(255,255,255,.08)"}}>
              <div className="text-3xl font-bold" style={{fontFamily:"'Playfair Display',serif",color:"#f0b429"}}>{v}</div>
              <div className="text-xs mt-1" style={{color:"rgba(255,255,255,.4)"}}>{l}</div>
            </div>
          ))}
        </motion.div>
      </div>
      <motion.div initial={{opacity:0}} animate={{opacity:1}} transition={{delay:1.5}} className="absolute bottom-8 left-1/2 -translate-x-1/2">
        <ChevronDown size={24} style={{color:"rgba(240,180,41,.4)",animation:"float 2s ease-in-out infinite"}}/>
      </motion.div>
    </section>
  );
}
