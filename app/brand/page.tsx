import type { Metadata } from 'next';
import { brandColors, brandFonts, brandLayout } from '@/lib/brand';
import Image from 'next/image';

export const metadata: Metadata = {
  title: 'Brand Guidelines',
  robots: { index: false, follow: false },
};

export default function BrandPage() {
  return (
    <div className="ban-section">
      <div className={brandLayout.container}>
        <h1 className="text-4xl font-bold ban-wordmark">Brand Guidelines</h1>

        <section className="mt-16">
          <h2 className="text-2xl font-bold">Logos</h2>
          <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
            <div>
              <h3 className="text-lg font-semibold">Light Logo</h3>
              <div className="mt-4 rounded-lg border border-base-300 bg-base-100 p-8">
                <Image src="/brand/logo-light.svg" alt="BAN Light Logo" width={400} height={100} />
              </div>
            </div>
            <div>
              <h3 className="text-lg font-semibold">Dark Logo</h3>
              <div className="mt-4 rounded-lg border border-base-300 bg-neutral p-8">
                <Image src="/brand/logo-dark.svg" alt="BAN Dark Logo" width={400} height={100} />
              </div>
            </div>
            <div>
              <h3 className="text-lg font-semibold">Light Icon</h3>
              <div className="mt-4 rounded-lg border border-base-300 bg-base-100 p-8">
                <Image src="/brand/logo-icon.svg" alt="BAN Light Icon" width={100} height={100} />
              </div>
            </div>
            <div>
              <h3 className="text-lg font-semibold">Dark Icon</h3>
              <div className="mt-4 rounded-lg border border-base-300 bg-neutral p-8">
                <Image src="/brand/logo-icon-dark.svg" alt="BAN Dark Icon" width={100} height={100} />
              </div>
            </div>
          </div>
        </section>

        <section className="mt-16">
          <h2 className="text-2xl font-bold">Color Palette</h2>
          <div className="mt-8 grid grid-cols-2 gap-8 md:grid-cols-4">
            {Object.entries(brandColors).map(([name, hex]) => (
              <div key={name}>
                <div className="h-24 w-full rounded-lg border border-base-300" style={{ backgroundColor: hex }}></div>
                <div className="mt-4">
                  <p className="font-semibold capitalize">{name}</p>
                  <p className="text-sm text-base-content/60">{hex}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-16">
          <h2 className="text-2xl font-bold">Typography</h2>
          <div className="mt-8 space-y-4">
            <div>
              <p className="font-semibold">Display Font</p>
              <p className="font-display text-4xl">Aa</p>
              <p className="text-sm text-base-content/60">var(--font-ban-display)</p>
            </div>
            <div>
              <p className="font-semibold">Body Font</p>
              <p style={{ fontFamily: brandFonts.body }} className="text-lg">The quick brown fox jumps over the lazy dog.</p>
              <p className="text-sm text-base-content/60">var(--font-ban-body)</p>
            </div>
            <div>
              <p className="font-semibold">Mono Font</p>
              <p className="font-mono text-lg">{'const greeting = "Hello, World!";'}</p>
              <p className="text-sm text-base-content/60">var(--font-ban-mono)</p>
            </div>
          </div>
        </section>

        <section className="mt-16">
          <h2 className="text-2xl font-bold">Layout</h2>
          <div className="mt-8 space-y-2">
            <p><code className="font-mono">{brandLayout.container}</code></p>
            <p><code className="font-mono">{brandLayout.sectionY}</code></p>
            <p><code className="font-mono">{brandLayout.sectionYSm}</code></p>
          </div>
        </section>
      </div>
    </div>
  );
}
