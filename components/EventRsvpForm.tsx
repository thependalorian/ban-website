"use client";

import { useState } from "react";
import { Icon } from "./Icon";

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Event registration: stores an "event" lead with the event reference so
// staff see who is coming per event in the admin leads triage.
export function EventRsvpForm({ eventTitle, eventSlug }: { eventTitle: string; eventSlug: string }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function register(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError("Please enter your name.");
      setState("error");
      return;
    }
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
        body: JSON.stringify({
          name,
          email,
          interest: `Event RSVP: ${eventTitle}`,
          message: `Registration for /events/${eventSlug}`,
        }),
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
      <div role="status" className="rounded-box border border-base-300 bg-base-100 p-6">
        <p className="inline-flex items-center gap-2 font-medium">
          <Icon name="check" size={20} weight="bold" className="text-success" />
          You are registered.
        </p>
        <p className="mt-1 text-sm text-base-content/70">
          We have your details and will send event updates to {email}.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={register} noValidate className="rounded-box border border-base-300 bg-base-100 p-6">
      <h2 className="text-lg font-semibold tracking-tight">Register for this event</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <input
          type="text"
          autoComplete="name"
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-label="Your name"
          className="input input-bordered w-full"
        />
        <input
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-label="Email address"
          className="input input-bordered w-full"
        />
        <button type="submit" className="btn btn-primary" disabled={state === "busy"}>
          {state === "busy" ? <span className="loading loading-spinner loading-sm" /> : "Register"}
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm text-error">
          {error}
        </p>
      )}
    </form>
  );
}
