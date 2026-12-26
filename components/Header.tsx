"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";

export default function Header() {
  // The home page and the agent area bring their own.
  const path = usePathname();
  if (path === "/" || path.startsWith("/agent")) return null;
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-ink/10 bg-plaster/90 backdrop-blur">
      <div className="wrap flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-display text-2xl">
          <img src="/images/logo.png" alt="The Propertist logo" width={32} height={32} />
          The Propertist
        </Link>
        <nav className="flex items-center gap-6 text-sm font-medium">
          <Link href="/properties" className="hover:text-brass">All Properties</Link>
          <Link href="/#homes" className="hover:text-brass">Homes</Link>
          <Link href="/#enquire" className="rounded-full border border-ink/30 px-4 py-2 hover:border-ink">Enquire</Link>
        </nav>
      </div>
    </header>
  );
}
