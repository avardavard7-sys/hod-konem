import {
  doc,
  setDoc,
  addDoc,
  collection,
  getDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./firebase";

export async function seedHomepageIfNeeded() {
  try {
    const snap = await getDoc(doc(db, "homepage", "main"));
    if (snap.exists()) return;
    await setDoc(doc(db, "homepage", "main"), {
      hero: {
        title: "Шахматы — это мышление. Мышление — это всё.",
        subtitle: "Школа шахмат «Ход Конём» — 13 лет формируем думающих и осознанных людей",
        mission: "Наша миссия — дать детям систему мышления через шахматы",
        videoUrl: "",
        ctaText: "Записаться на пробный урок",
        ctaLink: "#",
      },
      stats: { years: 13, branches: 18, monthlyStudents: 1300, totalStudents: 14000, rankedStudents: 5000, champions: "Чемпионы Казахстана, Азии и мира" },
      pyramid: {
        brand: "Ход Конём — школа мышления через шахматы",
        promise: ["Ваш ребёнок научится думать системно", "Дисциплина без давления"],
        boundaries: "Мы не обещаем чемпионов за полгода.",
        values: ["Честность", "Системность", "Осознанность"],
        emotionalBenefits: ["Уверенность в себе", "Гордость за достижения"],
        rationalBenefits: ["Улучшение успеваемости", "Развитие логики"],
        reasonToBelieve: ["13 лет опыта", "18 филиалов", "14 000+ выпускников"],
      },
      segments: [
        { id: "s1", ageRange: "4–6 лет", title: "Малыши", parentGoals: "Развитие внимания и усидчивости", childGoals: "Играть и учиться", features: "Игровой формат, яркие фигуры", schoolRole: "Первый интерес к логике", color: "#fbbf24", emoji: "🌱" },
        { id: "s2", ageRange: "7–10 лет", title: "Юные игроки", parentGoals: "Системное мышление, концентрация", childGoals: "Участвовать в турнирах", features: "Тактика, первые соревнования", schoolRole: "Навык системного анализа", color: "#f59e0b", emoji: "⭐" },
        { id: "s3", ageRange: "10–13 лет", title: "Перспективные", parentGoals: "Прогресс, чемпионаты", childGoals: "Стать сильнее", features: "Углублённая стратегия, дебюты", schoolRole: "Раскрываем потенциал", color: "#d97706", emoji: "🎯" },
        { id: "s4", ageRange: "13–16 лет", title: "Спортсмены", parentGoals: "Республиканский уровень", childGoals: "Мастер ФИДЕ, титулы", features: "Индивидуальные тренировки", schoolRole: "Готовим к соревнованиям", color: "#b45309", emoji: "🏆" },
        { id: "s5", ageRange: "18+", title: "Взрослые", parentGoals: "", childGoals: "Умный досуг", features: "Гибкий график, клубные партии", schoolRole: "Шахматы как отдых", color: "#92400e", emoji: "♟" },
      ],
      problems: {
        current: [
          { title: "Ребёнок не может сосредоточиться", description: "Рассеянное внимание мешает учёбе" },
          { title: "Нет системного мышления", description: "Не умеет планировать и видеть последствия" },
        ],
        solutions: ["Концентрация через практику", "Системное мышление", "Устойчивость к стрессу"],
      },
      blocks: [
        { id: "hero", type: "hero", visible: true, order: 0 },
        { id: "stats", type: "stats", visible: true, order: 1 },
        { id: "pyramid", type: "pyramid", visible: true, order: 2 },
        { id: "segments", type: "segments", visible: true, order: 3 },
        { id: "courses", type: "courses", visible: true, order: 4 },
        { id: "reviews", type: "reviews", visible: true, order: 5 },
        { id: "blog", type: "blog", visible: true, order: 6 },
      ],
    });
    console.log("✅ Homepage seeded");
  } catch (err) { console.error("Seed error:", err); }
}

export async function seedAll() {
  // Master guard - only seed once
  try {
    const seedSnap = await getDoc(doc(db, "settings", "seeded"));
    if (seedSnap.exists()) return;
  } catch { }
  
  await seedHomepageIfNeeded();

  // Courses
  const courses = [
    {
      title: "Шахматы с нуля: 4–6 лет", description: "Первые шаги через игру. Названия фигур, правила ходов и основы в игровой форме.",
      ageGroup: "4-6", level: "beginner", topic: "Основы", price: 12000, lessonsCount: 12, published: true,
      modules: [
        { id: "m1", title: "Знакомство с шахматами", order: 0, lessons: [
          { id: "l1", title: "Что такое шахматы?", order: 0, content: "Знакомимся с доской и фигурами", videoUrl: "", hasHomework: false },
          { id: "l2", title: "Как ходит пешка", order: 1, content: "Правила хода пешки", hasHomework: true, homeworkDescription: "Сыграйте партию используя только пешки" },
          { id: "l3", title: "Конь — необычная фигура", order: 2, boardFen: "8/8/8/8/3N4/8/8/8 w - - 0 1", boardTask: "Найдите все клетки куда может пойти конь", hasHomework: false },
        ]},
      ],
    },
    {
      title: "Юный шахматист: 7–10 лет", description: "Тактика, первые турниры и систематизация знаний.",
      ageGroup: "7-10", level: "beginner", topic: "Тактика", price: 15000, lessonsCount: 20, published: true,
      modules: [
        { id: "m2", title: "Основы тактики", order: 0, lessons: [
          { id: "l4", title: "Вилка конём", order: 0, boardFen: "r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1", boardTask: "Найдите вилку — ход который атакует короля и ладью", hasHomework: true, homeworkDescription: "Решите 5 задач на вилку" },
          { id: "l5", title: "Связка и двойной удар", order: 1, content: "Ключевые тактические приёмы", hasHomework: false },
        ]},
        { id: "m3", title: "Эндшпиль", order: 1, lessons: [
          { id: "l6", title: "Мат ферзём и королём", order: 0, boardFen: "8/8/8/8/8/8/8/KQ5k w - - 0 1", boardTask: "Поставьте мат в 3 хода", hasHomework: true, homeworkDescription: "Потренируйтесь против компьютера" },
        ]},
      ],
    },
    {
      title: "Стратегия и дебюты: 10–13 лет", description: "Углублённые дебюты, стратегия и работа над ошибками.",
      ageGroup: "10-13", level: "intermediate", topic: "Дебюты", price: 20000, lessonsCount: 30, published: true,
      modules: [
        { id: "m4", title: "Классические дебюты", order: 0, lessons: [
          { id: "l7", title: "Испанская партия", order: 0, pgn: "1. e4 e5 2. Nf3 Nc6 3. Bb5 a6", hasHomework: true, homeworkDescription: "Выучите 5 первых ходов испанской партии" },
          { id: "l8", title: "Сицилианская защита", order: 1, content: "Самый популярный дебют в мире", hasHomework: false },
        ]},
      ],
    },
  ];
  for (const course of courses) {
    await addDoc(collection(db, "courses"), { ...course, createdAt: serverTimestamp() });
  }

  // Reviews
  const reviews = [
    { name: "Айгерим Сейткалиева", text: "Сын занимается 2 года. Стал гораздо усидчивее, успеваемость в школе улучшилась. Тренеры — профессионалы, умеют найти подход к каждому ребёнку!", rating: 5, ageGroup: "7-10", published: true },
    { name: "Данияр Ахметов", text: "Отдал дочку в 5 лет. Тренеры так здорово объяснили в игровой форме — она влюбилась в шахматы! Теперь сама просит идти на занятия.", rating: 5, ageGroup: "4-6", published: true },
    { name: "Наталья Ким", text: "Это не просто шахматы — это школа жизни. Ребёнок научился проигрывать достойно и думать на несколько шагов вперёд.", rating: 5, ageGroup: "10-13", published: true },
    { name: "Зарина Муратова", text: "Дочка заняла 3-е место на городском турнире! Для 9 лет — прекрасный результат. Тренеры верили в неё и поддерживали.", rating: 5, ageGroup: "7-10", published: true },
    { name: "Сергей Попов", text: "Скептически относился, но сын за полгода стал лучше решать математику и меньше отвлекаться. Теперь сам иногда играю с ним!", rating: 5, ageGroup: "7-10", published: true },
  ];
  for (const review of reviews) {
    await addDoc(collection(db, "reviews"), { ...review, createdAt: serverTimestamp() });
  }

  // Blog
  const posts = [
    {
      title: "Как шахматы влияют на успеваемость в школе",
      slug: "shahmaty-i-uspevaemost",
      excerpt: "Исследования показывают прямую связь между шахматами и успехами в математике и чтении.",
      content: "Шахматы — мощный инструмент развития когнитивных способностей. Дети, регулярно занимающиеся шахматами, показывают более высокие результаты в школе.\n\nЧто развивают шахматы:\n\n1. Логическое мышление\n2. Концентрацию и внимание\n3. Память\n4. Терпение и самодисциплину\n\nВ нашей школе «Ход Конём» родители постоянно отмечают улучшение успеваемости после начала занятий.",
      tags: ["образование", "развитие", "дети"],
      published: true,
      authorName: "Школа Ход Конём",
    },
    {
      title: "5 причин отдать ребёнка в шахматы в 5 лет",
      slug: "5-prichin-shahmaty-v-5-let",
      excerpt: "Многие думают, что 5 лет — рано для шахмат. Объясняем почему это лучший возраст.",
      content: "«Не рано ли?» — самый частый вопрос от родителей малышей.\n\nНаш ответ: нет, это идеальный возраст.\n\n1. Мозг максимально пластичен в 3-7 лет\n2. Игровой формат делает обучение незаметным\n3. Полезные привычки проще сформировать в детстве\n4. Отличная подготовка к школе\n5. Это весело и интересно!\n\nЗапишитесь на пробный урок и посмотрите реакцию вашего ребёнка сами!",
      tags: ["родителям", "дошкольники", "советы"],
      published: true,
      authorName: "Школа Ход Конём",
    },
    {
      title: "Как подготовить ребёнка к первому турниру",
      slug: "podgotovka-k-pervomu-turniru",
      excerpt: "Первый турнир — волнительное событие. Советы как морально и технически подготовить ребёнка.",
      content: "Первый турнир — огромное событие. Правильная подготовка сделает его позитивным опытом.\n\nТехническая подготовка:\nПовторите основные дебюты, порешайте тактические задачи.\n\nПсихологическая подготовка:\nГлавное — опыт, а не результат. Проигрыш — это урок.\n\nДень турнира:\n- Хороший сон\n- Сытный завтрак\n- Приедьте заранее\n\nПосле турнира: похвалите ребёнка независимо от результата!",
      tags: ["турниры", "советы", "психология"],
      published: true,
      authorName: "Школа Ход Конём",
    },
  ];
  for (const post of posts) {
    await addDoc(collection(db, "blog"), { ...post, createdAt: serverTimestamp() });
  }

  // Trainers
  const trainers = [
    { name: "Алибек Жунусов", title: "Главный тренер, Мастер ФИДЕ", description: "Основатель школы. 15 лет опыта, воспитал 20+ призёров чемпионатов.", achievements: ["Мастер ФИДЕ", "Тренер года 2021", "15 лет опыта"], photoUrl: "", order: 0 },
    { name: "Динара Сейткали", title: "Старший тренер, KMC", description: "Специализируется на детях 4-10 лет. Авторская методика для дошкольников.", achievements: ["KMC", "10 лет опыта", "Авторская методика"], photoUrl: "", order: 1 },
    { name: "Рустем Байжанов", title: "Тренер, I разряд", description: "Готовит юных спортсменов 10-16 лет к серьёзным соревнованиям.", achievements: ["I разряд", "Чемпион области 2019"], photoUrl: "", order: 2 },
  ];
  for (const trainer of trainers) {
    await addDoc(collection(db, "trainers"), { ...trainer, createdAt: serverTimestamp() });
  }

  // Branches
  const branches = [
    { city: "Астана", address: "ул. Кабанбай батыра 58, 1 этаж", phone: "+7 701 234 56 78", schedule: "Пн-Пт: 15:00-20:00, Сб: 10:00-18:00" },
    { city: "Астана", address: "пр. Туран 24, ТРЦ Хан Шатыр, 3 этаж", phone: "+7 702 345 67 89", schedule: "Ежедневно: 10:00-21:00" },
    { city: "Астана", address: "ул. Сауран 3/1, БЦ Нурлы Тау", phone: "+7 703 456 78 90", schedule: "Пн-Сб: 14:00-20:00" },
    { city: "Астана", address: "мкр. Юго-Восток, ул. Момышулы 14", phone: "+7 704 567 89 01", schedule: "Пн-Пт: 16:00-20:00, Сб-Вс: 10:00-16:00" },
    { city: "Костанай", address: "ул. Байтурсынова 87, офис 12", phone: "+7 714 000 11 22", schedule: "Пн-Пт: 15:00-19:00, Сб: 10:00-15:00" },
    { city: "Тобыл", address: "ул. Ленина 45", phone: "+7 714 100 22 33", schedule: "Пн-Пт: 15:00-19:00" },
    { city: "Кокшетау", address: "пр. Абая 76, 2 этаж", phone: "+7 716 200 33 44", schedule: "Пн-Сб: 14:00-19:00" },
    { city: "Рудный", address: "ул. Парковая 12", phone: "+7 714 300 44 55", schedule: "Пн-Пт: 15:00-19:00" },
  ];
  for (const branch of branches) {
    await addDoc(collection(db, "branches"), { ...branch, createdAt: serverTimestamp() });
  }

  // Mark as seeded so we never run again
  try {
    const { setDoc } = await import("firebase/firestore");
    await setDoc(doc(db, "settings", "seeded"), { at: new Date().toISOString() });
  } catch {}
  
  console.log("✅ All data seeded successfully!");
}
