import React, { useState, useContext, useEffect } from "react";
import { registerUser, loginUser, getFavorites, addReview, getReviews} from "../api";
import { UserContext } from "../context/UserContext";
import { useI18n } from "../context/I18nContext";
import { useNotification } from "../context/NotificationContext";

export default function Profile() {
  const { user, setUser } = useContext(UserContext);
  const { t } = useI18n();
  const { notify } = useNotification();
  const [isRegistering, setIsRegistering] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [message, setMessage] = useState("");
  const [favorites, setFavorites] = useState([]);
  const [reviewText, setReviewText] = useState("");
  const [reviewRating, setReviewRating] = useState(10);
  const [selectedAlbumId, setSelectedAlbumId] = useState("");


  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isRegistering) {
      // 🟢 Регистрация
      const res = await registerUser(form);
      if (res.success) {
        setMessage(t("registrationSuccess"));
        setIsRegistering(false);
      } else {
        setMessage(res.error || t("registrationError"));
      }
    } else {
      // 🔵 Вход
      const res = await loginUser(form);
      if (res.success) {
        setUser(res.user);
        setMessage("");
      } else {
        setMessage(res.error || t("loginError"));
      }
    }
  };

  const handleLogout = () => {
    setUser(null);
    setFavorites([]);
    setForm({ name: "", email: "", password: "" });
  };

  // 🟡 Загрузка избранных после входа
  useEffect(() => {
    if (user) {
      loadFavorites();
    }
  }, [user]);

  const loadFavorites = async () => {
    const data = await getFavorites(user.id);
    setFavorites(data);
  };
