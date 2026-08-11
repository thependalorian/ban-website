import { Suspense } from "react";
import { Container, Section } from "@/components/blocks";
import { LoginForm } from "@/components/LoginForm";
import { chromeCopy } from "@/lib/copy/chrome";

export const metadata = {
  title: chromeCopy.login.title,
  description: chromeCopy.login.metaDescription,
};

export default function LoginPage() {
  return (
    <Section>
      <Container className="flex justify-center">
        <div className="w-full max-w-sm">
          <div className="rounded-box border border-base-300 bg-base-100 p-8">
            <h1 className="text-2xl font-semibold tracking-tight">{chromeCopy.login.title}</h1>
            <p className="mt-2 text-sm text-base-content/70">{chromeCopy.login.lead}</p>
            <Suspense>
              <LoginForm />
            </Suspense>
          </div>
        </div>
      </Container>
    </Section>
  );
}
