import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import AdminDashboard from "./pages/AdminDashboard";
import Projects from "./pages/Projects";
import Skills from "./pages/Skills";
import Contact from "./pages/Contact";
import Blogs from "./pages/Blogs";
import Services from "./pages/Services";
import About from "./pages/About";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";
import NotFound from "./pages/NotFound";
import StyleGuide from "./pages/StyleGuide";

import Navbar from "./components/Navbar";
import AdminLayout from "./components/AdminLayout";
import BackToTop from "./components/BackToTop";
import Footer from "./components/Footer";
import ScrollToTop from "./components/ScrollToTop";
import ScrollToBottom from "./components/ScrollToBottom";
import ScrollProgress from "./components/ScrollProgress";
import ProtectedRoute from "./components/ProtectedRoute";
import { useAuth } from "./context/useAuth";

import ProjectsManager from "./admin/ProjectsManager";
import SkillsManager from "./admin/SkillsManager";
import MessagesManager from "./admin/MessagesManager";
import BlogsManager from "./admin/BlogsManager";
import AboutManager from "./admin/AboutManager";
import ServicesManager from "./admin/ServicesManager";

function AdminPage({ children }) {
  return (
    <ProtectedRoute>
      <AdminLayout>{children}</AdminLayout>
    </ProtectedRoute>
  );
}

function AppRoutes() {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith("/admin");
  const isHome = pathname === "/";
  const isAdminLogin = pathname === "/admin/login";
  const { user, loading } = useAuth();
  const hideFooter = isAdmin && !isAdminLogin && (loading || Boolean(user));

  return (
    <div className="min-h-screen flex flex-col bg-background-base text-text-primary">
      <ScrollToTop />
      <ScrollProgress />
      <Navbar />
      {!isAdmin && !isHome && <ScrollToBottom />}
      <main
        className={`flex-grow ${isAdmin && !isAdminLogin ? "bg-background-base" : ""} ${!isHome ? "pt-16" : ""}`}
      >
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/skills" element={<Skills />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/blogs" element={<Blogs />} />
          <Route path="/admin/login" element={<Login />} />
          <Route path="/services" element={<Services />} />
          <Route path="/abouts" element={<About />} />
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<TermsOfService />} />
          <Route path="/styleguide" element={<StyleGuide />} />
          <Route
            path="/admin/dashboard"
            element={<AdminPage><AdminDashboard /></AdminPage>}
          />
          <Route
            path="/admin/projects"
            element={<AdminPage><ProjectsManager /></AdminPage>}
          />
          <Route
            path="/admin/skills"
            element={<AdminPage><SkillsManager /></AdminPage>}
          />
          <Route
            path="/admin/blogs"
            element={<AdminPage><BlogsManager /></AdminPage>}
          />
          <Route
            path="/admin/messages"
            element={<AdminPage><MessagesManager /></AdminPage>}
          />
          <Route
            path="/admin/services"
            element={<AdminPage><ServicesManager /></AdminPage>}
          />
          <Route
            path="/admin/abouts"
            element={<AdminPage><AboutManager /></AdminPage>}
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {hideFooter && <BackToTop />}
      {!hideFooter && <Footer />}
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
