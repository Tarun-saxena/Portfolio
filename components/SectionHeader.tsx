import React from "react";
import Link from "next/link";

interface SectionHeaderProps {
  title: string;
  href?: string;
  linkLabel?: string;
  description?: string;
  id?: string;
  external?: boolean;
}

export function SectionHeader({
  title,
  href,
  linkLabel = "See all",
  description,
  id,
  external = false,
}: SectionHeaderProps) {
  const linkClass =
    "text-[length:var(--text-meta)] text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors shrink-0";

  return (
    <div className="mb-6">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id={id} className="section-heading">
          {title}
        </h2>

        {href &&
          (external ? (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
            >
              {linkLabel} -&gt;
            </a>
          ) : (
            <Link href={href} className={linkClass}>
              {linkLabel} -&gt;
            </Link>
          ))}
      </div>

      {description && (
        <p className="mt-[6px] text-[length:var(--text-meta)] leading-[1.5] text-[var(--color-text-muted)]">
          {description}
        </p>
      )}
    </div>
  );
}
