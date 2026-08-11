import { Container } from "@/components/blocks";

// Skeleton placeholder for route transitions (matches the interior-page shape).
export default function Loading() {
  return (
    <Container className="py-20 md:py-28">
      <div className="animate-pulse space-y-6">
        <div className="h-10 w-2/3 rounded-lg bg-base-300" />
        <div className="h-5 w-full max-w-xl rounded bg-base-200" />
        <div className="h-5 w-4/5 max-w-lg rounded bg-base-200" />
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          <div className="h-40 rounded-box bg-base-200" />
          <div className="h-40 rounded-box bg-base-200" />
        </div>
      </div>
    </Container>
  );
}
