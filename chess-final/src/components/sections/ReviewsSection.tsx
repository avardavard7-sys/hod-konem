"use client";
import { useEffect, useState } from "react";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { motion } from "framer-motion";
import { Star } from "lucide-react";
export default function ReviewsSection() {
  const [reviews,setReviews]=useState<any[]>([]);
  useEffect(()=>onSnapshot(query(collection(db,"reviews"),where("published","==",true)),s=>setReviews(s.docs.map(d=>({id:d.id,...d.data()}))),()=>{}),[]);
  if(!reviews.length)return null;
  return (
    <section className="py-24 lg:py-32" style={{background:"var(--bg-secondary)"}}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <span className="section-tag mb-3">⭐ Отзывы</span>
          <h2 className="text-4xl lg:text-5xl font-bold mt-3" style={{fontFamily:"'Playfair Display',serif",color:"var(--text-primary)"}}>
            Что говорят <span style={{color:"var(--gold)"}}>родители</span>
          </h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {reviews.slice(0,6).map((r,i)=>(
            <motion.div key={r.id} initial={{opacity:0,y:30}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{delay:i*.07}}
              className="p-5 rounded-2xl" style={{background:"var(--bg-card)",border:"1px solid var(--border)"}}>
              <div className="flex gap-0.5 mb-3">{Array.from({length:r.rating||5}).map((_,j)=><Star key={j} size={14} fill="#f0b429" style={{color:"#f0b429"}}/>)}</div>
              <p className="text-sm mb-4 leading-relaxed" style={{color:"var(--text-secondary)"}}>{r.text}</p>
              <div className="font-semibold text-sm" style={{color:"var(--text-primary)"}}>{r.name}</div>
              {r.ageGroup&&<div className="text-xs mt-0.5" style={{color:"var(--text-muted)"}}>{r.ageGroup}</div>}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
