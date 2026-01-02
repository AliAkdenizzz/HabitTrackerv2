interface InputNumberProps {
  value: number | string;
  onChange: (value: string) => void;
  placeholder?: string;
  unit?: string;
  step?: number;
  min?: number;
}

export const InputNumber = ({
  value,
  onChange,
  placeholder,
  unit,
  step = 1,
  min,
}: InputNumberProps) => (
  <div className="relative group">
    <input
      type="number"
      step={step}
      min={min}
      value={value || ""}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full bg-black border border-zinc-800 text-white rounded-xl py-3 px-4 focus:border-violet-500 focus:ring-1 focus:ring-violet-500/50 focus:outline-none transition-all font-mono"
    />
    {unit && (
      <span className="absolute right-4 top-3 text-zinc-600 text-xs font-bold">
        {unit}
      </span>
    )}
  </div>
);
