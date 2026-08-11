import { ReactNode } from "react";

type BentoCardProps = {
  children: ReactNode;
  className?: string;
};

export function BentoCard({ children, className }: BentoCardProps) {
  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden rounded-box border border-base-300 bg-base-100 p-6 transition-transform duration-300 hover:scale-[1.02] hover:border-primary/40 ${className}`}
    >
      {children}
    </div>
  );
}
