import { PageSubnav } from "@/components/layout/page-subnav";
import { Card } from "@/components/ui/card";

export default function PlayerAvatarPage() {
  return (
    <section className="max-w-[900px] mx-auto space-y-4">
      <div>
        <h1 className="text-[28px] font-black">Player Avatar</h1>
        <p className="text-[var(--muted)]">
          Lihat progres, level, clan, dan capaian belajarmu di satu tempat.
        </p>
      </div>
      <PageSubnav />

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-5 space-y-3">
          <div className="text-sm font-bold text-[var(--muted)]">Level & Progress</div>
          <div className="flex items-end gap-3">
            <div className="text-4xl font-black">Lv. 1</div>
            <div className="text-sm text-[var(--muted)] pb-1">Pemula</div>
          </div>
          <div className="h-2 rounded-full bg-[var(--bg)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--primary)]"
              style={{ width: "0%" }}
            />
          </div>
          <p className="text-xs text-[var(--muted)]">
            Placeholder — progres XP dan level pemain akan tampil di sini.
          </p>
        </Card>

        <Card className="p-5 space-y-3">
          <div className="text-sm font-bold text-[var(--muted)]">Clan</div>
          <div className="text-2xl font-black">Belum bergabung</div>
          <p className="text-sm text-[var(--muted)]">
            Placeholder — nama clan dan informasi komunitas akan tampil di sini.
          </p>
        </Card>

        <Card className="p-5 space-y-3">
          <div className="text-sm font-bold text-[var(--muted)]">Capaian HSK</div>
          <div className="text-2xl font-black">HSK -</div>
          <p className="text-sm text-[var(--muted)]">
            Placeholder — capaian level HSK pemain akan tampil di sini.
          </p>
        </Card>

        <Card className="p-5 space-y-3">
          <div className="text-sm font-bold text-[var(--muted)]">Pencapaian</div>
          <div className="text-2xl font-black">0 Badge</div>
          <p className="text-sm text-[var(--muted)]">
            Placeholder — ringkasan pencapaian dan badge pemain akan tampil di sini.
          </p>
        </Card>
      </div>
    </section>
  );
}
