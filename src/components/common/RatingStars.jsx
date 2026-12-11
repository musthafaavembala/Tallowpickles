import { Star } from 'lucide-react';

const STARS = [1, 2, 3, 4, 5];

export default function RatingStars({
  value = 0,
  interactive = false,
  onChange,
}) {
  if (interactive) {
    return (
      <div role="group" aria-label="Choose a rating" className="inline-flex items-center gap-1">
        {STARS.map((star) => (
          <button
            key={star}
            type="button"
            aria-label={`Rate ${star} star${star === 1 ? '' : 's'}`}
            aria-pressed={value === star}
            onClick={() => onChange(star)}
            className="rounded-full p-1 transition-transform hover:scale-110 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B3C]"
          >
            <Star
              aria-hidden="true"
              className={`h-6 w-6 ${
                star <= value
                  ? 'fill-[#C89B3C] text-[#A67C24]'
                  : 'text-[#CFC5B5]'
              }`}
            />
          </button>
        ))}
      </div>
    );
  }

  return (
    <span
      role="img"
      aria-label={`${value} out of 5 stars`}
      className="inline-flex items-center gap-0.5"
    >
      {STARS.map((star) => (
        <Star
          key={star}
          aria-hidden="true"
          className={`h-4 w-4 ${
            star <= value
              ? 'fill-[#C89B3C] text-[#A67C24]'
              : 'text-[#CFC5B5]'
          }`}
        />
      ))}
    </span>
  );
}
