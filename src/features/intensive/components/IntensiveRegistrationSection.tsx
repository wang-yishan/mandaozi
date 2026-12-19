"use client";

import { useState } from "react";
import type { UpcomingClassOption } from "@mandaozi/business/classes";
import {
  IntensiveRegistrationForm,
  type IntensiveRegistrationSuccess,
} from "./IntensiveRegistrationForm";
import { IntensiveRegistrationCard } from "./IntensiveRegistrationCard";

type Props = {
  initialReferralCode?: string;
  initialInterestedClassId?: string;
  upcomingClasses: UpcomingClassOption[];
};

export function IntensiveRegistrationSection({
  initialReferralCode,
  initialInterestedClassId,
  upcomingClasses,
}: Props) {
  const [registration, setRegistration] =
    useState<IntensiveRegistrationSuccess | null>(null);

  function handleRegistered(entry: IntensiveRegistrationSuccess) {
    setRegistration(entry);

    if (window.matchMedia("(max-width: 800px)").matches) {
      window.setTimeout(() => {
        document
          .getElementById("registration-card")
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

      <aside className="side" id="registration-card">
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

        {registration ? (
          <IntensiveRegistrationCard data={registration} />
        ) : (
          <div className="panel registration-card-placeholder">
            <div className="registration-card-placeholder__icon" aria-hidden="true">
              文
            </div>
            <h3 className="side-title">Kartu pendaftaran</h3>
            <p className="registration-card-placeholder__text">
              Setelah kamu mendaftar, kartu pendaftaranmu akan muncul di sini
              dan bisa diunduh sebagai gambar.
            </p>
          </div>
        )}
      </aside>
    </section>
  );
}
