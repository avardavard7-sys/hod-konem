# 🚀 Инструкция по деплою «Ход Конём»

## Шаг 1 — Настройка Firebase (5 минут)

### 1.1 Создайте проект
1. Откройте [console.firebase.google.com](https://console.firebase.google.com)
2. Войдите под Google аккаунтом
3. Нажмите **"Add project"** → введите название → нажмите Continue до конца

### 1.2 Включите Authentication
1. Левое меню → **Authentication** → Get started
2. Вкладка **Sign-in method**
3. Включите **Email/Password** → Save
4. Включите **Google** → выберите email поддержки → Save

### 1.3 Создайте Firestore Database
1. Левое меню → **Firestore Database** → Create database
2. Выберите **"Start in production mode"** → Next
3. Выберите регион **europe-west1** → Enable
4. Дождитесь создания (30 секунд)

### 1.4 Настройте правила Firestore
1. В Firestore → вкладка **Rules**
2. Скопируйте содержимое файла `firestore.rules` из архива
3. Вставьте в редактор → нажмите **Publish**

### 1.5 Создайте Storage
1. Левое меню → **Storage** → Get started
2. **Start in production mode** → Next
3. Выберите тот же регион → Done
4. Вкладка **Rules** → скопируйте содержимое `storage.rules` → Publish

### 1.6 Получите конфиг Firebase
1. Левое меню → шестерёнка → **Project settings**
2. Вниз до раздела **"Your apps"**
3. Нажмите иконку **</>** (Web)
4. Введите nickname (например "hod-konem-web") → Register app
5. Скопируйте объект `firebaseConfig` — он нужен в шаге 3

---

## Шаг 2 — Загрузите код на GitHub (3 минуты)

### 2.1 Создайте репозиторий
1. Откройте [github.com](https://github.com) → Sign up или войдите
2. Нажмите **"New repository"**
3. Название: `hod-konem` → **Create repository**

### 2.2 Загрузите файлы
```bash
# Распакуйте архив hod-konem-school.zip
# Откройте терминал в папке hod-konem

git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/ВАШ_НИКНЕЙМ/hod-konem.git
git push -u origin main
```

> **Если нет Git:** на GitHub.com нажмите "uploading an existing file" и перетащите все файлы из папки `hod-konem`

---

## Шаг 3 — Деплой на Vercel (5 минут)

### 3.1 Создайте аккаунт
1. Откройте [vercel.com](https://vercel.com)
2. Нажмите **Sign Up** → **Continue with GitHub**
3. Разрешите доступ к GitHub

### 3.2 Импортируйте проект
1. На главной Vercel нажмите **"New Project"**
2. Найдите репозиторий `hod-konem` → нажмите **Import**
3. Framework: Next.js (определится автоматически)
4. **НЕ нажимайте Deploy ещё!** — сначала добавьте переменные

### 3.3 Добавьте переменные окружения
Нажмите **"Environment Variables"** и добавьте по одной:

| Name | Value |
|------|-------|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | из firebaseConfig (apiKey) |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | из firebaseConfig (authDomain) |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | из firebaseConfig (projectId) |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | из firebaseConfig (storageBucket) |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | из firebaseConfig (messagingSenderId) |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | из firebaseConfig (appId) |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | `77751405299` |
| `NEXT_PUBLIC_PHONE` | `77008368184` |

### 3.4 Задеплойте
1. Нажмите **Deploy**
2. Ждите 2-3 минуты
3. Vercel даст ссылку вида `hod-konem.vercel.app` 🎉

---

## Шаг 4 — Назначьте себя администратором (2 минуты)

1. Откройте ваш сайт на Vercel → нажмите **"Регистрация"**
2. Зарегистрируйтесь с вашим email
3. Откройте **Firebase Console** → **Firestore Database**
4. Коллекция `users` → найдите свой документ (по email)
5. Нажмите на документ → нажмите **Edit (карандаш)**
6. Найдите поле `role` → измените значение с `student` на `admin`
7. Нажмите **Update**
8. Обновите страницу сайта — у вас появится доступ к `/admin` 🎉

---

## Шаг 5 — Заполните данные (автоматически)

Просто откройте главную страницу вашего сайта.

При первом открытии автоматически создадутся:
- ✅ 3 курса с уроками и шахматными задачами
- ✅ 5 отзывов от родителей
- ✅ 3 статьи в блог
- ✅ 3 тренера
- ✅ 8 филиалов
- ✅ Все тексты главной страницы

---

## Шаг 6 — Подключите свой домен (необязательно)

1. В Vercel → ваш проект → **Settings** → **Domains**
2. Введите ваш домен (например `hodkonem.kz`) → Add
3. Vercel покажет DNS записи которые нужно добавить у вашего регистратора
4. Добавьте записи → через 10-30 минут домен заработает

---

## ✅ Готово! Что дальше

| Действие | Где |
|----------|-----|
| Редактировать сайт | `/admin/homepage` |
| Добавить курс | `/admin/courses` → "Новый курс" |
| Открыть доступ ученику | `/admin/users` → найти пользователя |
| Написать статью | `/admin/blog` |
| Добавить отзыв | `/admin/reviews` |
| Посмотреть статистику | `/admin/stats` |

---

## ❓ Частые вопросы

**Сайт не грузится — ошибка Firebase**
→ Проверьте что все 8 переменных окружения добавлены в Vercel

**Не могу войти в аккаунт Google**
→ В Firebase Console → Authentication → Sign-in method → Google → добавьте ваш домен в "Authorized domains"

**Изображения не загружаются**
→ Убедитесь что Storage создан и правила из `storage.rules` скопированы

**Хочу обновить код**
→ Внесите изменения → `git push` → Vercel задеплоит автоматически
