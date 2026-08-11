"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Icon } from "./Icon";
import { chromeCopy } from "@/lib/copy/chrome";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const callbackUrl = params.get("callbackUrl");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await signIn("credentials", { email, password, redirect: false });
      if (!res || res.error) {
        setError(chromeCopy.login.invalid);
        return;
      }
      // Route by role: admins to the back office, members to their portal.
      let destination = callbackUrl;
      if (!destination) {
        const session = await fetch("/api/auth/session").then((r) => r.json()).catch(() => null);
        destination = session?.user?.role === "admin" ? "/admin/overview" : "/portal/dashboard";
      }
      router.push(destination);
      router.refresh();
    } catch {
      setError(chromeCopy.login.failed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 grid gap-4">
      {error && (
        <div role="alert" className="alert alert-error text-sm">
          <span>{error}</span>
        </div>
      )}
      <label className="grid gap-1.5 text-sm">
        <span className="font-medium">{chromeCopy.login.email}</span>
        <input
          type="email"
          className="input input-bordered"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          required
        />
      </label>
      <label className="grid gap-1.5 text-sm">
        <span className="font-medium">{chromeCopy.login.password}</span>
        <input
          type="password"
          className="input input-bordered"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          required
        />
      </label>
      <button type="submit" className="btn btn-primary" disabled={busy}>
        {busy ? <span className="loading loading-spinner loading-sm" /> : null}
        {chromeCopy.login.submit}
        {!busy && <Icon name="arrow" size={18} weight="bold" />}
      </button>
    </form>
  );
}
