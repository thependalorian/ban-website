"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Container, PageHero } from "@/components/blocks";
import { Icon } from "@/components/Icon";
import { tiers } from "@/lib/content";
import type { Tier } from "@/lib/content";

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
        throw new Error(j.error ?? "Signup failed. Please try again.");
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
      setError(err instanceof Error ? err.message : "An unknown error occurred.");
      setIsLoading(false);
    }
  };

  return (
    <>
      <PageHero
        title="Become a Member"
        lead="Choose your membership tier and join our community."
      />

      <section>
        <Container className="py-20 md:py-24">
          <div className="mx-auto max-w-lg">
            <form onSubmit={handleSubmit}>
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-medium">1. Choose your tier</h2>
                  <div className="mt-4 space-y-3">
                    {tiers.map((tier) => (
                      <div
                        key={tier.id}
                        className={`cursor-pointer rounded-box border p-4 ${
                          selectedTier?.id === tier.id
                            ? "border-primary ring-1 ring-primary"
                            : "border-base-300"
                        }`}
                        onClick={() => setSelectedTier(tier)}
                      >
                        <div className="flex justify-between">
                          <span className="font-medium">{tier.name}</span>
                          <span className="font-semibold">{tier.price} / {tier.cadence}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h2 className="text-lg font-medium">2. Create your account</h2>
                  <div className="mt-4 space-y-4">
                    <div className="form-control">
                      <label className="label">
                        <span className="label-text">Full Name</span>
                      </label>
                      <input
                        type="text"
                        placeholder="Enter your full name"
                        className="input input-bordered"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        required
                        disabled={isLoading}
                      />
                    </div>
                    <div className="form-control">
                      <label className="label">
                        <span className="label-text">Email Address</span>
                      </label>
                      <input
                        type="email"
                        placeholder="Enter your email"
                        className="input input-bordered"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        disabled={isLoading}
                      />
                    </div>
                    <div className="form-control">
                      <label className="label">
                        <span className="label-text">Password</span>
                      </label>
                      <input
                        type="password"
                        placeholder="Choose a password (at least 8 characters)"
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
                  {isLoading ? <span className="loading loading-spinner"></span> : "Proceed to Payment"}
                </button>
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
