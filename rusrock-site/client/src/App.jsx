import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Albums from "./pages/Albums";
import Interviews from "./pages/Interviews";
import Reviews from "./pages/Reviews";
import Profile from "./pages/Profile";
import Header from "./components/Header";
import Footer from "./components/Footer";
import { UserProvider } from "./context/UserContext"; // 🟢 добавили
import { I18nProvider } from "./context/I18nContext";
import { NotificationProvider } from "./context/NotificationContext";
import Admin from "./pages/Admin";

export default function App() {
  return (
    <I18nProvider>
      <UserProvider> {/* 🟢 оборачиваем всё приложение */}
        <NotificationProvider>
          <div
            className="min-h-screen flex flex-col font-sans transition-colors duration-500"
            style={{
              backgroundColor: "var(--bg-color)",
              color: "var(--text-color)",
            }}
          >
            <Header />

            <main className="flex-1 p-6 transition-all duration-500">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/albums" element={<Albums />} />
                <Route path="/interviews" element={<Interviews />} />
                <Route path="/reviews" element={<Reviews />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/admin" element={<Admin />} />
              </Routes>
            </main>

            <Footer />
          </div>
        </NotificationProvider>
      </UserProvider>
    </I18nProvider>
  );
}
