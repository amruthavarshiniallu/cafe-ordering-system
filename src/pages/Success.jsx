import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock } from 'lucide-react';
import { useCart } from '../context/CartContext';

export function Success() {
  const { tableNumber } = useCart();
  // Generate a random order number
  const orderNumber = Math.floor(1000 + Math.random() * 9000);

  return (
    <div className="flex flex-col items-center justify-center p-6 text-center min-h-[calc(100vh-4rem-4rem)]">
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ 
          type: "spring",
          stiffness: 260,
          damping: 20,
          delay: 0.1 
        }}
        className="w-24 h-24 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mb-8 shadow-[0_0_40px_rgba(16,185,129,0.1)]"
      >
        <CheckCircle2 size={48} className="text-emerald-500" />
      </motion.div>

      <motion.h1 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.4 }}
        className="text-3xl font-bold text-white mb-2 tracking-tight"
      >
        Order Confirmed!
      </motion.h1>

      <motion.p 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.4 }}
        className="text-zinc-400 mb-8 max-w-sm"
      >
        Your order #{orderNumber} has been received and is being prepared by our baristas.
      </motion.p>

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4, duration: 0.4 }}
        className="w-full max-w-xs space-y-4 mb-8"
      >
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-amber-500/10 flex items-center justify-center">
            <Clock className="text-amber-500" size={20} />
          </div>
          <div className="text-left">
            <p className="text-xs text-zinc-400 uppercase tracking-wider">Estimated Time</p>
            <p className="text-lg font-semibold text-white">5 - 10 minutes</p>
          </div>
        </div>

        {tableNumber && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center text-white font-bold">
              {tableNumber}
            </div>
            <div className="text-left">
              <p className="text-xs text-zinc-400 uppercase tracking-wider">Delivery to</p>
              <p className="text-lg font-semibold text-white">Table {tableNumber}</p>
            </div>
          </div>
        )}
      </motion.div>
      
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.4 }}
      >
        <Link 
          to="/menu"
          className="text-amber-500 font-medium hover:text-amber-400 transition-colors"
        >
          Order Something Else
        </Link>
      </motion.div>
    </div>
  );
}
