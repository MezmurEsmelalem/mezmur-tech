import { Link } from "react-router-dom";
import { FaGithub, FaLinkedin, FaTelegramPlane } from "react-icons/fa";
import Container from "./ui/Container";

const navigation = [
  { label: "About", to: "/abouts" },
  { label: "Projects", to: "/projects" },
  { label: "Skills", to: "/skills" },
  { label: "Services", to: "/services" },
  { label: "Writing", to: "/blogs" },
  { label: "Contact", to: "/contact" },
];

const socialLinks = [
  {
    label: "GitHub",
    href: "https://github.com/MezmurEsmelalem",
    icon: FaGithub,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/mezmur-esmelalem-231860416",
    icon: FaLinkedin,
  },
  {
    label: "Telegram",
    href: "https://t.me/mezmur_tech",
    icon: FaTelegramPlane,
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-border-subtle bg-background-base">
      <Container className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Link to="/" className="text-small font-medium text-text-primary">
            Mezmur Tech
          </Link>
          <p className="mt-3 max-w-xs text-small text-text-secondary">
            Thoughtful digital products, built for the web.
          </p>
        </div>

        <div>
          <h2 className="text-caption font-medium text-text-primary">Explore</h2>
          <ul className="mt-4 space-y-2">
            {navigation.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="text-small text-text-secondary transition-opacity hover:text-text-primary"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-caption font-medium text-text-primary">Connect</h2>
          <ul className="mt-4 space-y-3">
            <li>
              <a
                href="mailto:mezmurbusiness@gmail.com"
                className="text-small text-text-secondary transition-opacity hover:text-text-primary"
              >
                Email
              </a>
            </li>
            {socialLinks.map(({ label, href, icon: Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-small text-text-secondary transition-opacity hover:text-text-primary"
                >
                  <Icon aria-hidden="true" size={15} />
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-caption font-medium text-text-primary">Legal</h2>
          <ul className="mt-4 space-y-2">
            <li>
              <Link
                to="/privacy"
                className="text-small text-text-secondary transition-opacity hover:text-text-primary"
              >
                Privacy
              </Link>
            </li>
            <li>
              <Link
                to="/terms"
                className="text-small text-text-secondary transition-opacity hover:text-text-primary"
              >
                Terms
              </Link>
            </li>
          </ul>
        </div>
      </Container>

      <Container className="border-t border-border-subtle py-5">
        <p className="text-caption text-text-muted">
          © {new Date().getFullYear()} Mezmur Tech
        </p>
      </Container>
    </footer>
  );
}
