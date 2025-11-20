import React, { useEffect, useState } from "react";
import { useI18n } from "../context/I18nContext";

export default function Home() {
  const { t } = useI18n();

  useEffect(() => {
    const canvas = document.getElementById("music-bg");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let notes = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    for (let i = 0; i < 50; i++) {
      notes.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        speed: 0.1 + Math.random(),
        size: 16 + Math.random() * 8,
        char: ["♩", "♪", "♫", "♬"][Math.floor(Math.random() * 4)],
        opacity: 0.4 + Math.random() * 0.6,
      });
    }

    function draw() {
      const isDark = document.body.dataset.theme === "dark";
      ctx.fillStyle = isDark ? "#1a2233" : "#ffffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      notes.forEach((note) => {
        ctx.font = `${note.size}px 'Segoe UI Emoji'`;
        ctx.fillStyle = isDark ? `rgba(255,255,255,${note.opacity})` : `rgba(0,0,0,${note.opacity})`;
        ctx.fillText(note.char, note.x, note.y);
        note.y += note.speed;
        if (note.y > canvas.height + 30) {
          note.y = -30;
          note.x = Math.random() * canvas.width;
        }
      });

      requestAnimationFrame(draw);
    }

    draw();

    return () => window.removeEventListener("resize", resize);
  }, []);

  const eras = [
    {
      period: t("era1960"),
      title: t("eraBirth"),
      description: t("eraDescription1"),
      bands: ["Сокол", "Скифы", "Аргонавты"],
      videoId: "Ug7nJpHuwLk",
    },
    {
      period: t("era1980"),
      title: t("eraGolden"),
      description: t("eraDescription2"),
      bands: ["Кино", "ДДТ", "Алиса", "Наутилус Помпилиус", "Ария"],
      videoId: "Z44rvFNZhNM",
    },
    {
      period: t("era1990"),
      title: t("eraChange"),
      description: t("eraDescription3"),
      bands: ["Земфира", "Сплин", "Би-2", "Звери", "Мумий Тролль"],
      videoId: "S9dbbaDsSxU",
    },
    {
      period: t("era2000"),
      title: t("eraModern"),
      description: t("eraDescription4"),
      bands: ["Ленинград", "Звери", "Сплин", "Би-2"],
      videoId: "0EqwY4d8XKs",
    },
  ];

  return (
    <div className="w-full">
      {/* Hero секция */}
      <div className="relative w-full h-screen overflow-hidden">
        <canvas
          id="music-bg"
          className="absolute top-0 left-0 w-full h-full -z-10"
        ></canvas>

        <div className="relative flex flex-col items-center justify-center h-full text-center px-6">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 text-[var(--accent-color)] animate-fadeIn">
            {t("homeTitle")}
          </h1>
          <p className="max-w-2xl text-lg leading-relaxed text-[var(--text-color)] animate-fadeInUp">
            {t("homeText1")}
          </p>
          <p className="max-w-2xl text-lg mt-4 leading-relaxed text-[var(--text-color)] animate-fadeInUp">
            {t("homeText2")} <strong>Кино</strong>, <strong>ДДТ</strong>, <strong>Алиса</strong>,
            <strong> Наутилус Помпилиус</strong> {t("homeText3")}
          </p>
          <div className="mt-8 animate-fadeInUp">
            <button
              onClick={() => {
                document.getElementById("history")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="text-[var(--accent-color)] hover:opacity-80 transition-all animate-bounce"
              style={{ fontSize: "3rem" }}
              aria-label="Scroll to history"
            >
              ↓
            </button>
          </div>
        </div>
      </div>

      {/* История русского рока */}
      <section id="history" className="py-16 px-6 bg-[var(--bg-color)]">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-12 text-[var(--accent-color)]">
            {t("historyTitle")}
          </h2>

          {/* Таймлайн */}
          <div className="relative">
            {/* Вертикальная линия таймлайна */}
            <div className="absolute left-8 top-0 bottom-0 w-1 bg-[var(--accent-color)] opacity-30 hidden md:block"></div>

            {/* Эпохи */}
            <div className="space-y-12">
              {eras.map((era, index) => {
                const isEven = index % 2 === 0;
                return (
                  <div
                    key={index}
                    className="relative flex flex-col md:flex-row gap-8 items-start"
                  >
                    {/* Точка на таймлайне */}
                    <div className="absolute left-6 w-4 h-4 bg-[var(--accent-color)] rounded-full hidden md:block"></div>

                    {/* Карточка эпохи - чередуется слева/справа */}
                    {isEven ? (
                      <>
                        <div className="flex-1 bg-[var(--card-bg)] p-6 rounded-2xl shadow-lg transition-all hover:shadow-xl">
                          <div className="flex items-center justify-between mb-4">
                            <span className="text-sm font-semibold text-[var(--accent-color)]">
                              {era.period}
                            </span>
                            <h3 className="text-2xl font-bold text-[var(--text-color)]">{era.title}</h3>
                          </div>
                          <p className="text-[var(--text-color)] opacity-90 mb-4">{era.description}</p>
                          <div className="flex flex-wrap gap-2">
                            {era.bands.map((band, i) => (
                              <span
                                key={i}
                                className="bg-[var(--input-bg)] text-[var(--text-color)] px-3 py-1 rounded-full text-sm"
                              >
                                {band}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Видео справа */}
                        <div className="flex-1">
                          <div className="bg-[var(--card-bg)] p-4 rounded-2xl shadow-lg">
                            <h4 className="text-xl font-semibold mb-4 text-[var(--text-color)]">
                              {t("videoEra")}
                            </h4>
                            <div className="relative w-full" style={{ paddingBottom: "56.25%" }}>
                              <iframe
                                className="absolute top-0 left-0 w-full h-full rounded-lg"
                                src={`https://www.youtube.com/embed/${era.videoId}`}
                                title="YouTube video player"
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                              ></iframe>
                            </div>
                          </div>
                        </div>
                      </>
                    ) : (
                      <>
                        {/* Видео слева */}
                        <div className="flex-1">
                          <div className="bg-[var(--card-bg)] p-4 rounded-2xl shadow-lg">
                            <h4 className="text-xl font-semibold mb-4 text-[var(--text-color)]">
                              {t("videoEra")}
                            </h4>
                            <div className="relative w-full" style={{ paddingBottom: "56.25%" }}>
                              <iframe
                                className="absolute top-0 left-0 w-full h-full rounded-lg"
                                src={`https://www.youtube.com/embed/${era.videoId}`}
                                title="YouTube video player"
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                              ></iframe>
                            </div>
                          </div>
                        </div>

                        {/* Карточка эпохи справа */}
                        <div className="flex-1 bg-[var(--card-bg)] p-6 rounded-2xl shadow-lg transition-all hover:shadow-xl">
                          <div className="flex items-center justify-between mb-4">
                            <span className="text-sm font-semibold text-[var(--accent-color)]">
                              {era.period}
                            </span>
                            <h3 className="text-2xl font-bold text-[var(--text-color)]">{era.title}</h3>
                          </div>
                          <p className="text-[var(--text-color)] opacity-90 mb-4">{era.description}</p>
                          <div className="flex flex-wrap gap-2">
                            {era.bands.map((band, i) => (
                              <span
                                key={i}
                                className="bg-[var(--input-bg)] text-[var(--text-color)] px-3 py-1 rounded-full text-sm"
                              >
                                {band}
                              </span>
                            ))}
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Видео галерея */}
      <section className="py-16 px-6 bg-[var(--bg-color)]">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-12 text-[var(--accent-color)]">
            {t("legendaryPerformances")}
          </h2>
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-[var(--card-bg)] p-4 rounded-2xl shadow-lg">
              <h4 className="text-xl font-semibold mb-4 text-[var(--text-color)]">
                Кино — Война (1988)
              </h4>
              <div className="relative w-full" style={{ paddingBottom: "56.25%" }}>
                <iframe
                  className="absolute top-0 left-0 w-full h-full rounded-lg"
                  src="https://www.youtube.com/embed/MHot3BJT1Jc?list=RDMHot3BJT1Jc&start_radio=1"
                  title="Кино"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              </div>
            </div>
            <div className="bg-[var(--card-bg)] p-4 rounded-2xl shadow-lg">
              <h4 className="text-xl font-semibold mb-4 text-[var(--text-color)]">
                ДДТ — Концерт (1992)
              </h4>
              <div className="relative w-full" style={{ paddingBottom: "56.25%" }}>
                <iframe
                  className="absolute top-0 left-0 w-full h-full rounded-lg"
                  src="https://www.youtube.com/embed/xV7xFpl5Blc?list=RDxV7xFpl5Blc&start_radio=1"
                  title="ДДТ"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
