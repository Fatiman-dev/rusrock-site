import { useEffect, useState, useContext } from "react";
import { getReviews, deleteReview } from "../api";
import { UserContext } from "../context/UserContext";
import { useI18n } from "../context/I18nContext";

export default function Reviews() {
  const [reviews, setReviews] = useState([]);
  const { user } = useContext(UserContext);
  const { t } = useI18n();

  useEffect(() => {
    loadReviews();
  }, []);

  const loadReviews = async () => {
    const data = await getReviews();
    setReviews(data);
  };

  const handleDelete = async (id) => {
    const res = await deleteReview(id, user.id);
    if (res.success) {
      setReviews(reviews.filter((r) => r.id !== id));
    } else {
      alert(res.error || "Ошибка при удалении");
    }
  };

  return (
    <div className="p-10">
      <h2 className="text-4xl font-bold text-center mb-8 text-[var(--accent-color)]">
        {t("reviewsTitle")}
      </h2>

      <div className="grid md:grid-cols-3 sm:grid-cols-2 gap-8">
        {reviews.map((r, index) => (
          <div
            key={r.id}
            className="bg-[var(--card-bg)] p-5 rounded-2xl shadow-md overflow-hidden relative"
            style={{
              animation: `fadeInUp 0.6s ease forwards`,
              animationDelay: `${index * 0.1}s`,
              opacity: 0,
            }}
          >
            <h3 className="text-xl font-bold mb-2 text-[var(--accent-color)]">{r.album}</h3>
            <p className="text-[var(--text-color)] opacity-90 mb-3">{r.text}</p>
            <p className="text-red-500 font-semibold mb-2">{t("rating")}: {r.rating}/10</p>
            <p className="text-sm text-[var(--text-color)] opacity-70">{t("author")}: {r.author}</p>

            {user && user.id === r.user_id && (
              <button
                onClick={() => handleDelete(r.id)}
                className="absolute top-2 right-2 bg-red-500 text-white rounded-full px-2 py-1 text-xs hover:opacity-90"
              >
                ✕
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
