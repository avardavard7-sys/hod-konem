"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
export default function LoadingScreen({ onComplete }:{ onComplete:()=>void }) {
  const [p,setP]=useState(0);
  useEffect(()=>{
    const t=setTimeout(()=>onComplete(),3000);
    let v=0; const iv=setInterval(()=>{v+=Math.random()*5;if(v>=100){v=100;clearInterval(iv);}setP(Math.min(v,100));},50);
    return ()=>{clearTimeout(t);clearInterval(iv);};
  },[onComplete]);
  return (
    <motion.div className="fixed inset-0 z-[9999] flex items-center justify-center"
      style={{background:"linear-gradient(135deg,#0d0d14,#13131e)"}} exit={{opacity:0}} transition={{duration:.8}}>
      <div className="absolute inset-0 chess-bg opacity-20"/>
      <div className="relative z-10 flex flex-col items-center">
        <motion.div initial={{scale:0,rotate:-180}} animate={{scale:1,rotate:0}} transition={{duration:1,type:"spring"}}
          className="text-9xl mb-6 select-none animate-glow">♞</motion.div>
        <motion.h1 initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:.5}}
          className="text-5xl font-bold mb-2"
          style={{fontFamily:"'Playfair Display',serif",background:"linear-gradient(135deg,#f0b429,#c8960c)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>
          Ход Конём
        </motion.h1>
        <motion.p initial={{opacity:0}} animate={{opacity:1}} transition={{delay:.8}} className="text-xs mb-8 tracking-[.3em] uppercase" style={{color:"rgba(240,180,41,.4)"}}>
          Школа шахмат · Казахстан
        </motion.p>
        <motion.div initial={{opacity:0}} animate={{opacity:1}} transition={{delay:1}} className="w-56">
          <div className="h-1 rounded-full overflow-hidden" style={{background:"rgba(255,255,255,.08)"}}>
            <div className="h-full rounded-full transition-all duration-100" style={{width:`${p}%`,background:"linear-gradient(90deg,#c8960c,#f0b429)"}}/>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
