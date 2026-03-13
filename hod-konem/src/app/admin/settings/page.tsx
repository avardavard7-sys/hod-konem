"use client";

import { useState, useEffect } from "react";
import { doc, onSnapshot, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { motion } from "framer-motion";
import { Save, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";

interface SiteSettings {
  whatsappNumber: string;
  whatsappMessage: string;
  phone: string;
  email: string;
  instagram: string;
  threads: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  footerText: string;
}

const defaults: SiteSettings = {
  whatsappNumber: "77751405299",
  whatsappMessage: "Хочу записаться на пробный урок",
  phone: "77008368184",
  email: "",
  instagram: "https://www.instagram.com/schoolhodkonem",
  threads: "https://www.threads.com/@schoolhodkonem",
  seoTitle: "Школа Шахмат Ход Конём | Астана",
  seoDescription: "Школа шахмат «Ход Конём» — более 13 лет формируем думающих детей. 18 филиалов в Казахстане.",
  seoKeywords: "шахматы дети Астана, школа шахмат Казахстан, Ход Конём",
  footerText: "Школа шахмат «Ход Конём». Более 13 лет на рынке.",
};

const fields: { key: keyof SiteSettings; label: string; multiline?: boolean }[] = [
  { key: "whatsappNumber", label: "WhatsApp номер (только цифры)" },
  { key: "whatsappMessage", label: "Текст WhatsApp сообщения по умолчанию" },
  { key: "phone", label: "Телефон (только цифры)" },
  { key: "email", label: "Email" },
  { key: "instagram", label: "Instagram URL" },
  { key: "threads", label: "Threads URL" },
  { key: "seoTitle", label: "SEO: Заголовок сайта" },
  { key: "seoDescription", label: "SEO: Описание сайта", multiline: true },
  { key: "seoKeywords", label: "SEO: Ключевые слова" },
  { key: "footerText", label: "Текст в подвале" },
];

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SiteSettings>(defaults);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, "settings", "site"), (snap) => {
      if (snap.exists()) setSettings({ ...defaults, ...snap.data() } as SiteSettings);
    });
    return unsub;
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      await setDoc(doc(db, "settings", "site"), { ...settings, updatedAt: serverTimestamp() }, { merge: true });
      toast.success("Настройки сохранены!");
    } catch { toast.error("Ошибка сохранения"); }
    finally { setSaving(false); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display font-bold text-3xl mb-1" style={{ color: "var(--text-primary)" }}>Настройки</h1>
          <p style={{ color: "var(--text-muted)" }}>Контакты, SEO, интеграции</p>
        </div>
        <motion.button onClick={save} disabled={saving}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-60"
          style={{ background: "linear-gradient(135deg,#f59e0b,#d97706)" }}
          whileHover={!saving ? { scale: 1.02 } : {}} whileTap={!saving ? { scale: 0.98 } : {}}>
          {saving ? <RefreshCw size={15} className="animate-spin" /> : <Save size={15} />}
          {saving ? "Сохранение..." : "Сохранить"}
        </motion.button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Contacts */}
        <div className="p-6 rounded-2xl" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
          <h2 className="font-display font-bold text-lg mb-5" style={{ color: "var(--text-primary)" }}>📞 Контакты</h2>
          <div className="space-y-4">
            {fields.filter(f => ["whatsappNumber","whatsappMessage","phone","email","instagram","threads"].includes(f.key)).map((field) => (
              <div key={field.key}>
                <label className="block text-sm font-medium mb-2" style={{ color: "var(--text-secondary)" }}>{field.label}</label>
                {field.multiline ? (
                  <textarea value={settings[field.key]} onChange={(e) => setSettings({ ...settings, [field.key]: e.target.value })} rows={3}
                    className="w-full px-4 py-3 rounded-xl outline-none text-sm resize-none"
                    style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
                ) : (
                  <input type="text" value={settings[field.key]} onChange={(e) => setSettings({ ...settings, [field.key]: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl outline-none text-sm"
                    style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* SEO */}
        <div className="p-6 rounded-2xl" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
          <h2 className="font-display font-bold text-lg mb-5" style={{ color: "var(--text-primary)" }}>🔍 SEO настройки</h2>
          <div className="space-y-4">
            {fields.filter(f => ["seoTitle","seoDescription","seoKeywords","footerText"].includes(f.key)).map((field) => (
              <div key={field.key}>
                <label className="block text-sm font-medium mb-2" style={{ color: "var(--text-secondary)" }}>{field.label}</label>
                {field.multiline ? (
                  <textarea value={settings[field.key]} onChange={(e) => setSettings({ ...settings, [field.key]: e.target.value })} rows={3}
                    className="w-full px-4 py-3 rounded-xl outline-none text-sm resize-none"
                    style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
                ) : (
                  <input type="text" value={settings[field.key]} onChange={(e) => setSettings({ ...settings, [field.key]: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl outline-none text-sm"
                    style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
                )}
              </div>
            ))}
          </div>

          {/* WhatsApp preview */}
          <div className="mt-6 p-4 rounded-xl" style={{ background: "rgba(37,211,102,0.08)", border: "1px solid rgba(37,211,102,0.2)" }}>
            <p className="text-xs font-semibold mb-1 text-green-600">Предпросмотр WhatsApp ссылки:</p>
            <p className="text-xs break-all" style={{ color: "var(--text-muted)" }}>
              https://wa.me/{settings.whatsappNumber}?text={encodeURIComponent(settings.whatsappMessage)}
            </p>
          </div>
        </div>
      </div>

      {/* Admin creation tip */}
      <div className="mt-6 p-5 rounded-2xl" style={{ background: "rgba(245,158,11,0.06)", border: "1px solid rgba(245,158,11,0.2)" }}>
        <h3 className="font-semibold mb-2" style={{ color: "var(--text-primary)" }}>💡 Как назначить администратора</h3>
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
          Зарегистрируйтесь через форму регистрации. Затем в Firebase Console → Firestore → коллекция <code className="px-1 py-0.5 rounded text-xs" style={{ background: "var(--bg-secondary)" }}>users</code> → найдите свой документ → измените поле <code className="px-1 py-0.5 rounded text-xs" style={{ background: "var(--bg-secondary)" }}>role</code> на <code className="px-1 py-0.5 rounded text-xs" style={{ background: "var(--bg-secondary)" }}>admin</code>.
        </p>
      </div>
    </div>
  );
}
