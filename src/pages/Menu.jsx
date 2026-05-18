import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '../lib/supabase';
import { MenuItemCard } from '../components/MenuItemCard';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

export function Menu() {
  const [menuItems, setMenuItems] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchMenu() {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('menu_items')
          .select('*')
          .order('id', { ascending: true });

        if (error) throw error;
        setMenuItems(data || []);
      } catch (error) {
        console.error('Error fetching menu:', error);
        toast.error('Failed to load menu. Please try again.');
      } finally {
        setLoading(false);
      }
    }

    fetchMenu();
  }, []);
  
  const categories = ['All', ...new Set(menuItems.map(item => item.category))];
  
  const filteredMenu = activeCategory === 'All' 
    ? menuItems 
    : menuItems.filter(item => item.category === activeCategory);

  return (
    <div className="p-4 pt-6 pb-24">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-white tracking-tight mb-2">Our Menu</h2>
        <p className="text-zinc-400">Handcrafted with premium ingredients.</p>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-48">
          <Loader2 className="animate-spin text-amber-500" size={32} />
        </div>
      ) : (
        <>
          {/* Categories Horizontal Scroll */}
          <div className="flex gap-3 overflow-x-auto pb-4 mb-6 scrollbar-hide -mx-4 px-4">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`whitespace-nowrap px-5 py-2 rounded-full text-sm font-medium transition-colors ${
                  activeCategory === category
                    ? 'bg-amber-500 text-zinc-950'
                    : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200 border border-zinc-800'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Menu Grid */}
          <div className="grid grid-cols-1 gap-4">
            {filteredMenu.map((item, index) => (
              <MenuItemCard key={item.id} item={{...item, image: item.image_url}} index={index} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
