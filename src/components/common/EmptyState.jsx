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
    <div className="bg-white rounded-lg border border-[#E4E4DE] p-8 sm:p-12 text-center max-w-lg mx-auto">
      {Icon && (
        <div className="w-12 h-12 rounded-full bg-[#FAF9F5] border border-[#E4E4DE] flex items-center justify-center mx-auto mb-4 text-[#174332]">
          <Icon className="w-5 h-5" strokeWidth={1.5} />
        </div>
      )}
      <h3 className="font-display text-xl font-semibold text-[#1C1B18]">{title}</h3>
      {description && (
        <p className="text-sm text-[#636159] mt-2 leading-relaxed">{description}</p>
      )}
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="inline-flex items-center justify-center mt-6 px-6 py-2.5 rounded-md bg-[#174332] text-[#FAF9F5] text-sm font-medium hover:bg-[#113326] active:scale-[0.98] transition-all"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionTo && (
        <button
          type="button"
          onClick={onAction}
          className="inline-flex items-center justify-center mt-6 px-6 py-2.5 rounded-md bg-[#174332] text-[#FAF9F5] text-sm font-medium hover:bg-[#113326] active:scale-[0.98] transition-all cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
