import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Loader2, Plus, Pencil, Trash2, Image as ImageIcon } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import toast from 'react-hot-toast';

export function MenuManager() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchItems = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from('menu_items').select('*').order('id');
      if (error) throw error;
      setItems(data || []);
    } catch (error) {
      toast.error('Failed to load menu items');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const resetForm = () => {
    setName('');
    setDescription('');
    setPrice('');
    setCategory('');
    setImageFile(null);
    setEditingItem(null);
    setIsEditing(false);
  };

  const handleEdit = (item) => {
    setName(item.name);
    setDescription(item.description || '');
    setPrice(item.price.toString());
    setCategory(item.category);
    setEditingItem(item);
    setIsEditing(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    try {
      const { error } = await supabase.from('menu_items').delete().eq('id', id);
      if (error) throw error;
      toast.success('Item deleted');
      fetchItems();
    } catch (error) {
      toast.error('Failed to delete item');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      
      let imageUrl = editingItem?.image_url;

      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('menu_images')
          .upload(filePath, imageFile);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('menu_images')
          .getPublicUrl(filePath);

        imageUrl = publicUrl;
      }

      const itemData = {
        name,
        description,
        price: parseFloat(price),
        category,
        image_url: imageUrl
      };

      if (editingItem) {
        const { error } = await supabase.from('menu_items').update(itemData).eq('id', editingItem.id);
        if (error) throw error;
        toast.success('Item updated');
      } else {
        const { error } = await supabase.from('menu_items').insert([itemData]);
        if (error) throw error;
        toast.success('Item added');
      }

      resetForm();
      fetchItems();
    } catch (error) {
      console.error(error);
      toast.error(error.message || 'Failed to save item');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading && !isEditing) {
    return (
      <div className="min-h-screen bg-zinc-950 flex justify-center items-center">
        <Loader2 className="animate-spin text-amber-500" size={48} />
      </div>
    );
  }

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-8 pb-6 border-b border-zinc-800">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Menu Manager</h1>
          <p className="text-zinc-400 mt-1">Add, edit, or remove items from your menu.</p>
        </div>
        {!isEditing && (
          <Button onClick={() => setIsEditing(true)}>
            <Plus size={18} className="mr-2" /> Add Item
          </Button>
        )}
      </div>

      {isEditing ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 max-w-2xl mx-auto">
          <h2 className="text-xl font-bold text-white mb-6">{editingItem ? 'Edit Item' : 'New Menu Item'}</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Name" value={name} onChange={e => setName(e.target.value)} required />
            <Input label="Category" value={category} onChange={e => setCategory(e.target.value)} required />
            <Input label="Price ($)" type="number" step="0.01" value={price} onChange={e => setPrice(e.target.value)} required />
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1.5">Description</label>
              <textarea 
                className="w-full bg-zinc-950 border border-zinc-800 text-white text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500"
                rows={3}
                value={description}
                onChange={e => setDescription(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1.5">Image</label>
              <div className="flex items-center gap-4">
                {editingItem?.image_url && !imageFile && (
                  <img src={editingItem.image_url} alt="Current" className="w-16 h-16 rounded-lg object-cover" />
                )}
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={e => setImageFile(e.target.files[0])}
                  className="block w-full text-sm text-zinc-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-zinc-800 file:text-white hover:file:bg-zinc-700 transition-colors"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <Button type="button" variant="ghost" onClick={resetForm} className="flex-1">Cancel</Button>
              <Button type="submit" isLoading={isSubmitting} className="flex-1">Save Item</Button>
            </div>
          </form>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map(item => (
            <div key={item.id} className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden flex flex-col">
              {item.image_url ? (
                <img src={item.image_url} alt={item.name} className="w-full h-48 object-cover opacity-80" />
              ) : (
                <div className="w-full h-48 bg-zinc-800 flex items-center justify-center">
                  <ImageIcon size={32} className="text-zinc-600" />
                </div>
              )}
              <div className="p-4 flex flex-col flex-1">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-lg text-white">{item.name}</h3>
                  <span className="text-amber-500 font-medium">${item.price.toFixed(2)}</span>
                </div>
                <p className="text-sm text-zinc-500 mb-4 flex-1">{item.category}</p>
                
                <div className="flex gap-2 mt-auto">
                  <Button variant="secondary" size="sm" onClick={() => handleEdit(item)} className="flex-1">
                    <Pencil size={14} className="mr-2" /> Edit
                  </Button>
                  <Button variant="danger" size="sm" onClick={() => handleDelete(item.id)} className="flex-none px-3">
                    <Trash2 size={14} />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
