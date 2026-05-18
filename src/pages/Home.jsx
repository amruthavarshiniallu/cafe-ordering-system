import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, QrCode } from 'lucide-react';
import { useCart } from '../context/CartContext';

export function Home() {
  const { tableNumber } = useCart();

  return (
    <div className="flex flex-col items-center justify-center p-6 text-center min-h-[calc(100vh-4rem-4rem)]">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-32 h-32 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-8 shadow-[0_0_40px_rgba(245,158,11,0.1)]"
      >
        <img 
          src="https://images.unsplash.com/photo-1497935586351-b67a49e012bf?w=200&auto=format&fit=crop&q=60" 
          alt="Coffee Beans"
          className="w-full h-full rounded-full object-cover opacity-80"
        />
      </motion.div>

      <motion.h1 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1, duration: 0.4 }}
        className="text-4xl font-bold text-white mb-4 tracking-tight"
      >
        Welcome to <span className="text-amber-500">Lumina</span>
      </motion.h1>

      <motion.p 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.4 }}
        className="text-zinc-400 mb-8 max-w-sm"
      >
        Experience artisanal coffee and premium pastries crafted with passion and precision.
      </motion.p>

      {tableNumber ? (
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.4 }}
          className="w-full max-w-xs"
        >
          <div className="bg-zinc-900/80 border border-amber-500/30 rounded-2xl p-4 mb-6 flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-amber-500/10 flex items-center justify-center">
              <QrCode className="text-amber-500" size={20} />
            </div>
            <div className="text-left">
              <p className="text-xs text-zinc-400 uppercase tracking-wider">Checked In</p>
              <p className="text-lg font-semibold text-white">Table {tableNumber}</p>
            </div>
          </div>
          
          <Link 
            to="/menu"
            className="w-full py-4 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95"
          >
            Explore Menu
            <ArrowRight size={18} />
          </Link>
        </motion.div>
      ) : (
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.4 }}
          className="w-full max-w-xs p-6 bg-zinc-900 border border-zinc-800 rounded-2xl"
        >
          <QrCode className="text-zinc-500 mx-auto mb-4" size={32} />
          <p className="text-sm text-zinc-400 mb-4">
            Please scan the QR code on your table to start ordering.
          </p>
          <p className="text-xs text-zinc-500">
            Or view our <Link to="/menu" className="text-amber-500 hover:underline">menu</Link>
          </p>
        </motion.div>
      )}
    </div>
  );
}
