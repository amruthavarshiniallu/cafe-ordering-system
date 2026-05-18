import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { ShoppingCart, Coffee, Home, Search } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { motion, AnimatePresence } from 'framer-motion';

export function CustomerLayout() {
  const { totalItems, tableNumber } = useCart();
  const location = useLocation();

  // Don't show bottom nav on success or order tracking pages to keep them focused
  const hideBottomNav = location.pathname.includes('/success') || location.pathname.includes('/order/');

  return (
    <div className="min-h-screen pb-20 bg-zinc-950 text-zinc-100 font-sans selection:bg-amber-500/30">
      <header className="sticky top-0 z-50 bg-zinc-950/80 backdrop-blur-md border-b border-zinc-800">
        <div className="max-w-md mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-600 to-amber-400 flex items-center justify-center text-zinc-950">
              <Coffee size={18} strokeWidth={2.5} />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-white">Lumina Cafe</h1>
          </Link>
          {tableNumber && (
            <div className="px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-xs font-medium text-amber-500 shadow-sm shadow-amber-500/10">
              Table {tableNumber}
            </div>
          )}
        </div>
      </header>

      <main className="max-w-md mx-auto min-h-[calc(100vh-4rem)]">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      {!hideBottomNav && (
        <div className="fixed bottom-0 inset-x-0 z-50 bg-zinc-950/90 backdrop-blur-lg border-t border-zinc-800 pb-safe">
          <div className="max-w-md mx-auto px-6 h-16 flex items-center justify-between">
            <Link to="/" className={`flex flex-col items-center gap-1 ${location.pathname === '/' ? 'text-amber-500' : 'text-zinc-500'} hover:text-amber-400 transition-colors`}>
              <Home size={20} />
              <span className="text-[10px] font-medium uppercase tracking-wider">Home</span>
            </Link>
            <Link to="/menu" className={`flex flex-col items-center gap-1 ${location.pathname === '/menu' ? 'text-amber-500' : 'text-zinc-500'} hover:text-amber-400 transition-colors`}>
              <Search size={20} />
              <span className="text-[10px] font-medium uppercase tracking-wider">Menu</span>
            </Link>
            <Link to="/cart" className={`relative flex flex-col items-center gap-1 ${location.pathname === '/cart' ? 'text-amber-500' : 'text-zinc-500'} hover:text-amber-400 transition-colors`}>
              <div className="relative">
                <ShoppingCart size={20} />
                <AnimatePresence>
                  {totalItems > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="absolute -top-2 -right-2 w-4 h-4 bg-amber-500 text-zinc-950 text-[10px] font-bold rounded-full flex items-center justify-center"
                    >
                      {totalItems}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
              <span className="text-[10px] font-medium uppercase tracking-wider">Cart</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
