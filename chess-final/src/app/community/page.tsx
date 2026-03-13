"use client";
import MainLayout from "@/components/layout/MainLayout";
import { motion } from "framer-motion";
import Link from "next/link";
import { MessageCircle, Users, Trophy } from "lucide-react";

export default function CommunityPage() {
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER||"77751405299";
  const instagram = process.env.NEXT_PUBLIC_INSTAGRAM_URL||"https://www.instagram.com/schoolhodkonem";
  return (
    <MainLayout>
      <div className="pt-24 min-h-screen" style={{ background:"var(--bg-primary)" }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center">
          <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}>
            <span className="section-tag mb-4">🏆 Сообщество</span>
            <h1 className="text-4xl font-bold mt-3 mb-4" style={{ fontFamily:"'Playfair Display',serif", color:"var(--text-primary)" }}>Наше сообщество</h1>
            <p className="text-base mb-10 max-w-xl mx-auto" style={{ color:"var(--text-muted)" }}>Присоединяйтесь к 1 300+ ученикам и их родителям</p>
          </motion.div>
          <div className="grid sm:grid-cols-3 gap-5">
            {[
              { icon:MessageCircle, label:"WhatsApp чат", desc:"Общайтесь с тренерами и родителями", color:"#25d366", href:`https://wa.me/${whatsapp}` },
              { icon:Users, label:"Instagram", desc:"Следите за новостями и турнирами", color:"#e1306c", href:instagram },
              { icon:Trophy, label:"Турниры", desc:"Участвуйте в турнирах школы", color:"var(--gold)", href:"/catalog" },
            ].map((c,i)=>(
              <motion.div key={i} initial={{ opacity:0, y:30 }} animate={{ opacity:1, y:0 }} transition={{ delay:i*0.1 }} whileHover={{ y:-6 }}>
                <a href={c.href} target={c.href.startsWith("http")?"_blank":"_self"} rel="noopener noreferrer"
                  className="block p-7 rounded-3xl no-underline" style={{ background:"var(--bg-card)", border:"1px solid var(--border)" }}>
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background:c.color+"18" }}>
                    <c.icon size={22} style={{ color:c.color }}/>
                  </div>
                  <div className="font-bold mb-2" style={{ color:"var(--text-primary)" }}>{c.label}</div>
                  <p className="text-sm" style={{ color:"var(--text-muted)" }}>{c.desc}</p>
                </a>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
