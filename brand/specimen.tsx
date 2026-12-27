import type { ReactNode } from "react";
import { Card } from "@holon-sh/ui/react";

export function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className="library-section"
      aria-labelledby={`${id}-title`}
    >
      <h2 id={`${id}-title`}>{title}</h2>
      {children}
    </section>
  );
}

export function Specimen({
  title,
  wide = false,
  className = "",
  children,
}: {
  title: string;
  wide?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Card
      as="section"
      aria-label={title}
      className={`specimen ${wide ? "wide" : ""} ${className}`}
    >
      <h3>{title}</h3>
      {children}
    </Card>
  );
}
