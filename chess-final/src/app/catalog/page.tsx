"use client";
import { useState, useEffect } from "react";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import MainLayout from "@/components/layout/MainLayout";
import { motion } from "framer-motion";
import Link from "next/link";
import { Search } from "lucide-react";

export default function CatalogPage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [age, setAge] = useState("all");

  useEffect(() => {
    return onSnapshot(query(collection(db,"courses"),where("published","==",true)), s=>setCourses(s.docs.map(d=>({id:d.id,...d.data()}))), ()=>{});
  }, []);

  const filtered = courses.filter(c=>(age==="all"||c.ageGroup===age)&&(c.title+c.description).toLowerCase().includes(search.toLowerCase()));

  return (
    <MainLayout>
      <div className="pt-24 min-h-screen" style={{ background:"var(--bg-primary)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} className="text-center mb-10">
            <span className="section-tag mb-3">📚 Каталог курсов</span>
            <h1 className="text-4xl font-bold mt-3" style={{ fontFamily:"'Playfair Display',serif", color:"var(--text-primary)" }}>Все курсы</h1>
          </motion.div>
          <div className="flex flex-col sm:flex-row gap-3 mb-8">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color:"var(--text-muted)" }}/>
              <input placeholder="Поиск курсов..." value={search} onChange={e=>setSearch(e.target.value)} className="pl-11"/>
            </div>
            <div className="flex gap-2 flex-wrap">
              {["all","4-6","7-10","10-13","13-16","18+"].map(a=>(
                <button key={a} onClick={()=>setAge(a)}
                  className="px-4 py-2 rounded-xl text-sm font-medium transition-all"
                  style={{ background:age===a?"var(--gold)":"var(--bg-card)", color:age===a?"white":"var(--text-secondary)", border:"1px solid var(--border)", cursor:"pointer" }}>
                  {a==="all"?"Все":a+" лет"}
                </button>
              ))}
            </div>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((c,i)=>(
              <motion.div key={c.id} initial={{ opacity:0, y:30 }} animate={{ opacity:1, y:0 }} transition={{ delay:i*0.07 }}
                whileHover={{ y:-6 }} className="rounded-3xl overflow-hidden" style={{ background:"var(--bg-card)", border:"1px solid var(--border)" }}>
                <div className="h-44 flex items-center justify-center text-5xl" style={{ background:"linear-gradient(135deg,rgba(200,150,12,0.1),rgba(200,150,12,0.04))" }}>
                  {c.imageUrl?<img src={c.imageUrl} alt={c.title} className="w-full h-full object-cover"/>:"♟"}
                </div>
                <div className="p-5">
                  <div className="flex gap-2 mb-2">
                    <span className="px-2 py-0.5 rounded-full text-xs font-bold" style={{ background:"rgba(200,150,12,0.12)", color:"var(--gold)" }}>{c.ageGroup} лет</span>
                  </div>
                  <h3 className="font-bold mb-2" style={{ fontFamily:"'Playfair Display',serif", color:"var(--text-primary)" }}>{c.title}</h3>
                  <p className="text-sm mb-4 line-clamp-2" style={{ color:"var(--text-muted)" }}>{c.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-lg" style={{ color:"var(--gold)", fontFamily:"'Playfair Display',serif" }}>{c.price?.toLocaleString()} ₸</span>
                    <Link href={`/courses/${c.id}`} className="px-4 py-2 rounded-xl text-sm font-bold no-underline" style={{ background:"linear-gradient(135deg,#f0b429,#c8960c)", color:"white" }}>Подробнее</Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
          {filtered.length===0&&<div className="text-center py-16" style={{ color:"var(--text-muted)" }}>Курсы не найдены</div>}
        </div>
      </div>
    </MainLayout>
  );
}
