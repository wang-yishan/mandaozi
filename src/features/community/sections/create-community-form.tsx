"use client";

import type { DeepKeys } from "@tanstack/react-form";
import { useState } from "react";
import type { ClanCreationValues } from "@/components/shared/forms/types";
import {
  useClanCreationForm,
  validateClanDescription,
  validateClanName,
  validateClanRule,
  validateContactEmail,
  validateFounderName,
} from "@/components/shared/forms/useClanCreationForm";
import { useTranslation } from "@/i18n/hooks";
import { useRouter } from "@/i18n/navigation";
import { CommunityAccessModal } from "../components/community-access-modal";
import { useCreateCommunity } from "../hooks/use-community";
import { useCommunityAuthGate } from "../hooks/use-community-auth-gate";
import type { CommunityFocus } from "../types/community";
import { communityFocusValues } from "../types/community";

type FieldKey = DeepKeys<ClanCreationValues>;
type RuleKey = Extract<FieldKey, `rules[${number}]`>;
type FounderNameKey = Extract<FieldKey, `founders[${number}].name`>;
type FounderRoleKey = Extract<FieldKey, `founders[${number}].role`>;

function ruleKey(index: number): RuleKey {
  return `rules[${index}]` as RuleKey;
}
function founderNameKey(index: number): FounderNameKey {
  return `founders[${index}].name` as FounderNameKey;
}
function founderRoleKey(index: number): FounderRoleKey {
  return `founders[${index}].role` as FounderRoleKey;
}

type FieldProps = {
  label: string;
  htmlFor: string;
  error?: string;
  children: React.ReactNode;
};

