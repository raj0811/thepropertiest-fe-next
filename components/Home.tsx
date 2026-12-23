"use client";

import { useState } from "react";
import Hero from "./Hero";
import Browse from "./Browse";
import PlanExplorer from "./PlanExplorer";
import Steps from "./Steps";
import EnquiryForm from "./EnquiryForm";
import { emptyFilters, type Filters, type Property } from "@/lib/properties";

export default function Home({ initial }: { initial: { items: Property[]; hasMore: boolean } | null }) {
  const [filters, setFilters] = useState<Filters>(emptyFilters);

  const pickSize = (bhk: string) => {
    setFilters({ ...emptyFilters, bhk });
    document.getElementById("homes")?.scrollIntoView();
  };

  return (
    <main>
      <Hero />
      <Browse initial={initial} filters={filters} onChange={setFilters} />
      <PlanExplorer onPick={pickSize} />
      <Steps />
      <section id="enquire" className="scroll-mt-16 border-t border-ink/15 py-24">
        <div className="wrap grid gap-12 lg:grid-cols-[2fr_3fr]">
          <div>
            <h2 className="text-4xl sm:text-6xl">Tell us what you’re after</h2>
            <p className="mt-4 max-w-sm text-lg text-ink/70">Nothing listed fits yet? Describe the home you want.</p>
          </div>
          <EnquiryForm />
        </div>
      </section>
    </main>
  );
}
