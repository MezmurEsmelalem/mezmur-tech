import { useEffect, useRef } from "react";

/** A surface card with an optional restrained, keyboard-visible hover treatment. */
export default function Card({
  as: Element = "div",
  interactive = false,
  className = "",
  children,
  ...props
}) {
  const { onPointerMove, ...elementProps } = props;
  const frameRef = useRef(0);
  const interaction = interactive
    ? "relative overflow-hidden spotlight-card transition-opacity duration-base ease-standard hover:border-border-strong focus-visible:border-accent"
    : "";

  useEffect(
    () => () => cancelAnimationFrame(frameRef.current),
    [],
  );

  const handlePointerMove = (event) => {
    if (
      event.pointerType !== "touch" &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {
      const element = event.currentTarget;
      const { clientX, clientY } = event;
      cancelAnimationFrame(frameRef.current);
      frameRef.current = requestAnimationFrame(() => {
        const bounds = element.getBoundingClientRect();
        element.style.setProperty("--pointer-x", `${clientX - bounds.left}px`);
        element.style.setProperty("--pointer-y", `${clientY - bounds.top}px`);
      });
    }
    onPointerMove?.(event);
  };

  return (
    <Element
      className={`rounded-card border border-border-subtle bg-surface-card p-6 shadow-top ${interaction} ${className}`}
      {...elementProps}
      onPointerMove={interactive ? handlePointerMove : onPointerMove}
    >
      {children}
    </Element>
  );
}
