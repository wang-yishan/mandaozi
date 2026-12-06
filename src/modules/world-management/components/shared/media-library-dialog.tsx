"use client";

import { useEffect, useState, useTransition } from "react";
import { listWorldAssetsAction } from "@/modules/world-management/server/upload";

export function MediaLibraryDialog({
  folder,
  open,
  onClose,
  onSelect,
}: {
  folder: string;
  open: boolean;
  onClose: () => void;
  onSelect: (url: string) => void;
}) {
  const [pending, startTransition] = useTransition();
  const [items, setItems] = useState<
    { name: string; url: string; path: string }[]
  >([]);
  const [configured, setConfigured] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    startTransition(async () => {
      try {
        const res = await listWorldAssetsAction(folder);
        setConfigured(res.configured);
        setItems(res.items);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load media");
      }
    });
  }, [open, folder]);

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="max-h-[80vh] w-full max-w-2xl overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)] shadow-xl">
        <div className="flex items-center justify-between border-b border-[var(--line)] p-4">
          <div>
            <h3 className="font-bold">Media Library</h3>
            <p className="text-xs text-[var(--muted)]">{folder}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[var(--line)] px-3 py-1.5 text-sm"
          >
            Close
          </button>
        </div>
        <div className="overflow-auto p-4">
          {pending && <p className="text-sm text-[var(--muted)]">Loading...</p>}
          {error && <p className="text-sm text-red-600">{error}</p>}
          {!pending && !configured && (
            <p className="text-sm text-[var(--muted)]">
              File uploads are disabled in this deployment. Configure external
              storage to enable uploads.
            </p>
          )}
          {!pending && configured && items.length === 0 && (
            <p className="text-sm text-[var(--muted)]">
              No assets found in this folder.
            </p>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            {items.map((item) => (
              <button
                key={item.path}
                type="button"
                onClick={() => {
                  onSelect(item.url);
                  onClose();
                }}
                className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-3 text-left hover:border-[var(--primary)]/40"
              >
                {/\.(png|jpg|jpeg|gif|webp|svg)$/i.test(item.name) ? (
                  <img
                    src={item.url}
                    alt={item.name}
                    className="mb-2 h-28 w-full rounded-lg object-cover"
                  />
                ) : (
                  <div className="mb-2 grid h-28 place-items-center rounded-lg bg-[var(--surface)] text-xs text-[var(--muted)]">
                    Audio/Media
                  </div>
                )}
                <p className="truncate text-xs font-semibold">{item.name}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