const handleRemoveFavorite = async (albumId) => {
  try {
    await fetch(`http://localhost:5000/api/favorites/${user.id}/${albumId}`, {
      method: "DELETE",
    });
    setFavorites(favorites.filter((a) => a.id !== albumId));
  } catch (err) {
    console.error("Ошибка при удалении из избранного", err);
  }
};

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-6">
      {!user ? (
        // 🧾 Форма регистрации / входа
        <div className="bg-[var(--card-bg)] p-8 rounded-2xl shadow-2xl w-full max-w-md animate-fadeInUp mt-8">
          <h2 className="text-3xl font-bold text-center mb-6 text-[var(--accent-color)]">
            {isRegistering ? t("registration") : t("login")}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegistering && (
              <input
                type="text"
                name="name"
                placeholder={t("name")}
                value={form.name}
                onChange={handleChange}
                required
                className="w-full p-3 rounded-xl bg-[var(--input-bg)] text-[var(--text-color)] outline-none"
                style={{ color: "var(--text-color)", backgroundColor: "var(--input-bg)" }}
              />
            )}

            <input
              type="email"
              name="email"
              placeholder={t("email")}
              value={form.email}
              onChange={handleChange}
              required
              className="w-full p-3 rounded-xl bg-[var(--input-bg)] text-[var(--text-color)] outline-none"
              style={{ color: "var(--text-color)", backgroundColor: "var(--input-bg)" }}
            />

            <input
              type="password"
              name="password"
              placeholder={t("password")}
              value={form.password}
              onChange={handleChange}
              required
              className="w-full p-3 rounded-xl bg-[var(--input-bg)] text-[var(--text-color)] outline-none"
              style={{ color: "var(--text-color)", backgroundColor: "var(--input-bg)" }}
            />

            {message && (
              <p className="text-center text-red-400 text-sm">{message}</p>
            )}

            <button
              type="submit"
              className="w-full p-3 mt-2 rounded-lg bg-[var(--accent-color)] text-[var(--card-bg)] font-semibold hover:opacity-90 transition"
            >
              {isRegistering ? t("register") : t("login")}
            </button>
          </form>

          <p className="text-center mt-4">
            {isRegistering ? t("alreadyHaveAccount") : t("noAccount")}{" "}
            <button
              onClick={() => setIsRegistering(!isRegistering)}
              className="text-[var(--accent-color)] hover:underline"
            >
              {isRegistering ? t("login") : t("register")}
            </button>
          </p>
        </div>
      ) : (
        // 🧍 Профиль пользователя
        <div className="text-center bg-[var(--card-bg)] p-8 rounded-2xl shadow-2xl w-full max-w-3xl animate-fadeInUp mt-8">
          <h2 className="text-3xl font-bold mb-4 text-[var(--accent-color)]">
            {t("hello")}, {user.name || t("rocker")} 🤘
          </h2>
          <p className="text-[var(--text-color)] mb-6">
            {t("welcome")}
          </p>
{/* ✍️ Добавление обзора */}
<div className="mt-6 mb-8 p-5 rounded-2xl border border-[var(--hover-bg)] bg-[var(--card-bg)]">
<h3 className="text-2xl font-semibold mb-4 text-[var(--accent-color)]">
  {t("addReviewTitle")}
</h3>

<div className="space-y-4">
  <select
    value={selectedAlbumId}
    onChange={(e) => setSelectedAlbumId(e.target.value)}
    className="w-full p-3 rounded-xl bg-[var(--input-bg)] text-[var(--text-color)] outline-none"
    style={{ color: "var(--text-color)", backgroundColor: "var(--input-bg)" }}
  >
    <option value="" style={{ backgroundColor: "var(--input-bg)", color: "var(--text-color)" }}>{t("selectAlbum")}</option>
    {favorites.map((album) => (
      <option key={album.id} value={album.id} style={{ backgroundColor: "var(--input-bg)", color: "var(--text-color)" }}>
        {album.title} — {album.artist}
      </option>
    ))}
  </select>

  <textarea
    value={reviewText}
    onChange={(e) => setReviewText(e.target.value)}
    placeholder={t("reviewTextPlaceholder")}
    className="w-full p-3 rounded-xl bg-[var(--input-bg)] text-[var(--text-color)] outline-none"
    rows={4}
    style={{ color: "var(--text-color)", backgroundColor: "var(--input-bg)" }}
  />

<input
    type="number"
    min={1}
    max={10}
    value={reviewRating}
    onChange={(e) => {
      const n = Number(e.target.value);
      if (Number.isNaN(n)) return;
      const clamped = Math.min(10, Math.max(1, n));
      setReviewRating(clamped);
    }}
  />

<button
  onClick={async () => {
    const text = reviewText.trim();
    if (!selectedAlbumId) {
      notify(t("selectAlbumFirst"), "error");
      return;
    }
    if (text.length < 5 || text.length > 2000) {
      notify(t("reviewLengthError"), "error");
      return;
    }
    const rating = Math.min(10, Math.max(1, Number(reviewRating) || 1));

    const res = await addReview(user.id, selectedAlbumId, text, rating);
    if (res.success) {
      setReviewText("");
      setReviewRating(10);
      setSelectedAlbumId("");
      notify(t("reviewAdded"), "success");
    } else {
      notify(t("reviewError"), "error");
    }
  }}
  className="bg-[var(--accent-color)] text-[var(--card-bg)] px-5 py-3 rounded-xl font-semibold hover:opacity-90 transition shadow-lg hover:shadow-xl"
>
  {t("addReviewButton")}
</button>

</div>
</div>

          {/* 🎵 Избранные альбомы */}
          <h3 className="text-2xl font-semibold mb-4 text-[var(--accent-color)]">
            {t("yourFavorites")}
          </h3>

          {favorites.length === 0 ? (
            <p className="text-[var(--text-color)] opacity-70">{t("noFavorites")}</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {favorites.map((album) => (
  <div
    key={album.id}
    className="bg-[var(--input-bg)] rounded-xl shadow-md overflow-hidden hover:scale-[1.03] transition-all relative group"
  >
    <img
      src={album.image}
      alt={album.title}
      className="w-full h-40 object-cover"
    />
    <div className="p-2 text-center">
      <h4 className="font-semibold text-sm text-[var(--text-color)]">{album.title}</h4>
      <p className="text-xs opacity-70 text-[var(--text-color)]">{album.artist}</p>
    </div>

    {/* ❌ Кнопка удаления */}
    <button
      onClick={() => handleRemoveFavorite(album.id)}
      className="absolute top-2 right-2 bg-red-500 text-white rounded-full px-2 py-1 text-xs opacity-0 group-hover:opacity-100 transition"
    >
      ✕
    </button>
  </div>
))}

            </div>
          )}

          <button
            onClick={handleLogout}
            className="bg-red-500 text-white px-6 py-2 rounded-xl mt-8 hover:opacity-90 transition"
          >
            {t("logout")}
          </button>
        </div>
      )}
    </div>
  );
}
