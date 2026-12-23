"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";

export default function Footer() {
  // The home page and the agent area bring their own.
  const path = usePathname();
  if (path === "/" || path.startsWith("/agent")) return null;
  return (
    <footer className="bg-ink text-plaster">
      <div className="wrap flex flex-col gap-6 py-14 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="flex items-center gap-3 font-display text-4xl text-plaster">
            <img src="/images/logo.png" alt="" width={40} height={40} />
            The Propertist
          </p>
          <p className="mt-2 max-w-sm text-plaster/70">Homes to buy, rent and lease, listed by the agents who show them.</p>
        </div>
        <nav className="flex gap-6 text-sm">
          <Link href="/#homes" className="hover:text-brass">Homes</Link>
          <Link href="/#enquire" className="hover:text-brass">Enquire</Link>
        </nav>
      </div>
    </footer>
  );
}