function Field({ label, htmlFor, error, children }: FieldProps) {
  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="block text-sm font-semibold text-[var(--ink)]"
      >
        {label}
      </label>
      <div className="mt-1">{children}</div>
      {error ? (
        <p
          id={`${htmlFor}-error`}
          role="alert"
          className="mt-1 text-xs text-red-600 dark:text-red-400"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}

const inputClass =
  "w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2.5 text-sm text-[var(--ink)] outline-none focus:border-[var(--primary)] placeholder:text-[var(--muted)]";

function newId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

export function CreateCommunityForm() {
  const t = useTranslation("community");
  const router = useRouter();
  const create = useCreateCommunity();
  const gate = useCommunityAuthGate();
  const [focus, setFocus] = useState<CommunityFocus[]>(["speaking"]);
  const [about, setAbout] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [ruleIds, setRuleIds] = useState<string[]>(() => [newId("rule")]);
  const [founderIds, setFounderIds] = useState<string[]>(() => [
    newId("founder"),
  ]);

  const toggleFocus = (f: CommunityFocus) => {
    setFocus((prev) => {
      if (prev.includes(f)) return prev.filter((x) => x !== f);
      if (prev.length >= 3) return prev;
      return [...prev, f];
    });
  };

  const form = useClanCreationForm({
    onSubmit: async (value: ClanCreationValues) => {
      if (!gate.isAuthed) {
        gate.requireAuth(() => {});
        return;
      }
      setSubmitError(null);
      try {
        const created = await create.mutateAsync({
          name: value.name,
          description: value.description,
          about,
          rules: value.rules,
          contact: value.contact,
          founders: value.founders,
          focus: focus.length > 0 ? focus : ["speaking"],
        });
        router.push(`/community/${created.id}` as any);
      } catch (err) {
        setSubmitError(err instanceof Error ? err.message : t("loadError"));
      }
    },
  });

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        void form.handleSubmit();
      }}
    >
      <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6 space-y-5">
        <form.Field
          name="name"
          validators={{
            onChange: ({ value }) => validateClanName(value),
          }}
        >
          {(field) => {
            const error = field.state.meta.errors[0];
            return (
              <Field
                label={t("form.name")}
                htmlFor={field.name}
                error={error ? String(error) : undefined}
              >
                <input
                  id={field.name}
                  type="text"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                  placeholder={t("form.namePlaceholder")}
                  className={inputClass}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? `${field.name}-error` : undefined}
                />
              </Field>
            );
          }}
        </form.Field>

        <form.Field
          name="description"
          validators={{
            onChange: ({ value }) => validateClanDescription(value),
          }}
        >
          {(field) => {
            const error = field.state.meta.errors[0];
            return (
              <Field
                label={t("form.description")}
                htmlFor={field.name}
                error={error ? String(error) : undefined}
              >
                <textarea
                  id={field.name}
                  rows={3}
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                  placeholder={t("form.descriptionPlaceholder")}
                  className={`${inputClass} resize-y`}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? `${field.name}-error` : undefined}
                />
              </Field>
            );
          }}
        </form.Field>

        <div>
          <label
            htmlFor="community-about"
            className="block text-sm font-semibold text-[var(--ink)]"
          >
            {t("form.about")}
          </label>
          <textarea
            id="community-about"
            rows={4}
            value={about}
            onChange={(e) => setAbout(e.target.value)}
            placeholder={t("form.aboutPlaceholder")}
            className={`mt-1 ${inputClass} resize-y`}
          />
        </div>

        <div>
          <p className="block text-sm font-semibold text-[var(--ink)]">
            {t("form.focus")}
          </p>
          <p className="mt-0.5 text-xs text-[var(--muted)]">
            {t("form.focusHint")}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {communityFocusValues.map((f) => {
              const active = focus.includes(f);
              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => toggleFocus(f)}
                  aria-pressed={active}
                  className={`min-h-[34px] px-3 rounded-full text-xs font-bold border transition ${
                    active
                      ? "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]"
                      : "border-[var(--line)] bg-[var(--bg)] text-[var(--muted)]"
                  }`}
                >
                  {t(`focus.${f}`)}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-black text-[var(--ink)]">
          {t("form.rules")}
        </h2>
        <form.Field name="rules" mode="array">
          {(field) => (
            <div className="space-y-3">
              {field.state.value.map((_, index) => {
                const key = ruleIds[index] ?? `rule-${index}`;
                return (
                  <form.Field
                    key={key}
                    name={ruleKey(index)}
                    validators={{
                      onChange: ({ value }) => validateClanRule(value),
                    }}
                  >
                    {(ruleField) => {
                      const error = ruleField.state.meta.errors[0];
                      return (
                        <div>
                          <div className="flex gap-2">
                            <input
                              id={ruleField.name}
                              type="text"
                              value={ruleField.state.value}
                              onChange={(e) =>
                                ruleField.handleChange(e.target.value)
                              }
                              onBlur={ruleField.handleBlur}
                              placeholder={t("form.rulePlaceholder")}
                              className={`${inputClass} flex-1`}
                              aria-invalid={error ? true : undefined}
                              aria-describedby={
                                error ? `${ruleField.name}-error` : undefined
                              }
                            />
                            {field.state.value.length > 1 ? (
                              <button
                                type="button"
                                onClick={() => {
                                  form.removeFieldValue("rules", index);
                                  setRuleIds((ids) =>
                                    ids.filter((_, i) => i !== index),
                                  );
                                }}
                                className="shrink-0 min-h-[44px] px-3 rounded-xl border border-[var(--line)] bg-[var(--bg)] text-xs font-semibold text-[var(--muted)] hover:text-[var(--ink)]"
                              >
                                {t("form.removeRule")}
                              </button>
                            ) : null}
                          </div>
                          {error ? (
                            <p
                              id={`${ruleField.name}-error`}
                              role="alert"
                              className="mt-1 text-xs text-red-600 dark:text-red-400"
                            >
                              {String(error)}
                            </p>
                          ) : null}
                        </div>
                      );
                    }}
                  </form.Field>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  form.pushFieldValue("rules", "");
                  setRuleIds((ids) => [...ids, newId("rule")]);
                }}
                className="min-h-[40px] px-4 rounded-full border border-[var(--line)] bg-[var(--bg)] text-sm font-semibold text-[var(--ink)]"
              >
                {t("form.addRule")}
              </button>
            </div>
          )}
        </form.Field>
      </div>

      <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-black text-[var(--ink)]">
          {t("contactTitle")}
        </h2>
        <form.Field
          name="contact.email"
          validators={{ onChange: ({ value }) => validateContactEmail(value) }}
        >
          {(field) => {
            const error = field.state.meta.errors[0];
            return (
              <Field
                label={t("form.contactEmail")}
                htmlFor={field.name}
                error={error ? String(error) : undefined}
              >
                <input
                  id={field.name}
                  type="email"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                  className={inputClass}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? `${field.name}-error` : undefined}
                />
              </Field>
            );
          }}
        </form.Field>
        <form.Field name="contact.phone">
          {(field) => (
            <Field label={t("form.contactPhone")} htmlFor={field.name}>
              <input
                id={field.name}
                type="tel"
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                className={inputClass}
              />
            </Field>
          )}
        </form.Field>
      </div>

      <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-black text-[var(--ink)]">
          {t("form.founders")}
        </h2>
        <form.Field name="founders" mode="array">
          {(field) => (
            <div className="space-y-4">
              {field.state.value.map((_, index) => {
                const key = founderIds[index] ?? `founder-${index}`;
                return (
                  <div
                    key={key}
                    className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4 space-y-3"
                  >
                    <form.Field
                      name={founderNameKey(index)}
                      validators={{
                        onChange: ({ value }) => validateFounderName(value),
                      }}
                    >
                      {(nameField) => {
                        const error = nameField.state.meta.errors[0];
                        return (
                          <Field
                            label={`${t("form.founderName")} ${index + 1}`}
                            htmlFor={nameField.name}
                            error={error ? String(error) : undefined}
                          >
                            <input
                              id={nameField.name}
                              type="text"
                              value={nameField.state.value}
                              onChange={(e) =>
                                nameField.handleChange(e.target.value)
                              }
                              onBlur={nameField.handleBlur}
                              className={inputClass}
                              aria-invalid={error ? true : undefined}
                              aria-describedby={
                                error ? `${nameField.name}-error` : undefined
                              }
                            />
                          </Field>
                        );
                      }}
                    </form.Field>
                    <form.Field name={founderRoleKey(index)}>
                      {(roleField) => (
                        <Field
                          label={t("form.founderRole")}
                          htmlFor={roleField.name}
                        >
                          <input
                            id={roleField.name}
                            type="text"
                            value={roleField.state.value}
                            onChange={(e) =>
                              roleField.handleChange(e.target.value)
                            }
                            onBlur={roleField.handleBlur}
                            placeholder={t("form.founderRolePlaceholder")}
                            className={inputClass}
                          />
                        </Field>
                      )}
                    </form.Field>
                    {field.state.value.length > 1 ? (
                      <button
                        type="button"
                        onClick={() => {
                          form.removeFieldValue("founders", index);
                          setFounderIds((ids) =>
                            ids.filter((_, i) => i !== index),
                          );
                        }}
                        className="min-h-[36px] px-3 rounded-full border border-[var(--line)] bg-[var(--surface)] text-xs font-semibold text-[var(--muted)] hover:text-[var(--ink)]"
                      >
                        {t("form.removeFounder")}
                      </button>
                    ) : null}
                  </div>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  form.pushFieldValue("founders", { name: "", role: "" });
                  setFounderIds((ids) => [...ids, newId("founder")]);
                }}
                className="min-h-[40px] px-4 rounded-full border border-[var(--line)] bg-[var(--bg)] text-sm font-semibold text-[var(--ink)]"
              >
                {t("form.addFounder")}
              </button>
            </div>
          )}
        </form.Field>
      </div>

      {submitError ? (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {submitError}
        </div>
      ) : null}

      <form.Subscribe
        selector={(state) => ({
          canSubmit: state.canSubmit,
          isSubmitting: state.isSubmitting,
        })}
      >
        {({ canSubmit, isSubmitting }) => (
          <div className="flex items-center justify-end gap-3">
            <button
              type="submit"
              disabled={!canSubmit || isSubmitting || create.isPending}
              className="min-h-[44px] px-6 rounded-full bg-[var(--primary)] text-white text-sm font-bold disabled:opacity-60"
            >
              {isSubmitting || create.isPending
                ? t("form.submitting")
                : t("form.submit")}
            </button>
          </div>
        )}
      </form.Subscribe>
      <CommunityAccessModal
        open={gate.modalOpen}
        variant="auth"
        onClose={gate.closeModal}
      />
    </form>
  );
}
