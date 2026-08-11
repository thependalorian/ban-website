"use client";

import Link from "next/link";
import { Container } from "@/components/blocks";

// App-level error boundary. Client component per Next.js requirements.
export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section>
      <Container className="flex min-h-[60vh] flex-col items-center justify-center py-24 text-center">
        <p className="label-mono text-error">Something went wrong</p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight">We hit an unexpected error</h1>
        <p className="mt-3 max-w-md text-base-content/70">
          Please try again. If the problem continues, get in touch and we will help.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={reset} className="btn btn-primary">
            Try again
          </button>
          <Link href="/contact" className="btn btn-ghost">
            Contact us
          </Link>
        </div>
      </Container>
    </section>
  );
}
