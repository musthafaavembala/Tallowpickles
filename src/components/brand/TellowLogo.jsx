import { Link } from 'react-router-dom';

export default function TellowLogo({
  variant = 'light',
  showTagline = false,
  size = 'md',
  to = '/',
}) {
  const sizeMap = {
    sm: 'w-12 h-12 sm:w-14 sm:h-14',
    md: 'w-14 h-14 sm:w-16 sm:h-16',
    lg: 'w-20 h-20 sm:w-24 sm:h-24',
  };

  const logoSize = sizeMap[size] || sizeMap.md;

  const content = (
    <img
      src="/images/tallow-logo.png"
      alt="TALLOW"
      className={`${logoSize} max-w-[70vw] rounded-full object-contain shrink-0`}
    />
  );

  if (!to) return content;

  return (
    <Link to={to} aria-label="TALLOW Home" className="inline-flex items-center">
      {content}
    </Link>
  );
}
