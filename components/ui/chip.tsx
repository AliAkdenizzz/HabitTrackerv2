interface ChipProps {
  label: string;
  selected: boolean;
  onClick: () => void;
}

export const Chip = ({ label, selected, onClick }: ChipProps) => (
  <button
    onClick={onClick}
    className={`px-4 py-2 rounded-lg text-sm font-bold transition-all border ${
      selected
        ? "bg-violet-600 border-violet-500 text-white shadow-lg shadow-violet-900/30"
        : "bg-zinc-900 border-zinc-800 text-zinc-500 hover:bg-zinc-800 hover:text-zinc-300"
    }`}
  >
    {label}
  </button>
);
