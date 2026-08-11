import Link from "next/link";
import { Container } from "@/components/blocks";

export default function NotFound() {
  return (
    <section>
      <Container className="flex min-h-[60vh] flex-col items-center justify-center py-24 text-center">
        <p className="label-mono text-primary">Page not found</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight">This page does not exist</h1>
        <p className="mt-3 max-w-md text-base-content/70">
          The page you are looking for may have moved or is not available yet.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-primary">
            Back to home
          </Link>
          <Link href="/contact" className="btn btn-ghost">
            Contact us
          </Link>
        </div>
      </Container>
    </section>
  );
}
