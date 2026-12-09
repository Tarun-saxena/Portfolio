import React from "react";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <Nav />
      <main className="editorial-container flex-1">
        <h1 className="text-[1.45rem] font-medium tracking-[-0.02em] text-[var(--color-text)]">
          Building backends that hold up in production
        </h1>
      </main>
      <Footer />
    </div>
  );
}
