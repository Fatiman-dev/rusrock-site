import { motion } from "framer-motion";
import { useI18n } from "../context/I18nContext";

const interviews = [
  {
    id: 1,
    musician: "Виктор Цой (Кино)",
    quote:
      "Музыка — это не просто звуки. Это способ сказать то, что словами не выразишь.",
    year: 1988,
  },
  {
    id: 2,
    musician: "Юрий Шевчук (ДДТ)",
    quote:
      "Я всегда пел про свободу, потому что без неё человек перестаёт быть человеком.",
    year: 1995,
  },
  {
    id: 3,
    musician: "Константин Кинчев (Алиса)",
    quote:
      "Рок — это путь сопротивления. Это не ради славы, а ради истины внутри себя.",
    year: 1990,
  },
];

export default function Interviews() {
  const { t } = useI18n();
  return (
    <div className="p-10 text-center">
      <h2 className="text-4xl font-bold mb-8 text-[var(--accent-color)]">
        {t("interviewsTitle")}
      </h2>
      <div className="space-y-6 max-w-3xl mx-auto">
        {interviews.map((i) => (
          <motion.div
            key={i.id}
            className="bg-[var(--card-bg)] p-6 rounded-2xl shadow-md hover:shadow-red-500/50"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h3 className="text-2xl font-semibold text-[var(--text-color)]">{i.musician}</h3>
            <p className="italic text-[var(--text-color)] opacity-90 mt-3">"{i.quote}"</p>
            <p className="text-[var(--text-color)] opacity-70 mt-2">({i.year}{t("year") !== "" ? " " + t("year") : ""})</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
