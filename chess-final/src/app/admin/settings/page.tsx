"use client";
export default function AdminSettingsPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6" style={{ fontFamily:"'Playfair Display',serif", color:"var(--text-primary)" }}>Настройки</h1>
      <div className="p-8 rounded-2xl text-center" style={{ background:"var(--bg-card)", border:"1px solid var(--border)" }}>
        <p className="text-lg mb-2" style={{ color:"var(--text-primary)" }}>⚙️ Системные настройки</p>
        <p style={{ color:"var(--text-muted)" }}>Настройки Firebase и окружения задаются через переменные окружения в Vercel</p>
      </div>
    </div>
  );
}
