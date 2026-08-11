import Link from "next/link";
import { Logo } from "./Logo";
import { Icon } from "./Icon";
import { NewsletterSignup } from "./NewsletterSignup";
import { footerNav } from "@/lib/site";
import { getSiteSettings } from "@/lib/siteSettings";

export async function Footer() {
  const settings = await getSiteSettings();
  return (
    <footer className="border-t border-base-200 bg-base-200/40">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_repeat(3,1fr)]">
          <div className="max-w-xs">
            <Logo />
            <p className="mt-4 text-sm leading-relaxed text-base-content/70">
              The national voice for blockchain in Namibia. Advancing responsible adoption through
              education, policy, and ecosystem building.
            </p>
            <div className="mt-5 flex items-center gap-2 text-base-content/60">
              <Link
                href={settings.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="btn btn-ghost btn-square btn-sm"
              >
                <Icon name="linkedin" size={20} />
              </Link>
              <Link
                href={settings.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="btn btn-ghost btn-square btn-sm"
              >
                <Icon name="facebook" size={20} />
              </Link>
              <Link
                href={settings.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="btn btn-ghost btn-square btn-sm"
              >
                <Icon name="instagram" size={20} />
              </Link>
            </div>
          </div>

          {Object.entries(footerNav).map(([group, links]) => (
            <div key={group}>
              <h3 className="text-sm font-semibold">{group}</h3>
              <ul className="mt-4 space-y-2.5">
                {links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="text-sm text-base-content/70 transition-colors hover:text-primary"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 border-t border-base-300 pt-10">
          <NewsletterSignup />
        </div>

        <div className="mt-10 border-t border-base-300 pt-6">
          <p className="text-xs leading-relaxed text-base-content/70">
            Content on this website is provided for general information and educational purposes only
            and does not constitute financial, investment, legal, or tax advice. The Blockchain
            Association of Namibia is a non-profit membership body and is not a licensed virtual asset
            service provider.
          </p>
          <div className="mt-4 flex flex-col justify-between gap-2 text-xs text-base-content/70 sm:flex-row">
            <span>
              &copy; {new Date().getFullYear()} {settings.name}. {settings.location}.
            </span>
            <span>Non-profit association. Registration details to follow.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
