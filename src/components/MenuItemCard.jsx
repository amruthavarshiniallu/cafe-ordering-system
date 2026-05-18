import React from 'react';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { useCart } from '../context/CartContext';

export function MenuItemCard({ item, index }) {
  const { addToCart } = useCart();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.3 }}
      className="bg-zinc-900/50 border border-zinc-800 rounded-2xl overflow-hidden flex flex-col group hover:border-zinc-700 transition-colors"
    >
      <div className="relative h-48 overflow-hidden">
        <img 
          src={item.image} 
          alt={item.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent opacity-80" />
      </div>
      
      <div className="p-4 flex-1 flex flex-col relative z-10 -mt-8">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-semibold text-white leading-tight">{item.name}</h3>
          <span className="text-amber-400 font-medium whitespace-nowrap ml-3">
            ${item.price.toFixed(2)}
          </span>
        </div>
        <p className="text-sm text-zinc-400 mb-4 flex-1">{item.description}</p>
        
        <button
          onClick={() => addToCart(item)}
          className="w-full py-2.5 px-4 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl flex items-center justify-center gap-2 transition-colors active:scale-95 transform duration-150"
        >
          <Plus size={16} className="text-amber-500" />
          <span className="text-sm font-medium">Add to Cart</span>
        </button>
      </div>
    </motion.div>
  );
}
