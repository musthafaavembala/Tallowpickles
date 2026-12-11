import { Link } from 'react-router-dom';

export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
}) {
  return (
    <div className="bg-white rounded-2xl border border-[#E7DEC9] p-8 sm:p-12 text-center max-w-lg mx-auto">
      {Icon && (
        <div className="w-14 h-14 rounded-2xl bg-[#FAF6F0] border border-[#E7DEC9] flex items-center justify-center mx-auto mb-4 text-[#C89B3C]">
          <Icon className="w-7 h-7" />
        </div>
      )}
      <h3 className="font-display text-2xl font-bold text-[#17251D]">{title}</h3>
      {description && (
        <p className="text-sm text-[#46534A] mt-2 leading-relaxed">{description}</p>
      )}
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="inline-flex items-center justify-center mt-6 px-6 py-3 rounded-xl bg-[#174332] text-[#FAF6F0] text-sm font-semibold hover:bg-[#285A3F] transition-colors"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionTo && (
        <button
          type="button"
          onClick={onAction}
          className="inline-flex items-center justify-center mt-6 px-6 py-3 rounded-xl bg-[#174332] text-[#FAF6F0] text-sm font-semibold hover:bg-[#285A3F] transition-colors cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
