import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export default function PageHeader({ title, subtitle, eyebrow, breadcrumbs = [] }) {
  return (
    <section className="bg-[#3B2314] text-[#FAF6F0] py-10 sm:py-14 relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 30%, #C89B3C 0%, transparent 45%), radial-gradient(circle at 85% 80%, #DFBA66 0%, transparent 40%)',
        }}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {breadcrumbs.length > 0 && (
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs text-[#DFBA66]/80 mb-3 flex-wrap"
          >
            <Link to="/" className="hover:text-[#FAF6F0] transition-colors">
              Home
            </Link>
            {breadcrumbs.map((bc, i) => (
              <span key={bc.label} className="inline-flex items-center gap-1.5">
                <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                {bc.to && i < breadcrumbs.length - 1 ? (
                  <Link to={bc.to} className="hover:text-[#FAF6F0] transition-colors">
                    {bc.label}
                  </Link>
                ) : (
                  <span className="text-[#FAF6F0] font-medium">{bc.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}

        {eyebrow && (
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#DFBA66] mb-2">
            {eyebrow}
          </p>
        )}
        <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-3 text-sm sm:text-base text-[#FAF6F0]/80 max-w-2xl leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}
