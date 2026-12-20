import React from 'react';
import { Outlet } from 'react-router-dom';
import ShopNavbar from './ShopNavbar';
import Footer from '../common/Footer';
import { useLanguage } from '../../context/LanguageContext';

export default function ShopLayout() {
  const { isRTL } = useLanguage();

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className="min-h-screen flex flex-col bg-slate-950 text-slate-100 transition-colors"
    >
      <ShopNavbar />
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
