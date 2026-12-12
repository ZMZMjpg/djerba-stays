"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { submitInquiry } from "@/lib/inquiries";
import {
  LIMITS,
  ValidationError,
  addDaysIso,
  todayIso,
  type ValidationCode,
} from "@/lib/validation";
import Button from "./Button";
import { Check, AlertCircle } from "lucide-react";
import { useLang } from "@/context/LanguageContext";

export default function InquiryForm({
  propertyId,
  propertyName,
  maxGuests = LIMITS.guests,
  earliestCheckIn,
}: {
  propertyId: string;
  propertyName: string;
  maxGuests?: number;
  earliestCheckIn?: string;
}) {
  const { t } = useLang();
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [error, setError] = useState<ValidationCode | "generic" | "">("");
  const [today, setToday] = useState("");
  const honeypot = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    checkIn: "",
    checkOut: "",
    guests: "1",
    message: "",
  });

  // Date limits are computed on the client so they always match the visitor's clock.
  useEffect(() => {
    setToday(todayIso());
  }, []);

  const earliest = useMemo(() => {
    if (!today) return earliestCheckIn || "";
    if (earliestCheckIn && earliestCheckIn > today) return earliestCheckIn;
    return today;
  }, [today, earliestCheckIn]);

  const earliestCheckOut = form.checkIn && form.checkIn >= earliest
    ? addDaysIso(form.checkIn, 1)
    : earliest
      ? addDaysIso(earliest, 1)
      : "";

  function update<K extends keyof typeof form>(key: K, value: string) {
    setError("");
    setForm((current) => {
      const next = { ...current, [key]: value };
      // Keep check-out after check-in when the arrival date moves forward.
      if (key === "checkIn" && value && next.checkOut && next.checkOut <= value) {
        next.checkOut = addDaysIso(value, 1);
      }
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    // Hidden field: only automated form fillers touch it.
    if (honeypot.current?.value) {
      setStatus("success");
      return;
    }

    setStatus("submitting");
    setError("");
    try {
      await submitInquiry({
        propertyId,
        propertyName,
        name: form.name,
        phone: form.phone,
        email: form.email || undefined,
        checkIn: form.checkIn,
        checkOut: form.checkOut,
        guests: Number(form.guests) || 1,
        message: form.message,
        maxGuests,
        earliestCheckIn,
      });
      setStatus("success");
    } catch (err) {
      setError(err instanceof ValidationError ? err.code : "generic");
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div className="flex flex-col items-center rounded-lg border border-djerba/10 bg-white px-6 py-10 text-center">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-djerba/10 text-djerba">
          <Check size={19} />
        </span>
        <p className="mt-4 font-serif text-xl text-ink">{t("inquiry.sentTitle")}</p>
        <p className="mt-2 max-w-xs text-[13.5px] leading-relaxed text-ink/55">
          {t("inquiry.sentBody", { name: propertyName })}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div>
        <p className="font-serif text-[22px] leading-tight text-ink">{t("inquiry.title")}</p>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink/55">{t("inquiry.sub")}</p>
      </div>

      {/* Honeypot - visually hidden, never focusable. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="inq-company">Company</label>
        <input
          ref={honeypot}
          id="inq-company"
          name="company"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          defaultValue=""
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="inq-name" className="field-label">
            {t("inquiry.name")}
          </label>
          <input
            id="inq-name"
            required
            maxLength={LIMITS.name}
            autoComplete="name"
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            placeholder={t("inquiry.namePh")}
            className="field"
          />
        </div>
        <div>
          <label htmlFor="inq-phone" className="field-label">
            {t("inquiry.phone")}
          </label>
          <input
            id="inq-phone"
            required
            type="tel"
            inputMode="tel"
            maxLength={LIMITS.phone}
            autoComplete="tel"
            value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
            placeholder="+216 ..."
            className="field"
          />
        </div>
      </div>

      <div>
        <label htmlFor="inq-email" className="field-label">
          {t("inquiry.email")}{" "}
          <span className="normal-case tracking-normal text-ink/35">{t("form.optional")}</span>
        </label>
        <input
          id="inq-email"
          type="email"
          maxLength={LIMITS.email}
          autoComplete="email"
          value={form.email}
          onChange={(e) => update("email", e.target.value)}
          placeholder={t("inquiry.emailPh")}
          className="field"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="inq-in" className="field-label">
            {t("inquiry.checkIn")}
          </label>
          <input
            id="inq-in"
            type="date"
            required
            min={earliest || undefined}
            value={form.checkIn}
            onChange={(e) => update("checkIn", e.target.value)}
            className="field"
          />
        </div>
        <div>
          <label htmlFor="inq-out" className="field-label">
            {t("inquiry.checkOut")}
          </label>
          <input
            id="inq-out"
            type="date"
            required
            min={earliestCheckOut || undefined}
            value={form.checkOut}
            onChange={(e) => update("checkOut", e.target.value)}
            className="field"
          />
        </div>
      </div>

      <div>
        <label htmlFor="inq-guests" className="field-label">
          {t("inquiry.guests")}
        </label>
        <input
          id="inq-guests"
          type="number"
          min={1}
          max={maxGuests}
          step={1}
          required
          value={form.guests}
          onChange={(e) => update("guests", e.target.value)}
          placeholder="2"
          className="field"
        />
      </div>

      <div>
        <label htmlFor="inq-message" className="field-label">
          {t("inquiry.message")}
        </label>
        <textarea
          id="inq-message"
          maxLength={LIMITS.message}
          value={form.message}
          onChange={(e) => update("message", e.target.value)}
          placeholder={t("inquiry.msgPh")}
          rows={3}
          className="field resize-none"
        />
      </div>

      {status === "error" && (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-md bg-terracotta/10 px-3.5 py-2.5 text-[12.5px] leading-relaxed text-terracotta"
        >
          <AlertCircle size={14} className="mt-0.5 shrink-0" />
          {error && error !== "generic" ? t(`inquiry.err.${error}`) : t("inquiry.error")}
        </p>
      )}

      <Button type="submit" variant="primary" className="w-full" disabled={status === "submitting"}>
        {status === "submitting" ? t("inquiry.sending") : t("inquiry.send")}
      </Button>
    </form>
  );
}
