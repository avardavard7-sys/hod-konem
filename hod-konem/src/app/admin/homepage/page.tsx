"use client";

import { useState, useEffect } from "react";
import { doc, onSnapshot, updateDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { HomepageData } from "@/types";
import { motion } from "framer-motion";
import { Save, Eye, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import Link from "next/link";

export default function AdminHomepagePage() {
  const [data, setData] = useState<HomepageData | null>(null);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("hero");

  useEffect(() => {
    const unsubscribe = onSnapshot(doc(db, "homepage", "main"), (snap) => {
      if (snap.exists()) setData(snap.data() as HomepageData);
    });
    return unsubscribe;
  }, []);

  const save = async () => {
    if (!data) return;
    setSaving(true);
    try {
      await updateDoc(doc(db, "homepage", "main"), {
        ...data,
        updatedAt: serverTimestamp(),
      });
      toast.success("Изменения сохранены и применены!");
    } catch (err) {
      toast.error("Ошибка сохранения");
    } finally {
      setSaving(false);
    }
  };

  const updateHero = (field: string, value: string) => {
    if (!data) return;
    setData({ ...data, hero: { ...data.hero, [field]: value } });
  };

  const updateStats = (field: string, value: number | string) => {
    if (!data) return;
    setData({ ...data, stats: { ...data.stats, [field]: value } });
  };

  const updatePyramidField = (field: string, value: string) => {
    if (!data) return;
    setData({ ...data, pyramid: { ...data.pyramid, [field]: value } });
  };

  const updatePyramidArray = (field: string, value: string) => {
    if (!data) return;
    const arr = value.split("\n").filter((s) => s.trim());
    setData({ ...data, pyramid: { ...data.pyramid, [field]: arr } });
  };

  const updateSegment = (id: string, field: string, value: string) => {
    if (!data) return;
    setData({
      ...data,
      segments: data.segments.map((s) =>
        s.id === id ? { ...s, [field]: value } : s
      ),
    });
  };

  const toggleBlock = (blockId: string) => {
    if (!data) return;
    setData({
      ...data,
      blocks: data.blocks.map((b) =>
        b.id === blockId ? { ...b, visible: !b.visible } : b
      ),
    });
  };

  if (!data)
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin text-3xl">♟</div>
      </div>
    );

  const tabs = [
    { id: "hero", label: "Hero секция" },
    { id: "stats", label: "Статистика" },
    { id: "pyramid", label: "Пирамида бренда" },
    { id: "segments", label: "Сегменты ЦА" },
    { id: "blocks", label: "Видимость блоков" },
  ];

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8 gap-4 flex-wrap">
        <div>
          <h1
            className="font-display font-bold text-3xl mb-1"
            style={{ color: "var(--text-primary)" }}
          >
            Редактор главной страницы
          </h1>
          <p style={{ color: "var(--text-muted)" }}>
            Все изменения применяются мгновенно для всех пользователей
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all"
            style={{
              background: "var(--bg-card)",
              border: "1px solid var(--border)",
              color: "var(--text-secondary)",
            }}
          >
            <Eye size={15} />
            Предпросмотр
          </Link>
          <motion.button
            onClick={save}
            disabled={saving}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white transition-all disabled:opacity-60"
            style={{ background: "linear-gradient(135deg, #f59e0b, #d97706)" }}
            whileHover={!saving ? { scale: 1.02 } : {}}
            whileTap={!saving ? { scale: 0.98 } : {}}
          >
            {saving ? <RefreshCw size={15} className="animate-spin" /> : <Save size={15} />}
            {saving ? "Сохранение..." : "Сохранить"}
          </motion.button>
        </div>
      </div>

      {/* Tabs */}
      <div
        className="flex gap-1 p-1 rounded-2xl mb-8 overflow-x-auto"
        style={{ background: "var(--bg-secondary)" }}
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className="px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all"
            style={{
              background:
                activeTab === tab.id ? "var(--bg-card)" : "transparent",
              color:
                activeTab === tab.id ? "var(--text-primary)" : "var(--text-muted)",
              boxShadow:
                activeTab === tab.id
                  ? "0 2px 8px rgba(0,0,0,0.06)"
                  : "none",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div
        className="p-6 rounded-2xl"
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border)",
        }}
      >
        {/* Hero */}
        {activeTab === "hero" && (
          <div className="space-y-6">
            <h2
              className="font-display font-bold text-xl"
              style={{ color: "var(--text-primary)" }}
            >
              Настройки Hero секции
            </h2>
            {[
              {
                key: "title",
                label: "Заголовок (используйте \\n для переноса строки)",
                multiline: true,
              },
              { key: "subtitle", label: "Подзаголовок", multiline: false },
              { key: "mission", label: "Миссия (курсив)", multiline: true },
              { key: "ctaText", label: "Текст кнопки CTA", multiline: false },
              {
                key: "videoUrl",
                label: "URL видео (YouTube/Vimeo, необязательно)",
                multiline: false,
              },
            ].map((field) => (
              <div key={field.key}>
                <label
                  className="block text-sm font-medium mb-2"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {field.label}
                </label>
                {field.multiline ? (
                  <textarea
                    value={data.hero[field.key as keyof typeof data.hero] || ""}
                    onChange={(e) => updateHero(field.key, e.target.value)}
                    rows={3}
                    className="w-full px-4 py-3 rounded-xl outline-none text-sm resize-none transition-all focus:ring-2 focus:ring-gold-400/30"
                    style={{
                      background: "var(--bg-secondary)",
                      border: "1px solid var(--border)",
                      color: "var(--text-primary)",
                    }}
                  />
                ) : (
                  <input
                    type="text"
                    value={data.hero[field.key as keyof typeof data.hero] || ""}
                    onChange={(e) => updateHero(field.key, e.target.value)}
                    className="w-full px-4 py-3 rounded-xl outline-none text-sm transition-all focus:ring-2 focus:ring-gold-400/30"
                    style={{
                      background: "var(--bg-secondary)",
                      border: "1px solid var(--border)",
                      color: "var(--text-primary)",
                    }}
                  />
                )}
              </div>
            ))}
          </div>
        )}

        {/* Stats */}
        {activeTab === "stats" && (
          <div className="space-y-6">
            <h2
              className="font-display font-bold text-xl"
              style={{ color: "var(--text-primary)" }}
            >
              Редактирование статистики
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {[
                { key: "years", label: "Лет опыта", type: "number" },
                { key: "branches", label: "Количество филиалов", type: "number" },
                { key: "monthlyStudents", label: "Учеников в месяц", type: "number" },
                { key: "totalStudents", label: "Всего выпускников", type: "number" },
                { key: "rankedStudents", label: "Получили разряды", type: "number" },
                { key: "champions", label: "Текст о чемпионах", type: "text" },
              ].map((field) => (
                <div key={field.key}>
                  <label
                    className="block text-sm font-medium mb-2"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {field.label}
                  </label>
                  <input
                    type={field.type}
                    value={data.stats[field.key as keyof typeof data.stats]}
                    onChange={(e) =>
                      updateStats(
                        field.key,
                        field.type === "number"
                          ? parseInt(e.target.value)
                          : e.target.value
                      )
                    }
                    className="w-full px-4 py-3 rounded-xl outline-none text-sm transition-all focus:ring-2 focus:ring-gold-400/30"
                    style={{
                      background: "var(--bg-secondary)",
                      border: "1px solid var(--border)",
                      color: "var(--text-primary)",
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Pyramid */}
        {activeTab === "pyramid" && (
          <div className="space-y-6">
            <h2
              className="font-display font-bold text-xl"
              style={{ color: "var(--text-primary)" }}
            >
              Пирамида бренда
            </h2>
            {[
              { key: "brand", label: "Суть бренда", multiline: true, isArray: false },
              { key: "boundaries", label: "Границы бренда", multiline: true, isArray: false },
              { key: "promise", label: "Идеологическое обещание (по одному на строку)", multiline: true, isArray: true },
              { key: "values", label: "Ценности (по одному на строку)", multiline: true, isArray: true },
              { key: "emotionalBenefits", label: "Эмоциональные преимущества (по одному на строку)", multiline: true, isArray: true },
              { key: "rationalBenefits", label: "Рациональные преимущества (по одному на строку)", multiline: true, isArray: true },
              { key: "reasonToBelieve", label: "Reason to Believe (по одному на строку)", multiline: true, isArray: true },
            ].map((field) => (
              <div key={field.key}>
                <label
                  className="block text-sm font-medium mb-2"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {field.label}
                </label>
                <textarea
                  value={
                    field.isArray
                      ? (data.pyramid[field.key as keyof typeof data.pyramid] as string[]).join("\n")
                      : (data.pyramid[field.key as keyof typeof data.pyramid] as string)
                  }
                  onChange={(e) =>
                    field.isArray
                      ? updatePyramidArray(field.key, e.target.value)
                      : updatePyramidField(field.key, e.target.value)
                  }
                  rows={4}
                  className="w-full px-4 py-3 rounded-xl outline-none text-sm resize-none transition-all focus:ring-2 focus:ring-gold-400/30"
                  style={{
                    background: "var(--bg-secondary)",
                    border: "1px solid var(--border)",
                    color: "var(--text-primary)",
                  }}
                />
              </div>
            ))}
          </div>
        )}

        {/* Segments */}
        {activeTab === "segments" && (
          <div className="space-y-6">
            <h2
              className="font-display font-bold text-xl"
              style={{ color: "var(--text-primary)" }}
            >
              Возрастные сегменты ЦА
            </h2>
            {data.segments.map((seg) => (
              <div
                key={seg.id}
                className="p-5 rounded-xl"
                style={{
                  background: "var(--bg-secondary)",
                  border: "1px solid var(--border)",
                }}
              >
                <h3
                  className="font-bold text-base mb-4 flex items-center gap-2"
                  style={{ color: "var(--text-primary)" }}
                >
                  <span>{seg.emoji}</span>
                  {seg.ageRange} — {seg.title}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { key: "title", label: "Название сегмента" },
                    { key: "parentGoals", label: "Цели родителей" },
                    { key: "childGoals", label: "Цели детей" },
                    { key: "features", label: "Особенности" },
                    { key: "schoolRole", label: "Роль школы" },
                    { key: "emoji", label: "Эмодзи" },
                  ].map((field) => (
                    <div key={field.key}>
                      <label
                        className="block text-xs font-medium mb-1"
                        style={{ color: "var(--text-muted)" }}
                      >
                        {field.label}
                      </label>
                      <input
                        type="text"
                        value={seg[field.key as keyof typeof seg] as string}
                        onChange={(e) =>
                          updateSegment(seg.id, field.key, e.target.value)
                        }
                        className="w-full px-3 py-2 rounded-lg outline-none text-sm"
                        style={{
                          background: "var(--bg-card)",
                          border: "1px solid var(--border)",
                          color: "var(--text-primary)",
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Blocks visibility */}
        {activeTab === "blocks" && (
          <div className="space-y-4">
            <h2
              className="font-display font-bold text-xl"
              style={{ color: "var(--text-primary)" }}
            >
              Видимость блоков на главной
            </h2>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              Включите или отключите отображение разделов на главной странице
            </p>
            {data.blocks
              .sort((a, b) => a.order - b.order)
              .map((block) => {
                const labels: Record<string, string> = {
                  hero: "Hero секция",
                  stats: "Статистика",
                  pyramid: "Пирамида бренда",
                  segments: "Возрастные сегменты",
                  problems: "Проблемы и решения",
                  courses: "Популярные курсы",
                  reviews: "Отзывы",
                  blog: "Блог",
                  trainers: "Тренеры",
                };
                return (
                  <div
                    key={block.id}
                    className="flex items-center justify-between p-4 rounded-xl"
                    style={{
                      background: "var(--bg-secondary)",
                      border: "1px solid var(--border)",
                    }}
                  >
                    <span
                      className="font-medium text-sm"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {labels[block.type] || block.type}
                    </span>
                    <button
                      onClick={() => toggleBlock(block.id)}
                      className={`w-12 h-6 rounded-full transition-all relative ${
                        block.visible ? "bg-gold-500" : "bg-gray-300 dark:bg-gray-600"
                      }`}
                    >
                      <div
                        className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${
                          block.visible ? "left-7" : "left-1"
                        }`}
                      />
                    </button>
                  </div>
                );
              })}
          </div>
        )}
      </div>
    </div>
  );
}
