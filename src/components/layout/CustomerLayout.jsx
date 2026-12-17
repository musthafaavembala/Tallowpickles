import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import { isDemoMode } from '../../lib/firebase';
import BackButton from '../common/BackButton';

export default function CustomerLayout() {
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F5] text-[#1C1B18]">
      {isDemoMode && (
        <div className="bg-[#EFECE6] border-b border-[#E4E4DE] px-4 py-2 text-center text-xs font-medium text-[#1C1B18]">
          DEMO PREVIEW — Orders, accounts, and catalog changes are not persisted.
        </div>
      )}
      <Header />
      <main className="flex-1">
        {pathname !== '/' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
            <BackButton />
          </div>
        )}
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
