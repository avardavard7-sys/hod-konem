"use client";
import { useEffect, useState } from "react";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { motion } from "framer-motion";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
export default function CoursesSection() {
  const [courses,setCourses]=useState<any[]>([]);
  useEffect(()=>onSnapshot(query(collection(db,"courses"),where("published","==",true)),s=>setCourses(s.docs.map(d=>({id:d.id,...d.data()}))),()=>{}),[]);
  const wa=process.env.NEXT_PUBLIC_WHATSAPP_NUMBER||"77751405299";
  if(!courses.length)return null;
  return (
    <section className="py-24 lg:py-32" style={{background:"var(--bg-primary)"}}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <span className="section-tag mb-3">📚 Обучение</span>
          <h2 className="text-4xl lg:text-5xl font-bold mt-3" style={{fontFamily:"'Playfair Display',serif",color:"var(--text-primary)"}}>
            Наши <span style={{color:"var(--gold)"}}>курсы</span>
          </h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.slice(0,6).map((c,i)=>(
            <motion.div key={c.id} initial={{opacity:0,y:30}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{delay:i*.08}}
              whileHover={{y:-6,boxShadow:"0 24px 60px rgba(200,150,12,.15)"}}
              className="rounded-3xl overflow-hidden" style={{background:"var(--bg-card)",border:"1px solid var(--border)"}}>
              <div className="h-40 flex items-center justify-center text-6xl" style={{background:"linear-gradient(135deg,rgba(200,150,12,.1),rgba(200,150,12,.03))"}}>
                {c.imageUrl?<img src={c.imageUrl} alt={c.title} style={{width:"100%",height:"100%",objectFit:"cover"}}/>:"♟"}
              </div>
              <div className="p-5">
                <div className="flex gap-2 mb-2">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold" style={{background:"rgba(200,150,12,.12)",color:"var(--gold)"}}>{c.ageGroup} лет</span>
                </div>
                <h3 className="font-bold mb-2" style={{fontFamily:"'Playfair Display',serif",color:"var(--text-primary)"}}>{c.title}</h3>
                <p className="text-sm mb-4 line-clamp-2" style={{color:"var(--text-muted)"}}>{c.description}</p>
                <div className="flex items-center justify-between">
                  <span className="text-xl font-bold" style={{fontFamily:"'Playfair Display',serif",color:"var(--gold)"}}>{c.price?.toLocaleString()} ₸</span>
                  <motion.a href={`https://wa.me/${wa}?text=${encodeURIComponent(`Здравствуйте! Хочу купить курс: ${c.title}`)}`}
                    target="_blank" rel="noopener noreferrer" whileHover={{scale:1.04}} whileTap={{scale:.97}}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold text-sm text-white no-underline"
                    style={{background:"linear-gradient(135deg,#f0b429,#c8960c)"}}>
                    <MessageCircle size={13}/> Купить
                  </motion.a>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
        <div className="text-center mt-10">
          <Link href="/catalog" className="btn-gold px-8 py-3 text-sm">Все курсы →</Link>
        </div>
      </div>
    </section>
  );
}
