import React from "react";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";

export const metadata = {
  title: "Resume — Tarun Saxena",
  description: "Tarun Saxena's Resume - Full Stack Developer & DevOps Enthusiast",
};

export default function ResumePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Nav />
      <main className="editorial-container flex-1 space-y-6">
        <div className="flex items-baseline justify-between gap-4">
          <h1 className="text-[1.4rem] font-medium tracking-[-0.02em] text-[var(--color-text)]">
            Resume
          </h1>
          <div className="flex items-center gap-4 text-[0.9rem]">
            <a
              href="/Tarun_Saxena_Resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="editorial-link"
            >
              Open in new tab
            </a>
            <a
              href="/Tarun_Saxena_Resume.pdf"
              download="Tarun_Saxena_Resume.pdf"
              className="editorial-link"
            >
              Download PDF
            </a>
          </div>
        </div>

        <div className="w-full h-[760px] rounded-xl overflow-hidden bg-[var(--color-card-soft)]">
          <iframe
            src="/Tarun_Saxena_Resume.pdf#view=FitH"
            title="Tarun Saxena Resume"
            className="w-full h-full border-0"
          />
        </div>
      </main>
      <Footer />
    </div>
  );
}
