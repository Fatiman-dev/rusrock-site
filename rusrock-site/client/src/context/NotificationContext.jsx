import React, { createContext, useContext, useState, useCallback } from "react";
import { useI18n } from "./I18nContext";

const NotificationContext = createContext();

export function NotificationProvider({ children }) {
  const [messages, setMessages] = useState([]); // {id, message, type, leaving}
  const [confirmState, setConfirmState] = useState(null);
  const { t } = useI18n();

  const notify = useCallback((message, type = "info", timeout = 3000) => {
    const id = Date.now() + Math.random();
    setMessages((prev) => [...prev, { id, message, type, leaving: false }]);

    if (timeout && timeout > 0) {
      const fadeDuration = 300;
      const fadeTime = Math.max(0, timeout - fadeDuration);

      // Запускаем плавное исчезновение
      setTimeout(() => {
        setMessages((prev) =>
          prev.map((m) => (m.id === id ? { ...m, leaving: true } : m))
        );
      }, fadeTime);

      // Удаляем после анимации
      setTimeout(() => {
        setMessages((prev) => prev.filter((m) => m.id !== id));
      }, timeout);
    }
  }, []);

  const confirm = useCallback((message) => {
    return new Promise((resolve) => {
      setConfirmState({ message, resolve });
    });
  }, []);

  const handleConfirm = (result) => {
    if (confirmState?.resolve) {
      confirmState.resolve(result);
    }
    setConfirmState(null);
  };

  return (
    <NotificationContext.Provider value={{ notify, confirm }}>
      {children}

      {/* Тосты */}
      <div className="fixed top-20 right-4 z-50 space-y-2">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`px-4 py-2 rounded-xl shadow-lg text-sm border-l-4 transition-opacity duration-300 ${
              m.leaving ? "opacity-0" : "opacity-100"
            }`}
            style={{
              backgroundColor: "var(--toast-bg)",
              color: "var(--toast-text)",
              borderLeftColor:
                m.type === "success"
                  ? "var(--success-color)"
                  : m.type === "error"
                  ? "var(--error-color)"
                  : "var(--accent-color)",
            }}
          >
            {m.message}
          </div>
        ))}
      </div>

      {/* Центрированное подтверждение */}
      {confirmState && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60">
          <div
            className="p-6 rounded-2xl shadow-2xl max-w-sm w-[90%]"
            style={{ backgroundColor: "var(--toast-bg)", color: "var(--toast-text)" }}
          >
            <p className="mb-6">{confirmState.message}</p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => handleConfirm(false)}
                className="px-4 py-2 rounded-xl bg-[var(--input-bg)] hover:opacity-80 transition"
                style={{ color: "var(--toast-text)" }}
              >
                {t("cancel")}
              </button>
              <button
                onClick={() => handleConfirm(true)}
                className="px-4 py-2 rounded-xl bg-[var(--accent-color)] hover:opacity-90 transition"
                style={{ color: "var(--card-bg)" }}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  return useContext(NotificationContext);
}

