import { formatCurrency } from '../../utils/formatters';

/**
 * Minimal circular weight selector shared between product cards and product details.
 */
export default function WeightCircleSelector({
  weights = [],
  selectedIndex = null,
  onSelect,
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 py-0.5">
      {weights.map((w, idx) => {
        const active = idx === selectedIndex;
        const out =
          w.stock !== undefined &&
          w.stock !== null &&
          w.stock !== '' &&
          Number(w.stock) <= 0;

        return (
          <button
            key={w.weight}
            type="button"
            aria-pressed={active}
            aria-label={`${w.weight} — ${formatCurrency(w.price)}${out ? ' (Out of stock)' : ''}`}
            onClick={() => onSelect(idx)}
            className={`w-[52px] h-[52px] shrink-0 rounded-full flex items-center justify-center text-center font-bold text-xs tracking-tight border select-none cursor-pointer transition-[background-color,border-color,color,transform,box-shadow] duration-200 ease-out active:scale-95 motion-reduce:transition-none motion-reduce:transform-none ${
              active
                ? 'bg-[#1C1B18] border-[#1C1B18] text-white scale-105 ring-2 ring-[#1C1B18] ring-offset-2 ring-offset-[#FAF9F5]'
                : 'bg-white border-[#D8D8D2] text-[#1C1B18] scale-100 hover:border-[#1C1B18]'
            } ${out ? 'opacity-55' : ''}`}
          >
            {w.weight}
          </button>
        );
      })}
    </div>
  );
}
