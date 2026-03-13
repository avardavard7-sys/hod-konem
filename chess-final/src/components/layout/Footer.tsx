import Link from "next/link";
export default function Footer() {
  const wa=process.env.NEXT_PUBLIC_WHATSAPP_NUMBER||"77751405299";
  const ig=process.env.NEXT_PUBLIC_INSTAGRAM_URL||"https://www.instagram.com/schoolhodkonem";
  return (
    <footer className="py-12" style={{background:"var(--bg-secondary)",borderTop:"1px solid var(--border)"}}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-3xl" style={{filter:"drop-shadow(0 0 8px rgba(240,180,41,.7))"}}>♞</span>
              <div>
                <div className="font-bold" style={{fontFamily:"'Playfair Display',serif",color:"var(--gold)"}}>Ход Конём</div>
                <div className="text-xs" style={{color:"var(--text-muted)"}}>Школа шахмат · 13 лет</div>
              </div>
            </div>
            <p className="text-sm" style={{color:"var(--text-muted)"}}>18 филиалов по Казахстану. 14 000+ выпускников. Шахматы — это мышление.</p>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-sm" style={{color:"var(--text-primary)"}}>Навигация</h4>
            <div className="flex flex-col gap-2">
              {[["Главная","/"],["Курсы","/catalog"],["Преподаватели","/#trainers"],["Блог","/blog"],["О школе","/about"]].map(([l,h])=>(
                <Link key={h} href={h} className="text-sm hover:text-yellow-500 transition-colors" style={{color:"var(--text-muted)"}}>{l}</Link>
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-sm" style={{color:"var(--text-primary)"}}>Личный кабинет</h4>
            <div className="flex flex-col gap-2">
              {[["Войти","/login"],["Профиль","/profile"],["Прогресс","/progress"],["Кабинет Препода","/teacher"],["Панель Админа","/admin"]].map(([l,h])=>(
                <Link key={h} href={h} className="text-sm hover:text-yellow-500 transition-colors" style={{color:"var(--text-muted)"}}>{l}</Link>
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-sm" style={{color:"var(--text-primary)"}}>Контакты</h4>
            <div className="flex flex-col gap-2.5">
              <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" className="text-sm" style={{color:"#25d366"}}>📱 WhatsApp: +7 775 140 52 99</a>
              <a href="tel:+77008368184" className="text-sm" style={{color:"var(--text-muted)"}}>📞 +7 700 836 81 84</a>
              <a href={ig} target="_blank" rel="noopener noreferrer" className="text-sm" style={{color:"#e1306c"}}>📸 @schoolhodkonem</a>
            </div>
          </div>
        </div>
        <div className="pt-6 text-center" style={{borderTop:"1px solid var(--border)"}}>
          <p className="text-xs" style={{color:"var(--text-muted)"}}>© 2024 Школа шахмат «Ход Конём». Казахстан. 18 филиалов · 14 000+ выпускников</p>
        </div>
      </div>
    </footer>
  );
}
