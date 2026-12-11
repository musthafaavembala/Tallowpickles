import { Link } from 'react-router-dom';
import tallowLogo from '../../images/tallowlogo.jpg';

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
      <img
        src={tallowLogo}
        alt=""
        className={`${styles.emblem} rounded-full object-contain shrink-0 transition-transform duration-300 group-hover:scale-105`}
        aria-hidden="true"
      />

      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-bold uppercase ${styles.wordmark} ${
            isDarkBg ? 'text-[#FAF6F0]' : 'text-[#174332]'
          }`}
        >
          TALL<span className="text-[#C89B3C]">O</span>W
        </span>
        {showTagline && (
          <span
            className={`${styles.sub} tracking-[0.18em] uppercase font-medium mt-1 ${
              isDarkBg ? 'text-[#DFBA66]' : 'text-[#285A3F]/80'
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
    <Link to={to} aria-label="TALLOW Home" className="inline-flex items-center">
      {content}
    </Link>
  );
}
