import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Loader2, Clock, CheckCircle, ChefHat, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';

export function Admin() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          order_items (
            quantity,
            menu_items (
              name
            )
          )
        `)
        .neq('status', 'Served')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setOrders(data || []);
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast.error('Failed to load orders.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();

    // Setup Realtime Subscription
    const channel = supabase
      .channel('public:orders')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        (payload) => {
          console.log('Change received!', payload);
          // If a new order is inserted, or updated, re-fetch to get joined items
          // In a highly optimized app, you'd patch the state manually, but fetching is safer for joins
          fetchOrders();
          
          if (payload.eventType === 'INSERT') {
            toast.success(`New order for Table ${payload.new.table_number}!`);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const updateStatus = async (orderId, newStatus) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: newStatus })
        .eq('id', orderId);

      if (error) throw error;
      toast.success(`Order status updated to ${newStatus}`);
      
      // Optimistic update
      if (newStatus === 'Served') {
        setOrders(prev => prev.filter(o => o.id !== orderId));
      } else {
        setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
      }
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Failed to update status.');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending': return 'bg-amber-500/10 text-amber-500 border-amber-500/30';
      case 'Preparing': return 'bg-blue-500/10 text-blue-500 border-blue-500/30';
      case 'Ready': return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30';
      default: return 'bg-zinc-800 text-zinc-400 border-zinc-700';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex justify-center items-center">
        <Loader2 className="animate-spin text-amber-500" size={48} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8 pb-6 border-b border-zinc-800">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Staff Dashboard</h1>
            <p className="text-zinc-400 mt-1">Live order management system.</p>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 text-emerald-500 rounded-full text-sm font-medium border border-emerald-500/30">
            <span className="relative flex h-2.5 w-2.5 mr-1">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            Realtime Active
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-20 bg-zinc-900/30 rounded-2xl border border-zinc-800 border-dashed">
            <CheckCircle size={48} className="text-zinc-700 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-zinc-300">No active orders</h3>
            <p className="text-zinc-500">All caught up! Waiting for new orders to arrive.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {orders.map(order => (
              <div key={order.id} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-2xl font-bold text-white">Table {order.table_number}</h3>
                    <p className="text-xs text-zinc-500 flex items-center gap-1 mt-1">
                      <Clock size={12} />
                      {formatDistanceToNow(new Date(order.created_at), { addSuffix: true })}
                    </p>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(order.status)}`}>
                    {order.status}
                  </div>
                </div>

                <div className="flex-1 bg-zinc-950/50 rounded-xl p-4 mb-6 border border-zinc-800/50">
                  <ul className="space-y-3">
                    {order.order_items?.map((item, idx) => (
                      <li key={idx} className="flex justify-between items-start text-sm">
                        <span className="text-zinc-300">
                          <span className="font-bold text-amber-500 mr-2">{item.quantity}x</span>
                          {item.menu_items?.name}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex justify-between items-center mb-6 pt-4 border-t border-zinc-800">
                  <span className="text-zinc-400 font-medium">Total Amount</span>
                  <span className="text-lg font-bold text-white">${order.total_amount.toFixed(2)}</span>
                </div>

                <div className="flex flex-col gap-2 mt-auto">
                  {order.status === 'Pending' && (
                    <button 
                      onClick={() => updateStatus(order.id, 'Preparing')}
                      className="w-full py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-medium flex justify-center items-center gap-2 transition-colors"
                    >
                      <ChefHat size={18} /> Start Preparing
                    </button>
                  )}
                  {order.status === 'Preparing' && (
                    <button 
                      onClick={() => updateStatus(order.id, 'Ready')}
                      className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-medium flex justify-center items-center gap-2 transition-colors"
                    >
                      <Check size={18} /> Mark as Ready
                    </button>
                  )}
                  {order.status === 'Ready' && (
                    <button 
                      onClick={() => updateStatus(order.id, 'Served')}
                      className="w-full py-3 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl font-medium flex justify-center items-center gap-2 transition-colors"
                    >
                      Mark as Served
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
