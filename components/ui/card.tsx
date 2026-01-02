import { LucideIcon } from "lucide-react";

interface CardProps {
  title: string;
  icon: LucideIcon;
  children: React.ReactNode;
  className?: string;
}

export const Card = ({
  title,
  icon: Icon,
  children,
  className = "",
}: CardProps) => (
  <div
    className={`relative bg-zinc-900 border border-zinc-800/60 rounded-2xl p-5 mb-5 shadow-sm ${className}`}
  >
    <div className="flex items-center gap-3 mb-5 border-b border-zinc-800/60 pb-3">
      <div className="p-2 bg-zinc-950 rounded-lg border border-zinc-800">
        <Icon className="w-5 h-5 text-violet-400" />
      </div>
      <h2 className="text-lg font-bold text-white tracking-wide">{title}</h2>
    </div>
    {children}
  </div>
);
