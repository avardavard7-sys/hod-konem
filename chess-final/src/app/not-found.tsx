import Link from "next/link";
export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center" style={{ background:"var(--bg-primary)" }}>
      <div className="text-8xl mb-4 animate-glow">♞</div>
      <h1 className="text-4xl font-bold mb-2" style={{ fontFamily:"'Playfair Display',serif", color:"var(--text-primary)" }}>404</h1>
      <p className="mb-6" style={{ color:"var(--text-muted)" }}>Страница не найдена</p>
      <Link href="/" className="btn-gold px-6 py-3 rounded-xl">На главную</Link>
    </div>
  );
}
