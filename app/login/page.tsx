import { Suspense } from "react";
import { Container, Section } from "@/components/blocks";
import { LoginForm } from "@/components/LoginForm";

export const metadata = {
  title: "Sign in",
  description: "Sign in to the Blockchain Association of Namibia member and admin area.",
};

export default function LoginPage() {
  return (
    <Section>
      <Container className="flex justify-center">
        <div className="w-full max-w-sm">
          <div className="rounded-box border border-base-300 bg-base-100 p-8">
            <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
            <p className="mt-2 text-sm text-base-content/70">
              Access the member portal and administration area.
            </p>
            <Suspense>
              <LoginForm />
            </Suspense>
          </div>
        </div>
      </Container>
    </Section>
  );
}
