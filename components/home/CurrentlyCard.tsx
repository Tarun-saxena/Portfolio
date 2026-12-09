import React from "react";
import Image from "next/image";
import { CURRENTLY } from "@/content/currently";

const CARD_TRANSFORMS = [
  "-rotate-6 translate-x-0 translate-y-2 z-10 group-hover:-translate-x-1.5 group-hover:-rotate-9",
  "rotate-2 translate-x-7 -translate-y-0.5 z-20 group-hover:translate-y-0",
  "rotate-6 translate-x-14 translate-y-2 z-30 group-hover:translate-x-16 group-hover:rotate-9",
];

export function CurrentlyCard() {
  return (
    <section aria-labelledby="currently-heading">
      <div className="group bg-[var(--color-card-soft)] rounded-xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="min-w-0">
            <h2
              id="currently-heading"
              className="text-[1rem] font-medium tracking-[-0.01em] text-[var(--color-text)]"
            >
              Currently
            </h2>

            <dl className="mt-3 space-y-1.5 text-[0.92rem]">
              {CURRENTLY.items.map((item) => (
                <div
                  key={item.label}
                  className="flex flex-wrap items-baseline gap-x-1.5 leading-snug"
                >
                  <dt className="text-[var(--color-text-muted)]">
                    {item.label}:
                  </dt>
                  <dd className="text-[var(--color-text)]">{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div
            className="relative w-[144px] h-[88px] shrink-0 self-start sm:self-center"
            aria-hidden="true"
          >
            {CURRENTLY.images.slice(0, 3).map((img, index) => (
              <div
                key={img.src}
                className={`absolute top-0 left-0 w-[82px] h-[62px] rounded-lg overflow-hidden shadow-sm transition-transform duration-200 ${CARD_TRANSFORMS[index] ?? ""}`}
              >
                <Image
                  src={img.src}
                  alt={img.alt}
                  width={160}
                  height={120}
                  unoptimized
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="mt-5 flex items-center gap-2 text-[0.8rem] text-[var(--color-text-muted)]">
          <span
            className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"
            aria-hidden="true"
          />
          <span>Last updated - {CURRENTLY.lastUpdated}</span>
        </div>
      </div>
    </section>
  );
}

export default CurrentlyCard;
