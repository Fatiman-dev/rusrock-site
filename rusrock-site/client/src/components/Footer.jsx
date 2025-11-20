import { useI18n } from "../context/I18nContext";

export default function Footer() {
  const { t } = useI18n();
  return (
    <footer className="footer p-4 text-center mt-8 transition-colors duration-300">
      <p className="text-[var(--text-color)]">{t("footerCopyright")}</p>
    </footer>
  );
}


