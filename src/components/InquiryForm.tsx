"use client";

import { useState } from "react";
import { submitInquiry } from "@/lib/inquiries";
import Button from "./Button";
import { Check, AlertCircle } from "lucide-react";
import { useLang } from "@/context/LanguageContext";

export default function InquiryForm({
  propertyId,
  propertyName,
}: {
  propertyId: string;
  propertyName: string;
}) {
  const { t } = useLang();
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    checkIn: "",
    checkOut: "",
    guests: "",
    message: "",
  });

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("submitting");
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
      });
      setStatus("success");
    } catch {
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
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <p className="font-serif text-[22px] leading-tight text-ink">{t("inquiry.title")}</p>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink/55">{t("inquiry.sub")}</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="inq-name" className="field-label">
            {t("inquiry.name")}
          </label>
          <input
            id="inq-name"
            required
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
          value={form.message}
          onChange={(e) => update("message", e.target.value)}
          placeholder={t("inquiry.msgPh")}
          rows={3}
          className="field resize-none"
        />
      </div>

      {status === "error" && (
        <p className="flex items-start gap-2 rounded-md bg-terracotta/10 px-3.5 py-2.5 text-[12.5px] leading-relaxed text-terracotta">
          <AlertCircle size={14} className="mt-0.5 shrink-0" />
          {t("inquiry.error")}
        </p>
      )}

      <Button type="submit" variant="primary" className="w-full">
        {status === "submitting" ? t("inquiry.sending") : t("inquiry.send")}
      </Button>
    </form>
  );
}
