import { useEffect, useRef, useState } from "react";

/** Reveals content once when it enters view; IntersectionObserver keeps scroll work off the main thread. */
export default function Reveal({
  as: Element = "div",
  className = "",
  delay = 0,
  children,
  ...props
}) {
  const [visible, setVisible] = useState(
    () =>
      typeof window === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window),
  );
  const elementRef = useRef(null);

  useEffect(() => {
    if (visible) return undefined;

    const element = elementRef.current;
    if (!element) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -32px 0px" },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <Element
      ref={elementRef}
      data-visible={visible}
      className={`reveal ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
      {...props}
    >
      {children}
    </Element>
  );
}
