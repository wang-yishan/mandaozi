"use client";
import { useRouter } from "next/navigation";
import { useTranslation } from "@/i18n/hooks";
import { useState, useTransition } from "react";
import {
  setMaterialStatusAction,
  uploadClassMaterialAction,
} from "@/features/class-delivery/server/actions";

type Material = {
  id: string;
  title: string;
  materialType: string;
  status: string;
  fileUrl: string;
  lessonId: string | null;
  createdAt: string | Date;
};
const inputCls =
  "w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2.5 text-sm text-[var(--ink)] outline-none focus:border-[var(--primary)]";

export function ClassMaterialsManager({
  classId,
  initial,
}: {
  classId: string;
  initial: Material[];
}) {
  const t = useTranslation("classes");
  const router = useRouter();
  const [pending, start] = useTransition();
  const [items, setItems] = useState(initial);
  const [msg, setMsg] = useState<string | null>(null);

  function submit(formData: FormData) {
    setMsg(null);
    formData.set("classId", classId);
    start(async () => {
      try {
        const r = await uploadClassMaterialAction(formData);
        setItems((prev) => [r as any, ...prev]);
        router.refresh();
      } catch (e) {
        setMsg(e instanceof Error ? e.message : t("uploadFailed"));
      }
    });
  }

  function setStatus(
    materialId: string,
    status: "draft" | "published" | "archived",
  ) {
    setMsg(null);
    start(async () => {
      try {
        const r = await setMaterialStatusAction(materialId, classId, status);
        setItems((prev) =>
          prev.map((x) => (x.id === (r as any).id ? (r as any) : x)),
        );
        router.refresh();
      } catch (e) {
        setMsg(e instanceof Error ? e.message : t("failed"));
      }
    });
  }

  return (
    <div className="space-y-4 rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-4">
      <div>
        <h2 className="text-lg font-black text-[var(--ink)]">{t("materialsTitle")}</h2>
        <p className="text-sm text-[var(--muted)]">{t("materialsDesc")}</p>
      </div>
      {msg && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-700 dark:text-red-300">
          {msg}
        </div>
      )}
      <form
        action={submit}
        className="grid gap-3 rounded-xl border border-[var(--line)] p-3 sm:grid-cols-2"
      >
        <input
          name="title"
          className={inputCls}
          placeholder={t("materialTitlePlaceholder")}
          required
        />
        <input
          name="lessonId"
          className={inputCls}
          placeholder={t("lessonIdOptional")}
        />
        <select name="materialType" className={inputCls} defaultValue="file">
          <option value="file">file</option>
          <option value="link">link</option>
          <option value="video">video</option>
          <option value="document">document</option>
        </select>
        <input
          name="fileUrl"
          className={inputCls}
          placeholder={t("fileUrlOrUpload")}
        />
        <input name="file" type="file" className={inputCls} />
        <label className="flex items-center gap-2 text-sm text-[var(--ink)]">
          <input type="checkbox" name="publish" value="true" /> {t("publishNow")}
        </label>
        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={pending}
            className="h-11 rounded-xl bg-[var(--primary)] px-4 text-sm font-bold text-white disabled:opacity-50"
          >
            {pending ? t("saving") : t("addMaterial")}
          </button>
        </div>
      </form>
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-[var(--bg)] text-[var(--muted)]">
            <tr>
              <th className="px-3 py-2">{t("title")}</th>
              <th className="px-3 py-2">{t("type")}</th>
              <th className="px-3 py-2">{t("status")}</th>
              <th className="px-3 py-2">{t("actions")}</th>
            </tr>
          </thead>
          <tbody>
            {items.map((m) => (
              <tr key={m.id} className="border-t border-[var(--line)]">
                <td className="px-3 py-2">
                  <div className="font-semibold text-[var(--ink)]">
                    {m.title}
                  </div>
                  <a
                    href={m.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-[var(--primary)] underline"
                  >
                    {t("open")}
                  </a>
                </td>
                <td className="px-3 py-2 text-[var(--muted)]">
                  {m.materialType}
                </td>
                <td className="px-3 py-2 text-[var(--muted)]">{m.status}</td>
                <td className="px-3 py-2">
                  <div className="flex flex-wrap gap-1">
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => setStatus(m.id, "published")}
                      className="rounded-lg border border-[var(--line)] px-2 py-1 text-xs font-semibold disabled:opacity-50"
                    >
                      {t("publish")}
                    </button>
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => setStatus(m.id, "draft")}
                      className="rounded-lg border border-[var(--line)] px-2 py-1 text-xs font-semibold disabled:opacity-50"
                    >
                      {t("draft")}
                    </button>
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => setStatus(m.id, "archived")}
                      className="rounded-lg border border-amber-500/30 px-2 py-1 text-xs font-semibold text-amber-700 disabled:opacity-50 dark:text-amber-300"
                    >
                      {t("archivedStatus")}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td
                  colSpan={4}
                  className="px-3 py-8 text-center text-[var(--muted)]"
                >
                  {t("noMaterials")}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
