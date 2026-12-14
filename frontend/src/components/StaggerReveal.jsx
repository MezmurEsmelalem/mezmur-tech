import { Children } from "react";
import Reveal from "./Reveal";

/** Applies a small, bounded reveal delay across a list of child items. */
export default function StaggerReveal({
  as: Element = "div",
  className = "",
  itemClassName = "",
  step = 70,
  children,
  ...props
}) {
  return (
    <Element className={className} {...props}>
      {Children.map(children, (child, index) => (
        <Reveal key={child?.key ?? index} delay={index * step} className={itemClassName}>
          {child}
        </Reveal>
      ))}
    </Element>
  );
}
