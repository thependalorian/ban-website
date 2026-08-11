"use client";

import { useState } from "react";
import { Icon } from "./Icon";

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Email-only newsletter capture. Stores a "newsletter" lead via /api/leads.
export function NewsletterSignup() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function subscribe(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!emailRe.test(email)) {
      setError("Please enter a valid email address.");
      setState("error");
      return;
    }
    setState("busy");
    setError(null);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, interest: "Newsletter" }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error ?? "Something went wrong. Please try again.");
      }
      setState("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <p role="status" className="inline-flex items-center gap-2 text-sm text-base-content/70">
        <Icon name="check" size={18} weight="bold" className="text-success" />
        You are on the list. Thank you.
      </p>
    );
  }

  return (
    <form onSubmit={subscribe} noValidate className="w-full max-w-sm">
      <label htmlFor="newsletter-email" className="text-sm font-semibold">
        Stay in the loop
      </label>
      <p className="mt-1 text-sm text-base-content/60">
        News, events, and opportunities from Namibia&rsquo;s blockchain ecosystem.
      </p>
      <div className="join mt-3 w-full">
        <input
          id="newsletter-email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={state === "error"}
          aria-describedby={error ? "newsletter-error" : undefined}
          className={`input input-bordered join-item w-full ${state === "error" ? "input-error" : ""}`}
        />
        <button type="submit" className="btn btn-primary join-item" disabled={state === "busy"}>
          {state === "busy" ? <span className="loading loading-spinner loading-sm" /> : "Subscribe"}
        </button>
      </div>
      {error && (
        <p id="newsletter-error" role="alert" className="mt-2 text-sm text-error">
          {error}
        </p>
      )}
    </form>
  );
}
