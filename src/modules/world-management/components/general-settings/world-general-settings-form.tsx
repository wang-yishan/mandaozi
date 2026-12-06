"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import Swal from "sweetalert2";
import { AssetUploadField } from "@/modules/world-management/components/shared/asset-upload-field";
import { ColorInput } from "@/modules/world-management/components/shared/color-input";
import { CoverGradientPicker } from "@/modules/world-management/components/shared/cover-gradient-picker";
import { updateWorldGeneralAdminAction } from "@/modules/world-management/server/actions";
import type { CmsWorld } from "@/modules/world-management/types/cms";

export function WorldGeneralSettingsForm({ world }: { world: CmsWorld }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    name: world.name,
    slug: world.slug,
    subtitle: world.subtitle,
    theme: world.theme,
    description: world.description,
    coverGradient: world.coverGradient,
    coverAccent: world.coverAccent,
    icon: world.icon,
    mapImageUrl: world.mapImageUrl ?? "",
    order: world.order,
    totalExp: world.totalExp,
    unlockRequirementsJson: JSON.stringify(
      world.unlockRequirements ?? [],
      null,
      2,
    ),
    completionRequirementsJson: JSON.stringify(
      world.completionRequirements ?? [],
      null,
      2,
    ),
  });

  return (
    <form
      className="space-y-4 rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)]"
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        setSaved(false);
        startTransition(async () => {
          try {
            const unlockRequirements = JSON.parse(
              form.unlockRequirementsJson || "[]",
            );
            const completionRequirements = JSON.parse(
              form.completionRequirementsJson || "[]",
            );
            await updateWorldGeneralAdminAction(world.id, {
              name: form.name,
              slug: form.slug,
              subtitle: form.subtitle,
              theme: form.theme,
              description: form.description,
              coverGradient: form.coverGradient,
              coverAccent: form.coverAccent,
              icon: form.icon,
              mapImageUrl: form.mapImageUrl || null,
              order: Number(form.order),
              totalExp: Number(form.totalExp),
              unlockRequirements,
              completionRequirements,
            });
            setSaved(true);
            await Swal.fire({
              icon: "success",
              title: "Saved",
              timer: 1500,
              showConfirmButton: false,
            });
            router.refresh();
          } catch (err) {
            const msg =
              err instanceof Error ? err.message : "Failed to save settings";
            setError(msg);
            await Swal.fire({
              icon: "error",
              title: "Submit failed",
              text: msg,
            });
          }
        });
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name">
          <input
            className={inputCls}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </Field>
        <Field label="Slug">
          <input
            className={inputCls}
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
          />
        </Field>
        <Field label="Subtitle">
          <input
            className={inputCls}
            value={form.subtitle}
            onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
          />
        </Field>
        <Field label="Theme">
          <input
            className={inputCls}
            value={form.theme}
            onChange={(e) => setForm({ ...form, theme: e.target.value })}
          />
        </Field>
      </div>
      <Field label="Description">
        <textarea
          className={`${inputCls} min-h-[100px]`}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-4">
        <Field label="Icon">
          <input
            className={inputCls}
            value={form.icon}
            onChange={(e) => setForm({ ...form, icon: e.target.value })}
          />
        </Field>
        <Field label="Order">
          <input
            type="number"
            className={inputCls}
            value={form.order}
            onChange={(e) =>
              setForm({ ...form, order: Number(e.target.value) })
            }
          />
        </Field>
        <Field label="Total EXP">
          <input
            type="number"
            className={inputCls}
            value={form.totalExp}
            onChange={(e) =>
              setForm({ ...form, totalExp: Number(e.target.value) })
            }
          />
        </Field>
        <ColorInput
          label="Accent"
          value={form.coverAccent}
          onChange={(coverAccent) => setForm({ ...form, coverAccent })}
        />
      </div>
      <Field label="Cover Gradient">
        <CoverGradientPicker
          value={form.coverGradient}
          onChange={(coverGradient) => setForm({ ...form, coverGradient })}
        />
      </Field>
      <Field label="Map Image URL">
        <div className="space-y-2">
          <input
            className={inputCls}
            value={form.mapImageUrl}
            onChange={(e) => setForm({ ...form, mapImageUrl: e.target.value })}
            placeholder="https://..."
          />
          <AssetUploadField
            folder={`worlds/${world.id}/map`}
            label="Upload Map Image"
            onUploaded={(url) => setForm((f) => ({ ...f, mapImageUrl: url }))}
          />
        </div>
      </Field>
      <div className="grid gap-4 lg:grid-cols-2">
        <Field label="Unlock Requirements (JSON)">
          <textarea
            className={`${inputCls} min-h-[180px] font-mono text-xs`}
            value={form.unlockRequirementsJson}
            onChange={(e) =>
              setForm({ ...form, unlockRequirementsJson: e.target.value })
            }
          />
        </Field>
        <Field label="Completion Requirements (JSON)">
          <textarea
            className={`${inputCls} min-h-[180px] font-mono text-xs`}
            value={form.completionRequirementsJson}
            onChange={(e) =>
              setForm({ ...form, completionRequirementsJson: e.target.value })
            }
          />
        </Field>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {saved && <p className="text-sm text-emerald-600">Settings saved.</p>}
      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[var(--primary)] px-4 py-2 text-sm font-bold text-white disabled:opacity-60"
      >
        {pending ? "Saving..." : "Save General Settings"}
      </button>
    </form>
  );
}

const inputCls =
  "w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm";

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1 text-sm">
      <span className="block font-semibold">{label}</span>
      {children}
    </div>
  );
}
