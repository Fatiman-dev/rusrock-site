import React, { useContext, useEffect, useState } from "react";
import { UserContext } from "../context/UserContext";
import { getUsers, deleteUser, getReviews, adminAddReview, adminDeleteReview, getAlbums, adminAddAlbum, adminUpdateAlbum, adminDeleteAlbum, adminUploadAudio } from "../api";
import { useI18n } from "../context/I18nContext";
import { useNotification } from "../context/NotificationContext";

export default function Admin() {
  const { user } = useContext(UserContext);
  const { t } = useI18n();
  const { notify, confirm } = useNotification();
  const [activeModule, setActiveModule] = useState("users"); // users, albums, reviews
  const [users, setUsers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [form, setForm] = useState({ album_id: "", text: "", rating: 10 });
  const [albumForm, setAlbumForm] = useState({ title: "", artist: "", year: "", image: "", intro: "", tracks: "" });
  const [editingAlbum, setEditingAlbum] = useState(null);
  const [audioFile, setAudioFile] = useState(null);
  const [uploadingAudio, setUploadingAudio] = useState(false);

  useEffect(() => {
    if (user?.role !== "admin") return;
    loadData();
  }, [user]);

  const loadData = async () => {
    try {
      const [u, r, a] = await Promise.all([getUsers(user.id), getReviews(), getAlbums()]);
      setUsers(u);
      setReviews(r);
      setAlbums(a);
    } catch (err) {
      console.error("Ошибка загрузки данных:", err);
    }
  };

  if (!user || user.role !== "admin") {
    return <div className="p-6 text-[var(--text-color)]">{t("accessDenied")}</div>;
  }

  const handleDeleteUser = async (id) => {
    if (id === user.id) return;
    const ok = await confirm(t("confirmDeleteUser"));
    if (!ok) return;
    const res = await deleteUser(id, user.id);
    if (res.success) {
      setUsers(users.filter((u) => u.id !== id));
      notify(t("notifUserDeleted"), "success");
    } else {
      notify(res.error || t("notifUserDeleteError"), "error");
    }
  };

  const handleAddReview = async () => {
    const text = (form.text || "").trim();
    const albumId = Number(form.album_id);
    const rating = Math.min(10, Math.max(1, Number(form.rating) || 1));

    if (!Number.isInteger(albumId) || albumId <= 0) {
      notify(t("albumIdError"), "error");
      return;
    }
    if (text.length < 5 || text.length > 2000) {
      notify(t("reviewLengthError"), "error");
      return;
    }

    const res = await adminAddReview(albumId, text, rating, user.id);
    if (res.success) {
      setForm({ album_id: "", text: "", rating: 10 });
      await loadData();
      notify(t("notifAdminReviewAdded"), "success");
    } else {
      notify(res.error || t("notifAdminReviewAddError"), "error");
    }
  };

  const handleDeleteReview = async (id) => {
    const res = await adminDeleteReview(id, user.id);
    if (res.success) {
      setReviews(reviews.filter((rv) => rv.id !== id));
      notify(t("notifAdminReviewDeleted"), "success");
    } else {
      notify(res.error || t("notifAdminReviewDeleteError"), "error");
    }
  };

  // Управление альбомами
  const handleAudioUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingAudio(true);
    try {
      const res = await adminUploadAudio(file, user.id);
      if (res.success) {
        setAlbumForm({ ...albumForm, intro: res.path });
        notify(t("audioUploaded"), "success");
      } else {
        notify(t("audioUploadError"), "error");
      }
    } catch (err) {
      notify(t("audioUploadError"), "error");
    } finally {
      setUploadingAudio(false);
      e.target.value = ""; // Сброс input
    }
  };

  const handleAddAlbum = async () => {
    if (!albumForm.title || !albumForm.artist || !albumForm.year) return;
    const tracks = albumForm.tracks.split("\n").filter(t => t.trim());
    const res = await adminAddAlbum({
      ...albumForm,
      year: Number(albumForm.year),
      tracks: tracks
    }, user.id);
    if (res.success) {
      setAlbumForm({ title: "", artist: "", year: "", image: "", intro: "", tracks: "" });
      setAudioFile(null);
      await loadData();
      notify(t("notifAlbumAdminAdded"), "success");
    } else {
      notify(res.error || t("notifAlbumAdminAddError"), "error");
    }
  };

  const handleUpdateAlbum = async () => {
    if (!editingAlbum) return;
    const tracks = albumForm.tracks.split("\n").filter(t => t.trim());
    const res = await adminUpdateAlbum(editingAlbum.id, {
      ...albumForm,
      year: Number(albumForm.year),
      tracks: tracks
    }, user.id);
    if (res.success) {
      setEditingAlbum(null);
      setAlbumForm({ title: "", artist: "", year: "", image: "", intro: "", tracks: "" });
      setAudioFile(null);
      await loadData();
      notify(t("notifAlbumAdminUpdated"), "success");
    } else {
      notify(res.error || t("notifAlbumAdminUpdateError"), "error");
    }
  };

  const handleDeleteAlbum = async (id) => {
    const ok = await confirm(t("deleteAlbumConfirm"));
    if (!ok) return;
    const res = await adminDeleteAlbum(id, user.id);
    if (res.success) {
      setAlbums(albums.filter((a) => a.id !== id));
    }
  };

  const startEditAlbum = (album) => {
    setEditingAlbum(album);
    setAlbumForm({
      title: album.title,
      artist: album.artist,
      year: album.year,
      image: album.image,
      intro: album.intro || "",
      tracks: Array.isArray(album.tracks) ? album.tracks.join("\n") : ""
    });
    setAudioFile(null);
  };

  const renderUsersModule = () => (
    <section className="bg-[var(--card-bg)] p-5 rounded-2xl shadow">
      <h2 className="text-2xl font-bold mb-4 text-[var(--accent-color)]">{t("users")}</h2>
      <ul className="space-y-2">
        {users.map((u) => (
          <li key={u.id} className="flex items-center justify-between bg-[var(--input-bg)] p-3 rounded-lg">
            <span className="text-[var(--text-color)]">{u.name || u.email} ({u.role})</span>
            {u.id !== user.id && (
              <button
                onClick={() => handleDeleteUser(u.id)}
                className="bg-red-500 text-white px-3 py-1 rounded hover:opacity-90 transition"
              >
                ✕
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );

  const renderAlbumsModule = () => (
    <section className="bg-[var(--card-bg)] p-5 rounded-2xl shadow">
      <h2 className="text-2xl font-bold mb-4 text-[var(--accent-color)]">{t("adminAlbums")}</h2>
      
      {/* Форма добавления/редактирования */}
      <div className="grid gap-3 mb-4 bg-[var(--input-bg)] p-4 rounded-lg">
        <input
          type="text"
          placeholder={t("albumTitle")}
          value={albumForm.title}
          onChange={(e) => setAlbumForm({ ...albumForm, title: e.target.value })}
          className="w-full p-3 rounded-xl bg-[var(--card-bg)] text-[var(--text-color)] outline-none"
          style={{ color: "var(--text-color)", backgroundColor: "var(--card-bg)" }}
        />
        <input
          type="text"
          placeholder={t("artist")}
          value={albumForm.artist}
          onChange={(e) => setAlbumForm({ ...albumForm, artist: e.target.value })}
          className="w-full p-3 rounded-xl bg-[var(--card-bg)] text-[var(--text-color)] outline-none"
          style={{ color: "var(--text-color)", backgroundColor: "var(--card-bg)" }}
        />
        <input
          type="number"
          placeholder={t("yearLabel")}
          value={albumForm.year}
          min={1950}
          max={2100}
          onChange={(e) => {
            const n = Number(e.target.value);
            if (!Number.isInteger(n)) {
              setAlbumForm({ ...albumForm, year: "" });
              return;
            }
            const clamped = Math.min(2100, Math.max(1950, n));
            setAlbumForm({ ...albumForm, year: clamped });
          }}
        />
        <input
          type="text"
          placeholder={t("imageUrl")}
          value={albumForm.image}
          onChange={(e) => setAlbumForm({ ...albumForm, image: e.target.value })}
          className="w-full p-3 rounded-xl bg-[var(--card-bg)] text-[var(--text-color)] outline-none"
          style={{ color: "var(--text-color)", backgroundColor: "var(--card-bg)" }}
        />
        
        {/* Загрузка аудио файла */}
        <div>
          <label className="block mb-2 text-[var(--text-color)]">{t("audioFile")}</label>
          <label htmlFor="audio-upload-input" className="block cursor-pointer">
            <input
              type="file"
              accept="audio/*"
              onChange={handleAudioUpload}
              disabled={uploadingAudio}
              className="hidden"
              id="audio-upload-input"
            />
            <span 
              className="inline-block bg-[var(--accent-color)] text-white px-4 py-2 rounded-xl cursor-pointer hover:opacity-90 transition font-semibold shadow-lg hover:shadow-xl"
              style={{ backgroundColor: "var(--accent-color)", color: "white" }}
            >
              {t("selectFile")}
            </span>
            {!albumForm.intro && (
              <span className="ml-3 text-[var(--text-color)] opacity-70">{t("noFileSelected")}</span>
            )}
          </label>
          {albumForm.intro && (
            <p className="mt-2 text-sm text-[var(--text-color)] opacity-70">
              {t("audioUploaded")}: {albumForm.intro}
            </p>
          )}
        </div>

        <textarea
          placeholder={t("tracksList")}
          value={albumForm.tracks}
          onChange={(e) => setAlbumForm({ ...albumForm, tracks: e.target.value })}
          className="w-full p-3 rounded-xl bg-[var(--card-bg)] text-[var(--text-color)] outline-none"
          rows={4}
          style={{ color: "var(--text-color)", backgroundColor: "var(--card-bg)" }}
        />
        <div className="flex gap-2">
          {editingAlbum ? (
            <>
              <button
                onClick={handleUpdateAlbum}
                className="bg-green-500 text-white px-4 py-2 rounded-xl hover:opacity-90 transition"
              >
                {t("saveChanges")}
              </button>
              <button
                onClick={() => {
                  setEditingAlbum(null);
                  setAlbumForm({ title: "", artist: "", year: "", image: "", intro: "", tracks: "" });
                  setAudioFile(null);
                }}
                className="bg-gray-500 text-white px-4 py-2 rounded-xl hover:opacity-90 transition"
              >
                {t("cancel")}
              </button>
            </>
          ) : (
            <button
              onClick={handleAddAlbum}
              className="bg-[var(--accent-color)] text-[var(--card-bg)] px-4 py-2 rounded-xl hover:opacity-90 transition font-semibold shadow-lg hover:shadow-xl"
            >
              {t("addAlbum")}
            </button>
          )}
        </div>
      </div>

      {/* Список альбомов */}
      <div className="space-y-2 max-h-[50vh] overflow-auto">
        {albums.map((album) => (
          <div key={album.id} className="flex items-center justify-between bg-[var(--input-bg)] p-3 rounded-lg">
            <div className="flex-1">
              <div className="font-semibold text-[var(--text-color)]">{album.title}</div>
              <div className="text-sm text-[var(--text-color)] opacity-70">{album.artist} — {album.year}</div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => startEditAlbum(album)}
                className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:opacity-90 transition"
              >
                ✏️
              </button>
              <button
                onClick={() => handleDeleteAlbum(album.id)}
                className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:opacity-90 transition"
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );

  const renderReviewsModule = () => (
    <section className="bg-[var(--card-bg)] p-5 rounded-2xl shadow">
      <h2 className="text-2xl font-bold mb-4 text-[var(--accent-color)]">{t("reviewsTitle")}</h2>
      <div className="grid gap-3 mb-4">
        <input
          type="number"
          placeholder={t("albumId")}
          value={form.album_id}
          onChange={(e) => setForm({ ...form, album_id: e.target.value })}
          className="w-full p-3 rounded-xl bg-[var(--input-bg)] text-[var(--text-color)] outline-none"
          style={{ color: "var(--text-color)", backgroundColor: "var(--input-bg)" }}
        />
        <textarea
          placeholder={t("reviewTextPlaceholder")}
          value={form.text}
          onChange={(e) => setForm({ ...form, text: e.target.value })}
          className="w-full p-3 rounded-xl bg-[var(--input-bg)] text-[var(--text-color)] outline-none"
          rows={3}
          style={{ color: "var(--text-color)", backgroundColor: "var(--input-bg)" }}
        />
        <input
          type="number"
          min={1}
          max={10}
          value={form.rating}
          onChange={(e) => {
            const n = Number(e.target.value);
            if (Number.isNaN(n)) return;
            const clamped = Math.min(10, Math.max(1, n));
            setForm({ ...form, rating: clamped });
          }}
          className="w-full p-3 rounded-xl bg-[var(--input-bg)] text-[var(--text-color)] outline-none"
          placeholder={t("ratingPlaceholder")}
          style={{ color: "var(--text-color)", backgroundColor: "var(--input-bg)" }}
        />
        <button
          onClick={handleAddReview}
          className="bg-[var(--accent-color)] text-[var(--card-bg)] px-4 py-2 rounded-xl hover:opacity-90 transition font-semibold shadow-lg hover:shadow-xl"
          style={{ width: "auto", display: "inline-block" }}
        >
          {t("addReviewButton")}
        </button>
      </div>

      <div className="space-y-3 max-h-[50vh] overflow-auto">
        {reviews.map((r) => (
          <div key={r.id} className="relative bg-[var(--input-bg)] p-3 rounded-lg">
            <div className="font-semibold text-[var(--text-color)]">{r.album}</div>
            <div className="text-sm opacity-90 text-[var(--text-color)]">{r.text}</div>
            <div className="text-sm text-[var(--text-color)]">{r.author} · {r.rating}/10</div>
            <button
              onClick={() => handleDeleteReview(r.id)}
              className="absolute top-2 right-2 bg-red-500 text-white rounded-full px-2 py-1 text-xs hover:opacity-90 transition"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </section>
  );

  return (
    <div className="p-6 flex gap-6">
      {/* Боковое меню */}
      <aside className="w-64 flex-shrink-0">
        <div className="bg-[var(--card-bg)] p-4 rounded-2xl shadow-lg sticky top-6">
          <h3 className="text-xl font-bold mb-4 text-[var(--accent-color)]">{t("adminPanel")}</h3>
          <nav className="space-y-2">
            <button
              onClick={() => setActiveModule("users")}
              className={`w-full text-left px-4 py-3 rounded-xl transition ${
                activeModule === "users"
                  ? "bg-[var(--accent-color)] text-white"
                  : "bg-[var(--input-bg)] text-[var(--text-color)] hover:opacity-90"
              }`}
              style={{
                color: activeModule === "users" ? "white" : "var(--text-color)",
                backgroundColor: activeModule === "users" ? "var(--accent-color)" : "var(--input-bg)"
              }}
            >
              {t("adminUsers")}
            </button>
            <button
              onClick={() => setActiveModule("albums")}
              className={`w-full text-left px-4 py-3 rounded-xl transition ${
                activeModule === "albums"
                  ? "bg-[var(--accent-color)] text-white"
                  : "bg-[var(--input-bg)] text-[var(--text-color)] hover:opacity-90"
              }`}
              style={{
                color: activeModule === "albums" ? "white" : "var(--text-color)",
                backgroundColor: activeModule === "albums" ? "var(--accent-color)" : "var(--input-bg)"
              }}
            >
              {t("adminAlbums")}
            </button>
            <button
              onClick={() => setActiveModule("reviews")}
              className={`w-full text-left px-4 py-3 rounded-xl transition ${
                activeModule === "reviews"
                  ? "bg-[var(--accent-color)] text-white"
                  : "bg-[var(--input-bg)] text-[var(--text-color)] hover:opacity-90"
              }`}
              style={{
                color: activeModule === "reviews" ? "white" : "var(--text-color)",
                backgroundColor: activeModule === "reviews" ? "var(--accent-color)" : "var(--input-bg)"
              }}
            >
              {t("adminReviews")}
            </button>
          </nav>
        </div>
      </aside>

      {/* Контент */}
      <main className="flex-1">
        {activeModule === "users" && renderUsersModule()}
        {activeModule === "albums" && renderAlbumsModule()}
        {activeModule === "reviews" && renderReviewsModule()}
      </main>
    </div>
  );
}
