"use client";

import { useState } from "react";
import { Icon } from "./Icon";
import { site } from "@/lib/site";

const interests = [
  "Student membership",
  "Individual membership",
  "Corporate membership",
  "Partnership",
  "Incubation Hub",
  "Scholarship",
  "Blockchain Summit",
  "General enquiry",
];

type Errors = { name?: string; email?: string; message?: string };

export function ContactForm() {
  const [interest, setInterest] = useState(interests[0]);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  function validate(data: FormData): Errors {
    const next: Errors = {};
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    if (name.length < 2) next.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Please enter a valid email address.";
    if (message.length < 10) next.message = "Please add a little more detail (at least 10 characters).";
    return next;
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitError(null);
    const data = new FormData(e.currentTarget);
    const found = validate(data);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          interest,
          message: data.get("message"),
        }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error ?? "Something went wrong. Please try again.");
      }
      setSent(true);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (sent) {
    return (
      <div role="status" className="flex flex-col items-center py-6 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-success/15 text-success">
          <Icon name="check" size={30} weight="bold" />
        </div>
        <h3 className="mt-5 text-xl font-semibold tracking-tight">Thank you, we have your message</h3>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-base-content/70">
          Our team will be in touch. You can also reach us any time at{" "}
          <a href={`mailto:${site.email}`} className="link link-primary">
            {site.email}
          </a>
          .
        </p>
        <button type="button" onClick={() => setSent(false)} className="btn btn-ghost btn-sm mt-6">
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-5">
      <div className="grid gap-2">
        <label htmlFor="name" className="text-sm font-medium">Full name</label>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? "name-error" : undefined}
          className={`input input-bordered w-full ${errors.name ? "input-error" : ""}`}
          placeholder="Your name"
        />
        {errors.name && (
          <p id="name-error" role="alert" className="text-sm text-error">{errors.name}</p>
        )}
      </div>

      <div className="grid gap-2">
        <label htmlFor="email" className="text-sm font-medium">Email address</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? "email-error" : undefined}
          className={`input input-bordered w-full ${errors.email ? "input-error" : ""}`}
          placeholder="you@example.com"
        />
        {errors.email && (
          <p id="email-error" role="alert" className="text-sm text-error">{errors.email}</p>
        )}
      </div>

      <div className="grid gap-2">
        <label htmlFor="interest" className="text-sm font-medium">I am interested in</label>
        <select
          id="interest"
          name="interest"
          className="select select-bordered w-full"
          value={interest}
          onChange={(e) => setInterest(e.target.value)}
        >
          {interests.map((i) => (
            <option key={i}>{i}</option>
          ))}
        </select>
      </div>

      <div className="grid gap-2">
        <label htmlFor="message" className="text-sm font-medium">Message</label>
        <textarea
          id="message"
          name="message"
          rows={5}
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "message-error" : undefined}
          className={`textarea textarea-bordered w-full ${errors.message ? "textarea-error" : ""}`}
          placeholder="How can we help?"
        />
        {errors.message && (
          <p id="message-error" role="alert" className="text-sm text-error">{errors.message}</p>
        )}
      </div>

      {submitError && (
        <div role="alert" className="alert alert-error text-sm">
          <span>{submitError}</span>
        </div>
      )}

      <button type="submit" className="btn btn-primary" disabled={submitting}>
        {submitting ? (
          <>
            <span className="loading loading-spinner loading-sm" />
            Sending
          </>
        ) : (
          <>
            Send message
            <Icon name="arrow" size={18} weight="bold" />
          </>
        )}
      </button>
      <p className="text-xs text-base-content/70">
        You can also email us directly at{" "}
        <a href={`mailto:${site.email}`} className="link link-primary">{site.email}</a>.
      </p>
    </form>
  );
}
