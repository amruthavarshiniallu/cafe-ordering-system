import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { Loader2, CheckCircle2, ChefHat, Check, Clock, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

export function OrderStatus() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const { data, error } = await supabase
          .from('orders')
          .select('*, order_items(quantity, menu_items(name))')
          .eq('id', id)
          .single();
        if (error) throw error;
        setOrder(data);
      } catch (error) {
        console.error('Failed to fetch order', error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();

    const channel = supabase
      .channel(`public:orders:id=eq.${id}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'orders', filter: `id=eq.${id}` },
        (payload) => {
          setOrder(prev => ({ ...prev, ...payload.new }));
        }
      )
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex justify-center items-center">
        <Loader2 className="animate-spin text-amber-500" size={48} />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="p-6 text-center mt-20">
        <h2 className="text-xl font-bold text-white mb-2">Order Not Found</h2>
        <Link to="/" className="text-amber-500 hover:underline">Return Home</Link>
      </div>
    );
  }

  const steps = ['Pending', 'Preparing', 'Ready', 'Served'];
  const currentStepIndex = steps.indexOf(order.status);

  return (
    <div className="p-6 pb-24">
      <Link to="/" className="inline-flex items-center text-sm text-zinc-400 hover:text-white mb-6 transition-colors">
        <ArrowLeft size={16} className="mr-1" /> Back to Home
      </Link>
      
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 text-center mb-8 relative overflow-hidden">
        {order.status === 'Ready' && (
          <div className="absolute inset-0 bg-emerald-500/10 pointer-events-none" />
        )}
        <h2 className="text-2xl font-bold text-white mb-2">Order #{order.id.slice(0, 5)}</h2>
        <p className="text-zinc-400 mb-8">Table {order.table_number}</p>

        <div className="relative flex justify-between max-w-xs mx-auto">
          {/* Progress Bar Background */}
          <div className="absolute top-1/2 left-0 right-0 h-1 bg-zinc-800 -translate-y-1/2 z-0" />
          
          {/* Active Progress Bar */}
          <motion.div 
            className="absolute top-1/2 left-0 h-1 bg-amber-500 -translate-y-1/2 z-0"
            initial={{ width: '0%' }}
            animate={{ width: `${(Math.max(0, currentStepIndex) / (steps.length - 1)) * 100}%` }}
            transition={{ duration: 0.5 }}
          />

          {steps.map((step, index) => {
            const isCompleted = index <= currentStepIndex;
            const isCurrent = index === currentStepIndex;
            
            let Icon = Clock;
            if (step === 'Preparing') Icon = ChefHat;
            if (step === 'Ready') Icon = Check;
            if (step === 'Served') Icon = CheckCircle2;

            return (
              <div key={step} className="relative z-10 flex flex-col items-center gap-2">
                <motion.div
                  initial={false}
                  animate={{
                    backgroundColor: isCompleted ? '#f59e0b' : '#27272a',
                    borderColor: isCurrent ? '#fff' : 'transparent',
                    scale: isCurrent ? 1.2 : 1
                  }}
                  className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors duration-300 ${isCompleted ? 'text-zinc-950' : 'text-zinc-500'}`}
                >
                  <Icon size={18} strokeWidth={isCurrent ? 3 : 2} />
                </motion.div>
                <span className={`text-[10px] font-medium uppercase tracking-wider absolute -bottom-6 ${isCompleted ? 'text-amber-500' : 'text-zinc-600'}`}>
                  {step}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6">
        <h3 className="font-bold text-white mb-4">Order Summary</h3>
        <ul className="space-y-3 mb-6">
          {order.order_items?.map((item, idx) => (
            <li key={idx} className="flex justify-between items-start text-sm">
              <span className="text-zinc-300">
                <span className="font-bold text-amber-500 mr-2">{item.quantity}x</span>
                {item.menu_items?.name}
              </span>
            </li>
          ))}
        </ul>
        <div className="border-t border-zinc-800 pt-4 flex justify-between items-center">
          <span className="text-zinc-400">Total Paid</span>
          <span className="text-lg font-bold text-white">${order.total_amount.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
}
