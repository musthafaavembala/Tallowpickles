import { Link } from 'react-router-dom';

export default function TellowLogo({
  variant = 'light',
  showTagline = false,
  size = 'md',
  to = '/',
}) {
  const sizeMap = {
    sm: 'h-12 sm:h-14 w-auto',
    md: 'h-14 sm:h-16 w-auto',
    lg: 'h-20 sm:h-24 w-auto',
  };

  const logoSize = sizeMap[size] || sizeMap.md;

  const content = (
    <img
      src="/images/tallow-logo.png"
      alt="TALLOW"
      className={`${logoSize} max-w-[70vw] object-contain shrink-0`}
    />
  );

  if (!to) return content;

  return (
    <Link to={to} aria-label="TALLOW Home" className="inline-flex items-center">
      {content}
    </Link>
  );
}
