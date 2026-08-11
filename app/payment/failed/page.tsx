"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Container, PageHero } from "@/components/blocks";

export default function PaymentFailedPage() {
  const searchParams = useSearchParams();
  const errorMessage = searchParams.get("_ERROR_MESSAGE");
  const bankErrorMessage = searchParams.get("_BANK_ERROR_MESSAGE");

  return (
    <>
      <PageHero
        title="Payment Failed"
        lead={errorMessage || bankErrorMessage || "An unexpected error occurred during payment."}
      />
      <Container className="py-12 text-center">
        <p>Please try again or contact us if the problem persists.</p>
        <Link href="/signup" className="btn btn-primary mt-8">
          Try Again
        </Link>
      </Container>
    </>
  );
}
