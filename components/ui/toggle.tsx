import { CheckCircle } from "lucide-react";

interface ToggleProps {
  value: boolean;
  onChange: (value: boolean) => void;
  label: string;
}

export const Toggle = ({ value, onChange, label }: ToggleProps) => (
  <button
    onClick={() => onChange(!value)}
    className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all ${
      value
        ? "bg-violet-900/20 border-violet-500/50 text-violet-300"
        : "bg-black border-zinc-800 text-zinc-500"
    }`}
  >
    <span className="font-medium">{label}</span>
    <div
      className={`w-6 h-6 rounded-full flex items-center justify-center border transition-all ${
        value ? "bg-violet-600 border-violet-600 text-white" : "border-zinc-700"
      }`}
    >
      {value && <CheckCircle className="w-4 h-4" />}
    </div>
  </button>
);
