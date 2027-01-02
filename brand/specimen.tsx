import type { ReactNode } from "react";
import { Card } from "@holon-sh/design/react";

export function Specimen({
  title,
  className = "",
  children,
}: {
  title: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Card as="section" aria-label={title} className={`specimen ${className}`}>
      <h3>{title}</h3>
      {children}
    </Card>
  );
}
