import { useEffect, useState } from "react";
import { FaArrowDown } from "react-icons/fa";

function ScrollToBottom() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const toggleVisibility = () => {
      const scrollPosition = window.innerHeight + window.scrollY;
      const pageHeight = document.documentElement.scrollHeight;

      setVisible(scrollPosition < pageHeight - 50);
    };

    window.addEventListener("scroll", toggleVisibility, { passive: true });
    toggleVisibility();

    return () => window.removeEventListener("scroll", toggleVisibility);
  }, []);

  const scrollToBottom = () => {
    window.scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  };

  return (
    visible && (
      <button
        onClick={scrollToBottom}
        aria-label="Scroll to bottom"
        className="fixed bottom-6 right-6 z-40 rounded-pill border border-border-subtle bg-background-raised p-3 text-text-secondary transition-opacity duration-fast hover:border-border-strong hover:text-text-primary focus-visible:ring-2 focus-visible:ring-accent"
      >
        <FaArrowDown aria-hidden="true" />
      </button>
    )
  );
}

export default ScrollToBottom;