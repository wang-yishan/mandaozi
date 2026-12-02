"use client";

import { useState } from "react";
import type { IntensiveWishlistEntryView } from "@/app/actions/intensive";
import type { UpcomingClassOption } from "@/modules/classes/types";
import {
  IntensiveRegistrationForm,
  type IntensiveRegistrationSuccess,
} from "./IntensiveRegistrationForm";
import { IntensiveWishlistList } from "./IntensiveWishlistList";

type Props = {
  initialReferralCode?: string;
  initialInterestedClassId?: string;
  initialEntries: IntensiveWishlistEntryView[];
  upcomingClasses: UpcomingClassOption[];
};

export function IntensiveRegistrationSection({
  initialReferralCode,
  initialInterestedClassId,
  initialEntries,
  upcomingClasses,
}: Props) {
  const [entries, setEntries] =
    useState<IntensiveWishlistEntryView[]>(initialEntries);
  const [highlightId, setHighlightId] = useState<string | null>(null);

  function handleRegistered(entry: IntensiveRegistrationSuccess) {
    const nextEntry: IntensiveWishlistEntryView = {
      id: entry.id,
      fullName: entry.fullName,
      age: entry.age,
      batchNumber: entry.batchNumber,
    };
    setEntries((prev) => [nextEntry, ...prev]);
    setHighlightId(entry.id);

    if (window.matchMedia("(max-width: 800px)").matches) {
      window.setTimeout(() => {
        document
          .getElementById("intensive-wishlist")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
    }
  }

  return (
    <section className="main-grid">
      <div className="panel form-panel" id="daftar">
        <IntensiveRegistrationForm
          key={initialInterestedClassId ?? "no-class"}
          initialReferralCode={initialReferralCode}
          initialInterestedClassId={initialInterestedClassId}
          onRegistered={handleRegistered}
          upcomingClasses={upcomingClasses}
        />
      </div>

      <aside className="side" id="intensive-wishlist">
        <div className="panel benefit-panel">
          <h3 className="side-title">Kenapa ikut kelas intensive?</h3>
          <div className="benefit">
            <div className="benefit-icon" aria-hidden="true">
              ◎
            </div>
            <div>
              <strong>Belajar lebih terarah</strong>
              <p>
                Ikuti proses belajar dengan tujuan dan alur yang lebih jelas.
              </p>
            </div>
          </div>
          <div className="benefit">
            <div className="benefit-icon" aria-hidden="true">
              ✧
            </div>
            <div>
              <strong>Fokus pada progres</strong>
              <p>Bangun kebiasaan dan tingkatkan kemampuan secara bertahap.</p>
            </div>
          </div>
          <div className="benefit">
            <div className="benefit-icon" aria-hidden="true">
              ⌘
            </div>
            <div>
              <strong>Didampingi instructor</strong>
              <p>Dapatkan arahan selama mengikuti program pembelajaran.</p>
            </div>
          </div>
        </div>

        <IntensiveWishlistList entries={entries} highlightId={highlightId} />
      </aside>
    </section>
  );
}
