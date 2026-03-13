import { addDoc, collection, getDocs, serverTimestamp } from "firebase/firestore";
import { db } from "./firebase";

let seededThisSession = false;

export async function seedAll() {
  // В рамках одной сессии не запускаем повторно
  if (seededThisSession) return;
  seededThisSession = true;

  try {
    // Проверяем Firestore — есть ли уже тренеры?
    // Это READ операция — разрешена всем (allow read: if true)
    const check = await getDocs(collection(db, "trainers"));
    if (check.docs.length > 0) return; // Данные уже есть — не дублируем

    console.log("Seeding initial data...");

    const trainers = [
      { name:"Алибек Жунусов", title:"Главный тренер, Мастер ФИДЕ", description:"Основатель школы. 15 лет опыта, воспитал 20+ призёров чемпионатов Казахстана.", achievements:["Мастер ФИДЕ","Тренер года 2021","15 лет опыта"], photoUrl:"", order:0, uid:"" },
      { name:"Динара Сейткали", title:"Старший тренер, KMC", description:"Специализируется на детях 4-10 лет. Авторская методика для дошкольников.", achievements:["KMC","10 лет опыта","Авторская методика"], photoUrl:"", order:1, uid:"" },
      { name:"Рустем Байжанов", title:"Тренер, I разряд", description:"Готовит юных спортсменов 10-16 лет к серьёзным соревнованиям.", achievements:["I разряд","Чемпион области 2019"], photoUrl:"", order:2, uid:"" },
    ];
    for (const t of trainers) await addDoc(collection(db, "trainers"), { ...t, createdAt: serverTimestamp() });

    const courses = [
      { title:"Шахматы с нуля: 4–6 лет", description:"Первые шаги через игру. Названия фигур, правила ходов в игровой форме.", ageGroup:"4-6", level:"beginner", price:12000, lessonsCount:12, published:true, imageUrl:"", teacherId:"", teacherName:"" },
      { title:"Юный шахматист: 7–10 лет", description:"Тактика, первые турниры и логика.", ageGroup:"7-10", level:"beginner", price:15000, lessonsCount:20, published:true, imageUrl:"", teacherId:"", teacherName:"" },
      { title:"Стратегия и дебюты: 10–13 лет", description:"Углублённые дебюты и стратегия.", ageGroup:"10-13", level:"intermediate", price:20000, lessonsCount:30, published:true, imageUrl:"", teacherId:"", teacherName:"" },
    ];
    for (const c of courses) await addDoc(collection(db, "courses"), { ...c, createdAt: serverTimestamp() });

    const reviews = [
      { name:"Айгерим С.", text:"Сын занимается 2 года. Стал гораздо усидчивее, успеваемость улучшилась!", rating:5, published:true },
      { name:"Данияр А.", text:"Дочка в 5 лет влюбилась в шахматы благодаря игровой форме обучения.", rating:5, published:true },
      { name:"Наталья К.", text:"Это не просто шахматы — школа жизни. Ребёнок научился думать на шаги вперёд.", rating:5, published:true },
    ];
    for (const r of reviews) await addDoc(collection(db, "reviews"), { ...r, createdAt: serverTimestamp() });

    const posts = [
      { title:"Как шахматы влияют на успеваемость в школе", slug:"shahmaty-uspevaemost", excerpt:"Прямая связь между шахматами и успехами в учёбе.", content:"Дети, занимающиеся шахматами, показывают более высокие результаты. Развивают: логику, концентрацию, память.", tags:["образование"], published:true, authorName:"Школа Ход Конём" },
      { title:"5 причин отдать ребёнка в шахматы в 5 лет", slug:"5-prichin-shahmaty", excerpt:"Почему 5 лет — идеальный возраст для начала.", content:"Мозг пластичен в 3-7 лет. Игровой формат. Подготовка к школе.", tags:["родителям"], published:true, authorName:"Школа Ход Конём" },
    ];
    for (const p of posts) await addDoc(collection(db, "blog"), { ...p, createdAt: serverTimestamp() });

    const branches = [
      { city:"Астана", district:"Есиль", address:"ул. Кабанбай батыра 58", phone:"+7 701 234 56 78", schedule:"Пн-Пт: 15-20" },
      { city:"Астана", district:"Алматы", address:"ул. Сауран 3/1", phone:"+7 702 345 67 89", schedule:"Пн-Сб: 14-20" },
      { city:"Астана", district:"Байконур", address:"ул. Богенбай батыра 22", phone:"+7 703 456 78 90", schedule:"Пн-Пт: 15-20" },
      { city:"Костанай", district:"", address:"ул. Байтурсынова 87", phone:"+7 714 000 11 22", schedule:"Пн-Пт: 15-19" },
      { city:"Кокшетау", district:"", address:"пр. Абая 76", phone:"+7 716 200 33 44", schedule:"Пн-Сб: 14-19" },
      { city:"Рудный", district:"", address:"ул. Парковая 12", phone:"+7 714 300 44 55", schedule:"Пн-Пт: 15-19" },
    ];
    for (const b of branches) await addDoc(collection(db, "branches"), { ...b, createdAt: serverTimestamp() });

    console.log("✅ Seed done!");
  } catch (e) {
    console.error("Seed error:", e);
    seededThisSession = false; // сбрасываем чтобы попробовать снова
  }
}
