"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Container, PageHero } from "@/components/blocks";
import { Icon } from "@/components/Icon";
import { tiers } from "@/lib/content";
import type { Tier } from "@/lib/content";
import Link from "next/link";
import { chromeCopy } from "@/lib/copy/chrome";

function SignUpForm() {
  const searchParams = useSearchParams();
  // Preselect the tier when arriving from a pricing CTA (/signup?tier=individual).
  const preselected = tiers.find((t) => t.id === searchParams.get("tier")) ?? null;
  const [selectedTier, setSelectedTier] = useState<Tier | null>(preselected);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tier: selectedTier,
          fullName,
          email,
          password,
        }),
      });

      if (!response.ok) {
        // Surface the server's specific message (invalid tier/email/password, existing account).
        const j = await response.json().catch(() => ({}));
        throw new Error(j.error ?? chromeCopy.signup.failed);
      }

      const adumoData = await response.json();

      // Create a dynamic form and submit it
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

  return (
    <>
      <PageHero title={chromeCopy.signup.title} lead={chromeCopy.signup.lead} />

      <section>
        <Container className="py-20 md:py-24">
          <div className="mx-auto max-w-lg">
            <form onSubmit={handleSubmit}>
              <div className="space-y-6">
                <fieldset>
                  <legend className="text-lg font-medium">{chromeCopy.signup.chooseTier}</legend>
                  <div className="mt-4 grid gap-3">
                    {tiers.map((tier) => (
                      <label
                        key={tier.id}
                        className={`flex cursor-pointer items-center justify-between gap-3 rounded-box border p-4 ${
                          selectedTier?.id === tier.id
                            ? "border-primary ring-1 ring-primary"
                            : "border-base-300"
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="tier"
                            value={tier.id}
                            className="radio radio-primary"
                            checked={selectedTier?.id === tier.id}
                            onChange={() => setSelectedTier(tier)}
                            required
                          />
                          <span className="font-medium">{tier.name}</span>
                        </span>
                        <span className="font-semibold">
                          {tier.price} / {tier.cadence}
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <div>
                  <h2 className="text-lg font-medium">{chromeCopy.signup.createAccount}</h2>
                  <div className="mt-4 space-y-4">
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
                        <span className="label-text">{chromeCopy.signup.email}</span>
                      </label>
                      <input
                        type="email"
                        placeholder={chromeCopy.signup.emailPlaceholder}
                        className="input input-bordered"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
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
                </div>

                {error && (
                  <div role="alert" className="alert alert-error">
                    <Icon name="close" size={22} weight="bold" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="btn btn-primary w-full"
                  disabled={!selectedTier || isLoading}
                >
                  {isLoading ? <span className="loading loading-spinner"></span> : chromeCopy.signup.submit}
                </button>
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
  // useSearchParams requires a Suspense boundary for prerendering.
  return (
    <Suspense>
      <SignUpForm />
    </Suspense>
  );
}
