// components/portal/PortalNav.tsx
import Link from 'next/link';
import { BentoCard } from '@/components/BentoCard';
import { Icon, type IconName } from '@/components/Icon';

type PortalLink = {
  href: string;
  title: string;
  description: string;
  icon: IconName;
  className?: string;
};

const portalLinks: PortalLink[] = [
  {
    href: '/portal/certificate',
    title: 'Certificate',
    description: 'Your official BAN membership certificate.',
    icon: 'seal-check',
  },
  {
    href: '/portal/directory',
    title: 'Member Directory',
    description: 'Connect with other members of the association.',
    icon: 'users',
  },
  {
    href: '/portal/events',
    title: 'Upcoming Events',
    description: 'See what is coming up in the community.',
    icon: 'calendar-blank',
  },
  {
    href: '/portal/resources',
    title: 'Resources',
    description: 'Reports and guides available to members.',
    icon: 'book-open',
    className: 'lg:col-span-2',
  },
  {
    href: '/portal/settings',
    title: 'Settings',
    description: 'Manage your profile and preferences.',
    icon: 'gear',
  },
];

export function PortalNav() {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      {portalLinks.map((link) => (
        <BentoCard key={link.href} className={link.className || ''}>
          <div className="flex flex-col h-full">
            <div className="flex items-center gap-4">
                <Icon name={link.icon} size={24} className="text-primary" />
                <h3 className="text-lg font-semibold">{link.title}</h3>
            </div>
            <p className="mt-2 text-sm text-base-content/70">{link.description}</p>
            <div className="flex-grow" />
            <div className="card-actions mt-4">
                <Link href={link.href} className="btn btn-sm btn-ghost -ml-2 self-start">
                    Go to {link.title} <Icon name="arrow" size={16} />
                </Link>
            </div>
          </div>
        </BentoCard>
      ))}
    </div>
  );
}
