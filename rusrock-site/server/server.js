import express from "express";
import cors from "cors";
import sqlite3 from "sqlite3";
import { open } from "sqlite";
import bodyParser from "body-parser";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Настройка multer для загрузки аудио файлов
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, "../client/public/audio");
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${file.originalname}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("audio/")) {
      cb(null, true);
    } else {
      cb(new Error("Только аудио файлы разрешены"), false);
    }
  },
});

let db;

(async () => {
  // ✅ Открываем базу данных
  db = await open({
    filename: "./db.sqlite",
    driver: sqlite3.Database,
  });

  // ✅ Создаём таблицы, если их нет
  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      email TEXT UNIQUE,
      password TEXT,
      role TEXT DEFAULT 'user'
    );

    CREATE TABLE IF NOT EXISTS albums (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      artist TEXT,
      year INTEGER,
      image TEXT,
      intro TEXT,
      tracks TEXT
    );

    CREATE TABLE IF NOT EXISTS favorites (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      album_id INTEGER,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (album_id) REFERENCES albums(id)
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      album_id INTEGER,
      text TEXT,
      rating INTEGER,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (album_id) REFERENCES albums(id)
    );
  `);

  // ✅ Добавляем колонку role, если база уже существовала и без неё
  try {
    await db.exec("ALTER TABLE users ADD COLUMN role TEXT DEFAULT 'user'");
  } catch (_) {
    // игнорируем ошибку, если колонка уже существует
  }

  // ✅ Добавляем колонки intro и tracks в albums, если их нет
  try {
    await db.exec("ALTER TABLE albums ADD COLUMN intro TEXT");
  } catch (_) {}
  try {
    await db.exec("ALTER TABLE albums ADD COLUMN tracks TEXT");
  } catch (_) {}

  // ✅ Создаём администратора, если его нет
  const admin = await db.get("SELECT * FROM users WHERE email = ?", ["admin@rusrock.com"]);
  if (!admin) {
    await db.run(
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
      ["Admin", "admin@rusrock.com", "admin123", "admin"]
    );
  }

  // ✅ Добавляем альбомы, если их ещё нет
  await db.exec(`
    INSERT OR IGNORE INTO albums (id, title, artist, year, image, intro, tracks) VALUES
    (1, 'Кино — Группа крови', 'Виктор Цой', 1988, 'https://sun9-63.userapi.com/N3qTfWg6lrGZt9QF4MalStoTQ4havGUlnWnehA/9t3rbue5zug.jpg', '/audio/kino_intro.mp3', '["Группа крови", "Война", "В наших глазах", "Попробуй спеть вместе со мной"]'),
    (2, 'ДДТ — Актриса весна', 'Юрий Шевчук', 1992, 'https://lastfm.freetls.fastly.net/i/u/500x500/138bbdb69b2b11b503495bb516ad3230.jpg', '/audio/ddt_intro.mp3', '["Актриса весна", "Что такое осень", "Белая река", "Дождь"]'),
    (3, 'Звери — Районы-кварталы', 'Роман Билык', 2004, 'https://upload.wikimedia.org/wikipedia/ru/d/df/%D0%A0%D0%B0%D0%B9%D0%BE%D0%BD%D1%8B-%D0%BA%D0%B2%D0%B0%D1%80%D1%82%D0%B0%D0%BB%D1%8B.jpg', '/audio/zveri_intro.mp3', '["Районы-кварталы", "До скорой встречи", "Просто такая сильная любовь"]'),
    (4, 'Наутилус Помпилиус — Князь тишины', 'Вячеслав Бутусов', 1988, 'https://upload.wikimedia.org/wikipedia/ru/thumb/d/d7/%D0%9A%D0%BD%D1%8F%D0%B7%D1%8C_%D1%82%D0%B8%D1%88%D0%B8%D0%BD%D1%8B_%281997%29.jpg/250px-%D0%9A%D0%BD%D1%8F%D0%B7%D1%8C_%D1%82%D0%B8%D1%88%D0%B8%D0%BD%D1%8B_%281997%29.jpg', '/audio/nautilus_intro.mp3', '["Князь тишины", "Хлоп-хлоп", "Прощальное письмо", "Шар цвета хаки"]'),
    (5, 'Алиса — Энергия', 'Константин Кинчев', 1985, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRCv4AzbIPzOBNWsN20_oM0CzMccu-uyWY1Bg&s', '/audio/alisa_intro.mp3', '["Мы вместе", "Тоталитарный рэп", "Веретено", "Солнце"]'),
    (6, 'Сплин — Альтависта', 'Александр Васильев', 1999, 'https://www.zvuki.ru/images/photo/2/2373.jpg', '/audio/splean_intro.mp3', '["Моё сердце", "Выхода нет", "Линия жизни", "Будь моей тенью"]'),
    (7, 'Пикник — Египтянин', 'Эдмунд Шклярский', 1996, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ-vQ5nxutT5VRp3eGJ9p-6VV97Ilwq7lBUFw&s', '/audio/piknik_intro.mp3', '["Египтянин", "У шамана три руки", "Серебро", "Твой запах"]'),
    (8, 'Агата Кристи — Позорная звезда', 'Глеб Самойлов', 1995, 'https://avatars.mds.yandex.net/get-mpic/11399770/2a0000018c7c283e37f617755c7b506559c6/orig', '/audio/agata_intro.mp3', '["Как на войне", "Опять двадцать пять", "Триллер", "Сказочная тайга"]'),
    (9, 'Земфира — Прости меня моя любовь', 'Земфира Рамазанова', 2000, 'https://i.scdn.co/image/ab67616d0000b2731be898be28e7774410c4e59c', '/audio/zemfira_intro.mp3', '["Искала", "Хочешь?", "Трафик", "Ромашки"]'),
    (10, 'Король и Шут — Акустический альбом', 'Михаил Горшенёв', 1999, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRHfOw2VLDDu2DKjDl9DfVQYGtWwbZna5iBCg&s', '/audio/kish_intro.mp3', '["Лесник", "Мёртвый анархист", "Кукла колдуна", "Прыгну со скалы"]'),
    (11, 'Мумий Тролль — Морская', 'Илья Лагутенко', 1997, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSi35JZIhTM6lJxnJDIaaclsa6rqNzvOM48jg&s', '/audio/morskaya_intro.mp3', '["Утекай", "Кот кота", "Дельфины", "Невеста"]'),
    (12, 'Ария — Герой асфальта', 'Валерий Кипелов', 1987, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcScYEYbVRFu0U8T4DCoNabDKwx1xh9BC32Nig&s', '/audio/aria_intro.mp3', '["Герой асфальта", "Улица роз", "Беспечный ангел", "1100"]');
  `);

  console.log("✅ База данных готова и заполнена альбомами");

  // ✅ После инициализации БД запускаем сервер
  app.listen(5000, () =>
    console.log("🚀 Сервер запущен на http://localhost:5000")
  );
})();

// === API ===

// Регистрация
app.post("/api/register", async (req, res) => {
  const { name, email, password } = req.body;
  try {
    await db.run("INSERT INTO users (name, email, password) VALUES (?, ?, ?)", [
      name,
      email,
      password,
    ]);
    res.json({ success: true });
  } catch (e) {
    res.status(400).json({ error: "Email уже зарегистрирован" });
  }
});

// Вход
app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await db.get(
    "SELECT * FROM users WHERE email = ? AND password = ?",
    [email, password]
  );
  if (user) res.json({ success: true, user });
  else res.status(401).json({ error: "Неверный логин или пароль" });
});

// Добавление в избранное
app.post("/api/favorite", async (req, res) => {
  const { user_id, album_id } = req.body;
  try {
    await db.run(
      "INSERT INTO favorites (user_id, album_id) VALUES (?, ?)",
      [user_id, album_id]
    );
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Ошибка при добавлении в избранное" });
  }
});

// Получить избранные альбомы пользователя
app.get("/api/favorites/:user_id", async (req, res) => {
  const { user_id } = req.params;
  try {
    const favorites = await db.all(
      `SELECT albums.* 
       FROM favorites 
       JOIN albums ON favorites.album_id = albums.id 
       WHERE favorites.user_id = ?`,
      [user_id]
    );
    res.json(favorites);
  } catch (err) {
    console.error("Ошибка при получении избранного:", err);
    res.status(500).json({ error: "Ошибка при получении избранного" });
  }
});

// Удалить альбом из избранного
app.delete("/api/favorites/:user_id/:album_id", async (req, res) => {
  const { user_id, album_id } = req.params;
  try {
    await db.run(
      "DELETE FROM favorites WHERE user_id = ? AND album_id = ?",
      [user_id, album_id]
    );
    res.json({ success: true });
  } catch (err) {
    console.error("Ошибка при удалении из избранного:", err);
    res.status(500).json({ error: "Ошибка при удалении из избранного" });
  }
});

// Добавить обзор
app.post("/api/reviews", async (req, res) => {
  const { user_id, album_id, text, rating } = req.body;
  try {
    await db.run(
      "INSERT INTO reviews (user_id, album_id, text, rating) VALUES (?, ?, ?, ?)",
      [user_id, album_id, text, rating]
    );
    res.json({ success: true });
  } catch (err) {
    console.error("Ошибка при добавлении обзора:", err);
    res.status(500).json({ error: "Ошибка при добавлении обзора" });
  }
});


app.get("/api/reviews", async (req, res) => {
  try {
    const reviews = await db.all(`
      SELECT reviews.id, albums.title AS album, reviews.text, reviews.rating, users.name AS author, reviews.user_id
      FROM reviews
      JOIN albums ON reviews.album_id = albums.id
      JOIN users ON reviews.user_id = users.id
      ORDER BY reviews.id DESC
    `);
    res.json(reviews);
  } catch (err) {
    console.error("Ошибка при получении обзоров:", err);
    res.status(500).json({ error: "Ошибка при получении обзоров" });
  }
});

app.delete("/api/reviews/:id/:user_id", async (req, res) => {
  const { id, user_id } = req.params;
  try {
    const review = await db.get("SELECT * FROM reviews WHERE id = ?", [id]);
    if (!review) return res.status(404).json({ error: "Обзор не найден" });
    // Разрешаем удаление владельцу обзора или администратору
    const requester = await db.get("SELECT role FROM users WHERE id = ?", [user_id]);
    const isAdmin = requester && requester.role === "admin";
    if (!isAdmin && review.user_id !== Number(user_id)) {
      return res.status(403).json({ error: "Нет прав на удаление этого обзора" });
    }

    await db.run("DELETE FROM reviews WHERE id = ?", [id]);
    res.json({ success: true });
  } catch (err) {
    console.error("Ошибка при удалении обзора:", err);
    res.status(500).json({ error: "Ошибка при удалении обзора" });
  }
});
app.get("/api/debug-reviews", async (req, res) => {
  const rows = await db.all("SELECT * FROM reviews");
  res.json(rows);
});

// ===== Админ API =====
// Helper: проверка роли администратора по параметру ?admin_id=ID
async function ensureAdmin(req, res) {
  const adminId = req.query.admin_id;
  if (!adminId) {
    res.status(401).json({ error: "Требуется admin_id" });
    return null;
  }
  const admin = await db.get("SELECT role FROM users WHERE id = ?", [adminId]);
  if (!admin || admin.role !== "admin") {
    res.status(403).json({ error: "Доступ запрещён" });
    return null;
  }
  return Number(adminId);
}

// Список пользователей
app.get("/api/users", async (req, res) => {
  const ok = await ensureAdmin(req, res);
  if (ok === null) return;
  const users = await db.all("SELECT id, name, email, role FROM users ORDER BY id ASC");
  res.json(users);
});

// Удалить пользователя
app.delete("/api/users/:id", async (req, res) => {
  const ok = await ensureAdmin(req, res);
  if (ok === null) return;
  const { id } = req.params;
  try {
    await db.run("DELETE FROM favorites WHERE user_id = ?", [id]);
    await db.run("DELETE FROM reviews WHERE user_id = ?", [id]);
    await db.run("DELETE FROM users WHERE id = ?", [id]);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: "Ошибка при удалении пользователя" });
  }
});

// Админ: добавить обзор от имени администратора
app.post("/api/admin/reviews", async (req, res) => {
  const adminId = await ensureAdmin(req, res);
  if (adminId === null) return;
  const { album_id, text, rating } = req.body;
  try {
    await db.run(
      "INSERT INTO reviews (user_id, album_id, text, rating) VALUES (?, ?, ?, ?)",
      [adminId, album_id, text, rating]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Ошибка при добавлении обзора" });
  }
});

// Админ: удалить любой обзор
app.delete("/api/admin/reviews/:id", async (req, res) => {
  const ok = await ensureAdmin(req, res);
  if (ok === null) return;
  const { id } = req.params;
  try {
    await db.run("DELETE FROM reviews WHERE id = ?", [id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Ошибка при удалении обзора" });
  }
});

// ===== Админ API для альбомов =====
// Получить все альбомы
app.get("/api/albums", async (req, res) => {
  try {
    const albums = await db.all("SELECT * FROM albums ORDER BY year DESC, title ASC");
    // Парсим tracks из JSON строки
    const albumsWithTracks = albums.map(album => ({
      ...album,
      tracks: album.tracks ? JSON.parse(album.tracks) : []
    }));
    res.json(albumsWithTracks);
  } catch (err) {
    res.status(500).json({ error: "Ошибка при получении альбомов" });
  }
});

// Админ: загрузить аудио файл
app.post("/api/admin/upload-audio", upload.single("audio"), async (req, res) => {
  const ok = await ensureAdmin(req, res);
  if (ok === null) return;
  if (!req.file) {
    return res.status(400).json({ error: "Файл не загружен" });
  }
  const filePath = `/audio/${req.file.filename}`;
  res.json({ success: true, path: filePath });
});

// Админ: добавить альбом
app.post("/api/admin/albums", async (req, res) => {
  const ok = await ensureAdmin(req, res);
  if (ok === null) return;
  const { title, artist, year, image, intro, tracks } = req.body;
  try {
    const tracksJson = Array.isArray(tracks) ? JSON.stringify(tracks) : (typeof tracks === "string" ? tracks : "[]");
    await db.run(
      "INSERT INTO albums (title, artist, year, image, intro, tracks) VALUES (?, ?, ?, ?, ?, ?)",
      [title, artist, year, image, intro || null, tracksJson]
    );
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Ошибка при добавлении альбома" });
  }
});

// Админ: обновить альбом
app.put("/api/admin/albums/:id", async (req, res) => {
  const ok = await ensureAdmin(req, res);
  if (ok === null) return;
  const { id } = req.params;
  const { title, artist, year, image, intro, tracks } = req.body;
  try {
    const tracksJson = Array.isArray(tracks) ? JSON.stringify(tracks) : (typeof tracks === "string" ? tracks : "[]");
    await db.run(
      "UPDATE albums SET title = ?, artist = ?, year = ?, image = ?, intro = ?, tracks = ? WHERE id = ?",
      [title, artist, year, image, intro || null, tracksJson, id]
    );
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Ошибка при обновлении альбома" });
  }
});

// Админ: удалить альбом
app.delete("/api/admin/albums/:id", async (req, res) => {
  const ok = await ensureAdmin(req, res);
  if (ok === null) return;
  const { id } = req.params;
  try {
    // Удаляем связанные записи
    await db.run("DELETE FROM favorites WHERE album_id = ?", [id]);
    await db.run("DELETE FROM reviews WHERE album_id = ?", [id]);
    await db.run("DELETE FROM albums WHERE id = ?", [id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Ошибка при удалении альбома" });
  }
});
