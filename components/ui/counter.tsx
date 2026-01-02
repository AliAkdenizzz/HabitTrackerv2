interface CounterProps {
  value: number;
  onChange: (value: number) => void;
  label: string;
}

export const Counter = ({ value, onChange, label }: CounterProps) => (
  <div className="flex items-center justify-between bg-black p-3 rounded-xl border border-zinc-800">
    <span className="text-sm font-medium text-zinc-400 ml-1">{label}</span>
    <div className="flex items-center gap-3">
      <button
        onClick={() => onChange(Math.max(0, (value || 0) - 1))}
        className="w-9 h-9 flex items-center justify-center rounded-lg bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors border border-zinc-800"
      >
        -
      </button>
      <span className="w-8 text-center font-mono font-bold text-xl text-white">
        {value || 0}
      </span>
      <button
        onClick={() => onChange((value || 0) + 1)}
        className="w-9 h-9 flex items-center justify-center rounded-lg bg-violet-600 text-white hover:bg-violet-500 transition-colors shadow-lg shadow-violet-900/20"
      >
        +
      </button>
    </div>
  </div>
);
