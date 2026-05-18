import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ArrowRight, Loader2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';

export function Cart() {
  const { cartItems, updateQuantity, removeFromCart, totalCost, tableNumber, clearCart } = useCart();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const finalTotal = totalCost * 1.08;

  const handleCheckout = async () => {
    if (!tableNumber) {
      toast.error('Please scan your table QR code to order.');
      return;
    }

    try {
      setIsSubmitting(true);
      
      // 1. Create order
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert({
          table_number: parseInt(tableNumber),
          total_amount: finalTotal,
          status: 'Pending'
        })
        .select()
        .single();

      if (orderError) throw orderError;

      // 2. Create order items
      const orderItems = cartItems.map(item => ({
        order_id: orderData.id,
        menu_item_id: item.id,
        quantity: item.quantity,
        price_at_time: item.price
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (itemsError) throw itemsError;

      // 3. Success
      clearCart();
      toast.success('Order placed successfully!');
      navigate(`/order/${orderData.id}`);
      
    } catch (error) {
      console.error('Checkout error:', error);
      toast.error('Failed to place order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-6 text-center min-h-[calc(100vh-4rem-4rem)]">
        <div className="w-24 h-24 bg-zinc-900 border border-zinc-800 rounded-full flex items-center justify-center mb-6">
          <Trash2 size={32} className="text-zinc-600" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Your cart is empty</h2>
        <p className="text-zinc-400 mb-8">Looks like you haven't added any items yet.</p>
        <Link 
          to="/menu"
          className="px-6 py-3 bg-zinc-800 hover:bg-zinc-700 text-white font-medium rounded-xl transition-colors"
        >
          Browse Menu
        </Link>
      </div>
    );
  }

  return (
    <div className="p-4 pt-6 pb-32">
      <h2 className="text-3xl font-bold text-white tracking-tight mb-6">Your Order</h2>
      
      <div className="space-y-4 mb-8">
        <AnimatePresence>
          {cartItems.map((item) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95, height: 0 }}
              className="flex gap-4 p-4 bg-zinc-900/50 border border-zinc-800 rounded-2xl"
            >
              <img 
                src={item.image || item.image_url} 
                alt={item.name}
                className="w-20 h-20 rounded-xl object-cover"
              />
              <div className="flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start">
                    <h3 className="text-white font-medium leading-tight">{item.name}</h3>
                    <button 
                      onClick={() => removeFromCart(item.id)}
                      className="text-zinc-500 hover:text-red-400 transition-colors"
                      disabled={isSubmitting}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <p className="text-amber-500 font-medium text-sm mt-1">${item.price.toFixed(2)}</p>
                </div>
                
                <div className="flex items-center gap-3 mt-2">
                  <button 
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    disabled={isSubmitting}
                    className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center text-zinc-300 hover:bg-zinc-700 hover:text-white transition-colors disabled:opacity-50"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="text-white font-medium w-4 text-center">{item.quantity}</span>
                  <button 
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    disabled={isSubmitting}
                    className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center text-zinc-300 hover:bg-zinc-700 hover:text-white transition-colors disabled:opacity-50"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="border-t border-zinc-800 pt-6 space-y-4 mb-8">
        <div className="flex justify-between text-zinc-400">
          <span>Subtotal</span>
          <span>${totalCost.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-zinc-400">
          <span>Taxes (8%)</span>
          <span>${(totalCost * 0.08).toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-xl font-bold text-white pt-2 border-t border-zinc-800">
          <span>Total</span>
          <span className="text-amber-500">${finalTotal.toFixed(2)}</span>
        </div>
      </div>

      <button
        onClick={handleCheckout}
        disabled={!tableNumber || isSubmitting}
        className="w-full py-4 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 disabled:hover:bg-amber-500 text-zinc-950 font-bold rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95"
      >
        {isSubmitting ? (
          <Loader2 className="animate-spin" size={20} />
        ) : tableNumber ? (
          <>Place Order - ${finalTotal.toFixed(2)} <ArrowRight size={18} /></>
        ) : (
          'Please Scan Table QR Code to Order'
        )}
      </button>
    </div>
  );
}
