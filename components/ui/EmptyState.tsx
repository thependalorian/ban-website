import Link from "next/link";
import { Icon, type IconName } from "@/components/Icon";

type EmptyStateProps = {
  icon?: IconName;
  title: string;
  description?: string;
  action?: { label: string; href: string };
};

// Composed empty state for lists and collections. Communicates "nothing here yet"
// and, where possible, how to populate it. Used across the member portal and admin.
export function EmptyState({ icon = "cube", title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-box border border-dashed border-base-300 bg-base-100 px-6 py-16 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Icon name={icon} size={28} />
      </span>
      <h3 className="mt-5 text-lg font-semibold tracking-tight">{title}</h3>
      {description ? (
        <p className="mt-2 max-w-md text-sm text-base-content/70">{description}</p>
      ) : null}
      {action ? (
        <Link href={action.href} className="btn btn-primary btn-sm mt-6 rounded-full">
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}
