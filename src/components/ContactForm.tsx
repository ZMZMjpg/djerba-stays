"use client";

import { useRef, useState } from "react";
import { submitInquiry } from "@/lib/inquiries";
import { LIMITS, ValidationError, type ValidationCode } from "@/lib/validation";
import Button from "./Button";
import { Check, AlertCircle } from "lucide-react";
import { useLang } from "@/context/LanguageContext";

export default function ContactForm() {
  const { t } = useLang();
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [error, setError] = useState<ValidationCode | "generic" | "">("");
  const honeypot = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    message: "",
  });

  function update<K extends keyof typeof form>(key: K, value: string) {
    setError("");
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (honeypot.current?.value) {
      setStatus("success");
      return;
    }

    setStatus("submitting");
    setError("");
    try {
      await submitInquiry({
        propertyId: "general",
        propertyName: "General Inquiry",
        name: form.name,
        phone: form.phone,
        email: form.email || undefined,
        checkIn: "",
        checkOut: "",
        guests: 0,
        message: form.message,
      });
      setStatus("success");
    } catch (err) {
      setError(err instanceof ValidationError ? err.code : "generic");
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div className="flex flex-col items-center rounded-lg bg-shell px-6 py-10 text-center">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-djerba/10 text-djerba">
          <Check size={19} />
        </span>
        <p className="mt-4 font-serif text-xl text-ink">{t("form.sentTitle")}</p>
        <p className="mt-2 text-[13.5px] text-ink/55">{t("form.sentBody")}</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {/* Honeypot - visually hidden, never focusable. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="contact-company">Company</label>
        <input
          ref={honeypot}
          id="contact-company"
          name="company"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          defaultValue=""
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="field-label">
            {t("form.name")}
          </label>
          <input
            id="contact-name"
            required
            maxLength={LIMITS.name}
            autoComplete="name"
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            placeholder={t("form.namePh")}
            className="field"
          />
        </div>
        <div>
          <label htmlFor="contact-phone" className="field-label">
            {t("form.phone")}
          </label>
          <input
            id="contact-phone"
            required
            type="tel"
            inputMode="tel"
            maxLength={LIMITS.phone}
            autoComplete="tel"
            value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
            placeholder={t("form.phonePh")}
            className="field"
          />
        </div>
      </div>

      <div>
        <label htmlFor="contact-email" className="field-label">
          {t("form.email")}{" "}
          <span className="normal-case tracking-normal text-ink/35">{t("form.optional")}</span>
        </label>
        <input
          id="contact-email"
          type="email"
          maxLength={LIMITS.email}
          autoComplete="email"
          value={form.email}
          onChange={(e) => update("email", e.target.value)}
          placeholder={t("form.emailPh")}
          className="field"
        />
      </div>

      <div>
        <label htmlFor="contact-message" className="field-label">
          {t("form.message")}
        </label>
        <textarea
          id="contact-message"
          required
          maxLength={LIMITS.message}
          value={form.message}
          onChange={(e) => update("message", e.target.value)}
          placeholder={t("form.msgPh")}
          rows={5}
          className="field resize-none"
        />
      </div>

      {status === "error" && (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-md bg-terracotta/10 px-3.5 py-2.5 text-[12.5px] leading-relaxed text-terracotta"
        >
          <AlertCircle size={14} className="mt-0.5 shrink-0" />
          {error && error !== "generic" ? t(`inquiry.err.${error}`) : t("form.error")}
        </p>
      )}

      <Button type="submit" variant="primary" className="w-full sm:w-auto" disabled={status === "submitting"}>
        {status === "submitting" ? t("form.sending") : t("form.send")}
      </Button>
    </form>
  );
}
