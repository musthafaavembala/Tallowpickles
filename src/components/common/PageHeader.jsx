import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export default function PageHeader({ title, subtitle, eyebrow, breadcrumbs = [] }) {
  return (
    <section className="bg-white border-b border-[#E4E4DE] py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {breadcrumbs.length > 0 && (
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs text-[#636159] mb-4 flex-wrap"
          >
            <Link to="/" className="hover:text-[#1C1B18] transition-colors">
              Home
            </Link>
            {breadcrumbs.map((bc, i) => (
              <span key={bc.label} className="inline-flex items-center gap-1.5">
                <ChevronRight className="w-3.5 h-3.5 opacity-60" strokeWidth={1.5} />
                {bc.to && i < breadcrumbs.length - 1 ? (
                  <Link to={bc.to} className="hover:text-[#1C1B18] transition-colors">
                    {bc.label}
                  </Link>
                ) : (
                  <span className="text-[#1C1B18] font-medium">{bc.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}

        {eyebrow && (
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#174332] mb-2">
            {eyebrow}
          </p>
        )}
        <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-[-0.025em] text-[#1C1B18]">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-3 text-sm sm:text-base text-[#636159] max-w-2xl leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}
