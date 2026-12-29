"use client";

import { Marquee } from "@/components/theme";
import { LandingChatBubble } from "./chat-bubble";
import { LandingCommunity } from "./community";
import { LandingCta } from "./cta";
import { MARQUEE_ITEMS } from "./data";
import { LandingFaq } from "./faq";
import { LandingFooter } from "./footer";
import { LandingHeader } from "./header";
import { LandingHero } from "./hero";
import { LandingIntensive } from "./intensive";
import { LandingNewsletter } from "./newsletter";
import { LandingPlayground } from "./playground";
import { LandingWhy } from "./why";

export function LandingPage() {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <LandingHeader />
      <main>
        <LandingHero />
        <Marquee items={[...MARQUEE_ITEMS]} />
        <LandingWhy />
        <LandingPlayground />
        <LandingIntensive />
        <LandingCommunity />
        <LandingFaq />
        <LandingCta />
        <section
          id="newsletter"
          className="mx-auto max-w-2xl px-4 pb-16 pt-4 sm:px-6"
        >
          <LandingNewsletter />
        </section>
      </main>
      <LandingFooter />
      <LandingChatBubble />
    </div>
  );
}
