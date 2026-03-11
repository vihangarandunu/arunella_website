import { useState, useEffect } from 'react';
import { ShoppingCart, Loader2 } from 'lucide-react';
import { supabase } from '../../supabase';
import { cn } from '../../lib/utils';

const CATEGORIES = ['All', 'Apparel', 'Accessories', 'Bundles'];

export default function Shop() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data: prodsData, error } = await supabase
          .from('products')
          .select('*');
        
        if (error) throw error;
        
        const bgs = ['from-[#fff8ed] to-[#fdecc8]', 'from-[#edf5ff] to-[#cce0ff]', 'from-[#fff0f0] to-[#ffd0d0]', 'from-[#f0fff0] to-[#c8f0c8]'];
        const prodsWithBg = (prodsData || []).map((p, i) => ({ ...p, bg: bgs[i % bgs.length] }));
        setProducts(prodsWithBg);
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const filteredProducts = products.filter(p => activeCategory === 'All' || p.category === activeCategory);

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 w-full">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-black font-serif text-gray-900 mb-2">Arunella Shop</h1>
          <p className="text-gray-500">Every purchase directly funds student education</p>
        </div>
        
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={cn(
                "px-5 py-2 rounded-full text-sm font-medium transition-colors border",
                activeCategory === cat 
                  ? "bg-[#0D1B2A] text-white border-[#0D1B2A]" 
                  : "bg-white text-gray-600 border-gray-200 hover:border-gray-300"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-gray-400">
          <Loader2 className="w-8 h-8 animate-spin mb-4 text-[#F4A228]" />
          <p>Loading products...</p>
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-gray-100">
          <div className="text-6xl mb-4">🛍️</div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No products found</h3>
          <p className="text-gray-500">Admins: Please click "Seed Database" in the Dashboard to load sample data.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredProducts.map(product => (
            <div key={product.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-md transition-shadow group">
              <div className={cn("h-48 flex items-center justify-center text-6xl bg-gradient-to-br transition-transform group-hover:scale-105", product.bg)}>
                {product.image}
              </div>
              <div className="p-5">
                <div className="inline-block px-3 py-1 rounded-full bg-[#F4A228]/10 text-[#E05C1A] text-xs font-bold mb-3">
                  {product.category}
                </div>
                <h3 className="font-bold text-gray-900 mb-1">{product.name}</h3>
                <div className="text-lg font-black text-[#E05C1A] mb-4">LKR {product.price.toLocaleString()}</div>
                
                <button className="w-full py-3 rounded-xl bg-[#0D1B2A] text-white font-semibold text-sm flex items-center justify-center gap-2 hover:bg-[#1a2d45] transition-colors">
                  <ShoppingCart className="w-4 h-4" />
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
