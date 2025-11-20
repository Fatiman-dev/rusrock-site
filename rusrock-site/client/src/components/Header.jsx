import React, { useEffect, useState, useContext } from "react";
import { Link } from "react-router-dom";
import { UserContext } from "../context/UserContext";
import { useI18n } from "../context/I18nContext";

export default function Header() {
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "light");
  const { user } = useContext(UserContext);
  const { lang, setLang, t } = useI18n();

  useEffect(() => {
    document.body.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  return (
    <header className="sticky top-0 z-50 flex justify-between items-center p-4 shadow-md transition-all" style={{ backgroundColor: theme === "dark" ? "#1a2233" : "#ffffff" }}>
      <h1 className="text-2xl font-bold text-[var(--accent-color)] transition-colors">
        {t("siteTitle")}
      </h1>

      <nav className="flex gap-6 font-semibold text-[var(--text-color)]">
        <Link to="/">{t("navHome")}</Link>
        <Link to="/albums">{t("navAlbums")}</Link>
        <Link to="/reviews">{t("navReviews")}</Link>
        <Link to="/profile">{t("navProfile")}</Link>
        {user?.role === "admin" && (
          <Link to="/admin">{t("navAdmin")}</Link>
        )}
      </nav>

      <div className="flex items-center gap-3">
        <select
          value={lang}
          onChange={(e) => setLang(e.target.value)}
          className="px-2 py-2 rounded-lg bg-[var(--card-bg)] border border-[var(--accent-color)] text-[var(--text-color)] outline-none"
          style={{ color: "var(--text-color)" }}
        >
          <option value="ru" style={{ backgroundColor: "var(--card-bg)", color: "var(--text-color)" }}>RU</option>
          <option value="en" style={{ backgroundColor: "var(--card-bg)", color: "var(--text-color)" }}>EN</option>
        </select>
        <button
          onClick={() => setTheme(theme === "light" ? "dark" : "light")}
          className={`px-3 py-2 rounded-lg border border-[var(--accent-color)] text-[var(--accent-color)] transition ${
            theme === "light" 
              ? "hover:text-gray-500" 
              : "hover:bg-[var(--accent-color)] hover:text-white"
          }`}
        >
          {theme === "light" ? t("darkTheme") : t("lightTheme")}
        </button>
      </div>
    </header>
  );
}
