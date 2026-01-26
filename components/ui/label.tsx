import { LabelHTMLAttributes } from "react";

interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  children: React.ReactNode;
}

export const Label = ({ children, className = "", ...props }: LabelProps) => (
  <label
    className={`block text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2 pl-1 ${className}`}
    {...props}
  >
    {children}
  </label>
);
