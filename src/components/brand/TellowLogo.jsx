import { Link } from 'react-router-dom';

export default function TellowLogo({
  variant = 'light',
  showTagline = false,
  size = 'md',
  to = '/',
}) {
  const isDarkBg = variant === 'dark';

  const sizeMap = {
    sm: { wordmark: 'text-xl sm:text-2xl tracking-[0.22em]', emblem: 'w-7 h-7', sub: 'text-[9px]' },
    md: {
      wordmark: 'text-lg sm:text-3xl tracking-[0.16em] sm:tracking-[0.24em]',
      emblem: 'w-7 h-7 sm:w-9 sm:h-9',
      sub: 'text-[10px]',
    },
    lg: { wordmark: 'text-3xl sm:text-4xl tracking-[0.26em]', emblem: 'w-11 h-11', sub: 'text-[11px]' },
  };

  const styles = sizeMap[size] || sizeMap.md;

  const content = (
    <span className="inline-flex items-center gap-2 sm:gap-3 group select-none">
      {/* Bespoke geometric TELLOW crest — original seal mark */}
      <svg
        viewBox="0 0 44 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${styles.emblem} shrink-0 transition-transform duration-300 group-hover:scale-105`}
        aria-hidden="true"
      >
        <rect
          x="2"
          y="2"
          width="40"
          height="40"
          rx="10"
          fill={isDarkBg ? '#FAF6F0' : '#3B2314'}
        />
        <rect
          x="5.5"
          y="5.5"
          width="33"
          height="33"
          rx="7.5"
          stroke="#C89B3C"
          strokeWidth="1.2"
          strokeOpacity="0.85"
        />
        <path
          d="M13 15.5H31M22 15.5V31.5"
          stroke={isDarkBg ? '#3B2314' : '#FAF6F0'}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <circle cx="22" cy="10.5" r="1.75" fill="#C89B3C" />
        <path
          d="M17.5 31.5H26.5"
          stroke="#C89B3C"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>

      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-bold uppercase ${styles.wordmark} ${
            isDarkBg ? 'text-[#FAF6F0]' : 'text-[#3B2314]'
          }`}
        >
          TELL<span className="text-[#C89B3C]">O</span>W
        </span>
        {showTagline && (
          <span
            className={`${styles.sub} tracking-[0.18em] uppercase font-medium mt-1 ${
              isDarkBg ? 'text-[#DFBA66]' : 'text-[#5A3823]/80'
            }`}
          >
            Authentic Taste · Premium Quality
          </span>
        )}
      </span>
    </span>
  );

  if (!to) return content;

  return (
    <Link to={to} aria-label="TELLOW Home" className="inline-flex items-center">
      {content}
    </Link>
  );
}
