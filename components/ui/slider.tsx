interface SliderProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
}

export const Slider = ({ value, onChange, min = 0, max = 100 }: SliderProps) => (
  <div className="w-full py-2 px-1">
    <div className="flex justify-between items-end mb-4">
      <span className="text-xs text-zinc-600 font-mono">{min}</span>
      <span className="text-4xl font-black text-violet-500 tracking-tighter">
        {value}
      </span>
      <span className="text-xs text-zinc-600 font-mono">{max}</span>
    </div>
    <div className="relative w-full h-2 bg-zinc-800 rounded-full">
      <div
        className="absolute h-full bg-gradient-to-r from-violet-800 to-violet-500 rounded-full"
        style={{
          width: `${Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100))}%`,
        }}
      />
      <input
        type="range"
        min={min}
        max={max}
        value={value || 0}
        onChange={(e) => onChange(parseInt(e.target.value))}
        className="absolute w-full h-full opacity-0 cursor-pointer"
      />
      <div
        className="absolute top-1/2 -mt-3 w-6 h-6 bg-white border-4 border-violet-600 rounded-full shadow-lg pointer-events-none transition-all"
        style={{
          left: `calc(${Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100))}% - 12px)`,
        }}
      />
    </div>
  </div>
);
