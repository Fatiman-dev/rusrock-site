import React, { useEffect, useState, useRef, useContext } from "react";
import { UserContext } from "../context/UserContext";
import { addToFavorites, getFavorites, getAlbums } from "../api";
import { useI18n } from "../context/I18nContext";

export default function Albums() {
  const { user } = useContext(UserContext);
  const { t } = useI18n();
  const [albums, setAlbums] = useState([]);
  const [filteredAlbums, setFilteredAlbums] = useState([]);
  const [openAlbum, setOpenAlbum] = useState(null);
  const albumRefs = useRef([]);
  const [favorites, setFavorites] = useState([]);
  
  // Поиск и фильтрация
  const [searchQuery, setSearchQuery] = useState("");
  const [filterArtist, setFilterArtist] = useState("");
  const [filterYear, setFilterYear] = useState("");
  const [sortBy, setSortBy] = useState("year-desc"); // year-desc, year-asc, title-asc, title-desc, artist-asc

  // Загрузка альбомов с сервера
  useEffect(() => {
    const loadAlbums = async () => {
      try {
        const data = await getAlbums();
        setAlbums(data);
        setFilteredAlbums(data);
      } catch (err) {
        console.error("Ошибка при загрузке альбомов:", err);
      }
    };
    loadAlbums();
  }, []);

  // Загрузка избранного
  useEffect(() => {
    if (user) {
      getFavorites(user.id).then(setFavorites);
    }
  }, [user]);

  // Фильтрация и сортировка
  useEffect(() => {
    let filtered = [...albums];

    // Поиск
    const rawQuery = searchQuery.trim().slice(0, 100); // ограничим длину
    if (rawQuery.length >= 2) {
      const query = rawQuery.toLowerCase();
      const isYearQuery = /^\d{4}$/.test(rawQuery);

      filtered = filtered.filter((album) => {
        const inTitle = album.title.toLowerCase().includes(query);
        const inArtist = album.artist.toLowerCase().includes(query);
        const byYear =
          isYearQuery && Number(album.year) === Number(rawQuery);
        return inTitle || inArtist || byYear;
      });
    }

    // Фильтр по артисту
    if (filterArtist) {
      filtered = filtered.filter((album) => album.artist === filterArtist);
    }

    // Фильтр по году
    if (filterYear) {
      filtered = filtered.filter((album) => album.year === Number(filterYear));
    }

    // Сортировка
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "year-desc":
          return b.year - a.year;
        case "year-asc":
          return a.year - b.year;
        case "title-asc":
          return a.title.localeCompare(b.title);
        case "title-desc":
          return b.title.localeCompare(a.title);
        case "artist-asc":
          return a.artist.localeCompare(b.artist);
        default:
          return 0;
      }
    });

    setFilteredAlbums(filtered);
  }, [albums, searchQuery, filterArtist, filterYear, sortBy]);

  // Получаем уникальных артистов для фильтра
  const artists = [...new Set(albums.map((a) => a.artist))].sort();
  const years = [...new Set(albums.map((a) => a.year))].sort((a, b) => b - a);

  const isFavorite = (albumId) =>
    favorites.some((fav) => fav.id === albumId);

  const handleAddFavorite = async (albumId) => {
    if (!user) {
      alert("Сначала войдите в профиль, чтобы добавить в избранное!");
      return;
    }

    const res = await addToFavorites(user.id, albumId);
    if (res.success) {
      setFavorites([...favorites, albums.find((a) => a.id === albumId)]);
      alert("🎵 Альбом добавлен в избранное!");
    } else {
      alert("Ошибка при добавлении.");
    }
  };

  const handleRemoveFavorite = async (albumId) => {
    try {
      await fetch(`http://localhost:5000/api/favorites/${user.id}/${albumId}`, {
        method: "DELETE",
      });
      setFavorites(favorites.filter((a) => a.id !== albumId));
      alert("❌ Альбом удалён из избранного");
    } catch (err) {
      console.error("Ошибка при удалении из избранного", err);
    }
  };

  // Intersection Observer для анимаций
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("animate-fadeInUp-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );

    albumRefs.current.forEach((ref) => {
      if (ref) observer.observe(ref);
    });
  }, [filteredAlbums]);

  return (
    <div className="p-6">
      <h2 className="text-3xl font-bold mb-8 text-[var(--accent-color)] text-center">
        {t("albumsTitle")}
      </h2>

      {/* Панель поиска и фильтров */}
      <div className="mb-6 space-y-4 bg-[var(--card-bg)] p-4 rounded-xl">
        {/* Поиск */}
        <div>
        <input
            type="text"
            placeholder={t("searchPlaceholder")}
            value={searchQuery}
            maxLength={100}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full p-3 rounded-xl bg-[var(--input-bg)] text-[var(--text-color)] outline-none"
            style={{ color: "var(--text-color)", backgroundColor: "var(--input-bg)" }}
          />
        </div>

        {/* Фильтры и сортировка */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <select
            value={filterArtist}
            onChange={(e) => setFilterArtist(e.target.value)}
            className="p-3 rounded-xl bg-[var(--input-bg)] text-[var(--text-color)] outline-none"
            style={{ color: "var(--text-color)", backgroundColor: "var(--input-bg)" }}
          >
            <option value="" style={{ backgroundColor: "var(--input-bg)", color: "var(--text-color)" }}>{t("allArtists")}</option>
            {artists.map((artist) => (
              <option key={artist} value={artist} style={{ backgroundColor: "var(--input-bg)", color: "var(--text-color)" }}>
                {artist}
              </option>
            ))}
          </select>

          <select
            value={filterYear}
            onChange={(e) => setFilterYear(e.target.value)}
            className="p-3 rounded-xl bg-[var(--input-bg)] text-[var(--text-color)] outline-none"
            style={{ color: "var(--text-color)", backgroundColor: "var(--input-bg)" }}
          >
            <option value="" style={{ backgroundColor: "var(--input-bg)", color: "var(--text-color)" }}>{t("allYears")}</option>
            {years.map((year) => (
              <option key={year} value={year} style={{ backgroundColor: "var(--input-bg)", color: "var(--text-color)" }}>
                {year}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="p-3 rounded-xl bg-[var(--input-bg)] text-[var(--text-color)] outline-none"
            style={{ color: "var(--text-color)", backgroundColor: "var(--input-bg)" }}
          >
            <option value="year-desc" style={{ backgroundColor: "var(--input-bg)", color: "var(--text-color)" }}>{t("sortYearNew")}</option>
            <option value="year-asc" style={{ backgroundColor: "var(--input-bg)", color: "var(--text-color)" }}>{t("sortYearOld")}</option>
            <option value="title-asc" style={{ backgroundColor: "var(--input-bg)", color: "var(--text-color)" }}>{t("sortTitleAZ")}</option>
            <option value="title-desc" style={{ backgroundColor: "var(--input-bg)", color: "var(--text-color)" }}>{t("sortTitleZA")}</option>
            <option value="artist-asc" style={{ backgroundColor: "var(--input-bg)", color: "var(--text-color)" }}>{t("sortArtistAZ")}</option>
          </select>
        </div>

        {/* Сброс фильтров */}
        {(searchQuery || filterArtist || filterYear) && (
          <button
            onClick={() => {
              setSearchQuery("");
              setFilterArtist("");
              setFilterYear("");
            }}
            className="text-[var(--accent-color)] hover:underline text-sm"
          >
            {t("resetFilters")}
          </button>
        )}
      </div>

      {/* Результаты */}
      <p className="mb-4 text-[var(--text-color)] opacity-70">
        {t("albumsFound")}: {filteredAlbums.length}
      </p>

      {/* Сетка карточек */}
      {filteredAlbums.length === 0 ? (
        <p className="text-center text-[var(--text-color)] opacity-70 py-8">
          {t("albumsNotFound")}
        </p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6 justify-items-center">
          {filteredAlbums.map((album, index) => (
            <div
              key={album.id}
              ref={(el) => (albumRefs.current[index] = el)}
              className="album-card cursor-pointer bg-[var(--card-bg)] rounded-2xl shadow-lg overflow-hidden transform transition-all hover:scale-[1.02] hover:shadow-xl opacity-0"
              style={{
                animationDelay: `${index * 0.1}s`,
              }}
              onClick={() => setOpenAlbum(album)}
            >
              <div className="relative w-full aspect-[1/1] overflow-hidden bg-gray-200 dark:bg-gray-800">
                <img
                  src={album.image}
                  alt={album.title}
                  className="w-full h-full object-cover object-center transition-transform duration-300 ease-in-out hover:scale-105"
                  draggable="false"
                />
              </div>
              <div className="p-4">
                <h3 className="text-xl font-semibold text-[var(--text-color)] mb-1">
                  {album.title}
                </h3>
                <p className="text-sm opacity-80 text-[var(--text-color)]">
                  {album.artist} — {album.year}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Модальное окно */}
      {openAlbum && (
        <div
          className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 animate-fadeIn"
          onClick={() => setOpenAlbum(null)}
        >
          <div
            className="album-modal p-8 rounded-2xl shadow-2xl max-w-lg w-[90%] relative animate-fadeInUp"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={openAlbum.image}
              alt={openAlbum.title}
              className="w-full h-64 object-cover rounded-lg mb-4"
            />

            <h3 className="text-2xl font-semibold mb-2 text-[var(--text-color)]">
              {openAlbum.title}
            </h3>
            <p className="mb-4 opacity-80 text-[var(--text-color)]">
              {openAlbum.artist} — {openAlbum.year}
            </p>

            {openAlbum.tracks && openAlbum.tracks.length > 0 && (
              <>
                <h4 className="font-semibold mb-2 text-[var(--accent-color)]">
                  {t("tracklist")}
                </h4>
                <ul className="list-disc pl-5 mb-4 space-y-1 text-sm text-[var(--text-color)]">
                  {openAlbum.tracks.map((track, i) => (
                    <li key={i}>{track}</li>
                  ))}
                </ul>
              </>
            )}

            {openAlbum.intro && (
              <audio controls className="w-full mb-4">
                <source src={openAlbum.intro} type="audio/mpeg" />
              </audio>
            )}

            {user &&
              (isFavorite(openAlbum.id) ? (
                <button
                  onClick={() => handleRemoveFavorite(openAlbum.id)}
                  className="bg-red-500 text-white px-4 py-2 rounded-xl mt-4 hover:opacity-90 transition"
                >
                  {t("removeFromFavorites")}
                </button>
              ) : (
                <button
                  onClick={() => handleAddFavorite(openAlbum.id)}
                  className="bg-green-500 text-white px-4 py-2 rounded-xl mt-4 hover:opacity-90 transition"
                >
                  {t("addToFavorites")}
                </button>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
