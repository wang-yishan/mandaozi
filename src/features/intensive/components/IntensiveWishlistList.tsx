import type { IntensiveWishlistEntryView } from "@/app/actions/intensive";

type Props = {
  entries: IntensiveWishlistEntryView[];
  highlightId?: string | null;
};

function initial(name: string): string {
  const trimmed = name.trim();
  return trimmed.length > 0 ? trimmed.charAt(0).toUpperCase() : "?";
}

/**
 * Flat wishlist matching the standalone Kelas Intensive prototype design,
 * fed by real Drizzle `intensive_registrations` rows.
 */
export function IntensiveWishlistList({ entries, highlightId }: Props) {
  return (
    <div className="panel wishlist">
      <div className="wishlist-head">
        <h3>Wishlist pendaftar</h3>
        <span className="count">{entries.length} pendaftar</span>
      </div>

      {entries.length === 0 ? (
        <div className="empty">
          <div className="empty-icon" aria-hidden="true">
            ✎
          </div>
          <strong>Belum ada pendaftar</strong>
          <p>Jadilah salah satu yang pertama bergabung.</p>
        </div>
      ) : (
        <div>
          {entries.map((entry) => {
            const isHighlighted = entry.id === highlightId;
            return (
              <div
                className={`wishlist-entry${isHighlighted ? " is-highlighted" : ""}`}
                key={entry.id}
              >
                <div className="entry-avatar" aria-hidden="true">
                  {initial(entry.fullName)}
                </div>
                <div>
                  <div className="entry-name">
                    {entry.fullName}
                    {isHighlighted ? (
                      <span className="entry-badge">Baru saja</span>
                    ) : null}
                  </div>
                  <div className="entry-meta">
                    Usia {entry.age} · Wishlist kelas
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
