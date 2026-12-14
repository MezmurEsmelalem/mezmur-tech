import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useAuth } from "../context/useAuth";
import Button from "./ui/Button";
import {
  announceMobileMenuOpen,
  MOBILE_MENU_OPEN_EVENT,
} from "./mobileMenuEvents";

const links = [
  { label: "About", to: "/abouts" },
  { label: "Projects", to: "/projects" },
  { label: "Skills", to: "/skills" },
  { label: "Services", to: "/services" },
  { label: "Writing", to: "/blogs" },
];

function NavigationLink({ link, onClick, mobile = false }) {
  return (
    <NavLink
      to={link.to}
      onClick={onClick}
      className={({ isActive }) =>
        `relative rounded-control px-3 py-2 text-small transition-opacity duration-fast ${
          isActive ? "text-text-primary" : "text-text-secondary hover:text-text-primary"
        } ${mobile ? "block text-center text-h4" : ""}`
      }
    >
      {({ isActive }) => (
        <>
          {link.label}
          {isActive && (
            <span
              aria-hidden="true"
              className={`absolute bg-accent ${mobile ? "bottom-0 left-1/2 h-0.5 w-5 -translate-x-1/2" : "-bottom-1 left-3 right-3 h-px"}`}
            />
          )}
        </>
      )}
    </NavLink>
  );
}

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user, loading, logout } = useAuth();
  const isAdminRoute = pathname.startsWith("/admin");

  useEffect(() => {
    let frame = 0;
    const updateScrollState = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setScrolled(window.scrollY > 8));
    };

    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateScrollState);
    };
  }, []);

  useEffect(() => {
    const handleOtherMenuOpen = (event) => {
      if (event.detail !== "public") setMenuOpen(false);
    };

    window.addEventListener(MOBILE_MENU_OPEN_EVENT, handleOtherMenuOpen);
    return () => window.removeEventListener(MOBILE_MENU_OPEN_EVENT, handleOtherMenuOpen);
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;
    document.body.style.overflow = "hidden";
    menuRef.current?.querySelector("button, a")?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        return;
      }

      if (event.key !== "Tab") return;

      const focusable = menuRef.current?.querySelectorAll(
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
  }, [menuOpen]);

  const handleLogout = async () => {
    await logout();
    navigate("/admin/login");
    setMenuOpen(false);
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 h-16 border-b transition-opacity duration-base ${
        scrolled
          ? "border-border-subtle bg-background-base/80 backdrop-blur-xl"
          : "border-transparent bg-transparent"
      }`}
    >
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-full max-w-content items-center justify-between px-container"
      >
        <Link
          to="/"
          aria-label="Mezmur Tech home"
          className="flex shrink-0 items-center gap-2 text-text-primary"
        >
          <span
            aria-hidden="true"
            className="grid h-7 w-7 place-items-center rounded-control border border-border-strong text-caption font-semibold"
          >
            M
          </span>
          <span className="text-small font-medium tracking-tight">Mezmur Tech</span>
        </Link>

        <div className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 md:flex">
          {links.map((link) => (
            <NavigationLink key={link.to} link={link} />
          ))}
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <Button as={Link} to="/contact" size="sm">
            Contact
          </Button>
          {!loading && (
            <Button
              as={Link}
              to={user ? "/admin/dashboard" : "/admin/login"}
              variant="ghost"
              size="sm"
              aria-current={user && isAdminRoute ? "page" : undefined}
              className={user && isAdminRoute ? "!text-text-primary" : ""}
            >
              {user ? "Dashboard" : "Login"}
              {user && isAdminRoute && (
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-pill bg-accent" />
              )}
            </Button>
          )}
          {!loading && user && (
            <Button onClick={handleLogout} variant="ghost" size="sm">
              Log out
            </Button>
          )}
        </div>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="md:hidden"
          onClick={() => {
            announceMobileMenuOpen("public");
            setMenuOpen(true);
          }}
          aria-label="Open navigation menu"
          aria-haspopup="dialog"
          aria-expanded={menuOpen}
        >
          <Menu aria-hidden="true" size={20} />
        </Button>
      </nav>

      {menuOpen && (
        <div
          id="mobile-navigation"
          ref={menuRef}
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className="fixed inset-0 z-[60] flex min-h-screen flex-col bg-background-base px-container pb-8 pt-5 md:hidden"
        >
          <div className="flex items-center justify-between">
            <Link to="/" onClick={closeMenu} className="text-small font-medium">
              Mezmur Tech
            </Link>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={closeMenu}
              aria-label="Close navigation menu"
            >
              <X aria-hidden="true" size={22} />
            </Button>
          </div>

          <div className="flex flex-1 flex-col items-center justify-center gap-5">
            <NavigationLink link={{ label: "Home", to: "/" }} onClick={closeMenu} mobile />
            {links.map((link) => (
              <NavigationLink key={link.to} link={link} onClick={closeMenu} mobile />
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <Button as={Link} to="/contact" size="lg" onClick={closeMenu} className="flex-1">
              Contact
            </Button>
            {!loading && (
              <Button
                as={Link}
                to={user ? "/admin/dashboard" : "/admin/login"}
                variant="ghost"
                size="lg"
                onClick={closeMenu}
              >
                {user ? "Dashboard" : "Login"}
                {user && isAdminRoute && (
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-pill bg-accent" />
                )}
              </Button>
            )}
            {!loading && user && (
              <Button variant="ghost" onClick={handleLogout}>
                Log out
              </Button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
