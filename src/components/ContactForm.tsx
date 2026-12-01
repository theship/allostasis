"use client";

import { useRef, useState } from "react";
import siteCopy from "@/content/copy";

const EMPTY = {
  name: "",
  email: "",
  phone: "",
  company: "",
  role: "",
  // Honeypot: humans never see or fill this field.
  website: "",
};

const fieldClass =
  "w-full rounded-lg border border-ink-700 bg-ink-900/60 px-4 py-3 font-body text-paper-100 placeholder-paper-400 transition-colors focus:border-accent-text focus:outline-none focus:ring-1 focus:ring-accent-text";

export default function ContactForm() {
  const c = siteCopy.contact;
  const f = c.form.fields;

  const [formData, setFormData] = useState(EMPTY);
  const [showMessage, setShowMessage] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  // Used with the honeypot to filter non-human submissions server-side.
  const mountedAt = useRef(Date.now());

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          elapsedMs: Date.now() - mountedAt.current,
        }),
      });

      let data;
      try {
        data = await response.json();
      } catch {
        // Non-JSON body; response.ok below still decides success or failure.
      }

      if (!response.ok) {
        throw new Error(
          data?.error ||
            "Your message could not be sent. Please email info@allostasis.ai directly."
        );
      }

      setShowMessage(true);
      setFormData(EMPTY);
      setTimeout(() => setShowMessage(false), 6000);
    } catch (error) {
      console.error("Form submission error:", error);
      setSubmitError(
        error instanceof Error ? error.message : "An error occurred. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* method="post": if JS hasn't hydrated, a native submit must never do a
          GET that puts name/email/phone into the URL and server logs. */}
      <form method="post" onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-6 md:grid-cols-3">
          <div>
            <label htmlFor="name" className="mb-2 block font-sans text-sm font-medium text-paper-200">
              {f.name.label} {f.name.required && "*"}
            </label>
            <input
              type="text"
              id="name"
              name="name"
              required={f.name.required}
              value={formData.name}
              onChange={handleChange}
              className={fieldClass}
              placeholder={f.name.placeholder}
            />
          </div>
          <div>
            <label htmlFor="email" className="mb-2 block font-sans text-sm font-medium text-paper-200">
              {f.email.label} {f.email.required && "*"}
            </label>
            <input
              type="email"
              id="email"
              name="email"
              required={f.email.required}
              value={formData.email}
              onChange={handleChange}
              className={fieldClass}
              placeholder={f.email.placeholder}
            />
          </div>
          <div>
            <label htmlFor="phone" className="mb-2 block font-sans text-sm font-medium text-paper-200">
              {f.phone.label} {f.phone.required && "*"}
            </label>
            <input
              type="tel"
              id="phone"
              name="phone"
              autoComplete="tel"
              required={f.phone.required}
              value={formData.phone}
              onChange={handleChange}
              className={fieldClass}
              placeholder={f.phone.placeholder}
            />
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <label htmlFor="company" className="mb-2 block font-sans text-sm font-medium text-paper-200">
              {f.company.label} {f.company.required && "*"}
            </label>
            <input
              type="text"
              id="company"
              name="company"
              required={f.company.required}
              value={formData.company}
              onChange={handleChange}
              className={fieldClass}
              placeholder={f.company.placeholder}
            />
          </div>
          <div>
            <label htmlFor="role" className="mb-2 block font-sans text-sm font-medium text-paper-200">
              {f.role.label} {f.role.required && "*"}
            </label>
            <input
              type="text"
              id="role"
              name="role"
              required={f.role.required}
              value={formData.role}
              onChange={handleChange}
              className={fieldClass}
              placeholder={f.role.placeholder}
            />
          </div>
        </div>

        {/* Honeypot — visually hidden and skipped by keyboard; bots fill it, humans can't. */}
        <div aria-hidden="true" className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden">
          <label htmlFor="website">Website</label>
          <input
            type="text"
            id="website"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={formData.website}
            onChange={handleChange}
          />
        </div>

        <div className="flex items-center justify-between pt-4">
          <p className="font-sans text-sm text-paper-400">{c.form.requiredNote}</p>
          <button type="submit" disabled={isSubmitting} className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed">
            {isSubmitting ? "Submitting…" : c.form.submitButton}
          </button>
        </div>
      </form>

      {showMessage && (
        <div className="mt-10 rounded-lg border border-emerald-700/60 bg-emerald-900/20 p-6" role="status">
          <h2 className="font-display text-lg font-semibold text-emerald-300">{c.success.title}</h2>
          <p className="mt-2 font-body text-sm text-emerald-100/90">{c.success.message}</p>
          <p className="mt-3 font-sans text-xs text-emerald-300/80">{c.success.emailNote}</p>
        </div>
      )}

      {submitError && (
        <div className="mt-10 rounded-lg border border-red-700/60 bg-red-900/20 p-6" role="alert">
          <h2 className="font-display text-lg font-semibold text-red-300">{c.error.title}</h2>
          <p className="mt-2 font-body text-sm text-red-100/90">{submitError}</p>
        </div>
      )}
    </>
  );
}
