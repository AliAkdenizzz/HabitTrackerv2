interface RatingStarsProps {
  value: number;
  onChange: (value: number) => void;
  max?: number;
}

export const RatingStars = ({ value, onChange, max = 5 }: RatingStarsProps) => (
  <div className="flex gap-2 bg-black p-2 rounded-xl border border-zinc-800 inline-flex">
    {[...Array(max)].map((_, i) => (
      <button
        key={i}
        onClick={() => onChange(i + 1)}
        className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all font-bold text-sm ${
          (value || 0) > i
            ? "bg-violet-600 text-white shadow-lg shadow-violet-900/40"
            : "bg-zinc-900 text-zinc-600 hover:bg-zinc-800 hover:text-zinc-400"
        }`}
      >
        {i + 1}
      </button>
    ))}
  </div>
);
