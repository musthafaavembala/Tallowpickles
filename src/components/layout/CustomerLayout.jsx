import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import { isDemoMode } from '../../lib/firebase';
import BackButton from '../common/BackButton';

export default function CustomerLayout() {
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F0]">
      {isDemoMode && (
        <div className="bg-amber-100 px-4 py-2 text-center text-xs font-semibold text-amber-950">
          DEMO PREVIEW — Orders, accounts, and catalog changes are not persisted.
        </div>
      )}
      <Header />
      <main className="flex-1">
        {pathname !== '/' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 sm:pt-4">
            <BackButton />
          </div>
        )}
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
