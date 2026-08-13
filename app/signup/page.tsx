"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Container, PageHero } from "@/components/blocks";
import { Icon } from "@/components/Icon";
import Link from "next/link";
import { chromeCopy } from "@/lib/copy/chrome";

type Preview = {
  ok: boolean;
  planLabel?: string;
  amountNad?: number;
  currencyCode?: string;
  error?: string;
};

function SignUpForm() {
  const searchParams = useSearchParams();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [preview, setPreview] = useState<Preview | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadPreview = useCallback(async (emailValue: string) => {
    if (!emailValue.includes("@")) {
      setPreview(null);
      return;
    }
    setPreviewLoading(true);
    try {
      const res = await fetch(`/api/signup/preview?email=${encodeURIComponent(emailValue)}`);
      const j = (await res.json()) as Preview;
      setPreview(j);
      if (j.ok) setStep(2);
    } catch {
      setPreview(null);
    } finally {
      setPreviewLoading(false);
    }
  }, []);

  useEffect(() => {
    const q = searchParams.get("email");
    if (q && q.includes("@")) {
      setEmail(q.trim().toLowerCase());
      void loadPreview(q.trim().toLowerCase());
    }
  }, [searchParams, loadPreview]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, password }),
      });

      if (!response.ok) {
        const j = await response.json().catch(() => ({}));
        throw new Error(j.error ?? chromeCopy.signup.failed);
      }

      const adumoData = await response.json();
      if (adumoData.waived && adumoData.redirect) {
        window.location.href = adumoData.redirect;
        return;
      }

      const form = document.createElement("form");
      form.method = "POST";
      form.action = adumoData.url;

      const fields = {
        MerchantID: adumoData.merchantId,
        ApplicationID: adumoData.applicationId,
        MerchantReference: adumoData.merchantReference,
        Amount: adumoData.amount,
        Token: adumoData.token,
        RedirectSuccessfulURL: adumoData.redirectSuccessfulURL,
        RedirectFailedURL: adumoData.redirectFailedURL,
      };

      for (const key in fields) {
        const input = document.createElement("input");
        input.type = "hidden";
        input.name = key;
        input.value = fields[key as keyof typeof fields];
        form.appendChild(input);
      }

      document.body.appendChild(form);
      form.submit();
    } catch (err) {
      setError(err instanceof Error ? err.message : chromeCopy.signup.unknown);
      setIsLoading(false);
    }
  };

  const canPay = preview?.ok === true && preview.amountNad !== undefined && preview.amountNad >= 0;

  return (
    <>
      <PageHero title={chromeCopy.signup.title} lead={chromeCopy.signup.lead} />

      <section>
        <Container className="py-20 md:py-24">
          <div className="mx-auto max-w-lg">
            <ol className="mb-8 flex gap-2 text-xs">
              {[1, 2, 3].map((n) => (
                <li
                  key={n}
                  className={`rounded-full px-3 py-1 ${step === n ? "bg-primary text-primary-content" : step > n ? "bg-success/20" : "bg-base-200"}`}
                >
                  {n === 1 ? "Email" : n === 2 ? "Offer" : "Account & pay"}
                </li>
              ))}
            </ol>

            <form onSubmit={handleSubmit}>
              <div className="space-y-6">
                <div className="form-control">
                  <label className="label">
                    <span className="label-text">{chromeCopy.signup.email}</span>
                  </label>
                  <input
                    type="email"
                    placeholder={chromeCopy.signup.emailPlaceholder}
                    className="input input-bordered"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onBlur={() => void loadPreview(email.trim().toLowerCase())}
                    required
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm mt-2 self-start"
                    disabled={previewLoading || !email.includes("@")}
                    onClick={() => void loadPreview(email.trim().toLowerCase())}
                  >
                    {previewLoading ? chromeCopy.signup.checkingOffer : "Check membership offer"}
                  </button>
                </div>

                {preview?.ok && preview.planLabel && (
                  <div className="rounded-box border border-primary/30 bg-primary/5 p-5">
                    <div className="text-sm font-medium">{chromeCopy.signup.approvedPlan}</div>
                    <div className="mt-2 text-2xl font-bold tracking-tight">
                      {preview.planLabel}
                    </div>
                    <div className="mt-1 text-base-content/80">
                      {preview.currencyCode ?? "NAD"} {preview.amountNad}
                      {preview.amountNad === 0 ? " (waived / scholarship)" : ""}
                    </div>
                    {step < 3 && (
                      <button type="button" className="btn btn-primary btn-sm mt-4" onClick={() => setStep(3)}>
                        Continue to create account
                      </button>
                    )}
                  </div>
                )}

                {preview && !preview.ok && preview.error && (
                  <div role="status" className="rounded-box border border-base-300 bg-base-100 p-4 text-sm text-base-content/80">
                    <p>{preview.error}</p>
                    {preview.error.toLowerCase().includes("under review") ||
                    preview.error.toLowerCase().includes("create your membership") ? (
                      <p className="mt-2 text-xs">If BAN already approved you, ask staff to create your pending membership offer.</p>
                    ) : (
                      <p className="mt-2">
                        <Link href="/apply" className="link link-primary">
                          {chromeCopy.signup.applyLink}
                        </Link>
                      </p>
                    )}
                  </div>
                )}

                {!preview && step === 1 && (
                  <p className="text-sm text-base-content/70">
                    Enter the email you used on your membership application. Payment stays disabled until we find your approved offer.
                  </p>
                )}

                {step >= 3 && preview?.ok && (
                  <div className="space-y-4">
                    <h2 className="text-lg font-medium">{chromeCopy.signup.createAccount}</h2>
                    <div className="form-control">
                      <label className="label">
                        <span className="label-text">{chromeCopy.signup.fullName}</span>
                      </label>
                      <input
                        type="text"
                        placeholder={chromeCopy.signup.fullNamePlaceholder}
                        className="input input-bordered"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        required
                        disabled={isLoading}
                      />
                    </div>
                    <div className="form-control">
                      <label className="label">
                        <span className="label-text">{chromeCopy.signup.password}</span>
                      </label>
                      <input
                        type="password"
                        placeholder={chromeCopy.signup.passwordPlaceholder}
                        className="input input-bordered"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        minLength={8}
                        autoComplete="new-password"
                        disabled={isLoading}
                      />
                    </div>
                  </div>
                )}

                {error && (
                  <div role="alert" className="alert alert-error">
                    <Icon name="close" size={22} weight="bold" />
                    <span>{error}</span>
                  </div>
                )}

                <button type="submit" className="btn btn-primary w-full" disabled={!canPay || step < 3 || isLoading}>
                  {isLoading ? <span className="loading loading-spinner"></span> : chromeCopy.signup.submit}
                </button>
                {!canPay && (
                  <p className="text-center text-xs text-base-content/60">
                    Proceed to Payment stays disabled until your email matches a pending membership offer.
                  </p>
                )}
                <p className="text-center text-sm text-base-content/70">
                  {chromeCopy.signup.applyInstead}{" "}
                  <Link href="/apply" className="link link-primary">
                    {chromeCopy.signup.applyLink}
                  </Link>
                </p>
              </div>
            </form>
          </div>
        </Container>
      </section>
    </>
  );
}

export default function SignUpPage() {
  return (
    <Suspense>
      <SignUpForm />
    </Suspense>
  );
}
