import { useCallback, useEffect, useRef, useState } from "react";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Menu,
  MessageSquare,
  PanelsTopLeft,
  Settings,
  UserRound,
  X,
  Wrench,
} from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";
import api from "../api/axios";
import echo from "../echo";
import { useAuth } from "../context/useAuth";
import Button from "./ui/Button";
import {
  announceMobileMenuOpen,
  MOBILE_MENU_OPEN_EVENT,
} from "./mobileMenuEvents";

const navigation = [
  { label: "Overview", to: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Projects", to: "/admin/projects", icon: PanelsTopLeft },
  { label: "Skills", to: "/admin/skills", icon: Wrench },
  { label: "Blogs", to: "/admin/blogs", icon: BookOpen },
  { label: "Messages", to: "/admin/messages", icon: MessageSquare },
  { label: "Services", to: "/admin/services", icon: Settings },
  { label: "About", to: "/admin/abouts", icon: UserRound },
];

const pageTitles = {
  "/admin/dashboard": "Overview",
  "/admin/projects": "Projects",
  "/admin/skills": "Skills",
  "/admin/blogs": "Blogs",
  "/admin/messages": "Messages",
  "/admin/services": "Services",
  "/admin/abouts": "About",
};

function AdminLayout({ children }) {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(null);
  const sidebarRef = useRef(null);
  const pageTitle = pageTitles[pathname] || "Admin";

  const refreshUnread = useCallback(() => {
    api
      .get("/api/messages")
      .then((response) => {
        if (Array.isArray(response.data)) {
          setUnreadCount(
            response.data.filter((message) => message.status === "Unread").length,
          );
        }
      })
      .catch(() => setUnreadCount(null));
  }, []);

  useEffect(() => {
    document.title = `${pageTitle} | Admin | Mezmur Tech`;
  }, [pageTitle]);

  const closeMobileMenu = useCallback(() => setMobileOpen(false), []);

  useEffect(() => {
    refreshUnread();
  }, [pathname, refreshUnread]);

  useEffect(() => {
    const channel = echo.private("admin.messages");
    channel.listen(".new-message", refreshUnread);
    return () => {
      channel.stopListening(".new-message", refreshUnread);
      echo.leave("admin.messages");
    };
  }, [refreshUnread]);

  useEffect(() => {
    const handleOtherMenuOpen = (event) => {
      if (event.detail !== "admin") setMobileOpen(false);
    };
    window.addEventListener(MOBILE_MENU_OPEN_EVENT, handleOtherMenuOpen);
    return () => window.removeEventListener(MOBILE_MENU_OPEN_EVENT, handleOtherMenuOpen);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;
    document.body.style.overflow = "hidden";
    sidebarRef.current?.querySelector("button, a")?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closeMobileMenu();
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = sidebarRef.current?.querySelectorAll(
        'a[href], button:not([disabled])',
      );
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, [closeMobileMenu, mobileOpen]);

  const openMobileMenu = () => {
    announceMobileMenuOpen("admin");
    setMobileOpen(true);
  };

  return (
    <div className="admin-area relative flex min-h-[calc(100vh-4rem)] min-w-0 bg-background-base">
      {mobileOpen && (
        <button
          type="button"
          aria-label="Dismiss admin menu"
          className="fixed inset-x-0 bottom-0 top-16 z-40 bg-background-base/80 backdrop-blur-sm md:hidden"
          onClick={closeMobileMenu}
        />
      )}

      <aside
        ref={sidebarRef}
        id="admin-sidebar"
        aria-label="Admin navigation"
        className={`fixed bottom-0 left-0 top-16 z-50 flex h-[calc(100vh-4rem)] flex-col border-r border-border-subtle bg-background-base transition-transform duration-base ease-standard motion-reduce:transition-none md:sticky md:top-16 md:z-10 md:translate-x-0 ${
          collapsed ? "md:w-20" : "md:w-64"
        } ${mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}
      >
        <div className="flex items-center justify-between border-b border-border-subtle p-3 md:justify-end">
          {!collapsed && <span className="px-2 text-caption text-text-secondary md:hidden">Admin menu</span>}
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="md:hidden"
              onClick={closeMobileMenu}
              aria-label="Close admin menu"
            >
              <X aria-hidden="true" size={18} />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="hidden md:inline-flex"
              onClick={() => setCollapsed((value) => !value)}
              aria-label={collapsed ? "Expand admin sidebar" : "Collapse admin sidebar"}
              aria-expanded={!collapsed}
            >
              {collapsed ? (
                <ChevronRight aria-hidden="true" size={18} />
              ) : (
                <ChevronLeft aria-hidden="true" size={18} />
              )}
            </Button>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {navigation.map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={closeMobileMenu}
              title={collapsed ? label : undefined}
              aria-label={label}
              className={({ isActive }) =>
                `flex min-h-11 items-center gap-3 rounded-control px-3 text-small transition-opacity ${
                  isActive
                    ? "bg-surface-card text-text-primary"
                    : "text-text-secondary hover:bg-surface-card hover:text-text-primary"
                } ${collapsed ? "md:justify-center md:px-0" : ""}`
              }
            >
              <Icon aria-hidden="true" size={18} className="shrink-0" />
              <span className={collapsed ? "md:sr-only" : ""}>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-border-subtle p-4">
          <div className={`flex min-w-0 items-center gap-3 ${collapsed ? "md:justify-center" : ""}`}>
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-pill border border-border-strong text-small font-medium text-text-primary">
              {user?.name?.charAt(0)?.toUpperCase() || "A"}
            </span>
            <div className={`min-w-0 ${collapsed ? "md:sr-only" : ""}`}>
              <p className="truncate text-small text-text-primary">{user?.name || "Admin"}</p>
              <p className="truncate text-caption text-text-secondary">{user?.email || ""}</p>
            </div>
          </div>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-16 z-30 flex min-h-16 flex-wrap items-center justify-between gap-3 border-b border-border-subtle bg-background-base/90 px-container py-3 backdrop-blur-xl">
          <div className="flex min-w-0 items-center gap-3">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="md:hidden"
              onClick={openMobileMenu}
              aria-label="Open admin menu"
              aria-haspopup="dialog"
              aria-expanded={mobileOpen}
              aria-controls="admin-sidebar"
            >
              <Menu aria-hidden="true" size={17} />
              <span>Admin menu</span>
            </Button>
            <div className="min-w-0">
              <p className="truncate text-h4">{pageTitle}</p>
              <p className="truncate text-caption text-text-secondary">
                Admin <span aria-hidden="true">/</span> {pageTitle}
              </p>
            </div>
          </div>
          <NavLink
            to="/admin/messages"
            aria-label={`Messages${unreadCount ? `, ${unreadCount} unread` : ""}`}
            aria-current={pathname === "/admin/messages" ? "page" : undefined}
            className="relative inline-flex min-h-10 items-center gap-2 rounded-control border border-border-subtle px-3 text-small text-text-secondary hover:border-border-strong hover:text-text-primary focus-visible:ring-2 focus-visible:ring-accent"
          >
            <MessageSquare aria-hidden="true" size={16} />
            <span className="hidden sm:inline">Messages</span>
            {unreadCount > 0 && (
              <span className="grid min-h-5 min-w-5 place-items-center rounded-pill border border-accent bg-accent-soft px-1 text-caption text-text-primary">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </NavLink>
        </header>
        <div className="admin-content min-w-0 p-4 sm:p-6">{children}</div>
      </div>
    </div>
  );
}

export default AdminLayout;
