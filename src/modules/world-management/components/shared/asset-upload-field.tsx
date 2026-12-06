"use client";

import { useRef, useState, useTransition } from "react";
import { uploadWorldAssetAction } from "@/modules/world-management/server/upload";
import { MediaLibraryDialog } from "./media-library-dialog";

export function AssetUploadField({
  folder,
  label = "Upload",
  accept = "image/*,audio/*",
  onUploaded,
}: {
  folder: string;
  label?: string;
  accept?: string;
  onUploaded: (url: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <MediaLibraryDialog
        folder={folder}
        open={open}
        onClose={() => setOpen(false)}
        onSelect={onUploaded}
      />
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          setError(null);
          startTransition(async () => {
            try {
              const fd = new FormData();
              fd.set("file", file);
              fd.set("folder", folder);
              const res = await uploadWorldAssetAction(fd);
              onUploaded(res.url);
              if (inputRef.current) inputRef.current.value = "";
            } catch (err) {
              setError(err instanceof Error ? err.message : "Upload failed");
            }
          });
        }}
      />
      <button
        type="button"
        disabled={pending}
        onClick={() => inputRef.current?.click()}
        className="rounded-xl border border-[var(--line)] px-3 py-2 text-xs font-semibold disabled:opacity-60"
      >
        {pending ? "Uploading..." : label}
      </button>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-xl border border-[var(--line)] px-3 py-2 text-xs font-semibold"
      >
        Browse Library
      </button>
      {error && <span className="text-xs text-red-600">{error}</span>}
    </div>
  );
}
