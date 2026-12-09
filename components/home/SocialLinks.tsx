import React from "react";

const SOCIALS = [
  {
    label: "GitHub",
    href: "https://github.com/Tarun-saxena",
    external: true,
  },
  {
    label: "X",
    href: "https://x.com/Tarun__Saxena",
    external: true,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/tarun-saxena-aa46a523a/",
    external: true,
  },
  {
    label: "Email",
    href: "mailto:tarunsaxena1712@gmail.com",
    external: false,
  },
];

export function SocialLinks() {
  return (
    <p className="mt-3 text-[0.96rem] leading-[1.65] text-[var(--color-text-soft)]">
      Here are my socials &mdash;{" "}
      {SOCIALS.map((item, idx) => (
        <React.Fragment key={item.label}>
          {idx > 0 && (
            <span className="text-[var(--color-text-muted)]"> &middot; </span>
          )}
          <a
            href={item.href}
            {...(item.external
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {})}
            className="editorial-link"
          >
            {item.label}
          </a>
        </React.Fragment>
      ))}
      .
    </p>
  );
}
